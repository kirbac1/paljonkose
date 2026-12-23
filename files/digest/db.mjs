/**
 * db.mjs — the database: public spending, stories, tips, votes, subscribers.
 *
 * SQLite through Node's own node:sqlite, so there is nothing to install and
 * the whole database is one file. It lives OUTSIDE the release and outside
 * the web root (default ~/paljonkose-data): a deploy must not wipe it, and
 * the subscriber list must never be reachable over the web.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { slug } from "./text.mjs";
import { lahteet } from "../lahteet.mjs";

const SKEEMA = `
CREATE TABLE IF NOT EXISTS admin_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS admin_account (
 id INTEGER PRIMARY KEY CHECK (id=1), username TEXT NOT NULL, secret TEXT NOT NULL, last_step INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS daily_mail (
 reader INTEGER PRIMARY KEY REFERENCES tilaajat(id) ON DELETE CASCADE, day TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS letters (
 id TEXT PRIMARY KEY, subject TEXT NOT NULL, body TEXT NOT NULL, topic TEXT NOT NULL,
 area TEXT NOT NULL, due INTEGER, created INTEGER NOT NULL, state TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS deliveries (
 letter TEXT NOT NULL, reader TEXT NOT NULL, state TEXT NOT NULL, stamp INTEGER,
 PRIMARY KEY(letter,reader));
CREATE INDEX IF NOT EXISTS delivery_status ON deliveries(letter,state);
CREATE TABLE IF NOT EXISTS observations (
 day TEXT, category TEXT, metric TEXT, n INTEGER NOT NULL, ms INTEGER NOT NULL,
 PRIMARY KEY(day,category,metric));
CREATE TABLE IF NOT EXISTS menot (
  id TEXT PRIMARY KEY, nimi TEXT NOT NULL, summa REAL NOT NULL, vuosi INTEGER,
  alue TEXT NOT NULL, aihe TEXT NOT NULL DEFAULT 'raha',
  maksaja TEXT NOT NULL DEFAULT '', saaja TEXT NOT NULL DEFAULT '', kuvaus TEXT NOT NULL DEFAULT '',
  lahde_nimi TEXT NOT NULL, lahde_url TEXT NOT NULL DEFAULT '',
  laatu TEXT NOT NULL DEFAULT 'kasin', haku TEXT NOT NULL, paivitetty TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS menot_alue ON menot(alue, summa);
CREATE INDEX IF NOT EXISTS menot_summa ON menot(summa);
CREATE TABLE IF NOT EXISTS jutut (
  id TEXT PRIMARY KEY, otsikko TEXT NOT NULL, tiivistelma TEXT NOT NULL, summa REAL,
  alue TEXT NOT NULL, aihe TEXT NOT NULL, lahde_nimi TEXT NOT NULL, lahde_url TEXT NOT NULL,
  pvm TEXT NOT NULL, muualla TEXT NOT NULL DEFAULT '[]', tekija TEXT NOT NULL DEFAULT 'kasin',
  tila TEXT NOT NULL DEFAULT 'ehdotus', luotu TEXT NOT NULL, julkaistu TEXT);
CREATE INDEX IF NOT EXISTS jutut_julkaistu ON jutut(tila, julkaistu);
CREATE TABLE IF NOT EXISTS vinkit (
  url TEXT PRIMARY KEY, otsikko TEXT NOT NULL, summa REAL, alue TEXT, aihe TEXT,
  lahde_nimi TEXT NOT NULL, pvm TEXT, haettu TEXT NOT NULL, kasitelty INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS aanet (
  juttu TEXT NOT NULL, valinta TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (juttu, valinta));
CREATE TABLE IF NOT EXISTS tilaajat (
  id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, avain TEXT NOT NULL UNIQUE,
  aiheet TEXT NOT NULL, alueet TEXT NOT NULL, luotu TEXT NOT NULL, vahvistettu TEXT, lahetetty TEXT);
CREATE TABLE IF NOT EXISTS kutsut (id INTEGER PRIMARY KEY, aika TEXT NOT NULL, tyo TEXT NOT NULL, malli TEXT NOT NULL, usd REAL NOT NULL);
CREATE INDEX IF NOT EXISTS kutsut_aika ON kutsut(aika);
CREATE TABLE IF NOT EXISTS ajot (id INTEGER PRIMARY KEY, alku TEXT NOT NULL, loppu TEXT, tulos TEXT);
CREATE TABLE IF NOT EXISTS sarjat (id TEXT PRIMARY KEY, pisteet TEXT NOT NULL, haettu TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS posti (paiva TEXT PRIMARY KEY, n INTEGER NOT NULL);
`;

export const datakansio = () => process.env.DATA_DIR || path.join(os.homedir(), "paljonkose-data");
const nyt = () => new Date().toISOString();
const hakusana = o => [o.nimi, o.saaja, o.maksaja, o.kuvaus].filter(Boolean).join(" ").toLowerCase();

export async function avaa(tiedosto) {
  const { DatabaseSync } = await import("node:sqlite");
  if (!tiedosto) {
    fs.mkdirSync(datakansio(), { recursive: true, mode: 0o700 });
    tiedosto = path.join(datakansio(), "paljonkose.db");
  }
  const db = new DatabaseSync(tiedosto);
  if (tiedosto !== ":memory:") { try { fs.chmodSync(tiedosto, 0o600); } catch {} }
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
  db.exec(SKEEMA);
  const on = new Set(db.prepare("PRAGMA table_info(jutut)").all().map(c => c.name));
  for (const [c, t] of [["analyysi", "TEXT NOT NULL DEFAULT '[]'"], ["tutkittu", "TEXT"], ["analysoitu", "TEXT"]])
    if (!on.has(c)) db.exec(`ALTER TABLE jutut ADD COLUMN ${c} ${t}`);
  return kerros(db);
}

/** One whole copy a day beside the database, the newest `pida` kept. */
export function varmuuskopioi(db, { kansio = path.join(datakansio(), "varmuuskopiot"), pida = 14, pvm = nyt().slice(0, 10) } = {}) {
  fs.mkdirSync(kansio, { recursive: true, mode: 0o700 });
  const f = path.join(kansio, `paljonkose-${pvm}.db`);
  if (!fs.existsSync(f)) {
    fs.rmSync(`${f}.tmp`, { force: true });
    db.raw.prepare("VACUUM INTO ?").run(`${f}.tmp`);
    fs.chmodSync(`${f}.tmp`, 0o600); fs.renameSync(`${f}.tmp`, f);
  }
  for (const x of fs.readdirSync(kansio).filter(n => /^paljonkose-[\d-]+\.db$/.test(n)).sort().slice(0, -pida)) fs.rmSync(path.join(kansio, x));
  return f;
}

