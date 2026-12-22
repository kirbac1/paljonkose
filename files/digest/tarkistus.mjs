/** tarkistus.mjs — the checker. Plain code: opens the source and looks for the amount. */
import { eurot } from "./text.mjs";
import { puhdas } from "./agent.mjs";
import { VIRALLISET } from "./topics.mjs";

/** The official source an address belongs to, or null. Anything else is never opened. */
export function virallinen(url) {
  let u; try { u = new URL(url); } catch { return null; }
  if (u.protocol !== "https:" || u.port || u.username) return null;
  const d = Object.keys(VIRALLISET).find(x => u.hostname === x || u.hostname.endsWith(`.${x}`));
  return d ? VIRALLISET[d] : null;
}

const KATTO = 3_000_000;
async function lueEnintaan(r) {
  if (!r.body?.getReader) return (await r.text()).slice(0, KATTO);
  const l = r.body.getReader(), d = new TextDecoder(); let t = "", n = 0;
  for (;;) { const { done, value } = await l.read(); if (done) break; n += value.length; t += d.decode(value, { stream: true }); if (n > KATTO) { await l.cancel(); break; } }
  return t;
}

export async function lueSivu(url, { haku = fetch } = {}) {
  for (let i = 0; i < 4; i++) {
    if (!virallinen(url)) throw new Error("ei virallinen lähde");
    const r = await haku(url, { redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { "user-agent": "paljonkose.fi digest", accept: "text/html" } });
    if (r.status >= 300 && r.status < 400) { url = new URL(r.headers.get("location"), url).href; continue; }
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    if (!/html/.test(r.headers.get("content-type") || "")) throw new Error("ei verkkosivu");
    const h = await lueEnintaan(r);
    const otsikko = puhdas(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
    const teksti = puhdas(h.replace(/<(script|style|nav|footer|noscript)[\s>][\s\S]*?<\/\1>/gi, " "));
    return { otsikko, teksti, url };
  }
  throw new Error("liikaa uudelleenohjauksia");
}

/** The passage around the amount, or null when the page does not have it. */
export function kohtaSivulta(teksti, summa, sade = 700) {
  if (!eurot(teksti).includes(summa)) return null;
  for (let i = 0; i < teksti.length; i += sade) {
    // cut at whole words, but only where the text really was cut
    let pala = teksti.slice(Math.max(0, i - sade), i + 2 * sade);
    if (i > sade) pala = pala.replace(/^\S*\s/, "");
    if (i + 2 * sade < teksti.length) pala = pala.replace(/\s\S*$/, "");
    if (eurot(pala).includes(summa)) return pala;
  }
  return null;
}
