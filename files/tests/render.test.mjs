import { describe, it, expect } from "vitest";
import { stateTax } from "../vero.mjs";
import fs from "node:fs";
import { fmt, eur, esc, combo, verokuitti, ylityksetHtml, pageHtml } from "../render.mjs";
import { uutisetHtml } from "../digest/pages.mjs";
import { lahteet } from "../lahteet.mjs";

describe("fmt", () => {
  it("groups thousands with the fi-FI separator", () => {
    expect(fmt(1234567)).toBe(new Intl.NumberFormat("fi-FI").format(1234567));
  });
  it("passes small numbers through unchanged", () => {
    expect(fmt(42)).toBe("42");
  });
});

describe("eur", () => {
  it("formats amounts under a billion in millions", () => {
    expect(eur(500_000_000)).toBe("500 M€");
  });
  it("formats amounts of a billion or more in mrd €", () => {
    expect(eur(2_500_000_000)).toBe("2,5 mrd €");
  });
  it("treats exactly one billion as the mrd boundary", () => {
    expect(eur(1_000_000_000)).toBe("1 mrd €");
  });
});

describe("esc", () => {
  it("escapes all HTML-significant characters", () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;"
    );
  });
  it("leaves plain text untouched", () => {
    expect(esc("hävittäjät")).toBe("hävittäjät");
  });
});

describe("combo", () => {
  const data = {
    vakiluku: 5_600_000,
    items: [
      { id: "big", scope: "valtio", label: "iso meno", amount: 3_400_000_000 },
      { id: "tiny", scope: "helsinki", label: "pieni meno", amount: 100, vakiluku: 650_000 },
      { id: "registry-only", scope: "valtio", label: "vain rekisteri",
        amount: 1_000_000, vainRekisteri: true }
    ],
    units: [
      { id: "ruoka", label: "ruokaostosta", cost: 150 },
      { id: "kallis", label: "kalliimpaa", cost: 10_000 }
    ]
  };

  it("computes the count and a slug without a cost suffix at the default price", () => {
    const c = combo(data, "big", "ruoka");
    expect(c.count).toBe(Math.floor(3_400_000_000 / 150));
    expect(c.slug).toBe("big-ruoka");
    expect(c.edited).toBe(false);
  });

  it("uses the reader-supplied cost and flags it as edited", () => {
    const c = combo(data, "big", "ruoka", 200);
    expect(c.cost).toBe(200);
    expect(c.edited).toBe(true);
    expect(c.count).toBe(Math.floor(3_400_000_000 / 200));
    expect(c.slug).toBe("big-ruoka-200");
  });

  it("ignores a non-positive reader-supplied cost and falls back to the unit price", () => {
    const c = combo(data, "big", "ruoka", -5);
    expect(c.cost).toBe(150);
    expect(c.edited).toBe(false);
  });

  it("returns null for an unknown item or unit id", () => {
    expect(combo(data, "nope", "ruoka")).toBeNull();
    expect(combo(data, "big", "nope")).toBeNull();
  });

  it("returns null for items that only exist for the registry comparison", () => {
    expect(combo(data, "registry-only", "ruoka")).toBeNull();
  });

  it("returns null once the count would drop below one", () => {
    expect(combo(data, "tiny", "kallis")).toBeNull();
  });

  it("falls back to the item's own vakiluku for the per-person share", () => {
    const c = combo(data, "tiny", "ruoka", 1);
    expect(c.per).toBe("< 0,01 €");
  });
});

describe("combo against the live dataset", () => {
  const data = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));

  it("produces a finite, sane count for every item/unit pair", () => {
    const bad = [];
    for (const item of data.items) {
      for (const unit of data.units) {
        const c = combo(data, item.id, unit.id);
        if (c && (!Number.isFinite(c.count) || c.count > 1e10)) bad.push(c.slug);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("verokuitti", () => {
  const data = {
    paaluokat: [
      { label: "a", amount: 60 },
      { label: "b", amount: 40 }
    ]
  };

  it("returns null for a non-positive income", () => {
    expect(verokuitti(data, 0)).toBeNull();
    expect(verokuitti(data, -100)).toBeNull();
  });

  it("matches published 2026 reference cases", () => {
    // taxes without pension and unemployment contributions, at the average municipal rate
    for (const [palkka, verot] of [[15000, 0], [25000, 1405], [30000, 2864], [35000, 4237], [40000, 5964],
      [45000, 7880], [50000, 9930], [60000, 13928], [80000, 22501], [100000, 31073], [150000, 52504]]) {
      const r = verokuitti(data, palkka);
      expect(Math.abs(r.yhteensa - palkka * 0.0819 - verot), `${palkka}`).toBeLessThan(3);
    }
  });

  it("splits state tax by category and shows rows that add up", () => {
    const r = verokuitti(data, 45_000);
    expect([r.valtionvero, r.kunnallisvero, r.ylevero]).toEqual([3841, 3041, 160]);
    expect(r.valtionvero + r.kunnallisvero + r.ylevero + r.maksut).toBe(r.yhteensa);
    expect(r.rivit[0].euroa).toBeCloseTo(3841 * 0.6, 0);
  });

  it("never lets the total fall as pay rises", () => {
    let ed = 0;
    for (let p = 18000; p <= 200000; p += 500) { const y = verokuitti(data, p).yhteensa; expect(y).toBeGreaterThanOrEqual(ed); ed = y; }
  });

  it("uses budget categories that add up to the whole budget", () => {
    const d = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));
    expect(d.paaluokat.reduce((s, x) => s + x.amount, 0)).toBe(d.items.find(i => i.id === "koko").amount);
  });

  it("does not call planned state projects the city's own money", () => {
    const d = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));
    expect(pageHtml(combo(d, "lansirata", "pk"), d, { site: "https://x.fi" })).not.toContain("Rahoittajina voi olla useita kuntia");
    expect(pageHtml(combo(d, "hki-lansimetro", "pk"), d, { site: "https://x.fi" })).toContain("Rahoittajina voi olla useita kuntia");
  });
});

