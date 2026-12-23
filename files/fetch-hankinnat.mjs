#!/usr/bin/env node
/**
 * fetch-hankinnat.mjs — who the state and the reporting municipalities
 * actually paid. Writes hankinnat.json.
 *
 * Run:  node fetch-hankinnat.mjs            # the last three years
 *       node fetch-hankinnat.mjs 2016 2026  # a range
 *       REFRESH=1 node fetch-hankinnat.mjs  # re-download the raw files
 *
 * Why this is a separate script from fetch-data.mjs: one year of
 * purchase invoices is ~320 MB and 1.3 million rows. It cannot live in
 * the repository and must not be downloaded on every data refresh. This
 * streams a year, keeps only aggregates, and writes a few hundred
 * kilobytes that can be committed.
 *
 * WHAT THIS DATA CANNOT DO — read before building anything on it:
 *
 *   The agency key joins exactly to the state-finance API:
 *   hankintayksikko_tunnus is the same kirjanpitoyksikkö code that API
 *   calls Tv_Tunnus. The account code joins too. But a budget moment
 *   does not survive the join: most accounts serve several moments, and
 *   measured on Väylävirasto's 2026 invoices only 0.6% of the euros sat
 *   on an account used by exactly one moment.
 *
 *   So "which suppliers did this agency pay" is answerable exactly, and
 *   "which suppliers were paid out of this budget line" is not
 *   answerable at all. A page implying the second would be lying with
 *   real data, which is the most convincing kind.
 *
 * A row is one accounting line, not one invoice: several rows share a
 * lasku_id. Counts below are therefore rows, and the site must say
 * "laskuriviä" rather than "laskua".
 */

import fs from "node:fs/promises";
import { createReadStream, createWriteStream, existsSync } from "node:fs";
import readline from "node:readline";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE  = path.dirname(fileURLToPath(import.meta.url));
const CACHE = path.join(HERE, ".hankinnat-cache");
const OUT   = path.join(HERE, "hankinnat.json");
const now   = new Date().toISOString();

/* The dataset is addressed by name through CKAN, never by resource id.
   Valtiokonttori and StatFin have each renamed an id this site depended
   on; a portal id is no safer. */
const CKAN    = "https://avoindata.suomi.fi/data/api/3/action/package_show?id=tutkihankintoja-data";
const DATASET = "https://www.avoindata.fi/data/fi/dataset/tutkihankintoja-data";

export const SOURCE = {
  name: "Hansel / Tutkihankintoja.fi — valtion ja kuntien ostolaskut",
  api: CKAN,
  docs: DATASET,
  licence: "CC BY 4.0",
  kind: "api"
};

/** Kept per agency per year. More than this and the file stops being
 *  committable; fewer and the long tail disappears entirely. */
const TOP_SUPPLIERS  = 15;
const TOP_CATEGORIES = 8;
/** Agencies below this in a year are folded into a single remainder
 *  row rather than dropped, so the totals still add up. */
const MIN_AGENCY_EUR = 250_000;

const COLUMNS = [
  "lasku_id", "tili", "tiliointisumma", "tositepvm",
  "toimittaja_y_tunnus", "toimittaja_nimi",
  "hankintayksikko_tunnus", "hankintayksikko",
  "ylaorganisaatio_tunnus", "ylaorganisaatio",
  "sektori", "tuote_palveluryhma", "hankintakategoria"
];

/** The name the publisher uses where the counterparty is withheld. How
 *  much money sits behind it is itself a fact worth reporting. */
const CLASSIFIED = "Salassa pidettävä";

