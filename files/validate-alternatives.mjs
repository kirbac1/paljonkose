#!/usr/bin/env node
/**
 * validate-alternatives.mjs — the contract for alternatives.json.
 *
 * Run:  node validate-alternatives.mjs
 *
 * Why this file exists at all: every other figure on this site is
 * fetched or entered by hand, and a human saw it. The packages in
 * alternatives.json are composed — by a person or by the allocator
 * agent — and composition is where a plausible-looking number that
 * nobody checked gets in. The rules below are the ones that cannot be
 * checked by reading the page, so they are checked here instead.
 *
 * Each rule maps to a way this feature can be wrong:
 *   lines that don't add up      → the package promises more than the sum
 *   a unit basis that doesn't    → the reader's edited price wouldn't
 *     match its count × price       flow through, and the two numbers
 *                                   on screen would disagree
 *   a missing _en field          → a card that is half in Finnish
 *   decider ≠ scope's level      → the site's fungibility caveat, broken
 *                                   by the site itself
 *   no evidence, no blind spot   → a proposal presented as a finding
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const CONFIDENCE = ["laskettu", "arvio", "karkea"];
export const KINDS = ["kertaluonteinen", "vuosittainen"];
export const DECIDERS = ["valtio", "kunta"];

/** Municipal scopes decide municipal money. `tuleva` is a planning
 *  bucket in data.json, not a payer, so it can't own a package. */
const STATE_SCOPES = new Set(["valtio", "uusimaa"]);

/** A package must spend at least this much of its sum. Below it, the
 *  headline figure stops describing the package under it. The leftover
 *  is shown to the reader rather than hidden, so it doesn't have to be
 *  zero — it has to be small enough to be a remainder, not a gap. */
const MIN_ALLOCATED = 0.9;

const isText = v => typeof v === "string" && v.trim().length > 0;
const isNum = v => typeof v === "number" && Number.isFinite(v);

/** Both languages, or neither. Half-translated prose is the one defect
 *  a reader of this feature cannot work around. */
function pair(obj, key, where, errs) {
  if (!isText(obj[key])) errs.push(`${where}: missing ${key}`);
  if (!isText(obj[`${key}_en`])) errs.push(`${where}: missing ${key}_en`);
}

/**
 * @param doc  parsed alternatives.json
 * @param data parsed data.json — supplies the scopes and the unit prices
 * @returns {string[]} every problem found, not just the first
 */
