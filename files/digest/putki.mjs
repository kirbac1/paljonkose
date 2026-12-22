/**
 * putki.mjs — runs the agents in order: collect, research, check, analyse.
 * Everything ends up waiting for the editor. One run at a time, even if the
 * scheduled task and the button in the editor start together.
 */
import { keraa } from "./agent.mjs";
import { etsiUusia, etsiMuualta } from "./tutkija.mjs";
import { analysoi } from "./analyytikko.mjs";
import { RajaTaynna } from "./malli.mjs";

export async function ajaPutki(db, { syotteet, yksikot, haku = fetch, avain = process.env.ANTHROPIC_API_KEY, rajat, loki = console.log }) {
  const ajo = db.aloitaAjo();
  if (!ajo) { loki("Edellinen ajo on kesken."); return null; }
  const t = { vinkkeja: 0, luonnoksia: 0, vertailuja: 0, analyyseja: 0, virheita: 0, rajat: [] };
  const o = { haku, avain, rajat, loki };
  const vaihe = async (nimi, f) => {
    try { await f(); return true; }
    catch (e) { if (e instanceof RajaTaynna) { if (!t.rajat.includes(e.message)) t.rajat.push(e.message); } else { t.virheita++; loki(`${nimi}: ${e.message}`); } return false; }
  };
  try {
    await vaihe("kerääjä", async () => { const k = await keraa(db, syotteet, o); t.vinkkeja += k.vinkkeja; t.luonnoksia += k.luonnoksia; t.virheita += k.virheita; if (k.raja) throw new RajaTaynna(k.raja); });
    if (avain) {
      await vaihe("tutkija", async () => { const e = await etsiUusia(db, o); t.vinkkeja += e.loytyi; t.luonnoksia += e.luonnoksia; });
      for (const j of db.tekematta("tutkittu")) if (!await vaihe("vertailu", async () => { t.vertailuja += (await etsiMuualta(db, j, o)).length; })) break;
      for (const j of db.tekematta("analysoitu")) if (!await vaihe("analyytikko", async () => { if ((await analysoi(db, j, yksikot, o)).length) t.analyyseja++; })) break;
    }
  } finally { db.paataAjo(ajo, t); }
  return t;
}
