#!/usr/bin/env node
/**
 * Loads an open-data CSV (for example a city's purchase invoices) into the
 * database, added up per supplier and year.
 *
 *   node db-import.mjs ostot.csv --saaja=Toimittaja --summa=Summa --pvm=Päivä \
 *     --alue=tampere --maksaja="Tampereen kaupunki" --nimi=Ostot \
 *     --lahde="Tampereen ostolaskudata" --url=https://... [--min=10000] [--encoding=latin1]
 */
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { avaa } from "./digest/db.mjs";
import { ALUEET } from "./digest/topics.mjs";
import { slug } from "./digest/text.mjs";
import { createHash } from "node:crypto";

export function lueCsv(t) {
  t = t.replace(/^\ufeff/, "");
  const eka = t.slice(0, t.search(/\r?\n|$/)), er = [";", "\t", ","].sort((a, b) => eka.split(b).length - eka.split(a).length)[0];
  const rivit = []; let r = [], s = "", lain = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (lain) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else lain = false; } else s += c; }
    else if (c === '"') lain = true;
    else if (c === er) { r.push(s); s = ""; }
    else if (c === "\n") { r.push(s.replace(/\r$/, "")); rivit.push(r); r = []; s = ""; }
    else s += c;
  }
  if (s || r.length) { r.push(s); rivit.push(r); }
  const [ots, ...data] = rivit;
  return data.filter(x => x.length > 1).map(x => Object.fromEntries(ots.map((h, i) => [h.trim(), (x[i] ?? "").trim()])));
}

/** "1 234,50", "1.234,50", "1,234.50" and "-20" all read correctly. */
export function rahaluku(s) {
  let x = String(s).replace(/[\s\u00a0\u202f€]/g, "").replace(/\u2212/g, "-");
  const p = x.lastIndexOf(","), d = x.lastIndexOf(".");
  if (p >= 0 && d >= 0) x = p > d ? x.replace(/\./g, "").replace(",", ".") : x.replace(/,/g, "");
  else if (p >= 0) x = x.replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : NaN;
}

export function tuo(db, rivit, o) {
  for (const k of [o.saaja, o.summa]) if (!rivit.length || !(k in rivit[0])) throw new Error(`sarake "${k}" puuttuu. Sarakkeet: ${Object.keys(rivit[0] ?? {}).join(", ")}`);
  const m = new Map(); let ohi = 0;
  for (const r of rivit) {
    const summa = rahaluku(r[o.summa]), vuosi = Number(String(r[o.pvm] ?? o.vuosi ?? "").match(/(19|20)\d\d/)?.[0]) || null, saaja = r[o.saaja];
    if (!saaja || Number.isNaN(summa)) { ohi++; continue; }
    const k = JSON.stringify([saaja, vuosi]);
    const e = m.get(k) ?? { saaja, vuosi, sentit: 0 }; e.sentit += Math.round(summa * 100); m.set(k, e);
  }
  let n = 0;
  db.eraajo(() => { for (const { saaja, vuosi, sentit } of m.values()) {
    if (sentit / 100 < (Number(o.min) || 1)) continue;
    // the hash keeps suppliers apart whose names only differ in signs
    const h = createHash("sha1").update(saaja).digest("hex").slice(0, 6);
    db.tallennaMeno({ id: `tuonti-${slug(`${o.maksaja || o.alue}-${o.nimi || "ostot"}`)}-${vuosi ?? "x"}-${slug(saaja).slice(0, 40)}-${h}`,
      nimi: o.nimi || "Ostot", saaja, vuosi, summa: sentit / 100, alue: o.alue, maksaja: o.maksaja || ALUEET[o.alue],
      kuvaus: "ostolaskut yhteensä", lahde_nimi: o.lahde, lahde_url: o.url, laatu: "rajapinta" }); n++;
  } });
  return { tallennettu: n, ohitettu: ohi };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tiedosto, ...a] = process.argv.slice(2);
  const o = Object.fromEntries(a.map(x => x.replace(/^--/, "").split(/=(.*)/s).slice(0, 2)));
  if (!tiedosto || !o.saaja || !o.summa || !o.lahde || !Object.hasOwn(ALUEET, o.alue ?? "")) {
    console.error("Tarvitaan: tiedosto --saaja= --summa= --lahde= --alue=" + Object.keys(ALUEET).join("|")); process.exit(1);
  }
  try { process.loadEnvFile(new URL(".env", import.meta.url)); } catch {}
  const db = await avaa();
  const t = tuo(db, lueCsv(fs.readFileSync(tiedosto, o.encoding || "utf8")), o);
  console.log(`tallennettu ${t.tallennettu} riviä, ohitettu ${t.ohitettu}. Tietokannassa ${db.menojaYhteensa()} menoa.`);
  db.sulje();
}
