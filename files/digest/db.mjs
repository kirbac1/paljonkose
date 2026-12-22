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

const SKEEMA = `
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
  return kerros(db);
}

function kerros(db) {
  const k = {};
  const q = sql => (k[sql] ??= db.prepare(sql));
  const juttu = r => r && { ...r, muualla: JSON.parse(r.muualla) };

  const api = {
    raw: db,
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
    vahvistetut: () => q("SELECT avain FROM tilaajat WHERE vahvistettu IS NOT NULL").all().map(r => api.tilaaja(r.avain)),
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
        lahde_nimi: i.source?.name || "Lähde merkitsemättä", lahde_url: i.source?.docs || "", laatu: i.status || "kasin" });
    }
    for (const m of siemen.menot) db.tallennaMeno(m);
    for (const j of siemen.jutut) db.ehdota(j);
  });
}
