import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validate, rivalPlans } from "../validate-alternatives.mjs";
import { ratkaisutHtml, ratkaisuHtml } from "../render.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = f => JSON.parse(fs.readFileSync(path.join(HERE, "..", f), "utf8"));

/* A deliberately minimal data.json: the validator only needs the scopes
   and the unit prices, and a fixture makes the failure messages say which
   rule broke rather than which figure moved. */
const DATA = {
  scopes: {
    valtio:   { id: "valtio",   label: "Valtio",   vakiluku: 5_600_000 },
    tampere:  { id: "tampere",  label: "Tampere",  vakiluku: 260_000 },
    uusimaa:  { id: "uusimaa",  label: "Uusimaa",  vakiluku: 1_750_000 },
    tuleva:   { id: "tuleva",   label: "Suunnitteilla", vakiluku: 5_600_000 }
  },
  units: [
    { id: "hoit", label: "hoitajan vuosipalkkaa", cost: 48_000 },
    { id: "opp",  label: "oppilasvuotta",         cost: 10_000 }
  ]
};

const plan = (over = {}) => ({
  id: "tre-1m-testi",
  scope: "tampere",
  budget: 1_000_000,
  kind: "kertaluonteinen",
  title: "Otsikko", title_en: "Title",
  problem: "Ongelma", problem_en: "Problem",
  urgency: "Kiire", urgency_en: "Urgency",
  tradeoff: "Pois jostain", tradeoff_en: "Taken from something",
  decider: "kunta",
  deciderBody: "Tampereen kaupunginvaltuusto", deciderBody_en: "Tampere city council",
  evidence: [{ publisher: "Tilastokeskus", figure: "120 lasta jonossa",
               url: "https://stat.fi/x", date: "2026-03" }],
  blindspots: ["Hinta on vuoden 2026 tasossa"],
  blindspots_en: ["The price is at 2026 levels"],
  recurring: { amount: 0, note: "Ei jatkuvia kuluja", note_en: "No continuing costs" },
  lines: [{ label: "20 hoitajaa", label_en: "20 nurses",
            amount: 960_000, unit: "hoit", count: 20 }],
  confidence: "laskettu",
  ...over
});

const doc = (...plans) => ({ schema: 1, generated: "2026-09-19T00:00:00.000Z", plans });