describe("ylityksetHtml", () => {
  const data = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));
  const hankkeet = data.items.filter(i => i.arvio);

  it("links a source for both figures of every project, in both languages", () => {
    expect(hankkeet.length).toBeGreaterThan(0);
    for (const lang of ["fi", "en"]) {
      const html = ylityksetHtml(data, { site: "https://x.fi", lang });
      for (const h of hankkeet) for (const k of ["arvio", "toteutunut"]) {
        const url = lahteet(h.id)?.[k]?.url;
        expect(url, `${h.id} ${k}`).toMatch(/^https:\/\//);
        expect(html).toContain(`href="${esc(url)}"`);
      }
    }
  });
});

describe("empty news list", () => {
  const o = { site: "https://x.fi", yksikot: [], aihe: "", alue: "", auki: true };
  it("offers 'show all' only when a filter is on", () => {
    expect(uutisetHtml([], o)).not.toContain("Näytä kaikki");
    expect(uutisetHtml([], { ...o, aihe: "energia" })).toContain("Näytä kaikki");
  });

  it("publishes no figure still marked as unchecked, and links the city budgets", () => {
    const d = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));
    for (const i of d.items) expect(`${i.note} ${i.note_en}`, i.id).not.toMatch(/TARKISTA|VERIFY/);
    for (const k of ["hki", "tre", "tku", "oul"]) {
      const url = esc(d.items.find(i => i.id === `${k}-budjetti`).source.docs);
      expect(pageHtml(combo(d, `${k}-budjetti`, "pk"), d, { site: "https://x.fi" })).toContain(url);
    }
  });
});

describe("2026 statutory values and live comparisons", () => {
  const data = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));
  it.each([[22000,2781],[32600,4795],[40100,7064],[52100,11054],[60000,14016],[150000,47766]])(
    "uses the statutory state tax for %i before deductions", (pay, tax) => {
      expect(Math.round(stateTax(pay))).toBe(tax);
    });
  it("applies the daily allowance threshold to all eligible wages", () => {
    expect(verokuitti(data, 17254.99).maksut).toBe(Math.round(17254.99 * .0819));
    expect(verokuitti(data, 17255).maksut).toBe(Math.round(17255 * .0907));
  });
  it("reconciles all classes and the original budget", () => {
    expect(data.paaluokat.reduce((sum, p) => sum + p.amount, 0)).toBe(90829841000);
    expect(data.items.find(i => i.id === "koko").amount).toBe(90829841000);
    expect(data.scopes.tuleva.vakiluku).toBe(data.vakiluku);
    for (const i of data.items) {
      expect(i.vakiluku).toBe(data.scopes[i.scope].vakiluku);
      expect(i.source.docs).toMatch(/^https:/);
    }
  });
  it("checks all pairs in cents and all six project differences", () => {
    for (const i of data.items) {
      if (i.vainRekisteri) continue;
      if (i.arvio) expect(data.items.find(x => x.id === i.id + "-ylitys").amount)
        .toBe(Math.abs(i.amount - i.arvio));
      for (const u of data.units) {
        const a = BigInt(i.amount) * 100n, b = BigInt(Math.round(u.cost * 100));
        for (const lang of ["fi","en"]) {
          const c = combo(data,i.id,u.id,null,lang);
          if (a < b) expect(c).toBeNull();
          else {
            expect(c.count).toBe(Number(a/b));
            expect(c.jaa).toBe(Number(a%b)/100);
          }
        }
      }
    }
    expect(data.ylityshistoria.mediaani).toBeCloseTo((1171/714 + 625.6/396.1)/2, 12);
  });
});