async function resources() {
  const res = await fetch(CKAN, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${CKAN}`);
  const { result } = await res.json();
  const out = new Map();
  for (const r of result.resources ?? []) {
    const m = /th_data_(\d{4})\./.exec(r.name ?? "");
    if (m) out.set(Number(m[1]), r.url);
  }
  if (!out.size) throw new Error("CKAN returned no th_data_<year> resources");
  return out;
}

async function download(year, url) {
  const file = path.join(CACHE, `th_data_${year}.csv`);
  if (existsSync(file) && !process.env.REFRESH) {
    const { size } = await fs.stat(file);
    console.log(`  · ${year} cached (${(size / 1e6).toFixed(0)} MB)`);
    return file;
  }
  await fs.mkdir(CACHE, { recursive: true });
  /* www.avoindata.fi redirects to avoindata.suomi.fi. Without following
     it the body is an HTML error page, which parses as neither CSV nor
     JSON and fails much later, somewhere unhelpful. */
  const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": "paljonkose/1.0" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  if (/text\/html/i.test(res.headers.get("content-type") ?? "")) {
    throw new Error(`${year}: got HTML, not data — ${url}`);
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(file));
  const { size } = await fs.stat(file);
  console.log(`  ↓ ${year} ${(size / 1e6).toFixed(0)} MB`);
  return file;
}

/** The portal labels some years TSV and some CSV. Every year checked so
 *  far is semicolon-separated regardless, so the header decides. */
function sniff(header) {
  const counts = [[";", header.split(";").length],
                  ["\t", header.split("\t").length],
                  [",", header.split(",").length]];
  return counts.sort((a, b) => b[1] - a[1])[0][0];
}

/**
 * One line into fields, honouring quotes.
 *
 * A plain split() looked fine — about a hundred bad rows a year out of
 * three and a half million. But they were not noise: every one of them
 * was a real, correctly quoted field containing the delimiter, and they
 * all belonged to the same handful of suppliers. Dropping them would
 * have deleted "Sanastokeskus ry;Terminologice" from the data
 * altogether rather than losing a random 0.003%.
 *
 * Returns null when a quote is left open, which means the field spans
 * lines and a line reader cannot see all of it. Those are counted
 * separately so the difference stays visible.
 */
function splitLine(line, delim) {
  const out = [];
  let field = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"') {
        if (line[i + 1] === '"') { field += '"'; i++; }   // an escaped quote
        else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === delim) { out.push(field); field = ""; }
    else field += c;
  }
  out.push(field);
  return quoted ? null : out;
}

// Accumulate exact cents, then round each published total once.
function invoiceCents(s) {
  const value = String(s ?? "").replace(/\s/g, "").replace(",", ".");
  if (!/^[+-]?\d+(?:\.\d{1,2}0*)?$/.test(value)) throw new Error("Invalid invoice amount");
  return Math.round(Number(value) * 100);
}
const wholeEuros = cents => Math.round(cents / 100);

/** Suppliers are keyed on the business id where there is one, so two
 *  spellings of the same company do not become two companies. */
function bumpSupplier(map, name, ytunnus, cents) {
  const key = ytunnus || name;
  const e = map.get(key) ?? { name, ytunnus: ytunnus || null, cents: 0, rows: 0 };
  e.cents += cents; e.rows++; e.name = name;
  map.set(key, e);
}

function bumpCategory(map, name, cents) {
  const e = map.get(name) ?? { name, cents: 0, rows: 0 };
  e.cents += cents; e.rows++;
  map.set(name, e);
}

const top = (map, n) => [...map.values()].sort((a, b) => b.cents - a.cents).slice(0, n);

async function aggregateYear(file) {
  const agencies  = new Map();   // hankintayksikko_tunnus → agency
  const suppliers = new Map();   // whole year, for the concentration figure
  let total = 0, rows = 0, malformed = 0, classified = 0;
  let first = null, last = null;
  let cols = null, delim = ";";

  const rl = readline.createInterface({
    input: createReadStream(file, { encoding: "utf8" }), crlfDelay: Infinity
  });

  for await (const raw of rl) {
    const line = raw.replace(/^﻿/, "");
    if (!line.trim()) continue;

    if (!cols) {
      delim = sniff(line);
      cols  = (splitLine(line, delim) ?? []).map(s => s.trim());
      const missing = COLUMNS.filter(c => !cols.includes(c));
      if (missing.length) throw new Error(`unexpected columns, missing: ${missing.join(", ")}`);
      continue;
    }

    const f = splitLine(line, delim);
    /* Anything still the wrong width after a quoting-aware split is
       counted and dropped rather than guessed at, and the count is
       published so a reader can judge it. */
    if (!f || f.length !== cols.length) { malformed++; continue; }
    const r = {};
    cols.forEach((c, i) => { r[c] = f[i]; });

    const cents = invoiceCents(r.tiliointisumma);
    total += cents; rows++;

    const pvm = r.tositepvm;
    if (pvm && (!first || pvm < first)) first = pvm;
    if (pvm && (!last  || pvm > last))  last  = pvm;

    const id = r.hankintayksikko_tunnus || r.hankintayksikko || "?";
    let a = agencies.get(id);
    if (!a) {
      a = { id, name: r.hankintayksikko, parent: r.ylaorganisaatio,
            sektori: r.sektori, cents: 0, rows: 0, classified: 0,
            suppliers: new Map(), categories: new Map() };
      agencies.set(id, a);
    }
    a.cents += cents; a.rows++;

    const supplier = r.toimittaja_nimi || "?";
    if (supplier === CLASSIFIED) { classified += cents; a.classified += cents; }
    bumpSupplier(a.suppliers, supplier, r.toimittaja_y_tunnus, cents);
    bumpSupplier(suppliers, supplier, r.toimittaja_y_tunnus, cents);
    if (r.hankintakategoria) bumpCategory(a.categories, r.hankintakategoria, cents);
  }

  const ranked = [...suppliers.values()].map(s => s.cents).sort((a, b) => b - a);
  const share  = n => total ? ranked.slice(0, n).reduce((x, y) => x + y, 0) / total : 0;

  return { agencies, total, rows, malformed, classified, first, last,
           suppliers: suppliers.size,
           concentration: { top10: share(10), top100: share(100), top1000: share(1000) } };
}

/* ── run ──────────────────────────────────────────────────────────── */

const argv  = process.argv.slice(2).map(Number).filter(Number.isFinite);
const avail = await resources();
const known = [...avail.keys()].sort((a, b) => a - b);
const years = argv.length === 2
  ? known.filter(y => y >= Math.min(...argv) && y <= Math.max(...argv))
  : known.slice(-3);

console.log(`Purchase invoices: ${known[0]}–${known[known.length - 1]} published, building ${years.join(", ")}`);

const out = {
  generated: now,
  source: { ...SOURCE, retrieved: now },
  yearsAvailable: known,
  years: {},
  organisations: []
};

const byAgency = new Map();

for (const year of years) {
  const file = await download(year, avail.get(year));
  process.stdout.write(`  · ${year} aggregating… `);
  const y = await aggregateYear(file);
  console.log(`${y.rows.toLocaleString("fi-FI")} rows, ` +
              `${(y.total / 1e11).toFixed(2)} mrd €, ` +
              `${y.suppliers.toLocaleString("fi-FI")} suppliers` +
              (y.malformed ? ` (${y.malformed} malformed rows skipped)` : ""));

  out.years[year] = {
    total: wholeEuros(y.total), rows: y.rows, malformed: y.malformed,
    suppliers: y.suppliers, classified: wholeEuros(y.classified),
    firstVoucher: y.first, lastVoucher: y.last,
    concentration: {
      top10:   +y.concentration.top10.toFixed(4),
      top100:  +y.concentration.top100.toFixed(4),
      top1000: +y.concentration.top1000.toFixed(4)
    }
  };

  const folded = { cents: 0, rows: 0, n: 0 };
  for (const a of y.agencies.values()) {
    if (a.cents < MIN_AGENCY_EUR * 100) { folded.cents += a.cents; folded.rows += a.rows; folded.n++; continue; }
    let rec = byAgency.get(a.id);
    if (!rec) {
      rec = { id: a.id, name: a.name, parent: a.parent, sektori: a.sektori, years: {} };
      byAgency.set(a.id, rec);
    }
    rec.name = a.name; rec.parent = a.parent;      // keep the most recent naming
    rec.years[year] = {
      total: wholeEuros(a.cents), rows: a.rows,
      classified: wholeEuros(a.classified), suppliers: a.suppliers.size,
      top: top(a.suppliers, TOP_SUPPLIERS).map(s => ({
        name: s.name, ytunnus: s.ytunnus, eur: wholeEuros(s.cents), rows: s.rows
      })),
      categories: top(a.categories, TOP_CATEGORIES)
        .map(c => ({ name: c.name, eur: wholeEuros(c.cents) }))
    };
  }
  out.years[year].smallAgencies = {
    count: folded.n, total: wholeEuros(folded.cents), rows: folded.rows
  };
}

out.organisations = [...byAgency.values()].sort((a, b) => {
  const big = o => Math.max(...Object.values(o.years).map(v => v.total));
  return big(b) - big(a);
});

/* Coverage is measured, not asserted. Which branches and which
   municipalities are absent is the most important thing a reader of
   this page needs to know, and hardcoding it would let it go quietly
   out of date.
   It is computed per year rather than once: who reports changes between
   years, and the current year is always partial, so a wellbeing county
   that filed in 2025 can be missing from 2026 simply because its
   invoices have not been published yet. Reading the latest year alone
   would report that as a gap in the data rather than a gap in time. */
for (const year of years) {
  const present = out.organisations.filter(o => o.years[year]);
  out.years[year].coverage = {
    stateAgencies: present.filter(o => o.sektori === "Valtio").length,
    otherOrganisations: [...new Set(
      present.filter(o => o.sektori !== "Valtio").map(o => o.parent))].sort(),
    defenceBranchPresent:
      present.some(o => /puolustus|rajavartio|suojelupoliisi/i.test(`${o.name} ${o.parent}`))
  };
}

const latest = years[years.length - 1];
out.coverage = {
  latestYear: latest,
  partialYear: out.years[latest].lastVoucher,
  ...out.years[latest].coverage,
  note: "Puolustushallinto, Suojelupoliisi, Rajavartiolaitos ja Poliisihallitus eivät raportoi tähän aineistoon. Kunnista ja hyvinvointialueista mukana ovat vain ne, jotka ovat itse liittyneet palveluun."
};

await fs.writeFile(OUT, JSON.stringify(out, null, 1), "utf8");
const { size } = await fs.stat(OUT);
console.log(`\nWrote hankinnat.json — ${out.organisations.length} agencies, ${(size / 1024).toFixed(0)} kB`);
console.log(`Coverage ${latest}: ${out.coverage.stateAgencies} state agencies; ` +
            `non-state: ${out.coverage.otherOrganisations.join(", ") || "none"}`);
console.log(`Defence branch present: ${out.coverage.defenceBranchPresent}`);