describe("validate", () => {
  it("accepts a well-formed package", () => {
    expect(validate(doc(plan()), DATA)).toEqual([]);
  });

  it("rejects lines that total more than the budget", () => {
    const p = plan({ lines: [{ label: "a", label_en: "a", amount: 1_200_000,
                               unit: "hoit", count: 25 }] });
    expect(validate(doc(p), DATA).join()).toMatch(/more than the 1000000/);
  });

  it("rejects a package that leaves most of the budget unspent", () => {
    const p = plan({ lines: [{ label: "a", label_en: "a", amount: 48_000,
                               unit: "hoit", count: 1 }] });
    expect(validate(doc(p), DATA).join()).toMatch(/under 90%/);
  });

  /* The reader can edit a unit price on the front page. That only reaches
     this feature while the stored amount and count × price agree. */
  it("rejects a unit basis whose count and amount disagree", () => {
    const p = plan({ lines: [{ label: "a", label_en: "a", amount: 960_000,
                               unit: "hoit", count: 19 }] });
    expect(validate(doc(p), DATA).join()).toMatch(/19 × 48000 = 912000, but amount is 960000/);
  });

  it("rejects an unknown unit", () => {
    const p = plan({ lines: [{ label: "a", label_en: "a", amount: 960_000,
                               unit: "lentokone", count: 2 }] });
    expect(validate(doc(p), DATA).join()).toMatch(/unit "lentokone" is not in data.json/);
  });

  it("requires a source on a line with no unit basis", () => {
    const p = plan({ lines: [{ label: "a", label_en: "a", amount: 960_000 }] });
    expect(validate(doc(p), DATA).join()).toMatch(/needs a source/);
  });

  it("accepts a line priced from a named source instead of a unit", () => {
    const p = plan({ lines: [{ label: "a", label_en: "a", amount: 960_000,
      source: { publisher: "Tampereen kaupunki", url: "https://tampere.fi/x",
                figure: "960 000 €", date: "2026-01" } }] });
    expect(validate(doc(p), DATA)).toEqual([]);
  });

  /* The site prints a fungibility caveat on every other page; this is the
     rule that stops the site contradicting it. */
  it("rejects a municipal package decided by the state", () => {
    expect(validate(doc(plan({ decider: "valtio" })), DATA).join())
      .toMatch(/scope "tampere" is decided by kunta/);
  });

  it("rejects a state package decided by a municipality", () => {
    const p = plan({ scope: "valtio", decider: "kunta" });
    expect(validate(doc(p), DATA).join()).toMatch(/decided by valtio/);
  });

  it("rejects the planning bucket as a payer", () => {
    const p = plan({ scope: "tuleva", decider: "valtio" });
    expect(validate(doc(p), DATA).join()).toMatch(/not a payer/);
  });

  it("requires recurring.amount even when it is zero", () => {
    const { recurring, ...rest } = plan();
    expect(validate(doc(rest), DATA).join()).toMatch(/recurring.amount is required/);
  });

  it("requires evidence to carry a figure", () => {
    const p = plan({ evidence: [{ publisher: "X", url: "https://x.fi", date: "2026" }] });
    expect(validate(doc(p), DATA).join()).toMatch(/evidence without a number is an opinion/);
  });

  it("rejects a relative evidence url", () => {
    const p = plan({ evidence: [{ publisher: "X", figure: "1", url: "/x", date: "2026" }] });
    expect(validate(doc(p), DATA).join()).toMatch(/url must be absolute/);
  });

  it("requires at least one blind spot", () => {
    expect(validate(doc(plan({ blindspots: [], blindspots_en: [] })), DATA).join())
      .toMatch(/at least one blind spot/);
  });

  it("requires the blind spots to match in both languages", () => {
    const p = plan({ blindspots: ["a", "b"], blindspots_en: ["a"] });
    expect(validate(doc(p), DATA).join()).toMatch(/same number of entries/);
  });

  it("reports a missing translation for every prose field", () => {
    const p = plan({ title_en: "", problem_en: "   " });
    const errs = validate(doc(p), DATA).join();
    expect(errs).toMatch(/missing title_en/);
    expect(errs).toMatch(/missing problem_en/);
  });

  it("rejects duplicate ids", () => {
    expect(validate(doc(plan(), plan()), DATA).join()).toMatch(/duplicate id/);
  });

  it("reports every problem at once, not just the first", () => {
    const p = plan({ id: "Ei Kelpaa", confidence: "varma", kind: "joskus" });
    expect(validate(doc(p), DATA).length).toBeGreaterThanOrEqual(3);
  });
});

describe("rivalPlans", () => {
  it("pairs packages with the same sum and the same payer", () => {
    const a = plan({ id: "a" }), b = plan({ id: "b" });
    expect(rivalPlans(doc(a, b), a).map(x => x.id)).toEqual(["b"]);
  });

  it("does not pair across payers or across sums", () => {
    const a = plan({ id: "a" });
    const other = plan({ id: "b", budget: 2_000_000,
      lines: [{ label: "x", label_en: "x", amount: 1_920_000, unit: "hoit", count: 40 }] });
    const elsewhere = plan({ id: "c", scope: "valtio", decider: "valtio" });
    expect(rivalPlans(doc(a, other, elsewhere), a)).toEqual([]);
  });
});

/* The published file, against the real data.json. This is the test that
   catches a package edited by hand after the validator last ran. */
describe("the published alternatives.json", () => {
  const file = path.join(HERE, "..", "alternatives.json");
  it.skipIf(!fs.existsSync(file))("passes its own contract", () => {
    expect(validate(read("alternatives.json"), read("data.json"))).toEqual([]);
  });
});

/* The pages. Rendering is checked for the things a reader would notice
   and a type-checker would not: the two bases for a line, the running
   cost, the leftover, and the pairing of two answers to one sum. */
