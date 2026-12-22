/** Pure functions: amounts out of Finnish text, comparisons, draft checks. */

const KERROIN = [
  [/^(miljardi|mrd)/i, 1e9],
  [/^(miljoon|milj|me$|m€|m$)/i, 1e6],
  [/^(tuhat|tuhan|t€)/i, 1e3]
];

const luku = s => Number(s.replace(/[\s\u00a0\u202f]/g, "").replace(",", "."));

/** Every euro amount in the text, in euros. "4,8 miljoonaa euroa" → 4800000. */
export function eurot(teksti) {
  const t = String(teksti ?? "");
  const n = "(\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)(,\\d+)?";
  const re = new RegExp(
    `(?<![\\d,.])${n}[ \\u00a0\\u202f]*(miljardi\\p{L}*|mrd\\.?|miljoon\\p{L}*|milj\\.?|tuhat|tuhan\\p{L}*)?[ \\u00a0\\u202f]*(euro\\p{L}*|€|M€|Me)(?!\\p{L})`,
    "giu");
  const ulos = [];
  for (const m of t.matchAll(re)) {
    const sana = m[3] || (/^m/i.test(m[4]) ? "m€" : "");
    const k = KERROIN.find(([r]) => r.test(sana))?.[1] ?? 1;
    ulos.push(Math.round(luku(m[1] + (m[2] || "")) * k));
  }
  return ulos;
}

/** The comparisons that are easiest to picture: counts of a few dozen beat
 *  both "2" and "833 333". Monthly pay is left out, it reads like the nurse. */
export function vertaa(summa, yksikot, n = 3) {
  if (!(summa > 0)) return [];
  return yksikot
    .filter(u => u.id !== "palkka")
    .map(u => ({ id: u.id, label: u.label, cost: u.cost, count: Math.floor(summa / u.cost) }))
    .filter(v => v.count >= 1)
    .sort((a, b) => Math.abs(Math.log10(a.count) - 1.6) - Math.abs(Math.log10(b.count) - 1.6))
    .slice(0, n);
}

/** What the reader sees: the analyst's picks first, then plain comparisons. */
export function vertailut(j, yksikot, n = 3) {
  if (!(j.summa > 0)) return [];
  const omat = (j.analyysi ?? []).map(a => ({ ...a, count: Math.floor(j.summa / a.cost) })).filter(a => a.count >= 1);
  return [...omat, ...vertaa(j.summa, yksikot, n + omat.length).filter(v => !omat.some(o => o.id === v.id))].slice(0, n);
}

const sanat = s => String(s).toLowerCase().match(/[\p{L}\d]+/gu) ?? [];

/** Longest run of words the draft shares with its source. */
export function pisinLaina(luonnos, lahde) {
  const a = sanat(luonnos), b = sanat(lahde);
  let max = 0, prev = new Array(b.length + 1).fill(0);
  for (const x of a) {
    const cur = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++)
      if (x === b[j - 1]) { cur[j] = prev[j - 1] + 1; if (cur[j] > max) max = cur[j]; }
    prev = cur;
  }
  return max;
}

/**
 * What is wrong with a machine-written draft. An empty list means it may be
 * offered to the editor; it never means it may be published on its own.
 */
export function luonnosViat({ otsikko, tiivistelma, summa }, lahdeteksti) {
  const viat = [];
  if (!otsikko?.trim() || !tiivistelma?.trim()) viat.push("tyhjä teksti");
  if ((otsikko ?? "").length > 120) viat.push("liian pitkä otsikko");
  if ((tiivistelma ?? "").length > 400) viat.push("liian pitkä tiivistelmä");
  const lahteessa = eurot(lahdeteksti);
  if (summa != null && !lahteessa.includes(summa)) viat.push("summa ei ole lähteessä");
  for (const e of eurot(`${otsikko} ${tiivistelma}`))
    if (!lahteessa.includes(e)) viat.push(`luku ${e} ei ole lähteessä`);
  if (pisinLaina(`${otsikko}. ${tiivistelma}`, lahdeteksti) >= 8) viat.push("liian lähellä lähteen sanamuotoa");
  return viat;
}

export const slug = s => String(s).toLowerCase()
  .replace(/[äå]/g, "a").replace(/ö/g, "o")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