export function validate(doc, data) {
  const errs = [];
  if (!doc || typeof doc !== "object") return ["alternatives.json is not an object"];
  if (doc.schema !== 1) errs.push(`unknown schema version: ${doc.schema}`);
  if (!Array.isArray(doc.plans)) return [...errs, "plans is not an array"];

  const units = new Map((data.units ?? []).map(u => [u.id, u]));
  const scopes = new Set(Object.keys(data.scopes ?? {}));
  const seen = new Set();

  for (const p of doc.plans) {
    const where = `plan ${p.id ?? "(no id)"}`;

    if (!isText(p.id) || !/^[a-z0-9-]+$/.test(p.id)) errs.push(`${where}: id must be lower-case kebab-case`);
    if (seen.has(p.id)) errs.push(`${where}: duplicate id`);
    seen.add(p.id);

    if (!scopes.has(p.scope)) errs.push(`${where}: scope "${p.scope}" is not in data.json`);
    if (p.scope === "tuleva") errs.push(`${where}: "tuleva" is a planning bucket, not a payer`);
    if (!isNum(p.budget) || p.budget <= 0) errs.push(`${where}: budget must be a positive number`);
    if (!KINDS.includes(p.kind)) errs.push(`${where}: kind must be one of ${KINDS.join(", ")}`);
    if (!CONFIDENCE.includes(p.confidence)) errs.push(`${where}: confidence must be one of ${CONFIDENCE.join(", ")}`);

    pair(p, "title", where, errs);
    pair(p, "problem", where, errs);
    pair(p, "urgency", where, errs);
    pair(p, "tradeoff", where, errs);

    /* The level that can actually decide this. A city council cannot
       spend state money; stating the wrong one would make the site
       contradict the caveat it prints on every other page. */
    if (!DECIDERS.includes(p.decider)) {
      errs.push(`${where}: decider must be one of ${DECIDERS.join(", ")}`);
    } else if (scopes.has(p.scope)) {
      const expected = STATE_SCOPES.has(p.scope) ? "valtio" : "kunta";
      if (p.decider !== expected) {
        errs.push(`${where}: scope "${p.scope}" is decided by ${expected}, not ${p.decider}`);
      }
    }
    pair(p, "deciderBody", where, errs);

    if (!Array.isArray(p.evidence) || p.evidence.length === 0) {
      errs.push(`${where}: needs at least one piece of evidence for the problem`);
    } else {
      p.evidence.forEach((e, i) => {
        const w = `${where} evidence[${i}]`;
        if (!isText(e.publisher)) errs.push(`${w}: missing publisher`);
        if (!isText(e.figure)) errs.push(`${w}: missing figure — evidence without a number is an opinion`);
        if (!isText(e.url) || !/^https?:\/\//.test(e.url)) errs.push(`${w}: url must be absolute`);
        if (!isText(e.date)) errs.push(`${w}: missing date`);
      });
    }

    if (!Array.isArray(p.blindspots) || p.blindspots.length === 0) {
      errs.push(`${where}: needs at least one blind spot`);
    }
    if (!Array.isArray(p.blindspots_en) || p.blindspots_en.length !== (p.blindspots?.length ?? -1)) {
      errs.push(`${where}: blindspots_en must have the same number of entries as blindspots`);
    }

    /* Running costs are a separate commitment from the sum being spent,
       and the field is mandatory precisely because the honest answer is
       often the one that makes the package look worse. */
    if (!p.recurring || !isNum(p.recurring.amount)) {
      errs.push(`${where}: recurring.amount is required — state 0 if nothing follows`);
    } else {
      pair(p.recurring, "note", `${where} recurring`, errs);
    }

    if (!Array.isArray(p.lines) || p.lines.length === 0) {
      errs.push(`${where}: needs at least one line`);
      continue;
    }

    let total = 0;
    p.lines.forEach((l, i) => {
      const w = `${where} line[${i}]`;
      pair(l, "label", w, errs);
      if (!isNum(l.amount) || l.amount <= 0) {
        errs.push(`${w}: amount must be a positive number`);
        return;
      }
      total += l.amount;

      /* A line priced from one of the site's own units lets the reader's
         edited price flow into this feature. That only works while the
         stored amount and count × price agree. */
      if (l.unit != null) {
        const u = units.get(l.unit);
        if (!u) {
          errs.push(`${w}: unit "${l.unit}" is not in data.json`);
        } else if (!isNum(l.count) || l.count <= 0) {
          errs.push(`${w}: a unit basis needs a positive count`);
        } else if (Math.round(l.count * u.cost * 100) !== Math.round(l.amount * 100)) {
          errs.push(`${w}: ${l.count} × ${u.cost} = ${l.count * u.cost}, but amount is ${l.amount}`);
        }
      } else if (!l.source || !isText(l.source.publisher) || !isText(l.source.url)) {
        errs.push(`${w}: a line without a unit basis needs a source with a publisher and a url`);
      }
    });

    if (isNum(p.budget)) {
      if (Math.round(total * 100) > Math.round(p.budget * 100)) {
        errs.push(`${where}: lines total ${total.toFixed(2)} €, which is more than the ${p.budget} € budget`);
      } else if (total < p.budget * MIN_ALLOCATED) {
        errs.push(`${where}: lines total ${total.toFixed(2)} €, under ${MIN_ALLOCATED * 100}% of the ${p.budget} € budget`);
      }
    }
  }

  return errs;
}

/** Packages for the same sum in the same place are the only form in
 *  which this feature shows a real choice rather than a suggestion. */
export function rivalPlans(doc, plan) {
  return doc.plans.filter(
    p => p.id !== plan.id && p.scope === plan.scope && p.budget === plan.budget);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const read = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
  const errs = validate(read("alternatives.json"), read("data.json"));
  if (errs.length) {
    console.error(`alternatives.json: ${errs.length} problem(s)\n`);
    for (const e of errs) console.error(`  ✗ ${e}`);
    process.exit(1);
  }
  const doc = read("alternatives.json");
  const rivals = doc.plans.filter(p => rivalPlans(doc, p).length).length;
  console.log(`alternatives.json OK — ${doc.plans.length} packages, ${rivals} of them with a competing package for the same sum`);
}
