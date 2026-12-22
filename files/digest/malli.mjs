/**
 * malli.mjs — the only place that calls the AI, so the limits cannot be skipped.
 *
 * Every call is written to the database with its cost. The monthly limit here
 * is a first brake; the hard one is the spend limit of the key's own workspace
 * in the Claude Console.
 */
export const MALLIT = (e = process.env) => ({ pieni: e.DIGEST_MODEL || "claude-haiku-5-5", iso: e.ANALYST_MODEL || "claude-sonnet-5-6" });

/** USD per million tokens [in, out], platform.claude.com/docs pricing, read 22.12.2026.
 *  An unknown model is counted at the dearest price here. */
const HINNAT = { "claude-haiku-5-5": [0.1, 0.5], "claude-sonnet-5-6": [2, 10], "claude-opus-5-6": [4, 20] };
const HAKU_USD = 0.01;

const luku = (v, oletus) => (v !== undefined && v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : oletus);
/** Calls per day for each job, and dollars per month for all of them. */
export const RAJAT = (e = process.env) => ({
  kuukausi: luku(e.AGENT_MONTHLY_USD, 10),
  paiva: { luonnos: luku(e.AGENT_DAILY_DRAFTS, 20), etsinta: luku(e.AGENT_DAILY_SEARCHES, 1), vertailu: luku(e.AGENT_DAILY_COMPARISONS, 3), analyysi: luku(e.AGENT_DAILY_ANALYSES, 10) }
});

export class RajaTaynna extends Error {}

export function hinta(malli, u = {}) {
  let [sis, ulos] = HINNAT[malli] ?? HINNAT["claude-opus-5-6"];
  const sisaan = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) * 1.25;
  if (malli === "claude-haiku-5-5" && sisaan > 100_000) { sis *= 5; ulos *= 5; }
  return (sisaan * sis + (u.output_tokens || 0) * ulos) / 1e6 + (u.server_tool_use?.web_search_requests || 0) * HAKU_USD;
}

/**
 * One question to the model. `haut` > 0 lets it search the web, at most that
 * many times and only on `sivustot`. Returns the text and the addresses the
 * search really gave, so an invented address can be told apart.
 */
export async function kysy(db, { tyo, malli, ohje, viesti, maxTokens = 1500, haut = 0, sivustot = [], avain = process.env.ANTHROPIC_API_KEY, haku = fetch, rajat = RAJAT() }) {
  const kulut = db.kulutus();
  if ((kulut.tanaan[tyo] || 0) >= (rajat.paiva[tyo] ?? 0)) throw new RajaTaynna(`päivän raja täynnä: ${tyo}`);
  const varaus = haut ? 0.3 : hinta(malli, { input_tokens: 10_000, output_tokens: maxTokens });
  if (kulut.kuukausi + varaus > rajat.kuukausi) throw new RajaTaynna("kuukauden raja täynnä");
  // Booked before the call: if the answer is lost, the money still counts.
  const id = db.kirjaaKutsu(tyo, malli, varaus);

  const viestit = [{ role: "user", content: viesti }], osoitteet = new Set();
  let teksti = "", summa = 0, sallitut = [...sivustot], uusittu = false;
  for (let kierros = 0; kierros < 4; kierros++) {
    const r = await haku("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: AbortSignal.timeout(haut ? 180_000 : 60_000),
      headers: { "content-type": "application/json", "x-api-key": avain, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: malli, max_tokens: maxTokens, system: ohje, messages: viestit,
        ...(haut ? { tools: [{ type: "web_search_20250305", name: "web_search", max_uses: haut, allowed_domains: sallitut,
          user_location: { type: "approximate", country: "FI", timezone: "Europe/Helsinki" } }] } : {}) })
    });
    if (!r.ok) {
      const virhe = String(await r.text().catch(() => "")).slice(0, 2000);
      // A site that blocks the search makes the whole request fail. Leave it out and try once more.
      const jaljella = sallitut.filter(s => !virhe.includes(s));
      if (r.status === 400 && haut && !uusittu && jaljella.length && jaljella.length < sallitut.length) { sallitut = jaljella; uusittu = true; kierros--; continue; }
      db.paataKutsu(id, summa);
      throw new Error(`mallin vastaus ${r.status}`);
    }
    const v = await r.json();
    summa += hinta(malli, v.usage);
    for (const c of v.content ?? []) {
      if (c.type === "text") teksti += c.text;
      if (c.type === "web_search_tool_result" && Array.isArray(c.content)) for (const t of c.content) if (t.url) osoitteet.add(t.url);
    }
    if (v.stop_reason !== "pause_turn") break;
    viestit.push({ role: "assistant", content: v.content });
  }
  db.paataKutsu(id, summa);
  return { teksti, osoitteet };
}

/** The JSON in an answer: inside <vastaus> when asked for, otherwise the outermost object. */
export function jsonista(teksti) {
  const t = [...String(teksti).matchAll(/<vastaus>([\s\S]*?)<\/vastaus>/g)].at(-1)?.[1] ?? String(teksti);
  const a = t.search(/[[{]/), b = Math.max(t.lastIndexOf("]"), t.lastIndexOf("}"));
  if (a < 0 || b < a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}
