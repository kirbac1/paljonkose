import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import express from "express";
import fs from "node:fs";
import { eurot, vertaa, pisinLaina, luonnosViat, slug } from "../digest/text.mjs";
import { avaa, alusta } from "../digest/db.mjs";
import { lueRss, luonnostele, keraa } from "../digest/agent.mjs";
import { lahetaKooste, koosteviesti } from "../digest/mail.mjs";
import { lisaaReitit, lomakeJuttu } from "../digest/routes.mjs";
import { lueCsv, rahaluku, tuo } from "../db-import.mjs";

const data = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url)));
const siemen = JSON.parse(fs.readFileSync(new URL("../digest/seed.json", import.meta.url)));
const juttu = (o = {}) => ({ otsikko: "Kaupunki osti penkkejä", tiivistelma: "Hinta oli 125 000 euroa.", summa: 125000,
  alue: "tampere", aihe: "raha", lahde_nimi: "Lähde", lahde_url: "https://example.fi/a", ...o });

describe("eurot", () => {
  it.each([
    ["Sopimus on 125 000 euroa vuodessa", [125000]],
    ["lähes 4,8 miljoonaa euroa työllistämiseen", [4800000]],
    ["1,1 miljardin euron paketti", [1100000000]],
    ["Hinta 10 M€ ja 5 Me", [10000000, 5000000]],
    ["1\u00a0097 miljoonaa euroa", [1097000000]],
    ["maksaa 12,50 euroa", [13]],
    ["Vuonna 2026 kävi 500 000 ihmistä", []],
    ["yli 25 prosenttia", []]
  ])("%s", (t, tulos) => expect(eurot(t)).toEqual(tulos));
});

describe("vertaa", () => {
  it("gives whole counts that match the division", () => {
    for (const s of [5000, 125000, 1097000000]) {
      const v = vertaa(s, data.units);
      expect(v.length).toBeGreaterThan(0);
      for (const x of v) expect(x.count).toBe(Math.floor(s / x.cost));
    }
  });
  it("is empty without an amount or when nothing fits", () => {
    expect(vertaa(null, data.units)).toEqual([]);
    expect(vertaa(10, data.units)).toEqual([]);
  });
});

describe("draft checks", () => {
  const lahde = "Kaupunki myönsi yhdistykselle 50 000 euroa avustusta nuorten iltatoiminnan järjestämiseen ensi vuonna";
  it("accepts a draft in its own words with the source's figure", () =>
    expect(luonnosViat({ otsikko: "Nuorten iltoihin tukea", tiivistelma: "Tuki on 50 000 euroa.", summa: 50000 }, lahde)).toEqual([]));
  it("rejects an invented amount, in the field or in the text", () => {
    expect(luonnosViat({ otsikko: "a", tiivistelma: "b", summa: 60000 }, lahde)).toContain("summa ei ole lähteessä");
    expect(luonnosViat({ otsikko: "a", tiivistelma: "Tuki on 5 miljoonaa euroa.", summa: null }, lahde)).toHaveLength(1);
  });
  it("rejects copied sentences", () => {
    expect(pisinLaina(lahde, lahde)).toBe(12);
    expect(luonnosViat({ otsikko: "Uutinen", tiivistelma: lahde, summa: null }, lahde)).toContain("liian lähellä lähteen sanamuotoa");
  });
  it("makes clean ids", () => expect(slug("Älä & Öljy: 5 %!")).toBe("ala-oljy-5"));
});

const RSS = (nimi, kuvaus = "", pvm = new Date().toUTCString()) => `<rss><channel><item><title><![CDATA[${nimi}]]></title>
<link>https://x.fi/${slug(nimi)}?mtm_source=rss&amp;id=2</link><description>${kuvaus}</description><pubDate>${pvm}</pubDate></item></channel></rss>`;

