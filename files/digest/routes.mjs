/** routes.mjs — everything the news and database part adds to the server. */
import { observe, dashboard } from "./observe.mjs";
import { letterAdmin } from "./letter-admin.mjs";
import { deliver } from "./letters.mjs";
import express from "express";
import { createHash, timingSafeEqual } from "node:crypto";
import { AIHEET, ALUEET, vainTunnetut } from "./topics.mjs";
import * as sivut from "./pages.mjs";
import { postiValmis, postiraja, vahvistusviesti } from "./mail.mjs";
import { vertailut } from "./text.mjs";
import { RAJAT } from "./malli.mjs";
import { sarjat, paivitaSarjat } from "./talous.mjs";

const teksti = v => (typeof v === "string" ? v : "");
const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]{2,}$/;

/** At most `max` calls per address in the window. In memory: a restart forgives. */
function rajoitin(max, ms) {
  const m = new Map();
  return ip => {
    const t = Date.now();
    if (m.size > 5000) for (const [k, v] of m) if (v.loppu < t) m.delete(k);
    const e = m.get(ip);
    if (!e || e.loppu < t) { m.set(ip, { n: 1, loppu: t + ms }); return true; }
    return ++e.n <= max;
  };
}

const httpUrl = s => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : null; } catch { return null; } };

/** Reads the editor's form. Throws a message the editor can act on. */
export function lomakeJuttu(b) {
  const j = Object.fromEntries(["otsikko", "tiivistelma", "lahde_nimi"].map(k => [k, teksti(b[k]).trim()]));
  if (!j.otsikko || !j.tiivistelma || !j.lahde_nimi) throw new Error("Otsikko, tiivistelmä ja lähteen nimi tarvitaan.");
  if (j.otsikko.length > 120 || j.tiivistelma.length > 400) throw new Error("Otsikko tai tiivistelmä on liian pitkä.");
  j.lahde_url = httpUrl(teksti(b.lahde_url));
  if (!j.lahde_url) throw new Error("Lähteen linkki ei kelpaa.");
  const euro = s => { const x = s.replace(/[\s\u00a0€]/g, ""); if (!/^\d+$/.test(x) || !(Number(x) > 0)) throw new Error(`Summa "${s.trim()}" ei kelpaa. Kirjoita kokonaisluku euroina.`); return Number(x); };
  j.summa = teksti(b.summa).trim() ? euro(teksti(b.summa)) : null;
  j.aihe = vainTunnetut(b.aihe, AIHEET)[0]; j.alue = vainTunnetut(b.alue, ALUEET)[0];
  if (!j.aihe || !j.alue) throw new Error("Valitse aihe ja alue.");
  j.muualla = teksti(b.muualla).split("\n").map(r => r.trim()).filter(Boolean).slice(0, 8).map(r => {
    const [kuka, summa, ...u] = r.split(";").map(x => x.trim()), url = httpUrl(u.join(";"));
    if (!kuka || !summa || !url) throw new Error("Miten muualla: jokaisella rivillä pitää olla kuka; summa; linkki.");
    return { kuka, summa: euro(summa), url };
  });
  return j;
}