function kerros(db) {
  const k = {};
  const q = sql => (k[sql] ??= db.prepare(sql));
  const juttu = r => r && { ...r, muualla: JSON.parse(r.muualla), analyysi: JSON.parse(r.analyysi) };

  const api = {
    raw: db,
    claimDay: (id, day) => q(`INSERT INTO daily_mail VALUES(?,?)
      ON CONFLICT(reader) DO UPDATE SET day=excluded.day WHERE daily_mail.day<excluded.day`).run(id,day).changes>0,
    releaseDay: (id,day) => q("DELETE FROM daily_mail WHERE reader=? AND day=?").run(id,day),
    sulje: () => db.close(),
    eraajo(f) {
      db.exec("BEGIN");
      try { const v = f(); db.exec("COMMIT"); return v; }
      catch (e) { db.exec("ROLLBACK"); throw e; }
    },

    /* ── spending ── */
    tallennaMeno(m) {
      if (!m.nimi || !(Number(m.summa) > 0) || !m.lahde_nimi) throw new Error("meno vaatii nimen, summan ja lähteen");
      const r = { id: m.id || slug(`${m.nimi}-${m.saaja || ""}-${m.vuosi || ""}`), nimi: m.nimi, summa: Number(m.summa),
        vuosi: m.vuosi ?? null, alue: m.alue || "valtio", aihe: m.aihe || "raha", maksaja: m.maksaja || "",
        saaja: m.saaja || "", kuvaus: m.kuvaus || "", lahde_nimi: m.lahde_nimi, lahde_url: m.lahde_url || "",
        laatu: m.laatu || "kasin", haku: hakusana(m), paivitetty: nyt() };
      q(`INSERT INTO menot (id,nimi,summa,vuosi,alue,aihe,maksaja,saaja,kuvaus,lahde_nimi,lahde_url,laatu,haku,paivitetty)
         VALUES (:id,:nimi,:summa,:vuosi,:alue,:aihe,:maksaja,:saaja,:kuvaus,:lahde_nimi,:lahde_url,:laatu,:haku,:paivitetty)
         ON CONFLICT(id) DO UPDATE SET nimi=:nimi,summa=:summa,vuosi=:vuosi,alue=:alue,aihe=:aihe,maksaja=:maksaja,
           saaja=:saaja,kuvaus=:kuvaus,lahde_nimi=:lahde_nimi,lahde_url=:lahde_url,laatu=:laatu,haku=:haku,paivitetty=:paivitetty`).run(r);
      return r.id;
    },
    haeMenot({ hae = "", alue = "", jarjestys = "suurin", sivu = 1, koko = 50 } = {}) {
      const ehdot = [], p = {};
      String(hae).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6).forEach((s, i) => {
        ehdot.push(`haku LIKE :h${i} ESCAPE '\\'`);
        p[`h${i}`] = `%${s.replace(/[\\%_]/g, "\\$&")}%`;
      });
      if (alue) { ehdot.push("alue = :alue"); p.alue = alue; }
      const missa = ehdot.length ? `WHERE ${ehdot.join(" AND ")}` : "";
      const jarj = { suurin: "summa DESC", pienin: "summa ASC", uusin: "vuosi DESC, summa DESC" }[jarjestys] || "summa DESC";
      const yht = db.prepare(`SELECT count(*) n FROM menot ${missa}`).get(p).n;
      const rivit = db.prepare(`SELECT * FROM menot ${missa} ORDER BY ${jarj}, id LIMIT ${koko | 0} OFFSET ${(Math.max(1, sivu | 0) - 1) * (koko | 0)}`).all(p);
      return { yht, rivit };
    },
    menojaYhteensa: () => q("SELECT count(*) n FROM menot").get().n,

    /* ── stories ── */
    ehdota(j) {
      const pvm = (j.pvm || nyt()).slice(0, 10);
      let id = j.id || `${pvm}-${slug(j.otsikko)}`;
      if (q("SELECT 1 FROM jutut WHERE id=?").get(id)) return null;
      q(`INSERT INTO jutut (id,otsikko,tiivistelma,summa,alue,aihe,lahde_nimi,lahde_url,pvm,muualla,tekija,luotu)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).run(id, j.otsikko, j.tiivistelma, j.summa ?? null, j.alue, j.aihe,
        j.lahde_nimi, j.lahde_url, pvm, JSON.stringify(j.muualla ?? []), j.tekija || "kasin", nyt());
      return id;
    },
    muokkaa(id, j) {
      q(`UPDATE jutut SET otsikko=?,tiivistelma=?,summa=?,alue=?,aihe=?,lahde_nimi=?,lahde_url=?,muualla=? WHERE id=?`)
        .run(j.otsikko, j.tiivistelma, j.summa ?? null, j.alue, j.aihe, j.lahde_nimi, j.lahde_url, JSON.stringify(j.muualla ?? []), id);
    },
    asetaTila(id, tila) {
      q(`UPDATE jutut SET tila=?, julkaistu=CASE WHEN ?='julkaistu' THEN coalesce(julkaistu, ?) ELSE julkaistu END WHERE id=?`)
        .run(tila, tila, nyt(), id);
    },
    /** Proposals with an amount that a later agent has not looked at yet. */
    tekematta: sarake => { if (!["tutkittu", "analysoitu"].includes(sarake)) throw new Error(sarake);
      return q(`SELECT * FROM jutut WHERE tila='ehdotus' AND summa > 0 AND ${sarake} IS NULL ORDER BY luotu DESC LIMIT 10`).all().map(juttu); },
    /** Never overwrites what the editor has already written by hand. */
    asetaMuualla: (id, l) => q("UPDATE jutut SET muualla=CASE WHEN muualla='[]' THEN ? ELSE muualla END, tutkittu=? WHERE id=?").run(JSON.stringify(l), nyt(), id),
    asetaAnalyysi: (id, l) => q("UPDATE jutut SET analyysi=?, analysoitu=? WHERE id=?").run(JSON.stringify(l), nyt(), id),
    tunnettuLahde: url => !!(q("SELECT 1 FROM jutut WHERE lahde_url=?").get(url) || q("SELECT 1 FROM vinkit WHERE url=?").get(url) || q("SELECT 1 FROM menot WHERE lahde_url=?").get(url)),

    /* ── agent runs and their cost ── */
    kirjaaKutsu: (tyo, malli, usd) => Number(q("INSERT INTO kutsut (aika,tyo,malli,usd) VALUES (?,?,?,?)").run(nyt(), tyo, malli, usd).lastInsertRowid),
    paataKutsu: (id, usd) => q("UPDATE kutsut SET usd=? WHERE id=?").run(usd, id),
    kulutus(hetki = nyt()) {
      return { kuukausi: q("SELECT coalesce(sum(usd),0) s FROM kutsut WHERE aika >= ?").get(hetki.slice(0, 7)).s,
        tanaan: Object.fromEntries(q("SELECT tyo, count(*) n FROM kutsut WHERE aika >= ? GROUP BY tyo").all(hetki.slice(0, 10)).map(r => [r.tyo, r.n])) };
    },
    /** One statement, so two processes cannot both start. A run that died is forgotten after 45 minutes. */
    aloitaAjo() {
      const r = q("INSERT INTO ajot (alku) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM ajot WHERE loppu IS NULL AND alku > ?)")
        .run(nyt(), new Date(Date.now() - 45 * 6e4).toISOString());
      return r.changes ? Number(r.lastInsertRowid) : null;
    },
    paataAjo: (id, tulos) => q("UPDATE ajot SET loppu=?, tulos=? WHERE id=?").run(nyt(), JSON.stringify(tulos), id),
    viimeAjo: () => { const r = q("SELECT * FROM ajot ORDER BY id DESC LIMIT 1").get(); return r && { ...r, tulos: r.tulos ? JSON.parse(r.tulos) : null }; },

    /* ── messages sent today ── */
    postia: (hetki = nyt()) => q("SELECT n FROM posti WHERE paiva=?").get(hetki.slice(0, 10))?.n ?? 0,
    kirjaaPosti: (hetki = nyt()) => q("INSERT INTO posti VALUES (?,1) ON CONFLICT DO UPDATE SET n=n+1").run(hetki.slice(0, 10)),

    /* ── economy series ── */
    sarja: id => q("SELECT * FROM sarjat WHERE id=?").get(id),
    tallennaSarja: (id, p) => q("INSERT INTO sarjat VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET pisteet=excluded.pisteet, haettu=excluded.haettu").run(id, JSON.stringify(p), nyt()),

    /* ── statistics ── */
    tilastot() {
      return { suurimmat: q("SELECT * FROM menot ORDER BY summa DESC LIMIT 10").all(),
        saajat: q("SELECT saaja, sum(summa) summa, count(*) n FROM menot WHERE saaja<>'' GROUP BY saaja ORDER BY summa DESC LIMIT 10").all(),
        alueet: q("SELECT alue, count(*) n FROM menot GROUP BY alue ORDER BY n DESC").all(),
        aanet: q("SELECT a.valinta, sum(a.n) n FROM aanet a JOIN jutut j ON j.id=a.juttu WHERE j.tila='julkaistu' GROUP BY a.valinta ORDER BY n DESC LIMIT 10").all() };
    },
    juttu: id => juttu(q("SELECT * FROM jutut WHERE id=?").get(id)),
    julkaistuJuttu: id => juttu(q("SELECT * FROM jutut WHERE id=? AND tila='julkaistu'").get(id)),
    ehdotukset: () => q("SELECT * FROM jutut WHERE tila='ehdotus' ORDER BY luotu DESC").all().map(juttu),
    julkaistut({ aihe = "", alue = "", koko = 30, jalkeen = "" } = {}) {
      return q(`SELECT * FROM jutut WHERE tila='julkaistu' AND (?='' OR aihe=?) AND (?='' OR alue=?) AND julkaistu > ?
                ORDER BY julkaistu DESC LIMIT ?`).all(aihe, aihe, alue, alue, jalkeen, koko).map(juttu);
    },

    /* ── tips from the feeds ── */
    lisaaVinkki(v) {
      return q(`INSERT OR IGNORE INTO vinkit (url,otsikko,summa,alue,aihe,lahde_nimi,pvm,haettu) VALUES (?,?,?,?,?,?,?,?)`)
        .run(v.url, v.otsikko, v.summa ?? null, v.alue, v.aihe, v.lahde_nimi, v.pvm ?? null, nyt()).changes > 0;
    },
    vinkit: () => q("SELECT * FROM vinkit WHERE kasitelty=0 ORDER BY summa IS NULL, pvm DESC LIMIT 40").all(),
    merkitseVinkki: url => q("UPDATE vinkit SET kasitelty=1 WHERE url=?").run(url),

    /* ── votes ── */
    aanesta: (j, v) => q("INSERT INTO aanet VALUES (?,?,1) ON CONFLICT DO UPDATE SET n=n+1").run(j, v),
    aanet: j => Object.fromEntries(q("SELECT valinta,n FROM aanet WHERE juttu=?").all(j).map(r => [r.valinta, r.n])),

    /* ── subscribers ── */
    tilaa(email, aiheet, alueet) {
      const vanha = q("SELECT * FROM tilaajat WHERE email=?").get(email);
      if (vanha) {
        // Preferences of a confirmed reader only change through their own link.
        if (!vanha.vahvistettu)
          q("UPDATE tilaajat SET aiheet=?, alueet=? WHERE id=?").run(JSON.stringify(aiheet), JSON.stringify(alueet), vanha.id);
        return { avain: vanha.avain, vahvistettu: !!vanha.vahvistettu };
      }
      const avain = randomBytes(24).toString("base64url");
      q("INSERT INTO tilaajat (email,avain,aiheet,alueet,luotu) VALUES (?,?,?,?,?)")
        .run(email, avain, JSON.stringify(aiheet), JSON.stringify(alueet), nyt());
      return { avain, vahvistettu: false };
    },
    tilaaja(avain) {
      const t = q("SELECT * FROM tilaajat WHERE avain=?").get(avain);
      return t && { ...t, aiheet: JSON.parse(t.aiheet), alueet: JSON.parse(t.alueet) };
    },
    valitse: (avain, aiheet, alueet) => q("UPDATE tilaajat SET aiheet=?, alueet=? WHERE avain=?").run(JSON.stringify(aiheet), JSON.stringify(alueet), avain),
    vahvista: avain => q("UPDATE tilaajat SET vahvistettu=coalesce(vahvistettu,?) WHERE avain=?").run(nyt(), avain).changes > 0,
    peru: avain => q("DELETE FROM tilaajat WHERE avain=?").run(avain).changes > 0,
    vahvistetut: () => q("SELECT avain FROM tilaajat WHERE vahvistettu IS NOT NULL ORDER BY coalesce(lahetetty, vahvistettu)").all().map(r => api.tilaaja(r.avain)),
    merkitseLahetetty: (id, hetki) => q("UPDATE tilaajat SET lahetetty=? WHERE id=?").run(hetki, id),
    /** Unconfirmed addresses are not kept: nobody agreed to be on the list. */
    siivoa: () => q("DELETE FROM tilaajat WHERE vahvistettu IS NULL AND luotu < ?")
      .run(new Date(Date.now() - 7 * 864e5).toISOString()).changes
  };
  return api;
}

/** Copies the figures the site already has, and the first proposals, into the database. */
export function alusta(db, data, siemen) {
  db.eraajo(() => {
    for (const i of data.items) {
      // derived rows (the overrun part of a project) would count the same money twice
      if (i.vainRekisteri || i.johdettu || i.id.endsWith("-ylitys") || !(i.amount > 0)) continue;
      // the site's own reminder that a figure has not been checked yet
      if (/TARKISTA/.test(i.note || "")) continue;
      const alue = i.scope === "tuleva" ? "valtio" : i.scope;
      db.tallennaMeno({ id: `sivu-${i.id}`, nimi: i.label, summa: i.amount, alue, kuvaus: i.note,
        maksaja: alue === "valtio" ? "Valtio" : data.scopes?.[alue]?.label || alue,
        vuosi: Number(i.id.match(/27$/) ? 2027 : null) || null,
        lahde_nimi: i.source?.name || "Lähde merkitsemättä", lahde_url: i.source?.docs || lahteet(i.id)?.toteutunut.url || "", laatu: i.status || "kasin" });
    }
    for (const m of siemen.menot) db.tallennaMeno(m);
    for (const j of siemen.jutut) db.ehdota(j);
  });
}