describe("agent", () => {
  let db; beforeEach(async () => { db = await avaa(":memory:"); }); afterEach(() => db.sulje());
  const ok = b => ({ ok: true, text: async () => b, json: async () => b });
  const malli = l => ({ content: [{ type: "text", text: "```json\n" + JSON.stringify(l) + "\n```" }] });

  it("reads RSS, decodes text and drops tracking parameters", () => {
    const [i] = lueRss(RSS("A & B", "Tuki &amp;amp; raha &#228;"));
    expect(i).toMatchObject({ otsikko: "A & B", url: "https://x.fi/a-b?id=2" });
    expect(i.kuvaus).toContain("ä");
  });
  it("ignores links that are not web addresses", () =>
    expect(lueRss("<item><title>x</title><link>javascript:alert(1)</link></item>")).toEqual([]));

  it("never sends a link-only source to the model", async () => {
    const haku = vi.fn(async () => ok(RSS("Kaupunki maksaa 90 000 euroa")));
    const s = [{ nimi: "Yle", url: "u", aihe: "raha", alue: "valtio", vainRaha: true, vainVinkki: true }];
    expect(await keraa(db, s, { haku, avain: "k", loki() {} })).toMatchObject({ vinkkeja: 1, luonnoksia: 0 });
    expect(haku).toHaveBeenCalledTimes(1);
    expect(db.vinkit()[0].summa).toBe(90000);
    expect((await keraa(db, s, { haku, avain: "k", loki() {} })).vinkkeja).toBe(0);
  });
  it("turns an open source into a proposal, never a published story", async () => {
    const haku = async u => ok(String(u).includes("anthropic") ? malli({ otsikko: "Tukea tulossa", tiivistelma: "Tuki on 90 000 euroa.", summa: 90000, aihe: "keksitty", alue: "tampere" }) : RSS("Kaupunki maksaa 90 000 euroa"));
    await keraa(db, [{ nimi: "Kaupunki", url: "u", aihe: "raha", alue: "valtio" }], { haku, avain: "k", loki() {} });
    expect(db.ehdotukset()).toHaveLength(1);
    expect(db.ehdotukset()[0]).toMatchObject({ aihe: "raha", alue: "tampere", tekija: "agentti" });
    expect(db.julkaistut()).toEqual([]);
  });
  it("keeps going when one feed is down, and skips old and moneyless items", async () => {
    const haku = async u => { if (u === "rikki") throw new Error("alhaalla"); return ok(RSS("Ei rahaa") + RSS("Vanha 5 000 euroa", "", "Mon, 01 Jan 2024 10:00:00 GMT")); };
    const s = ["rikki", "ehja"].map(url => ({ nimi: url, url, aihe: "raha", alue: "valtio", vainRaha: true }));
    expect(await keraa(db, s, { haku, avain: "", loki() {} })).toMatchObject({ vinkkeja: 0, virheita: 1 });
  });
  it("does nothing without a key", async () => expect(await luonnostele({ otsikko: "a", kuvaus: "b" }, { avain: "" })).toBeNull());
});

describe("database", () => {
  let db; beforeEach(async () => { db = await avaa(":memory:"); alusta(db, data, siemen); }); afterEach(() => db.sulje());
  it("starts from the site's own figures and can be started again", () => {
    const n = db.menojaYhteensa();
    expect(n).toBeGreaterThan(25);
    expect(db.haeMenot({ hae: "tarkista" }).yht).toBe(0);
    db.asetaTila("tampereen-joulutori", "julkaistu");
    alusta(db, data, siemen);
    expect(db.menojaYhteensa()).toBe(n);
    expect(db.julkaistut()).toHaveLength(1);
  });
  it("searches several words, and treats % as a plain character", () => {
    expect(db.haeMenot({ hae: "RATIKKA osa" }).yht).toBe(2);
    expect(db.haeMenot({ hae: "rat%kka" }).yht).toBe(0);
    expect(db.haeMenot({ hae: "' OR 1=1 --" }).yht).toBe(0);
  });
  it("filters by area and sorts", () => {
    const r = db.haeMenot({ alue: "tampere", jarjestys: "pienin" }).rivit;
    expect(r[0].summa).toBe(125000);
    expect(r.every(x => x.alue === "tampere")).toBe(true);
  });
  it("lists only published stories", () => {
    expect(db.ehdotukset()).toHaveLength(3);
    expect(db.julkaistuJuttu("tampereen-joulutori")).toBeFalsy();
  });
});