describe("the package pages", () => {
  const RENDER_DATA = {
    ...DATA,
    scopes: { ...DATA.scopes, tampere: { ...DATA.scopes.tampere, label_en: "Tampere" } },
    units: [{ id: "hoit", label: "hoitajan vuosipalkkaa", label_en: "nurses' annual salaries", cost: 48_000 }]
  };
  const opts = { site: "https://paljonkose.fi" };
  /* fi-FI groups thousands with a non-breaking space, so the expected
     strings are built the same way the page builds them. */
  const fi = n => new Intl.NumberFormat("fi-FI").format(n);
  const second = plan({
    id: "tre-1m-toinen", confidence: "karkea",
    recurring: { amount: 0, note: "Ei jatkuvia", note_en: "None" },
    lines: [{ label: "Urakka", label_en: "Works", amount: 950_000,
      source: { publisher: "Tampereen kaupunki", url: "https://tampere.fi/x",
                figure: "950 000 €", date: "2026-01" } }]
  });

  it("marks two packages for the same sum as two answers to one question", () => {
    const html = ratkaisutHtml(RENDER_DATA, doc(plan(), second), { ...opts, lang: "fi" });
    expect(html).toContain("Sama summa, kaksi vastausta");
    expect(html).toContain("1 M€");
  });

  it("does not claim a pairing across different sums", () => {
    const elsewhere = plan({ id: "b", budget: 2_000_000,
      lines: [{ label: "a", label_en: "a", amount: 1_920_000, unit: "hoit", count: 40 }] });
    const html = ratkaisutHtml(RENDER_DATA, doc(plan(), elsewhere), { ...opts, lang: "fi" });
    expect(html).not.toContain("Sama summa, kaksi vastausta");
  });

  /* Both bases have to reach the page, or a line's price is unattributed. */
  it("shows a unit basis as count × price", () => {
    const html = ratkaisuHtml(RENDER_DATA, doc(plan()), "tre-1m-testi", { ...opts, lang: "fi" });
    expect(html).toContain("20 × hoitajan vuosipalkkaa");
    expect(html).toContain(fi(48_000));
  });

  it("shows a source basis as a link to the publisher", () => {
    const html = ratkaisuHtml(RENDER_DATA, doc(second), "tre-1m-toinen", { ...opts, lang: "fi" });
    expect(html).toContain('href="https://tampere.fi/x"');
    expect(html).toContain("Tampereen kaupunki");
  });

  it("states the leftover rather than hiding it", () => {
    const html = ratkaisuHtml(RENDER_DATA, doc(plan()), "tre-1m-testi", { ...opts, lang: "fi" });
    expect(html).toContain(`Jakamatta jää ${fi(40_000)} €`);
  });

  it("states a running cost, and states its absence", () => {
    const withCost = plan({ recurring: { amount: 240_000, note: "n", note_en: "n" } });
    expect(ratkaisuHtml(RENDER_DATA, doc(withCost), "tre-1m-testi", { ...opts, lang: "fi" }))
      .toContain(`${fi(240_000)} € joka vuosi`);
    expect(ratkaisuHtml(RENDER_DATA, doc(second), "tre-1m-toinen", { ...opts, lang: "en" }))
      .toContain("No continuing costs");
  });

  it("renders in English without falling back to Finnish prose", () => {
    const html = ratkaisuHtml(RENDER_DATA, doc(plan()), "tre-1m-testi", { ...opts, lang: "en" });
    expect(html).toContain("What the money buys");
    expect(html).toContain('hreflang="fi" href="https://paljonkose.fi/ratkaisut/tre-1m-testi/"');
  });

  it("returns null for an unknown package, so the route can 404", () => {
    expect(ratkaisuHtml(RENDER_DATA, doc(plan()), "ei-ole", { ...opts, lang: "fi" })).toBeNull();
  });

  it("renders an empty file without throwing", () => {
    const html = ratkaisutHtml(RENDER_DATA, { schema: 1, generated: null, plans: [] },
      { ...opts, lang: "fi" });
    expect(html).toContain("Paketteja ei ole vielä julkaistu");
  });
});

it("reconciles published package costs with the price basis", () => {
  const doc = read("alternatives.json");
  const data = read("data.json");
  expect(validate(doc, data)).toEqual([]);
  const costs = id => doc.plans.find(p => p.id.startsWith(id)).lines.map(l => l.amount);
  expect(costs("oulu-")).toEqual([2400 * 3615, 900 * 3615]);
  const bridge = Math.round(396e6 / 905);
  expect(costs("valtio-vaylat")).toEqual([640e6, Math.floor(160e6 / bridge) * bridge]);
  expect(costs("valtio-hoito")).toEqual([16258*1007,10374*5935,12103*1519]);
  doc.plans.find(p => p.id.startsWith("oulu-")).lines[0].amount -= 1;
  expect(validate(doc, data).join()).toMatch(/but amount is/);
});
