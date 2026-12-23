import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { totp, stepOf, base32, fromBase32 } from "../digest/signin.mjs";
import express from "express";
import fs from "node:fs";
import { eurot, vertaa, vertailut, pisinLaina, luonnosViat, slug } from "../digest/text.mjs";
import { avaa, alusta, varmuuskopioi } from "../digest/db.mjs";
import { lueRss, luonnostele, keraa } from "../digest/agent.mjs";
import { kysy, hinta } from "../digest/malli.mjs";
import { virallinen, lueSivu, kohtaSivulta } from "../digest/tarkistus.mjs";
import { etsiUusia, etsiMuualta } from "../digest/tutkija.mjs";
import { analysoi } from "../digest/analyytikko.mjs";
import { ajaPutki } from "../digest/putki.mjs";
import { SARJAT, sarjat, tiivis, uskottava, lueJsonStat, paivitaSarjat } from "../digest/talous.mjs";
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
  it("does nothing without a key", async () => expect(await luonnostele(db, { otsikko: "a", kuvaus: "b" }, { avain: "" })).toBeNull());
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
    expect(db.haeMenot({ hae: "RATIKKA osa" }).yht).toBe(3) // two phases and the tram cars;
    expect(db.haeMenot({ hae: "rat%kka" }).yht).toBe(0);
    expect(db.haeMenot({ hae: "' OR 1=1 --" }).yht).toBe(0);
  });
  it("filters by area and sorts", () => {
    const r = db.haeMenot({ alue: "tampere", jarjestys: "pienin" }).rivit;
    expect(r[0].summa).toBe(125000);
    expect(r.every(x => x.alue === "tampere")).toBe(true);
  });
  it("lists only published stories", () => {
    expect(db.ehdotukset()).toHaveLength(siemen.jutut.length);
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
  const SALA = "oikea-salasana-1", OMA = { "sec-fetch-site": "same-origin" };
  beforeEach(async () => {
    Object.assign(process.env, { SMTP_HOST: "h", MAIL_FROM: "a@s.fi", CONTACT_EMAIL: "yhteys@s.fi", ADMIN_PASSWORD: SALA });
    db = await avaa(":memory:"); alusta(db, data, siemen); posti = [];
    const app = express(); app.use(express.json());
    lisaaReitit(app, { db, data: () => data, site: "https://s.fi", png: s => Buffer.from(s), laheta: async m => posti.push(m), paivitaTalous() {} });
    await new Promise(r => { srv = app.listen(0, "127.0.0.1", r); });
    osoite = `http://127.0.0.1:${srv.address().port}`;
  });
  afterEach(() => { srv.closeAllConnections(); srv.close(); db.sulje(); process.env = { ...vanha }; });
  const hae = (p, o) => fetch(osoite + p, o);
  const laheta = (p, b, h = {}) => hae(p, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", ...h }, body: new URLSearchParams(b) });

  const keksi = r => r.headers.getSetCookie().map(c => c.split(";")[0]).filter(c => !c.endsWith("=")).join("; ");
  const laita = (p, b, h) => hae(p, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", ...OMA, ...h }, body: new URLSearchParams(b) });
  /** Goes through the setup page as the editor would. Returns the session and the key in the QR code. */
  const kayttoonotto = async () => {
    const alku = { cookie: keksi(await laita("/hallinta/kirjaudu/", { password: SALA })) };
    const avain = fromBase32((await (await hae("/hallinta/kayttoonotto/", { headers: alku })).text()).match(/<code>([^<]+)/)[1].replaceAll(" ", ""));
    const r = await laita("/hallinta/kayttoonotto/", { username: "Ugur", code: totp(avain, stepOf(Date.now())) }, alku);
    return { avain, alku, auth: { cookie: keksi(r) } };
  };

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
    await laheta("/tilaa/", { email: "eka@x.fi" }); expect(posti.filter(m => m.to === "eka@x.fi")).toHaveLength(1);
    const peru = `/peru/${db.vahvistetut()[0].avain}/`;
    await hae(peru); expect(db.vahvistetut()).toHaveLength(1);
    await laheta(peru, {}); expect(db.vahvistetut()).toHaveLength(0);
  });
  it("tells the editor about a new reader once, without the address", async () => {
    await laheta("/tilaa/", { email: "salainen@x.fi" });
    const polku = posti[0].text.match(/\/tilaa\/vahvista\/[^/]+\//)[0];
    expect(posti).toHaveLength(1);                       // nothing before the reader confirms
    await laheta(polku, new URLSearchParams([["valinnat", "1"], ["aiheet", "kyber"]]));
    await laheta(polku, { valinnat: "1" });              // changing the topics later is not a new reader
    await vi.waitFor(() => expect(posti).toHaveLength(2));
    expect(posti[1].to).toBe("yhteys@s.fi");
    expect(posti[1].text).toContain("Aiheet: Kyberturva"); expect(posti[1].text).toContain("yhteensä: 1");
    expect(JSON.stringify(posti[1])).not.toContain("salainen");
    expect(JSON.stringify(posti[1])).not.toContain(polku);
    expect(db.postia()).toBe(2);                         // counted in the daily limit
  });
  it("confirms the reader even when the note cannot be sent", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await laheta("/tilaa/", { email: "a@x.fi" });
    const polku = posti[0].text.match(/\/tilaa\/vahvista\/[^/]+\//)[0];
    const fail = vi.spyOn(posti, "push").mockImplementationOnce(() => { throw new Error("x"); });
    try {
      expect((await laheta(polku, {})).status).toBe(200);
      expect(db.vahvistetut()).toHaveLength(1);
      await vi.waitFor(() => expect(warn).toHaveBeenCalled());
    } finally { warn.mockRestore(); fail.mockRestore(); }
  });
  it("uses ADMIN_EMAIL when set, and warns about a new admin setup", async () => {
    process.env.ADMIN_EMAIL = "yllapito@s.fi";
    await kayttoonotto();
    await vi.waitFor(() => expect(posti).toHaveLength(1));
    expect(posti[0]).toMatchObject({ to: "yllapito@s.fi", subject: "Hallinnan kirjautuminen otettiin käyttöön" });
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
  it("serves the economy and statistics pages", async () => {
    const h = await (await hae("/suomi/")).text(); expect(h.match(/class="kuvaaja"/g)).toHaveLength(7); expect(h).not.toMatch(/NaN|undefined/);
    const t = await (await hae("/tilastot/")).text(); expect(t).toContain("P2X Solutions Oy"); expect(t).not.toMatch(/NaN|undefined/);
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
  it("shows a retry form after failed delivery and allows a second attempt", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fail = vi.spyOn(posti, "push").mockImplementationOnce(() => { throw new Error("private"); });
    try {
      const response = await laheta("/tilaa/", { email: "retry@example.org" });
      const html = await response.text();
      expect(response.status).toBe(200);
      expect(html).toContain("Vahvistusviestin lähetys epäonnistui");
      expect(html).toContain('action="/tilaa/"');
      expect(html).not.toContain("Katso sähköpostisi");
      expect(db.vahvistetut()).toHaveLength(0);
      await laheta("/tilaa/", { email: "retry@example.org" });
      expect(posti).toHaveLength(1);
    } finally { warn.mockRestore(); fail.mockRestore(); }
  });
  it("closes sign-up when there is no mailbox", async () => {
    delete process.env.SMTP_HOST;
    expect((await laheta("/tilaa/", { email: "a@x.fi" })).status).toBe(503);
  });
  it("protects the editor's pages", async () => {
    expect(await (await hae("/hallinta/")).text()).toContain("Kirjaudu sisään");
    const { auth } = await kayttoonotto();
    expect(await (await hae("/hallinta/", { headers: auth })).text()).toContain("Kirjaudu ulos");
    expect((await laheta("/hallinta/juttu/tampereen-joulutori/", { toiminto: "hylkaa" }, { ...auth, origin: "https://paha.fi" })).status).toBe(403);
    expect(db.juttu("tampereen-joulutori").tila).toBe("ehdotus");
    delete process.env.ADMIN_PASSWORD;
    expect((await hae("/hallinta/", { headers: auth })).status).toBe(404);
  });
  it("needs the user name, the password and a fresh code", async () => {
    const { avain } = await kayttoonotto(), nyt = stepOf(Date.now());
    const oikein = { username: "ugur", password: SALA, code: totp(avain, nyt + 1) };
    const kirjaudu = async b => (await laita("/hallinta/kirjaudu/", { ...oikein, ...b })).status;
    const viestit = [];
    for (const b of [{ username: "joku" }, { password: "vaara" }, { code: "000000" }, { code: "" }, { code: totp(avain, nyt - 5) }, { code: totp(avain, nyt) }]) {
      const r = await laita("/hallinta/kirjaudu/", { ...oikein, ...b });
      expect(r.status, JSON.stringify(b)).toBe(401); viestit.push((await r.text()).match(/role="alert">([^<]+)/)[1]);
    }
    expect(new Set(viestit).size).toBe(1);          // the answer does not say which one was wrong
    expect(await kirjaudu({})).toBe(303);
    expect(await kirjaudu({})).toBe(401);            // the same code does not work twice
  });
  it("has no way around the code", async () => {
    const salasanalla = { authorization: "Basic " + btoa(`u:${SALA}`) };
    expect(await (await hae("/hallinta/", { headers: salasanalla })).text()).not.toContain("Kirjaudu ulos");
    const { alku } = await kayttoonotto();
    expect(await (await hae("/hallinta/", { headers: salasanalla })).text()).not.toContain("Kirjaudu ulos");
    expect((await laita("/hallinta/uusi/", {}, salasanalla)).status).toBe(401);
    for (const h of [alku, {}]) expect((await hae("/hallinta/kayttoonotto/", { headers: h, redirect: "manual" })).status).toBe(303);
    expect((await laita("/hallinta/kayttoonotto/", { username: "toinen", code: "1" }, alku)).headers.get("location")).toBe("/hallinta/");
  });
  it("does not open the setup without the password, or with a forged pass", async () => {
    expect((await laita("/hallinta/kirjaudu/", { password: "vaara" })).status).toBe(401);
    const vaara = { cookie: `__Host-hallinta-alku=${Date.now() + 9e5}.aa.bb` };
    expect((await hae("/hallinta/kayttoonotto/", { headers: vaara, redirect: "manual" })).status).toBe(303);
  });
  it("starts over when the password changes, and stores no readable key", async () => {
    const { avain, auth } = await kayttoonotto();
    const rivi = JSON.stringify(db.raw.prepare("SELECT * FROM admin_account").get());
    expect(rivi).not.toContain(base32(avain)); expect(rivi).not.toContain(avain.toString("base64"));
    process.env.ADMIN_PASSWORD = "aivan-uusi-salasana";
    const h = await (await hae("/hallinta/", { headers: auth })).text();
    expect(h).toContain("ensimmäisellä kerralla"); expect(h).not.toContain("Kirjaudu ulos");
  });
  it("counts codes as RFC 6238 does", () => {
    const k = Buffer.from("12345678901234567890");
    for (const [s, koodi] of [[59, "287082"], [1111111109, "081804"], [1234567890, "005924"], [20000000000, "353130"]]) expect(totp(k, stepOf(s * 1000))).toBe(koodi);
    expect(fromBase32(base32(k))).toEqual(k);
  });
  it("publishes from the editor and remembers the amount in the database", async () => {
    const h = { ...(await kayttoonotto()).auth, origin: osoite }, n = db.menojaYhteensa();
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

describe("the agents after the collector", () => {
  let db; beforeEach(async () => { db = await avaa(":memory:"); alusta(db, data, siemen); for (const j of db.ehdotukset()) db.asetaTila(j.id, "hylatty"); });
  afterEach(() => db.sulje());
  const API = "https://api.anthropic.com/v1/messages", O = { avain: "k", loki() {} };
  const usage = { input_tokens: 1000, output_tokens: 100 };
  const vastaus = (teksti, osoitteet = []) => new Response(JSON.stringify({ stop_reason: "end_turn", usage, content: [
    { type: "web_search_tool_result", content: osoitteet.map(url => ({ type: "web_search_result", url })) }, { type: "text", text: teksti }] }));
  const sivu = t => new Response(`<html><title>x</title><h1>Uusi silta</h1><p>${t}</p></html>`, { headers: { "content-type": "text/html" } });
  const uusi = o => db.juttu(db.ehdota(juttu({ otsikko: "Kaupunki osti penkkejä", ...o })));

  it("opens official https sites only, also after a redirect", async () => {
    expect(virallinen("https://www.tampere.fi/a").alue).toBe("tampere");
    for (const u of ["http://tampere.fi/", "https://tampere.fi.paha.com/", "https://pahatampere.fi/", "https://127.0.0.1/", "https://tampere.fi:8080/", "roska"]) expect(virallinen(u)).toBeNull();
    const haku = vi.fn(async () => new Response(null, { status: 302, headers: { location: "http://169.254.169.254/" } }));
    await expect(lueSivu("https://tampere.fi/a", { haku })).rejects.toThrow(/virallinen/);
    expect(haku).toHaveBeenCalledTimes(1);
  });
  it("finds the passage that has the amount", () => {
    const t = "alku ".repeat(900) + "Silta maksaa 2,5 miljoonaa euroa. " + "loppu ".repeat(900);
    expect(kohtaSivulta(t, 2500000)).toContain("Silta maksaa"); expect(kohtaSivulta(t, 2500000).length).toBeLessThan(2200);
    expect(kohtaSivulta(t, 3000000)).toBeNull();
  });
  it("keeps a find only when the page itself has the amount and the search gave the address", async () => {
    const a = "https://www.tampere.fi/silta", b = "https://www.turku.fi/x", c = "https://www.hel.fi/keksitty";
    const haku = async (u, o) => {
      if (u === a) return sivu("Kaupunki rakentaa sillan. Hinta on 2,5 miljoonaa euroa."); if (u === b) return sivu("Ei summaa."); if (u !== API) throw new Error("ei saa avata " + u);
      return JSON.parse(o.body).tools ? vastaus(`<vastaus>[{"url":"${a}","summa":2500000},{"url":"${b}","summa":9000000},{"url":"${c}","summa":1}]</vastaus>`, [a, b])
        : vastaus(JSON.stringify({ otsikko: "Tampereelle silta", tiivistelma: "Se maksaa 2,5 miljoonaa euroa.", summa: 2500000, aihe: "raha", alue: "tampere" }));
    };
    expect(await etsiUusia(db, { ...O, haku })).toEqual({ loytyi: 1, luonnoksia: 1, hylatty: 2 });
    expect(db.ehdotukset()[0]).toMatchObject({ summa: 2500000, lahde_url: a, alue: "tampere", tekija: "agentti" });
    expect(db.julkaistut()).toEqual([]);
  });
  it("keeps a comparison only when the page names the payer and the amount", async () => {
    const j = uusi(), a = "https://www.turku.fi/p", b = "https://www.ouka.fi/p";
    const haku = async u => u === a ? sivu("Turun kaupunki maksoi 90 000 euroa") : u === b ? sivu("Vantaalla se maksoi 80 000 euroa")
      : vastaus(`<vastaus>[{"kuka":"Turun kaupunki","summa":90000,"url":"${a}"},{"kuka":"Oulu","summa":80000,"url":"${b}"}]</vastaus>`, [a, b]);
    await etsiMuualta(db, j, { ...O, haku });
    expect(db.juttu(j.id).muualla).toEqual([{ kuka: "Turun kaupunki", summa: 90000, url: a }]);
    db.asetaMuualla(j.id, []); expect(db.juttu(j.id).muualla).toHaveLength(1);
  });
  it("lets the analyst pick, but counts itself and refuses numbers in the text", async () => {
    const j = uusi(), haku = async () => vastaus('[{"id":"hoit","idea":"Lisää käsiä kotihoitoon"},{"id":"lapsi","idea":"Tukea 83 perheelle"},{"id":"olematon","idea":"x"},{"id":"opp","idea":"Pienempiä ryhmiä"}]');
    await analysoi(db, j, data.units, { ...O, haku });
    const v = vertailut(db.juttu(j.id), data.units, 3);
    expect(v.slice(0, 2).map(x => [x.id, x.count, x.idea])).toEqual([["hoit", 2, "Lisää käsiä kotihoitoon"], ["opp", 10, "Pienempiä ryhmiä"]]);
    expect(v).toHaveLength(3); expect(new Set(v.map(x => x.id)).size).toBe(3);
  });
  it("stops at the daily and the monthly limit, before spending", async () => {
    const haku = vi.fn(async () => vastaus("{}")), k = rajat => kysy(db, { ...O, tyo: "luonnos", malli: "claude-haiku-5-5", ohje: "", viesti: "", haku, rajat });
    await k({ kuukausi: 5, paiva: { luonnos: 1 } });
    await expect(k({ kuukausi: 5, paiva: { luonnos: 1 } })).rejects.toThrow(/päivän/);
    db.kirjaaKutsu("x", "m", 5);
    await expect(k({ kuukausi: 5, paiva: { luonnos: 9 } })).rejects.toThrow(/kuukauden/);
    expect(haku).toHaveBeenCalledTimes(1);
  });
  it("counts the cost, and keeps the booking when the answer is lost", async () => {
    expect(hinta("claude-sonnet-5-6", { input_tokens: 1e6, output_tokens: 1e5, server_tool_use: { web_search_requests: 3 } })).toBeCloseTo(3.03);
    expect(hinta("uusi-malli", { input_tokens: 1e6 })).toBe(4);
    await expect(kysy(db, { ...O, tyo: "etsinta", malli: "claude-sonnet-5-6", ohje: "", viesti: "", haut: 1, sivustot: ["tampere.fi"], haku: async () => { throw new Error("poikki"); } })).rejects.toThrow("poikki");
    expect(db.kulutus().kuukausi).toBeCloseTo(0.3);
  });
  it("leaves out a site that blocks the search and continues a paused answer", async () => {
    const rungot = [], haku = async (u, o) => { const b = JSON.parse(o.body); rungot.push(b);
      return rungot.length === 1 ? new Response("domains not accessible: ['hel.fi']", { status: 400 }) : rungot.length === 2 ? new Response(JSON.stringify({ stop_reason: "pause_turn", usage, content: [{ type: "text", text: "a" }] })) : vastaus("b"); };
    expect((await kysy(db, { ...O, tyo: "etsinta", malli: "claude-sonnet-5-6", ohje: "", viesti: "", haut: 1, sivustot: ["hel.fi", "tampere.fi"], haku })).teksti).toBe("ab");
    expect(rungot[1].tools[0].allowed_domains).toEqual(["tampere.fi"]); expect(rungot[2].messages).toHaveLength(2);
  });
  it("runs once at a time, and without a key only collects", async () => {
    const haku = vi.fn(async () => { throw new Error("alhaalla"); }), o = { syotteet: [{ nimi: "a", url: "u" }], yksikot: data.units, haku, loki() {} };
    const kesken = db.aloitaAjo(); expect(await ajaPutki(db, { ...o, avain: "" })).toBeNull(); db.paataAjo(kesken, {});
    expect(await ajaPutki(db, { ...o, avain: "" })).toMatchObject({ virheita: 1 }); expect(haku).toHaveBeenCalledTimes(1);
    expect(db.viimeAjo().loppu).toBeTruthy();
  });
  it("sends no more letters than the mail service allows, the longest wait first", async () => {
    for (const e of ["a@x.fi", "b@x.fi", "c@x.fi"]) db.vahvista(db.tilaa(e, [], []).avain);
    db.raw.exec("UPDATE tilaajat SET vahvistettu='2020-01-01'"); uusi(); db.asetaTila(db.ehdotukset()[0].id, "julkaistu");
    const saajat = [], o = { site: "https://s.fi", yksikot: data.units, laheta: async m => saajat.push(m.to), raja: 4 };
    expect(await lahetaKooste(db, { ...o, nyt: new Date(Date.now() + 1000) })).toMatchObject({ lahetetty: 2, huomiselle: 1 });
    expect(await lahetaKooste(db, { ...o, nyt: new Date(Date.now() + 864e5) })).toMatchObject({ lahetetty: 1 });
    expect(saajat).toEqual(["a@x.fi", "b@x.fi", "c@x.fi"]);
  });
  it("upgrades a database made before the agents", async () => {
    const { DatabaseSync } = await import("node:sqlite"), f = `${(await import("node:os")).tmpdir()}/vanha-${process.pid}.db`;
    const v = new DatabaseSync(f); v.exec("CREATE TABLE jutut (id TEXT PRIMARY KEY, otsikko TEXT NOT NULL, tiivistelma TEXT NOT NULL, summa REAL, alue TEXT NOT NULL, aihe TEXT NOT NULL, lahde_nimi TEXT NOT NULL, lahde_url TEXT NOT NULL, pvm TEXT NOT NULL, muualla TEXT NOT NULL DEFAULT '[]', tekija TEXT NOT NULL DEFAULT 'kasin', tila TEXT NOT NULL DEFAULT 'ehdotus', luotu TEXT NOT NULL, julkaistu TEXT); INSERT INTO jutut (id,otsikko,tiivistelma,alue,aihe,lahde_nimi,lahde_url,pvm,luotu) VALUES ('a','b','c','valtio','raha','l','u','2026-12-22','x')"); v.close();
    for (let i = 0; i < 2; i++) { const u = await avaa(f); expect(u.juttu("a").analyysi).toEqual([]); u.sulje(); }
    for (const p of ["", "-wal", "-shm"]) fs.rmSync(f + p, { force: true });
  });
});

it("makes a backup that opens, once a day, and drops the oldest", async () => {
  const kansio = fs.mkdtempSync(`${(await import("node:os")).tmpdir()}/kopio-`), db = await avaa(":memory:"); alusta(db, data, siemen); db.tilaa("a@x.fi", [], []);
  for (const pvm of ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-22"]) varmuuskopioi(db, { kansio, pida: 2, pvm });
  expect(fs.readdirSync(kansio)).toEqual(["paljonkose-2026-12-21.db", "paljonkose-2026-12-22.db"]);
  const k = await avaa(`${kansio}/paljonkose-2026-12-22.db`); expect(k.menojaYhteensa()).toBe(db.menojaYhteensa()); expect(k.tilaa("a@x.fi", [], []).avain).toBeTruthy();
  k.sulje(); db.sulje(); fs.rmSync(kansio, { recursive: true });
});

describe("the economy page", () => {
  const stat = p => ({ id: ["geo", "time"], size: [1, p.length], value: Object.fromEntries(p.map(([, x], i) => [i, x])), dimension: { time: { category: { index: Object.fromEntries(p.map(([v], i) => [v, i])) } } } });
  it("has 21 years in every series, and sentences that match the figures", () => {
    for (const s of SARJAT) expect(s.arvot, s.id).toHaveLength(21);
    const s = { ...SARJAT[0], pisteet: SARJAT[0].arvot.map((x, i) => [2005 + i, x]) };
    expect(tiivis(s)).toBe("Vuonna 2025 luku oli 9,7 %, koko jakson korkein. Vuonna 2005 se oli 8,4 %.");
  });
  it("takes newer figures from Eurostat but not odd ones", async () => {
    const db = await avaa(":memory:"), t = SARJAT[0].arvot.map((x, i) => [2005 + i, x]);
    const haku = async u => ({ ok: true, json: async () => (u.includes("lfsa_urgan") ? stat([...t, [2026, 10.1]]) : stat([[2005, 1]])) });
    expect(await paivitaSarjat(db, { haku, loki() {}, pakota: true })).toBe(1);
    const s = sarjat(db); expect(s[0].pisteet.at(-1)).toEqual([2026, 10.1]); expect(s[1].pisteet).toHaveLength(21);
    expect(uskottava(SARJAT[0], t.map(([v, x]) => [v, x * 10]))).toBe(false);
    expect(() => lueJsonStat({ id: ["age", "time"], size: [2, 3] })).toThrow();
    db.sulje();
  });
});