describe("CSV import", () => {
  it.each([["1 234,50", 1234.5], ["1.234,50", 1234.5], ["1,234.50", 1234.5], ["-20", -20], ["1000", 1000], ["12,5 €", 12.5]])("%s", (s, n) => expect(rahaluku(s)).toBe(n));
  it("adds up per supplier and year, credit notes included, and can be repeated", async () => {
    const db = await avaa(":memory:");
    const rivit = lueCsv('\ufeffToimittaja;Summa;Päivä\r\n"Oy ""A""; Ab";100,10;1.2.2025\r\n"Oy ""A""; Ab";-0,10;2.2.2025\r\nB;5;2024-01-01\r\nC;viisi;2024\r\n');
    const o = { saaja: "Toimittaja", summa: "Summa", pvm: "Päivä", alue: "tampere", lahde: "Testi" };
    expect(tuo(db, rivit, o)).toEqual({ tallennettu: 2, ohitettu: 1 });
    tuo(db, rivit, o);
    expect(db.haeMenot({}).rivit.map(r => [r.saaja, r.vuosi, r.summa])).toEqual([['Oy "A"; Ab', 2025, 100], ["B", 2024, 5]]);
    expect(() => tuo(db, rivit, { ...o, summa: "Hinta" })).toThrow(/Toimittaja/);
    db.sulje();
  });
});

describe("daily letter", () => {
  let db; beforeEach(async () => { db = await avaa(":memory:"); }); afterEach(() => db.sulje());
  const tilaaja = (e, aiheet = [], alueet = [], vahvista = true) => { const { avain } = db.tilaa(e, aiheet, alueet); if (vahvista) db.vahvista(avain); return avain; };
  const julkaise = o => { const id = db.ehdota(juttu(o)); db.asetaTila(id, "julkaistu"); return id; };
  const viive = () => new Promise(r => setTimeout(r, 5));

  it("sends only to confirmed readers, by topic and area, and only once", async () => {
    tilaaja("kaikki@x.fi"); tilaaja("kyber@x.fi", ["kyber"]); tilaaja("turku@x.fi", [], ["turku"]); tilaaja("ei@x.fi", [], [], false);
    await viive(); julkaise({}); await viive();
    const saajat = [], aja = () => lahetaKooste(db, { site: "https://s.fi", yksikot: data.units, laheta: async m => saajat.push(m.to), loki() {} });
    expect(await aja()).toMatchObject({ lahetetty: 1, eiUutta: 2 });
    expect(saajat).toEqual(["kaikki@x.fi"]);
    expect((await aja()).lahetetty).toBe(0);
  });
  it("tries again next time when sending fails", async () => {
    tilaaja("a@x.fi"); await viive(); julkaise({}); await viive();
    const o = { site: "https://s.fi", yksikot: data.units, loki() {} };
    expect(await lahetaKooste(db, { ...o, laheta: async () => { throw new Error("smtp"); } })).toMatchObject({ virheita: 1 });
    expect(await lahetaKooste(db, { ...o, laheta: async () => {} })).toMatchObject({ lahetetty: 1 });
  });
  it("escapes content and carries a one-click unsubscribe", () => {
    const m = koosteviesti("https://s.fi", [{ ...juttu({ otsikko: "<b>x</b>" }), id: "a" }], data.units, "AVAIN");
    expect(m.html).not.toContain("<b>x</b>");
    expect(m.headers["List-Unsubscribe"]).toBe("<https://s.fi/peru/AVAIN/>");
  });
});