export function lisaaReitit(app, { db, data, site, png, laheta, aja, paivitaTalous = () => paivitaSarjat(db) }) {
  const lomake = express.urlencoded({ extended: false, limit: "16kb" });
  const yksikot = () => data().units;
  const auki = () => !!laheta && postiValmis();
  const kuvat = new Map();
  const kuva = (avain, svg) => {
    if (!kuvat.has(avain)) { if (kuvat.size > 200) kuvat.delete(kuvat.keys().next().value); kuvat.set(avain, png(svg)); }
    return kuvat.get(avain);
  };
  const html = (res, h, aika = 60) => res.set("Cache-Control", aika ? `public, max-age=${aika}` : "no-store").type("html").send(h);
  const lahetaKuva = (res, p) => res.set("Cache-Control", "public, max-age=3600").type("png").send(p);

  /* ── news ── */
  app.get("/uutiset/", (req, res) => {
    const aihe = vainTunnetut(req.query.aihe, AIHEET)[0] || "", alue = vainTunnetut(req.query.alue, ALUEET)[0] || "";
    html(res, sivut.uutisetHtml(db.julkaistut({ aihe, alue }), { site, yksikot: yksikot(), aihe, alue, auki: auki() }));
  });
  app.get("/uutiset.xml", (req, res) => res.type("application/rss+xml").send(sivut.syoteXml(db.julkaistut(), site)));
  app.get("/api/uutiset", (req, res) => res.set("Cache-Control", "public, max-age=60").json({ jutut: db.julkaistut({ koko: 3 }).map(j => ({
    id: j.id, otsikko: j.otsikko, summa: j.summa, alue: ALUEET[j.alue], vertailu: vertailut(j, yksikot(), 1).map(v => ({ n: v.count, mita: v.label }))[0] ?? null })) }));

  app.param("juttu", (req, res, next, id) => { req.juttu = db.julkaistuJuttu(id); req.juttu ? next() : res.status(404).type("html").send(sivut.nappiHtml({ site, otsikko: "Uutista ei löydy", teksti: "Se on ehkä poistettu tai linkki on vanhentunut." })); });
  app.get("/uutiset/:juttu/", (req, res) => html(res, sivut.juttuHtml(req.juttu, { site, yksikot: yksikot(), auki: auki() })));
  for (const [nimi, pysty] of [["og", false], ["kuva", true]])
    app.get(`/uutiset/:juttu/${nimi}.png`, (req, res) => {
      const svg = sivut.juttuSvg(req.juttu, yksikot(), pysty);
      lahetaKuva(res, kuva(createHash("sha1").update(svg).digest("hex"), svg));
    });
  app.get("/og-default.png", (req, res) => lahetaKuva(res, kuva("oletus", sivut.oletusSvg())));

  /* ── votes ── */
  const aaniRaja = rajoitin(60, 36e5);
  app.get("/api/aani/:juttu", (req, res) => res.set("Cache-Control", "no-store").json({ aanet: db.aanet(req.juttu.id) }));
  app.post("/api/aani/:juttu", (req, res) => {
    const v = teksti(req.body?.valinta);
    if (!sivut.vaihtoehdot(req.juttu, yksikot()).some(x => x.id === v)) return res.status(400).json({ ok: false });
    if (!aaniRaja(req.ip)) return res.status(429).json({ ok: false });
    db.aanesta(req.juttu.id, v);
    res.json({ ok: true, aanet: db.aanet(req.juttu.id) });
  });

  /* ── database ── */
  const KOKO = 50;
  app.get("/tietokanta/", (req, res) => {
    const hae = teksti(req.query.hae).slice(0, 80), alue = Object.hasOwn({ ...ALUEET, uusimaa: 1 }, teksti(req.query.alue)) ? req.query.alue : "";
    const jarjestys = ["pienin", "uusin"].includes(req.query.jarjestys) ? req.query.jarjestys : "suurin";
    const sivu = Math.min(10_000, Math.max(1, parseInt(req.query.sivu, 10) || 1));
    html(res, sivut.tietokantaHtml(db.haeMenot({ hae, alue, jarjestys, sivu, koko: KOKO }), { site, hae, alue, jarjestys, sivu, koko: KOKO }));
  });
  const KENTAT = ["nimi", "summa", "vuosi", "alue", "aihe", "maksaja", "saaja", "kuvaus", "laatu", "lahde_nimi", "lahde_url", "paivitetty"];
  const kaikki = () => db.haeMenot({ koko: 200_000 }).rivit.map(r => Object.fromEntries(KENTAT.map(k => [k, r[k]])));
  app.get("/tietokanta.json", (req, res) => res.set("Cache-Control", "public, max-age=3600").json(kaikki()));
  app.get("/tietokanta.csv", (req, res) => {
    // a leading = + - @ would run as a formula when the file is opened in Excel
    const c = v => { let s = String(v ?? ""); if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    res.set("Cache-Control", "public, max-age=3600").attachment("paljonkose-tietokanta.csv").type("text/csv; charset=utf-8")
      .send("\ufeff" + [KENTAT, ...kaikki().map(r => KENTAT.map(k => r[k]))].map(r => r.map(c).join(";")).join("\r\n"));
  });

  app.get("/suomi/", (req, res) => {
    html(res, sivut.suomiHtml(sarjat(db), { site }));
    Promise.resolve(paivitaTalous()).catch(() => {});   // at most once a day, and nobody waits for it
  });
  app.get("/tilastot/", (req, res) => html(res, sivut.tilastotHtml(db.tilastot(), { site, yksikot: yksikot() })));

  /* ── subscription ── */
  const tilausRaja = rajoitin(5, 36e5);
  app.get("/tilaa/", (req, res) => html(res, sivut.tilaaHtml({ site, auki: auki() }), 0));
  app.post("/tilaa/", lomake, async (req, res) => {
    const vastaa = (viesti, huono, koodi = 200) => html(res.status(koodi), sivut.tilaaHtml({ site, auki: auki(), viesti, huono }), 0);
    const ok = () => vastaa("Katso sähköpostisi. Avaa viestin linkki, valitse aiheet ja vahvista.");
    if (!auki()) return vastaa("Tilaus ei ole vielä auki.", true, 503);
    if (teksti(req.body?.nettisivu)) return ok();                     // a bot filled the hidden field
    const email = teksti(req.body?.email).trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email)) return vastaa("Tarkista sähköpostiosoite.", true, 400);
    if (!tilausRaja(req.ip)) return vastaa("Liian monta yritystä. Kokeile tunnin kuluttua.", true, 429);
    try {
      const t = db.tilaa(email, vainTunnetut(req.body.aiheet, AIHEET), vainTunnetut(req.body.alueet, ALUEET));
      // Same answer either way, so the form does not reveal who subscribes.
      if (!t.vahvistettu) {
        if (db.postia() >= postiraja()) return vastaa("Tänään ei mahdu enempää tilauksia. Yritä huomenna uudelleen.", true, 503);
        db.kirjaaPosti();
        await laheta({ to: email, ...vahvistusviesti(site, t.avain) });
      }
      ok();
    } catch (e) {
      observe(db,"mail","mailError");
      console.warn("vahvistusviesti:", e.code || e.name, e.responseCode || "");
      // Render our own retry form instead of a proxy-generated gateway page.
      return vastaa("Vahvistusviestin lähetys epäonnistui. Yritä tilausta myöhemmin uudelleen.", true);
    }
  });
  const vanhentunut = res => html(res.status(404), sivut.nappiHtml({ site, otsikko: "Linkki on vanhentunut", teksti: "Tilaa uudelleen, niin saat uuden linkin." }), 0);
  app.get("/tilaa/vahvista/:avain/", (req, res) => {
    const t = db.tilaaja(req.params.avain);
    t ? html(res, sivut.valinnatHtml({ site, tilaaja: t }), 0) : vanhentunut(res);
  });
  app.post("/tilaa/vahvista/:avain/", lomake, (req, res) => {
    const { avain } = req.params, t = db.tilaaja(avain);
    if (!t) return vanhentunut(res);
    if (req.body?.valinnat) db.valitse(avain, vainTunnetut(req.body.aiheet, AIHEET), vainTunnetut(req.body.alueet, ALUEET));
    db.vahvista(avain);
    if(!t.vahvistettu) observe(db,"mail","confirmed");
    html(res, sivut.nappiHtml({ site, ...(t.vahvistettu ? { otsikko: "Valinnat tallennettu", teksti: "Ne ovat voimassa seuraavasta kirjeestä alkaen." }
      : { otsikko: "Tilaus on voimassa", teksti: "Ensimmäinen kirje tulee, kun valitsemistasi aiheista on uutta." }) }), 0);
  });
  app.get("/peru/:avain/", (req, res) => html(res, sivut.nappiHtml({ site, otsikko: "Lopeta tilaus", teksti: "Osoitteesi poistetaan heti.", nappi: "Lopeta tilaus", polku: `/peru/${encodeURIComponent(req.params.avain)}/` }), 0));
  app.post("/peru/:avain/", (req, res) => { db.peru(req.params.avain); html(res, sivut.nappiHtml({ site, otsikko: "Tilaus on lopetettu", teksti: "Osoitteesi on poistettu." }), 0); });
  app.get("/tietosuoja/", (req, res) => html(res, sivut.tietosuojaHtml({ site, yhteys: process.env.CONTACT_EMAIL }), 0));

  /* ── editor. Without ADMIN_PASSWORD these pages do not exist. ── */
  const tiiviste = s => createHash("sha256").update(s).digest(), arvaukset = rajoitin(20, 9e5);
  const portti = (req, res, next) => {
    const oikea = process.env.ADMIN_PASSWORD;
    if (!oikea || oikea.length < 12) return res.status(404).end();
    res.set({ "Cache-Control": "no-store", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
    const [tapa, koodi] = teksti(req.get("authorization")).split(" ");
    const salasana = tapa === "Basic" ? Buffer.from(koodi || "", "base64").toString().split(":").slice(1).join(":") : "";
    if (!timingSafeEqual(tiiviste(salasana), tiiviste(oikea))) {
      if (salasana && !arvaukset(req.ip)) return res.status(429).end();
      return res.status(401).set("WWW-Authenticate", 'Basic realm="Hallinta", charset="UTF-8"').end();
    }
    // The browser adds the password to any form posted here, so another site
    // must not be able to post one.
    if (req.method !== "GET" && req.get("sec-fetch-site") !== "same-origin") {
      let sama = false; try { sama = new URL(req.get("origin")).host === req.get("host"); } catch {}
      if (!sama) return res.status(403).end();
    }
    next();
  };
  const hallinta = (res, viesti, huono) => html(res, sivut.hallintaHtml({ site, ehdotukset: db.ehdotukset(), vinkit: db.vinkit(), julkaistut: db.julkaistut({ koko: 20 }), viesti, huono, postiAuki: auki(), agentit: { avain: !!process.env.ANTHROPIC_API_KEY, kulut: db.kulutus(), rajat: RAJAT(), ajo: db.viimeAjo(), posti: db.postia(), postiraja: postiraja() } }), 0);
  app.use("/hallinta", portti);
  app.use("/hallinta/uutiskirjeet",express.urlencoded({extended:false,limit:"128kb"}));
  app.use("/hallinta",lomake);
  let running=false;
  async function wake(){
    if(running||!auki()) return;
    running=true;
    try { await deliver(db,site,laheta); }
    catch(e){ console.warn("Newsletter worker",e.code||e.name); }
    finally { running=false; }
  }
  app.get("/hallinta/analytiikka/",(req,res)=>html(res,dashboard(db,site,req.query),0));
  letterAdmin(app,{db,site,laheta,auki,wake});
  if(laheta?.tarkista) {
    setInterval(wake,30000).unref();
    void wake();
  }
  app.get("/hallinta/", (req, res) => hallinta(res));
  app.post("/hallinta/aja/", (req, res) => {
    const ajo = db.viimeAjo();
    if (!aja) return hallinta(res.status(503), "Agentteja ei voi ajaa täältä.", true);
    if (ajo && !ajo.loppu && Date.now() - new Date(ajo.alku) < 45 * 6e4) return hallinta(res, "Ajo on jo käynnissä.");
    Promise.resolve(aja()).catch(e => console.warn("agentit:", e.message));
    hallinta(res, "Agentit käynnistyivät. Päivitä sivu muutaman minuutin kuluttua.");
  });
  app.post("/hallinta/uusi/", (req, res) => {
    try { const j = lomakeJuttu(req.body); hallinta(res, db.ehdota(j) ? "Lisätty. Tarkista ja julkaise." : "Samanniminen juttu on jo olemassa.", false); db.merkitseVinkki(j.lahde_url); }
    catch (e) { hallinta(res.status(400), e.message, true); }
  });
  app.post("/hallinta/juttu/:id/", (req, res) => {
    const { id } = req.params, t = req.body?.toiminto;
    if (!db.juttu(id)) return hallinta(res.status(404), "Juttua ei löydy.", true);
    try {
      if (t === "piilota") { db.asetaTila(id, "ehdotus"); return hallinta(res, "Poistettu näkyvistä. Juttu odottaa taas listalla."); }
      if (t === "hylkaa") { db.asetaTila(id, "hylatty"); return hallinta(res, "Hylätty."); }
      const j = lomakeJuttu(req.body);
      db.muokkaa(id, j);
      if (req.body.analyysi) {
        const pidetaan = [req.body.pida ?? []].flat();
        db.asetaAnalyysi(id, db.juttu(id).analyysi.filter(a => pidetaan.includes(a.id)).map(a => ({ ...a, idea: teksti(req.body[`idea_${a.id}`]).trim().slice(0, 120) || a.idea })));
      }
      if (t !== "julkaise") return hallinta(res, "Tallennettu.");
      db.asetaTila(id, "julkaistu");
      // A published amount also becomes a row in the database, so it is there next time.
      if (j.summa && !db.haeMenot({ hae: "", koko: 200_000 }).rivit.some(m => m.lahde_url === j.lahde_url && m.summa === j.summa))
        db.tallennaMeno({ id: `juttu-${id}`, nimi: j.otsikko, summa: j.summa, vuosi: Number(db.juttu(id).pvm.slice(0, 4)), alue: j.alue, aihe: j.aihe, lahde_nimi: j.lahde_nimi, lahde_url: j.lahde_url });
      hallinta(res, "Julkaistu.");
    } catch (e) { hallinta(res.status(400), e.message, true); }
  });
  app.post("/hallinta/vinkki/", (req, res) => { db.merkitseVinkki(teksti(req.body?.url)); hallinta(res, "Vinkki poistettu."); });
}