describe("pages over HTTP", () => {
  let db, srv, osoite, posti; const vanha = { ...process.env };
  const SALA = "oikea-salasana-1", auth = { authorization: "Basic " + Buffer.from(`u:${SALA}`).toString("base64") };
  beforeEach(async () => {
    Object.assign(process.env, { SMTP_HOST: "h", MAIL_FROM: "a@s.fi", CONTACT_EMAIL: "yhteys@s.fi", ADMIN_PASSWORD: SALA });
    db = await avaa(":memory:"); alusta(db, data, siemen); posti = [];
    const app = express(); app.use(express.json());
    lisaaReitit(app, { db, data: () => data, site: "https://s.fi", png: s => Buffer.from(s), laheta: async m => posti.push(m) });
    await new Promise(r => { srv = app.listen(0, "127.0.0.1", r); });
    osoite = `http://127.0.0.1:${srv.address().port}`;
  });
  afterEach(() => { srv.closeAllConnections(); srv.close(); db.sulje(); process.env = { ...vanha }; });
  const hae = (p, o) => fetch(osoite + p, o);
  const laheta = (p, b, h = {}) => hae(p, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", ...h }, body: new URLSearchParams(b) });

  it("hides a story, its images and its vote until it is published", async () => {
    for (const p of ["/uutiset/tampereen-joulutori/", "/uutiset/tampereen-joulutori/og.png", "/api/aani/tampereen-joulutori"]) expect((await hae(p)).status).toBe(404);
    db.asetaTila("tampereen-joulutori", "julkaistu");
    const h = await (await hae("/uutiset/tampereen-joulutori/")).text();
    expect(h).toContain("https://www.tamperelainen.fi/paikalliset/9437651");
    expect(h).toContain('og:image" content="https://s.fi/uutiset/tampereen-joulutori/og.png');
  });
  it("counts votes only for real options", async () => {
    db.asetaTila("tampereen-joulutori", "julkaistu");
    const v = valinta => hae("/api/aani/tampereen-joulutori", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ valinta }) });
    expect((await v("keksitty")).status).toBe(400);
    expect((await (await v("sama")).json()).aanet).toEqual({ sama: 1 });
  });
  it("needs a second step to subscribe, and to unsubscribe", async () => {
    await laheta("/tilaa/", { email: "Eka@X.fi", aiheet: "kyber" });
    expect(posti).toHaveLength(1);
    const polku = posti[0].text.match(/\/tilaa\/vahvista\/[^/]+\//)[0];
    await hae(polku); expect(db.vahvistetut()).toHaveLength(0);
    await laheta(polku, {}); expect(db.vahvistetut()[0]).toMatchObject({ email: "eka@x.fi", aiheet: ["kyber"] });
    await laheta("/tilaa/", { email: "eka@x.fi" }); expect(posti).toHaveLength(1);
    const peru = `/peru/${db.vahvistetut()[0].avain}/`;
    await hae(peru); expect(db.vahvistetut()).toHaveLength(1);
    await laheta(peru, {}); expect(db.vahvistetut()).toHaveLength(0);
  });
  it("asks only for the email first, and for the topics after the link", async () => {
    db.asetaTila("tampereen-joulutori", "julkaistu");
    for (const p of ["/uutiset/", "/uutiset/tampereen-joulutori/", "/tilaa/"]) {
      const h = await (await hae(p)).text();
      expect(h).toContain('name="email"'); expect(h).not.toContain('name="aiheet"');
    }
    await laheta("/tilaa/", { email: "b@x.fi" });
    const polku = posti[0].text.match(/\/tilaa\/vahvista\/[^/]+\//)[0];
    expect(await (await hae(polku)).text()).toContain('name="aiheet"');
    const b = new URLSearchParams([["valinnat", "1"], ["aiheet", "kyber"], ["aiheet", "raha"], ["alueet", "turku"], ["aiheet", "keksitty"]]);
    await laheta(polku, b);
    expect(db.vahvistetut()[0]).toMatchObject({ aiheet: ["kyber", "raha"], alueet: ["turku"] });
    expect(await (await hae(polku)).text()).toMatch(/value="kyber" checked/);
    await laheta(polku, { valinnat: "1" }); expect(db.vahvistetut()[0].aiheet).toEqual([]);
    expect((await hae("/tilaa/vahvista/olematon/")).status).toBe(404);
  });
  it("shows no email box while sign-up is closed", async () => {
    delete process.env.SMTP_HOST;
    const h = await (await hae("/uutiset/")).text();
    expect(h).not.toContain('name="email"'); expect(h).toContain("avautuu pian");
  });
  it("turns away bad addresses, bots and floods", async () => {
    expect((await laheta("/tilaa/", { email: "a@b" })).status).toBe(400);
    expect((await laheta("/tilaa/", { email: "a@b.fi, c@d.fi" })).status).toBe(400);
    await laheta("/tilaa/", { email: "bot@x.fi", nettisivu: "x" }); expect(posti).toHaveLength(0);
    for (let i = 0; i < 5; i++) await laheta("/tilaa/", { email: `a${i}@x.fi` });
    expect((await laheta("/tilaa/", { email: "a9@x.fi" })).status).toBe(429);
  });
  it("closes sign-up when there is no mailbox", async () => {
    delete process.env.SMTP_HOST;
    expect((await laheta("/tilaa/", { email: "a@x.fi" })).status).toBe(503);
  });
  it("protects the editor's pages", async () => {
    expect((await hae("/hallinta/")).status).toBe(401);
    expect((await hae("/hallinta/", { headers: { authorization: "Basic " + btoa("u:vaara") } })).status).toBe(401);
    expect((await hae("/hallinta/", { headers: auth })).status).toBe(200);
    expect((await laheta("/hallinta/juttu/tampereen-joulutori/", { toiminto: "hylkaa" }, { ...auth, origin: "https://paha.fi" })).status).toBe(403);
    expect(db.juttu("tampereen-joulutori").tila).toBe("ehdotus");
    delete process.env.ADMIN_PASSWORD;
    expect((await hae("/hallinta/", { headers: auth })).status).toBe(404);
  });
  it("publishes from the editor and remembers the amount in the database", async () => {
    const h = { ...auth, origin: osoite }, n = db.menojaYhteensa();
    const j = { otsikko: "Uusi puisto", tiivistelma: "Maksoi paljon.", summa: "2 500 000", aihe: "raha", alue: "turku", lahde_nimi: "Turku", lahde_url: "https://turku.fi/x", muualla: "Oulu; 1 000 000; https://ouka.fi/y" };
    await laheta("/hallinta/uusi/", j, h);
    const id = db.ehdotukset().find(x => x.otsikko === "Uusi puisto").id;
    await laheta(`/hallinta/juttu/${id}/`, { ...j, toiminto: "julkaise" }, h);
    expect(db.julkaistut()[0]).toMatchObject({ id, summa: 2500000, muualla: [{ kuka: "Oulu", summa: 1000000 }] });
    expect(db.menojaYhteensa()).toBe(n + 1);
  });
  it("tells the editor what is wrong with a form", () => {
    const b = { otsikko: "a", tiivistelma: "b", lahde_nimi: "c", lahde_url: "https://d.fi", aihe: "raha", alue: "turku" };
    expect(lomakeJuttu(b).summa).toBeNull();
    expect(() => lomakeJuttu({ ...b, summa: "1,5 milj" })).toThrow(/Summa/);
    expect(() => lomakeJuttu({ ...b, lahde_url: "javascript:alert(1)" })).toThrow(/linkki/);
    expect(() => lomakeJuttu({ ...b, muualla: "Oulu 5" })).toThrow(/Miten muualla/);
  });
  it("escapes the search word and guards spreadsheet formulas", async () => {
    expect(await (await hae("/tietokanta/?hae=" + encodeURIComponent('"><script>x'))).text()).not.toContain("<script>x");
    db.tallennaMeno({ nimi: "=cmd()", summa: 1, lahde_nimi: "x" });
    expect(await (await hae("/tietokanta.csv")).text()).toContain("'=cmd()");
  });
});
