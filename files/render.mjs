import { graphic } from "./social.mjs";
import { divideEuros, parseEuros, perPerson } from "./money.mjs";
import { t as T, paths as P, DEFAULT_LANG } from "./i18n-ui.mjs";
import { ASUKAS_EN } from "./i18n-data.mjs";
import { lahteet } from "./lahteet.mjs";
import { laskeVero, VERO_2026 } from "./vero.mjs";

/* Language-specific label. A missing translation falls back to Finnish —
   a visible Finnish word is better than a blank spot. */
const L  = (o, lang) => (lang === "en" && o.label_en) ? o.label_en : o.label;
const N  = (o, lang) => (lang === "en" && o.note_en  != null) ? o.note_en : (o.note || "");
const fmtL = (n, lang) => new Intl.NumberFormat(T(lang).locale).format(n);
const eurL = (a, lang) => a >= 1e9
  ? (a / 1e9).toLocaleString(T(lang).locale, { maximumFractionDigits: 1 }) + (lang === "en" ? " bn €" : " mrd €")
  : (a / 1e6).toLocaleString(T(lang).locale, { maximumFractionDigits: 0 }) + (lang === "en" ? " M€" : " M€");
const sourceLink = src => src?.docs
  ? `<a href="${esc(src.docs)}">${esc(src.name)}</a>` : esc(src?.name || "");
const base = (lang) => P(lang).root;

/**
 * render.mjs — shared rendering.
 * Both build-pages.mjs (static) and server.mjs (dynamic) use this,
 * so a pre-rendered page and one built on the fly are always identical.
 */

export const fmt = n => new Intl.NumberFormat("fi-FI").format(n);

export const eur = a => a >= 1e9
  ? (a / 1e9).toLocaleString("fi-FI", { maximumFractionDigits: 1 }) + " mrd €"
  : (a / 1e6).toLocaleString("fi-FI", { maximumFractionDigits: 0 }) + " M€";

export const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const STATUS = {
  rajapinta: "haettu rajapinnasta",
  kasin:     "julkaistu luku",
  arvio:     "oma suuruusluokka-arvio",
  varaluku:  "varaluku",
  muokattu:  "lukijan muuttama"
};

/** Links to the documents behind a project's estimate and final cost, or "". */
const lahdeLinkit = (id, tr) => {
  const l = lahteet(id);
  const a = x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nimi)}</a>`;
  if (!l) return "";
  return `${esc(tr.colEstimate)}: ${a(l.arvio)} · ${esc(tr.colActual)}: ${a(l.toteutunut)}`;
};

/** State money, whether already in the budget or only planned ("tuleva"). */
const kokoMaa = item => item.scope === "valtio" || item.scope === "tuleva";

/** Computes one combination. cost may be the reader's own value. */
const ASUKAS = {
  valtio:   "jokaista suomalaista",
  tuleva:   "jokaista suomalaista",
  helsinki: "jokaista helsinkiläistä",
  tampere:  "jokaista tamperelaista",
  turku:    "jokaista turkulaista",
  oulu:     "jokaista oululaista",
  uusimaa: "jokaista uusimaalaista"
};

export function combo(data, itemId, unitId, cost = null, lang = DEFAULT_LANG) {
  const item = data.items.find(i => i.id === itemId);
  const unit = data.units.find(u => u.id === unitId);
  if (!item || !unit) return null;
  // a comparison item added to the register isn't a budget expense — no page of its own
  if (item.vainRekisteri) return null;

  const usedCost = parseEuros(cost) ?? unit.cost;
  const edited   = Math.abs(usedCost - unit.cost) > 0.001;
  const { count, remainder } = divideEuros(item.amount, usedCost);
  if (count < 1) return null;

  return {
    item, unit,
    cost: usedCost,
    edited,
    count,
    jaa: remainder,
    vakiluku: item.vakiluku ?? data.vakiluku,
    lang,
    asukas: lang === "en"
      ? (ASUKAS_EN[item.scope] || "every resident")
      : (ASUKAS[item.scope] || "jokaista asukasta"),
    per: perPerson(item.amount / (item.vakiluku ?? data.vakiluku), T(lang).locale),
    tuleva: !!item.tuleva,
    /* Comparison within the same decision. Here the money really was
       fungible: the projects compete for the same funding. This is a
       more honest comparison than fighter jet vs. daycare center. */
    kilpailijat: item.paatos
      ? data.items
          .filter(x => x.paatos === item.paatos && x.id !== item.id)
          .map(x => ({ id:x.id, label:x.label, label_en:x.label_en, amount:x.amount,
                       kerta: x.amount ? item.amount / x.amount : null }))
          .sort((a,b) => b.amount - a.amount)
      : [],
    ennuste: (item.tuleva && data.ylityshistoria)
      ? {
          kerroin: data.ylityshistoria.mediaani,
          otos:    data.ylityshistoria.otos,
          hinta:   item.amount * data.ylityshistoria.mediaani,
          maara:   Math.floor((item.amount * data.ylityshistoria.mediaani) / usedCost)
        }
      : null,
    slug: `${item.id}-${unit.id}` + (edited ? `-${usedCost}` : ""),
    title: `${eurL(item.amount, lang)} = ${fmtL(count, lang)} ${L(unit, lang)}`
  };
}

/* ── share image ──────────────────────────────────────────────────────── */

export const ogSvg = c => graphic(c);

export function pageHtml(c, data, { site, also = [], ogUrl = null }) {
  const lang = c.lang || DEFAULT_LANG;
  const tr   = T(lang);
  const B    = base(lang);
  const fm   = n => fmtL(n, lang);
  const er   = a => eurL(a, lang);
  const url    = `${site}${B}/p/${c.slug}/`;
  const imgUrl = ogUrl || `${url}og.png`;
  const desc = lang === "en"
    ? `${L(c.item, lang)}: ${fm(c.item.amount)} € divided by a unit price of ${fm(c.cost)} €. Per resident ${c.per}. Calculation and sources shown.`
    : `${c.item.label}: ${fm(c.item.amount)} € jaettuna yksikköhinnalla ${fm(c.cost)} €. Asukasta kohti ${c.per}. Laskutoimitus ja lähteet näkyvissä.`;
  const statuses=lang==="en" ? {kasin:"Published figure",arvio:"Assumption",rajapinta:"Official data",muokattu:"Edited price",varaluku:"Fallback"} : STATUS;
  const badge  = (status) => `<span class="badge b-${status}">${statuses[status] || status}</span>`;

  const alsoHtml = also.map(x =>
    `<a href="${site}${B}/p/${x.slug}/">${fm(x.count)} ${esc(L(x.unit, lang))}</a>`).join("\n    ");

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)} — ${esc(tr.siteName)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="fi" href="${site}/p/${c.slug}/">
<link rel="alternate" hreflang="en" href="${site}/en/p/${c.slug}/">
<link rel="alternate" hreflang="x-default" href="${site}/p/${c.slug}/">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${imgUrl}">
<meta property="og:image:alt" content="${esc(desc)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${imgUrl}">
<meta name="theme-color" content="#FFD84D">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">
${JSON.stringify({
  "@context": "https://schema.org", "@type": "Dataset",
  name: c.title, description: desc, url,
  license: "https://creativecommons.org/licenses/by/4.0/",
  dateModified: data.generated,
  isBasedOn: [c.item.source?.docs, c.unit.source?.docs].filter(Boolean)
})}
</script>
<style>
  :root{--bg:#FFD84D;--ink:#17123A;--pop:#FF4A6E;--mint:#0FBF95;--soft:rgba(23,18,58,.55)}
  *{box-sizing:border-box}html,body{margin:0}
  body{background:var(--bg);color:var(--ink);font-family:"Instrument Sans",system-ui,sans-serif;font-size:17px;line-height:1.45;-webkit-font-smoothing:antialiased}
  .wrap{max-width:560px;margin:0 auto;padding:22px 18px 60px}
  a.back{display:inline-block;font-weight:600;font-size:14px;color:var(--ink);text-decoration:none;background:rgba(23,18,58,.09);border-radius:100px;padding:8px 15px;margin-bottom:20px}
  .card{overflow-wrap:anywhere;background:#fff;border-radius:26px;padding:24px 22px 26px;box-shadow:0 10px 0 rgba(23,18,58,.12)}
  h1{margin:0;font-size:inherit;font-weight:inherit}h1 span{display:block}
  .amount{font-weight:600;font-size:15px;color:var(--soft);margin:0 0 2px}
  .count{overflow-wrap:anywhere;font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-variation-settings:"wdth" 88;font-size:clamp(52px,17vw,86px);line-height:.88;letter-spacing:-.045em;margin:0;color:var(--pop)}
  .what{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:clamp(17px,4.8vw,23px);margin:8px 0 0}
  .share-line{background:var(--mint);color:var(--ink);border-radius:14px;padding:11px 14px;font-weight:600;font-size:15px;margin:18px 0 0}
  .rival{background:#F0F4FF;border-left:4px solid #3B5BDB;border-radius:12px;
    padding:12px 14px;font-size:14px;margin:14px 0 0;line-height:1.5}
  .rival strong{display:block;margin-bottom:3px}
  .ennuste{background:#FFF3C4;border-left:4px solid #C99A00;border-radius:12px;padding:12px 14px;font-size:14px;margin:14px 0 0;line-height:1.5}
  .ennuste strong{display:block;margin-bottom:3px}
  .warn{background:var(--pop);color:#fff;border-radius:14px;padding:10px 14px;font-weight:600;font-size:14px;margin:12px 0 0}
  .sum{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13.5px;line-height:1.75;background:rgba(23,18,58,.05);border-radius:14px;padding:14px 15px;white-space:pre-wrap;overflow-wrap:anywhere;margin:18px 0 0}
  .op{color:var(--pop);font-weight:700}.res{font-weight:700}.from{color:var(--soft)}
  .note{font-size:13.5px;color:var(--soft);margin:12px 0 0}.note strong{color:var(--ink)}
  .badge{display:inline-block;border-radius:100px;padding:2px 9px;font-size:11px;font-weight:700;color:#fff;margin-right:6px}
  .b-rajapinta{background:var(--mint)}.b-kasin{background:#7A6FB0}.b-arvio{background:#C99A00}
  .b-varaluku,.b-muokattu{background:var(--pop)}
  .acts{display:flex;gap:8px;flex-wrap:wrap;margin:22px 0 0}
  .acts a,.acts button{flex:1 1 auto;text-align:center;font:inherit;font-weight:700;font-size:16px;background:var(--ink);color:#fff;border:0;border-radius:100px;padding:14px 18px;cursor:pointer;text-decoration:none}
  .acts a.alt{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
  .also{margin-top:34px}
  .also h2{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:15px;text-transform:uppercase;letter-spacing:.04em;margin:0 0 10px}
  .also a{display:block;background:rgba(23,18,58,.07);border-radius:14px;padding:11px 14px;margin-bottom:7px;color:var(--ink);text-decoration:none;font-size:15px;font-weight:600}
  .also a:hover{background:var(--ink);color:var(--bg)}
</style>
<script defer referrerpolicy="no-referrer" src="/observe.js"></script></head>
<body>
<div class="wrap">
  <a class="back" href="${site}${B}/">← ${esc(tr.siteName)}</a>
  <a class="back" href="${lang==="en"?"":"/en"}/p/${c.slug}/">${esc(tr.otherLangName)}</a>

  <div class="card">
    <h1><span class="amount">${esc(er(c.item.amount))} — ${esc(L(c.item,lang))}</span>
    <span class="count">${fm(c.count)}</span>
    <span class="what">${esc(L(c.unit, lang))}</span></h1>
    ${`<p class="share-line">${esc(tr.yourShare)} ${esc(c.per)}${!kokoMaa(c.item) ? ` (${esc(tr.perPerson(c.asukas.replace("jokaista ", "")))})` : ""}</p>`}
    ${c.kilpailijat && c.kilpailijat.length ? `<p class="rival">
      <strong>${esc(tr.rivalTitle)}</strong>
      ${esc(tr.rivalBody)}
      ${c.kilpailijat.map(k => `<a href="${B}/p/${k.id}-${c.unit.id}/">${esc(k.label_en && lang === "en" ? k.label_en : k.label)}</a>
        (${er(k.amount)})`).join(", ")}.
      ${esc(tr.rivalTail)}</p>` : ""}
    ${c.ennuste ? `<p class="ennuste"><strong>${esc(tr.forecastTitle)}</strong>
      ${tr.forecastBody(c.ennuste.otos,
          c.ennuste.kerroin.toLocaleString(tr.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          er(c.ennuste.hinta), fm(c.ennuste.maara), esc(L(c.unit, lang)))}
      ${esc(tr.forecastTail)}</p>` : ""}
    ${c.edited ? `<p class="warn">${esc(tr.edited(fm(c.unit.cost), fm(c.cost)))}</p>` : ""}

    <details><summary style="cursor:pointer;padding:16px 0;font-weight:700">${esc(tr.showCalc)}</summary>
    <div class="sum"><span>${fm(c.item.amount)} €</span>   <span class="from">${esc(L(c.item, lang))}</span>
<span class="op">÷</span> <span>${fm(c.cost)} €</span>   <span class="from">${esc(L(c.unit, lang))} (${esc(tr.unitPrice)})</span>
────────────────────
<span class="res">= ${fm(c.count)}</span>   <span class="from">${esc(L(c.unit, lang))}</span>${c.jaa > 0 ? `
<span class="from">${esc(tr.leftOver(fm(c.jaa)))}</span>` : ""}

<span>${fm(c.item.amount)} €</span>
<span class="op">÷</span> <span>${fm(c.vakiluku)}</span>   <span class="from">${esc(tr.residents(kokoMaa(c.item) ? tr.wholeCountry : c.item.scope))}</span>
────────────────────
<span class="res">= ${esc(c.per)}</span>   <span class="from">${esc(tr.perPerson(c.asukas))}</span></div>

    <p class="note"><strong>${esc(tr.numerator)}</strong> ${badge(c.item.status)}${lahdeLinkit(c.item.id, tr) || sourceLink(c.item.source)}${N(c.item, lang) ? " — " + esc(N(c.item, lang)) : ""}${c.item.source?.retrieved ? ` · ${esc(tr.retrieved)} ` + new Date(c.item.source.retrieved).toLocaleDateString(tr.locale) : ""}</p>
    <p class="note"><strong>${esc(tr.denominator)}</strong> ${badge(c.edited ? "muokattu" : c.unit.status)}${c.edited ? `${esc(tr.originalSource)} ${sourceLink(c.unit.source)}` : sourceLink(c.unit.source)}${N(c.unit, lang) ? " — " + esc(N(c.unit, lang)) : ""}</p>
    <p class="note"><strong>${esc(tr.caveatTitle)}</strong> ${kokoMaa(c.item)
      ? esc(tr.caveatState(L(c.unit, lang).replace(/^(uutta |kilometriä |new |kilometres of )/, "")))
      : esc(tr.caveatCity)}</p>
    <a href="${lang==="en"?"/en/method/":"/menetelma/"}">${lang==="en"?"Method and sources":"Laskutapa ja lähteet"}</a>
    </details>

    <p><a href="${B}/s/?item=${esc(c.item.id)}&amp;unit=${esc(c.unit.id)}${c.edited ? "&amp;price="+c.cost : ""}">${lang==="en"?"Edit or share this calculation":"Muokkaa tai jaa laskelma"} ↗</a></p>
    <div class="acts">
      <button id="native" hidden>${lang==="en"?"Share":"Jaa"}</button>
      <button id="copy">${esc(tr.copyLink)}</button>
      <a class="alt" href="${imgUrl}" download="${esc(c.slug)}.png">${esc(tr.downloadImage)}</a>
    </div>
  </div>

  <div class="also">
    <h2>${esc(tr.sameSum)}</h2>
    ${alsoHtml}
  </div>
</div>
<script>
const shared = document.getElementById("native");
if(navigator.share){
  shared.hidden=false;
  shared.onclick=async()=>{
    try { await navigator.share({title:document.title,url:location.href}); }
    catch (error) { if(error.name!=="AbortError") shared.hidden=true; }
  };
}
document.getElementById("copy").addEventListener("click", async function(){
  var t = ${JSON.stringify(url)};
  try { await navigator.clipboard.writeText(t); this.textContent = ${JSON.stringify(tr.copied)}; }
  catch(e) { this.textContent = ${JSON.stringify(tr.copyFailed)}; }
  var self = this; setTimeout(function(){ self.textContent = ${JSON.stringify(tr.copyLink)}; }, 2000);
});
</script>
</body>
</html>`;
}

/* ── Tax receipt ──────────────────────────────────────────────────────
   The tax itself is computed in vero.mjs. Here the state's share of it is
   split by top-level budget category. Not tax advice. */
export function verokuitti(data, vuosiansio, kuntavero = VERO_2026.kuntavero) {
  const tulo = parseEuros(vuosiansio);
  if (!tulo) return null;

  const v = laskeVero(tulo, kuntavero);
  const [valtionvero, kunnallisvero, ylevero, maksut] =
    [v.valtionvero, v.kunnallisvero, v.ylevero, v.maksut].map(Math.round);
  const yhteensa = valtionvero + kunnallisvero + ylevero + maksut;   // the rows shown add up
  const kokoBudjetti = data.paaluokat.reduce((s, x) => s + x.amount, 0);

  return {
    tulo, kuntavero, valtionvero, kunnallisvero, ylevero, maksut, yhteensa,
    aste: yhteensa / tulo * 100,
    rivit: data.paaluokat.map(pl => ({
      label: pl.label,
      label_en: pl.label_en,
      note_en: pl.note_en,
      note: pl.note || "",
      osuus: pl.amount / kokoBudjetti,
      euroa: v.valtionvero * pl.amount / kokoBudjetti
    })).sort((a, b) => b.osuus - a.osuus)
  };
}

/** The page for an address that does not exist. */
export function puuttuuHtml({ site, lang = DEFAULT_LANG }) {
  const en = lang === "en", B = base(lang);
  const linkit = en ? [["/en/", "Calculator"], ["/en/solutions/", "Solutions"], ["/en/overruns/", "Projects"], ["/en/tax-receipt/", "Tax receipt"]]
    : [["/", "Laskuri"], ["/ratkaisut/", "Ratkaisut"], ["/ylitykset/", "Hankkeet"], ["/kuitti/", "Verokuitti"], ["/uutiset/", "Uutiset"]];
  return shell({ site, lang, path: `${B}/`, title: en ? "Page not found" : "Sivua ei löydy",
    desc: en ? "This page does not exist." : "Tätä sivua ei ole.",
    body: `<h1>${en ? "Page not found" : "Sivua ei löydy"}</h1><div class="card"><p>${en ? "The link may be old or mistyped. Try one of these:" : "Linkki voi olla vanhentunut tai siinä voi olla kirjoitusvirhe. Kokeile näitä:"}</p>
<ul>${linkit.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></div>` })
    .replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, "").replace("<head>", '<head><meta name="robots" content="noindex">');
}

/* ── Shared shell for the utility pages ────────────────────────────── */
export function shell({ title, desc, site, body, path = "/", lang = DEFAULT_LANG, altPath = null }) {
  const tr = T(lang);
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — ${esc(tr.siteName)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${site}${path}">
${altPath ? `<link rel="alternate" hreflang="${lang === "en" ? "fi" : "en"}" href="${site}${altPath}">` : ""}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${site}${base(lang)}/og-default.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFD84D">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
 :root{--bg:#FFD84D;--ink:#141414;--pop:#FF4A6E;--mut:#6B6B6B}
 *{box-sizing:border-box}
 body{margin:0;background:var(--bg);color:var(--ink);
   font-family:"Instrument Sans",system-ui,sans-serif;line-height:1.55;
   padding:24px 16px 64px}
 .wrap{max-width:760px;margin:0 auto}
 h1{font-family:"Bricolage Grotesque",serif;font-size:clamp(28px,6vw,46px);
   line-height:1.05;margin:0 0 8px;letter-spacing:-.02em}
 .lede{font-size:17px;color:#3a3a3a;margin:0 0 22px;max-width:56ch}
 .card{background:#fff;border-radius:20px;padding:22px;margin:0 0 18px;
   box-shadow:0 2px 0 rgba(0,0,0,.08)}
 table{width:100%;border-collapse:collapse;font-size:15px}
 .card{overflow-wrap:anywhere}
 .card input{min-width:0}
 @media(min-width:701px){:is(.projects,.purchase) :is(th,.num){white-space:nowrap}}
 @media(max-width:700px){
   .purchase td.basis{text-align:left}
   .card .num{overflow-wrap:normal}
   :is(.projects,.purchase) thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
   :is(.projects,.purchase) tr{display:block;padding:10px 0;border-bottom:1px solid #ddd}
   :is(.projects,.purchase) td{display:block;border:0;padding:4px 0}
   :is(.projects,.purchase) td.num{display:flex;justify-content:space-between;gap:12px}
   :is(.projects,.purchase) td.num::before{content:attr(data-label);font-weight:400;color:var(--ink)}
 }
 th,td{padding:9px 6px;text-align:right;border-bottom:1px solid #EDEDED}
 th:first-child,td:first-child{text-align:left}
 th{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);
   font-weight:600;border-bottom:2px solid var(--ink)}
 tbody tr:last-child td{border-bottom:none}
 .num{font-variant-numeric:tabular-nums;font-weight:600}
 .mark{font-size:11px;font-weight:700;background:#EDEDED;color:#555;
   padding:2px 7px;border-radius:99px;white-space:nowrap;vertical-align:middle}
 .pop{color:var(--pop);font-weight:700}
 .sub{font-size:13px;color:var(--mut);display:block;font-weight:400}
 .src{margin-top:3px}
 .note{background:#F6F6F6;border-radius:12px;padding:13px 15px;font-size:14px;
   color:#3a3a3a;margin:16px 0 0}
 .note strong{display:block;margin-bottom:3px}
 a{color:inherit}
 .topbar{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:18px}
 .back{font-size:14px;font-weight:600}
 .lang{font-size:14px;font-weight:600;background:#fff;padding:6px 12px;border-radius:99px;
   text-decoration:none;box-shadow:0 1px 0 rgba(0,0,0,.08)}
 input{font:inherit;padding:11px 13px;border:2px solid var(--ink);border-radius:11px;
   background:#fff;width:100%;max-width:220px;font-variant-numeric:tabular-nums}
 button{font:inherit;font-weight:600;padding:11px 20px;border:0;border-radius:11px;
   background:var(--ink);color:#fff;cursor:pointer}
 .bar{height:7px;background:#EDEDED;border-radius:4px;overflow:hidden;margin-top:5px}
 .bar i{display:block;height:100%;background:var(--pop)}
 /* packages (/ratkaisut/) */
 h2{font-family:"Bricolage Grotesque",serif;font-size:15px;text-transform:uppercase;
   letter-spacing:.06em;color:var(--mut);margin:22px 0 6px}
 .card h2:first-child{margin-top:0}
 .amount-row{display:flex;align-items:baseline;flex-wrap:wrap;gap:8px;margin:0 0 6px}
 .big{font-family:"Bricolage Grotesque",serif;font-size:clamp(30px,8vw,48px);
   font-weight:800;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums}
 .pairnote{font-size:14px;margin:0 0 12px;color:#3a3a3a}
 .plans{list-style:none;margin:0;padding:0}
 .plans li{padding:12px 0;border-bottom:1px solid #EDEDED}
 .plans li:last-child{border-bottom:none}
 .plans a{font-weight:600;font-size:17px}
 .ev{margin:0;padding-left:18px;font-size:14px}
 .ev li{margin-bottom:6px}
 .basis{font-size:13px;color:var(--mut);text-align:left}
 .leftover{margin-top:10px}
 .spots{margin:0 0 18px;padding-left:18px;font-size:14px;color:#3a3a3a}
 .spots li{margin-bottom:6px}
</style><script defer referrerpolicy="no-referrer" src="/observe.js"></script></head>
<body><div class="wrap">
<div class="topbar">
  <a class="back" href="${base(lang)}/">← ${esc(tr.siteName)}</a>
  ${altPath ? `<a class="lang" href="${altPath}">${esc(tr.otherLangName)}</a>` : ""}
</div>
${body}
<footer style="display:flex;flex-wrap:wrap;gap:16px;margin-top:24px">
  ${lang==="en" ? '<a href="/en/">Calculator</a><a href="/en/solutions/">Solutions</a><a href="/en/overruns/">Projects</a><a href="/en/tax-receipt/">Tax receipt</a><a href="/en/method/">Sources</a>' : '<a href="/">Laskuri</a><a href="/ratkaisut/">Ratkaisut</a><a href="/ylitykset/">Hankkeet</a><a href="/kuitti/">Verokuitti</a><a href="/menetelma/">Lähteet</a>'}
  <a href="https://github.com/kirbac1/paljonkose/issues/new">${lang==="en"?"Report an error":"Ilmoita virheestä"} ↗</a>
</footer>
</div></body></html>`;
}

/* ── Overrun register ─────────────────────────────────────────────── */
export function ylityksetHtml(data, { site, lang = DEFAULT_LANG }) {
  const tr = T(lang), pp = P(lang), B = base(lang);
  const er = a => fmtL(a, lang) + " €";
  const rivit = data.items
    .filter(i => i.arvio && (!i.tuleva || i.vainRekisteri) && !i.johdettu && i.arvio > 0)
    .map(i => ({ ...i, suhde: i.amount / i.arvio, ero: i.amount - i.arvio }))
    .sort((a, b) => b.suhde - a.suhde);

  const h = data.ylityshistoria;
  const body = `
<h1>${esc(tr.overrunsTitle)}</h1>
<p class="lede">${esc(tr.overrunsLede)}</p>
<div class="card">
<table class="projects"><thead><tr>
  <th>${esc(tr.colProject)}</th><th>${esc(tr.colEstimate)}</th><th>${esc(tr.colActual)}</th><th>${esc(tr.colDiff)}</th><th>${esc(tr.colRatio)}</th>
</tr></thead><tbody>
${rivit.map(r => `<tr>
  <td>${esc(L(r, lang))}${r.vainRekisteri ? ` <span class="mark">${
    esc(lang === "en" ? "not public money" : "ei julkista rahaa")}</span>` : ""}<span class="sub">${esc(N(r, lang))}</span><span class="sub src">${esc(tr.sources)} ${lahdeLinkit(r.id, tr)}</span></td>
  <td data-label="${esc(tr.colEstimate)}" class="num">${er(r.arvio)}</td>
  <td data-label="${esc(tr.colActual)}" class="num">${er(r.amount)}</td>
  <td data-label="${esc(tr.colDiff)}" class="num ${r.ero > 0 ? "pop" : ""}">${r.ero > 0 ? "+" : "−"}${er(Math.abs(r.ero))}</td>
  <td data-label="${esc(tr.colRatio)}" class="num ${r.suhde > 1 ? "pop" : ""}">${r.suhde.toLocaleString(tr.locale,
      { minimumFractionDigits: 2, maximumFractionDigits: 2 })}×</td>
</tr>`).join("")}
</tbody></table>
</div>
${h ? `<div class="card">${tr.medianLine(h.mediaani.toLocaleString(tr.locale,
  { minimumFractionDigits: 2, maximumFractionDigits: 2 }), h.otos)}</div>` : ""}
<p class="note"><strong>${esc(tr.caveatTitle)}</strong> ${esc(tr.overrunsCaveat)}</p>`;

  return shell({ title: tr.overrunsTitle, path: `${B}/${pp.overruns}/`, site, body, lang,
    altPath: lang === "en" ? "/ylitykset/" : "/en/overruns/",
    desc: lang === "en"
      ? `Original and updated figures for Finnish megaprojects. ${rivit.length} projects.`
      : `Suomalaisten suurhankkeiden kustannusvertailu. ${rivit.length} hanketta.` });
}

/* ── Tax receipt ───────────────────────────────────────────────────── */
export function kuittiHtml(data, ansio, { site, lang = DEFAULT_LANG }) {
  const tr = T(lang), pp = P(lang), B = base(lang);
  const fm = n => fmtL(n, lang);
  const k = ansio ? verokuitti(data, ansio) : null;
  const body = `
<h1>${esc(tr.receiptTitle)}</h1>
<p class="lede">${esc(tr.receiptLede)}</p>
<div class="card">
  <script>${parseEuros.toString()}</script>
  <form onsubmit="event.preventDefault();
    const v=parseEuros(this.ansio.value, 5000000);
    if(v) location.href='${B}/${pp.receipt}/'+v+'/';
    else this.querySelector('small').hidden=false;">
    <small hidden role="alert">${lang === "en" ? "Enter a positive amount up to" : "Syötä positiivinen summa, enintään"} ${fm(5000000)} €.</small>
    <label style="font-size:14px;font-weight:600;display:block;margin-bottom:7px">
      ${esc(tr.grossIncome)}</label>
    <div style="display:flex;gap:9px;flex-wrap:wrap">
      <input name="ansio" inputmode="decimal" placeholder="45000"
        value="${k ? k.tulo : ""}"><button>${esc(tr.calculate)}</button>
    </div>
  </form>
</div>
${k ? `
<div class="card">
  <table><tbody>
    <tr><td>${esc(tr.stateTax)}</td><td class="num">${fm(k.valtionvero)} €</td></tr>
    <tr><td>${esc(tr.municipalTax)} <span class="sub">${esc(tr.municipalNote(k.kuntavero.toLocaleString(tr.locale)))}</span></td>
        <td class="num">${fm(k.kunnallisvero)} €</td></tr>
    <tr><td>${esc(tr.yleTax)}</td><td class="num">${fm(k.ylevero)} €</td></tr>
    <tr><td>${esc(tr.contributions)} <span class="sub">${esc(tr.contributionsNote)}</span></td>
        <td class="num">${fm(k.maksut)} €</td></tr>
    <tr><td><strong>${esc(tr.total)}</strong></td>
        <td class="num pop">${fm(k.yhteensa)} € (${k.aste.toLocaleString(tr.locale,
          { maximumFractionDigits: 1 })} %)</td></tr>
  </tbody></table>
</div>
${k.valtionvero ? `<h2 style="font-family:'Bricolage Grotesque',serif;font-size:22px;margin:26px 0 10px">
  ${esc(tr.whereItWent)}</h2>
<div class="card">
<table><thead><tr><th>${esc(tr.colMainClass)}</th><th>${esc(tr.colShare)}</th><th>${esc(tr.colYourEuros)}</th></tr></thead>
<tbody>
${k.rivit.map(r => `<tr>
  <td>${esc(lang === "en" && r.label_en ? r.label_en : r.label)}${(lang === "en" ? r.note_en : r.note) ? `<span class="sub">${esc(lang === "en" ? r.note_en : r.note)}</span>` : ""}
    <div class="bar"><i style="width:${(r.osuus * 100).toFixed(1)}%"></i></div></td>
  <td class="num">${(r.osuus * 100).toLocaleString(tr.locale, { maximumFractionDigits: 1 })} %</td>
  <td class="num pop">${fm(Math.round(r.euroa))} €</td>
</tr>`).join("")}
</tbody></table>
</div>` : `<div class="card">${esc(tr.noStateTax)}</div>`}
<p class="note"><strong>${esc(tr.receiptSources)}</strong> ${[
  ["https://valtioneuvosto.fi/-/10623/valtion-talousarvioesitys-vuoden-2026-veromuutokset-kootusti", tr.srcScale],
  ["https://www.edilex.fi/he/20250098", tr.srcDeductions],
  [data.items?.find(i => i.id === "koko")?.source?.docs || "https://budjetti.vm.fi", tr.srcBudget]
].map(([u, n]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(" · ")}</p>
<p class="note"><strong>${esc(tr.caveatTitle)}</strong> ${esc(tr.receiptCaveat(k.kuntavero.toLocaleString(tr.locale)))}</p>`
: ""}`;

  return shell({ title: k ? `${tr.receiptTitle} ${fm(k.tulo)} €` : tr.receiptTitle,
    path: k ? `${B}/${pp.receipt}/${k.tulo}/` : `${B}/${pp.receipt}/`, site, body, lang,
    altPath: lang === "en"
      ? (k ? `/kuitti/${k.tulo}/` : "/kuitti/")
      : (k ? `/en/tax-receipt/${k.tulo}/` : "/en/tax-receipt/"),
    desc: k
      ? (lang === "en"
          ? `On annual earnings of ${fm(k.tulo)} € you pay roughly ${fm(k.yhteensa)} € in tax and contributions.`
          : `Vuosiansiolla ${fm(k.tulo)} € maksat noin ${fm(k.yhteensa)} € veroja ja maksuja.`)
      : (lang === "en" ? "Where does your tax go? Enter your annual earnings."
                       : "Mihin sinun verosi menevät? Syötä vuosiansiosi.") });
}

/* ── Free-form sum ─────────────────────────────────────────────────── */
export function summaHtml(data, summa, { site, lang = DEFAULT_LANG }) {
  const tr = T(lang), pp = P(lang), B = base(lang);
  const fm = n => fmtL(n, lang);
  const s = Math.max(0, summa);
  const yks = data.units;
  const rivit = yks.map(u => ({ u, n: divideEuros(s, u.cost).count })).filter(r => r.n > 0);
  const body = `
<h1>${fm(s)} €</h1>
<p class="lede">${esc(tr.sumLede)}</p>
<div class="card">
  <script>${parseEuros.toString()}</script>
  <form onsubmit="event.preventDefault();
    const v=parseEuros(this.summa.value, 1e12);
    if(v) location.href='${B}/${pp.sum}/'+v+'/';
    else this.querySelector('small').hidden=false;">
    <small hidden role="alert">${lang === "en" ? "Enter a positive amount up to" : "Syötä positiivinen summa, enintään"} ${fm(1e12)} €.</small>
    <div style="display:flex;gap:9px;flex-wrap:wrap">
      <input name="summa" inputmode="decimal" placeholder="340000000" value="${s || ""}">
      <button>${esc(tr.calculate)}</button>
    </div>
  </form>
</div>
${rivit.length ? `<div class="card"><table><tbody>
${rivit.map(r => `<tr><td>${esc(L(r.u, lang))}<span class="sub">à ${fm(r.u.cost)} €${
  N(r.u, lang) ? " — " + esc(N(r.u, lang)) : ""}</span></td>
  <td class="num pop">${fm(r.n)}</td></tr>`).join("")}
</tbody></table></div>` : `<div class="card">${esc(tr.sumEmpty)}</div>`}
${s > 0 ? `<div class="card">${tr.sumPerCapita(esc(perPerson(s / data.vakiluku, tr.locale)))}</div>` : ""}
<p class="note"><strong>${esc(tr.caveatTitle)}</strong> ${esc(tr.sumCaveat)}</p>`;

  return shell({ title: s ? `${fm(s)} €` : tr.sumTitle,
    path: s ? `${B}/${pp.sum}/${s}/` : `${B}/${pp.sum}/`, site, body, lang,
    altPath: lang === "en" ? (s ? `/summa/${s}/` : "/summa/") : (s ? `/en/sum/${s}/` : "/en/sum/"),
    desc: s
      ? (lang === "en" ? `${fm(s)} € translated into everyday units.`
                       : `${fm(s)} € muutettuna vertailukelpoisiksi yksiköiksi.`)
      : (lang === "en" ? "Enter a sum." : "Syötä summa.") });
}

/* ── Packages: what a sum could solve ──────────────────────────────────
   alternatives.json is the only data on this site that is composed
   rather than measured, so these two pages carry more provenance than
   anything else here: the evidence for the problem, the basis for every
   line, the running cost the package commits the payer to next year,
   and the body that could actually decide it. See ALTERNATIVES.md.    */

/** Money at any magnitude. eurL() reports anything under a million as
 *  "0 M€", which is exactly the range most of these packages live in. */
const rahaL = (a, lang) => {
  const loc = T(lang).locale;
  if (a >= 1e9) return (a / 1e9).toLocaleString(loc, { maximumFractionDigits: 1 }) + (lang === "en" ? " bn €" : " mrd €");
  if (a >= 1e6) return (a / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 }) + " M€";
  return new Intl.NumberFormat(loc).format(Math.round(a)) + " €";
};

const PLAN_TXT = (p, key, lang) =>
  (lang === "en" && p[`${key}_en`]) ? p[`${key}_en`] : p[key];

const planPath = (id, lang) => `${base(lang)}/${P(lang).solutions}/${id}/`;

/** Same sum, same payer — the only pairing in which one package is a
 *  real alternative to another rather than a change of subject. */
export const planRivals = (alt, plan) =>
  (alt?.plans ?? []).filter(
    x => x.id !== plan.id && x.scope === plan.scope && x.budget === plan.budget);

const SCOPE_ORDER = ["tampere", "helsinki", "turku", "oulu", "uusimaa", "valtio"];

const scopeLabel = (data, id, lang) => {
  const s = data.scopes?.[id];
  return s ? L(s, lang) : id;
};

/** The sums, grouped so that two answers to one sum stay together. */
function planGroups(data, alt, lang) {
  const map = new Map();
  for (const p of alt?.plans ?? []) {
    const key = `${p.scope}|${p.budget}|${p.kind}`;
    if (!map.has(key)) map.set(key, { scope: p.scope, budget: p.budget, kind: p.kind, plans: [] });
    map.get(key).plans.push(p);
  }
  return [...map.values()].sort((a, b) => {
    const s = SCOPE_ORDER.indexOf(a.scope) - SCOPE_ORDER.indexOf(b.scope);
    return s !== 0 ? s : a.budget - b.budget;
  });
}

const kindMark = (kind, lang) =>
  kind === "vuosittainen" ? T(lang).kindYearly : T(lang).kindOnce;

/* ── Packages: index ───────────────────────────────────────────────── */
export function ratkaisutHtml(data, alt, { site, lang = DEFAULT_LANG }) {
  const tr = T(lang), pp = P(lang), B = base(lang);
  const groups = planGroups(data, alt, lang);

  const cards = groups.map(g => {
    const pair = g.plans.length > 1;
    return `
<div class="card">
  <p class="amount-row"><span class="big">${esc(rahaL(g.budget, lang))}</span>
    <span class="mark">${esc(kindMark(g.kind, lang))}</span>
    <span class="mark">${esc(scopeLabel(data, g.scope, lang))}</span></p>
  ${pair ? `<p class="pairnote"><strong>${esc(tr.sameSumTitle)}</strong> ${esc(tr.sameSumBody)}</p>` : ""}
  <ul class="plans">
  ${g.plans.map(p => `<li>
    <a href="${planPath(p.id, lang)}">${esc(PLAN_TXT(p, "title", lang))}</a>
    <span class="sub">${esc(PLAN_TXT(p, "problem", lang))}</span>
    <span class="mark">${esc(tr.confidenceLabel[p.confidence] ?? p.confidence)}</span>
  </li>`).join("")}
  </ul>
</div>`;
  }).join("");

  const body = `
<h1>${esc(tr.solutionsTitle)}</h1>
<p class="lede">${esc(tr.solutionsLede)}</p>
<p class="note"><strong>${esc(tr.solutionsWhatTitle)}</strong> ${esc(tr.solutionsWhat)}</p>
${groups.length ? cards : `<div class="card"><p>${esc(tr.solutionsEmpty)}</p></div>`}
<p class="note"><strong>${esc(tr.caveatTitle)}</strong> ${esc(tr.solutionsCaveat)}</p>`;

  return shell({
    title: tr.solutionsTitle, path: `${B}/${pp.solutions}/`, site, body, lang,
    altPath: lang === "en" ? "/ratkaisut/" : "/en/solutions/",
    desc: lang === "en"
      ? `What a given sum of public money could solve, and what exactly it would buy. ${alt?.plans?.length ?? 0} composed packages, every line sourced.`
      : `Mitä tietty summa julkista rahaa voisi ratkaista ja mitä sillä tarkalleen ostettaisiin. ${alt?.plans?.length ?? 0} koottua pakettia, jokainen rivi lähteineen.`
  });
}

/* ── Packages: one package ─────────────────────────────────────────── */
export function ratkaisuHtml(data, alt, id, { site, lang = DEFAULT_LANG }) {
  const plan = (alt?.plans ?? []).find(p => p.id === id);
  if (!plan) return null;

  const tr = T(lang), pp = P(lang), B = base(lang);
  const units = new Map((data.units ?? []).map(u => [u.id, u]));
  const spent = plan.lines.reduce((a, l) => a + l.amount, 0);
  const left = Math.round((plan.budget - spent) * 100) / 100;
  const spots = (lang === "en" ? plan.blindspots_en : plan.blindspots) ?? [];
  const rivals = planRivals(alt, plan);

  const rows = plan.lines.map(l => {
    const u = l.unit ? units.get(l.unit) : null;
    /* The basis is the whole point of the line: either one of the site's
       own unit prices, which the reader can already argue with on the
       front page, or a named source. There is no third option. */
    const basis = u
      ? esc(tr.basisUnit(new Intl.NumberFormat(tr.locale).format(l.count),
                         L(u, lang),
                         new Intl.NumberFormat(tr.locale).format(u.cost)))
      : (l.source
          ? `<a href="${esc(l.source.url)}" rel="nofollow noopener">${esc(l.source.publisher)}</a>${
              l.source.date ? ` <span class="sub">${esc(l.source.date)}</span>` : ""}`
          : "");
    return `<tr>
      <td>${esc(PLAN_TXT(l, "label", lang))}${
        PLAN_TXT(l, "note", lang) ? `<span class="sub">${esc(PLAN_TXT(l, "note", lang))}</span>` : ""}</td>
      <td class="num" data-label="${esc(tr.colCost)}">${fmtL(l.amount, lang)} €</td>
      <td class="basis">${basis}</td>
    </tr>`;
  }).join("");

  const body = `
<p class="amount-row"><span class="big">${esc(rahaL(plan.budget, lang))}</span>
  <span class="mark">${esc(kindMark(plan.kind, lang))}</span>
  <span class="mark">${esc(scopeLabel(data, plan.scope, lang))}</span>
  <span class="mark">${esc(tr.confidenceLabel[plan.confidence] ?? plan.confidence)}</span></p>
<h1>${esc(PLAN_TXT(plan, "title", lang))}</h1>

<div class="card">
  <h2>${esc(tr.whatItBuys)}</h2>
  <table class="purchase"><thead><tr>
    <th>${esc(tr.colLine)}</th><th>${esc(tr.colCost)}</th><th>${esc(tr.colBasis)}</th>
  </tr></thead><tbody>${rows}</tbody></table>
  ${left >= 0.005 ? `<p class="sub leftover">${esc(tr.leftUnallocated(
      new Intl.NumberFormat(tr.locale).format(left)))}</p>` : ""}
</div>

<div class="card">
  <h2>${esc(tr.theProblem)}</h2>
  <p>${esc(PLAN_TXT(plan, "problem", lang))}</p>
  <h2>${esc(tr.theUrgency)}</h2>
  <p>${esc(PLAN_TXT(plan, "urgency", lang))}</p>
  <h2>${esc(tr.theEvidence)}</h2>
  <ul class="ev">
  ${plan.evidence.map(e => `<li><a href="${esc(e.url)}" rel="nofollow noopener">${esc(e.publisher)}</a>
    — ${esc(e.figure)} <span class="sub">${esc(e.date)}</span></li>`).join("")}
  </ul>
</div>

<div class="card">
  <h2>${esc(tr.runningTitle)}</h2>
  <p class="${plan.recurring.amount > 0 ? "pop" : ""}">${
    plan.recurring.amount > 0
      ? esc(tr.runningYearly(new Intl.NumberFormat(tr.locale).format(plan.recurring.amount)))
      : esc(tr.runningNone)}</p>
  <p class="sub">${esc(PLAN_TXT(plan.recurring, "note", lang))}</p>
</div>

<div class="card">
  <h2>${esc(tr.whoDecides)}</h2>
  <p>${esc(PLAN_TXT(plan, "deciderBody", lang))}</p>
  <h2>${esc(tr.theTradeoff)}</h2>
  <p>${esc(PLAN_TXT(plan, "tradeoff", lang))}</p>
</div>

${rivals.length ? `<div class="card">
  <h2>${esc(tr.sameSumTitle)}</h2>
  <p>${esc(tr.sameSumBody)}</p>
  <ul class="plans">${rivals.map(r => `<li><a href="${planPath(r.id, lang)}">${
    esc(PLAN_TXT(r, "title", lang))}</a><span class="sub">${
    esc(PLAN_TXT(r, "problem", lang))}</span></li>`).join("")}</ul>
</div>` : ""}

<p class="note"><strong>${esc(tr.blindSpots)}</strong></p>
<ul class="spots">${spots.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
<p class="note"><strong>${esc(tr.caveatTitle)}</strong> ${esc(tr.solutionsCaveat)}</p>
<p class="back"><a href="${B}/${pp.solutions}/">← ${esc(tr.solutionsAll)}</a></p>`;

  return shell({
    title: PLAN_TXT(plan, "title", lang),
    path: planPath(plan.id, lang), site, body, lang,
    altPath: lang === "en" ? `/ratkaisut/${plan.id}/` : `/en/solutions/${plan.id}/`,
    desc: `${rahaL(plan.budget, lang)} — ${PLAN_TXT(plan, "problem", lang)}`
  });
}

export function methodHtml(data,{site,lang=DEFAULT_LANG}) {
  const en=lang==="en";
  const title=en?"How we calculate":"Näin laskemme";
  const desc=en?"Sources, assumptions and dates for public spending comparisons.":"Julkisten menojen vertailun lähteet, oletukset ja ajankohdat.";
  const path=en?"/en/method/":"/menetelma/";
  const definitions=en?[
    ["The calculator","We divide the amount by the unit price in cents. Whole units are rounded down and any remainder is shown in the calculation. When the amount buys less than one unit we show a fraction."],
    ["Price labels","Published figures come from the linked documents. Grocery shopping, nurse employment costs, road repairs and daycare centres use illustrative prices. Editing a price changes the comparison only."],
    ["Local and household examples","Per-resident amounts use the population of the indicated area. The municipality tool divides the whole amount by the selected town’s 2025 population. A household equivalent is your monthly budget multiplied by the amount divided by the original 2026 state budget. Neither figure is a personal tax bill."],
    ["Budgets and estimates","We compare original state budgets in nominal euros. Project figures include later estimates as well as completed costs. Changes in scope and inflation can affect the difference. The scenario multiplier is the median of six public project ratios, excluding Olkiluoto 3."],
    ["Tax receipt","The 2026 estimate includes the deductions made automatically for wage earners and the average municipal rate of 7.57%. Church tax, the child increase and deductions you claim yourself are left out. Employee insurance is estimated separately. Allocation uses original 2026 appropriations."],
    ["Sharing","A shared link includes the selected amount or spending item, measure and any edited price. Anyone with the link can see these. Household and municipality settings stay on your device. Error reports open GitHub. Avoid posting private information."]
  ]:[
    ["Laskuri","Jaamme summan yksikköhinnalla sentteinä. Näytämme kokonaiset yksiköt ja laskelman yhteydessä yli jäävän summan. Jos raha ei riitä yhteen yksikköön, näytämme osuuden."],
    ["Hinnat","Julkaistut luvut ovat linkitetyistä lähteistä. Ruokaostosten, hoitajan työllistämisen, tienkorjauksen ja päiväkodin hinnat ovat esimerkkejä. Voit muuttaa hintaa omassa laskelmassasi."],
    ["Kunta ja kotitalous","Asukaskohtainen summa perustuu valitun alueen väkilukuun. Kuntavertailussa koko summa jaetaan valitsemasi kunnan vuoden 2025 väkiluvulla. Kotitalousvertailussa kuukausibudjetti kerrotaan summan osuudella valtion vuoden 2026 talousarviosta. Luvut eivät kuvaa omaa verolaskuasi."],
    ["Budjetit ja arviot","Vertaamme varsinaisia talousarvioita ilman inflaatiokorjausta. Hankevertailussa on sekä päivitettyjä arvioita että toteumia. Laajuus ja hintataso voivat muuttua. Esimerkkikerroin on kuuden julkisen hankkeen kustannussuhteen mediaani ilman Olkiluoto 3:a."],
    ["Verokuitti","Vuoden 2026 arviossa ovat mukana palkansaajan automaattiset vähennykset ja keskimääräinen 7,57 %:n kunnallisvero. Kirkollisvero, lapsikorotus ja itse haettavat vähennykset puuttuvat. Työntekijän vakuutusmaksut arvioidaan erikseen. Jako perustuu vuoden 2026 varsinaisen talousarvion määrärahoihin."],
    ["Jakaminen","Linkistä näkyvät summa tai menoerä, mittari ja muokattu hinta. Jokainen linkin saanut voi nähdä tiedot. Kotitalouden budjetti ja kuntavalinta jäävät laitteellesi. Virheilmoitus avaa GitHubin. Älä julkaise henkilötietoja."]
  ];
  const rows=list=>list.map(x=>`<li><strong>${esc(L(x,lang))}</strong> · ${fmtL(x.amount??x.cost,lang)} €<br>${esc(N(x,lang))} · ${sourceLink(x.source)}</li>`).join("");
  const body=`<h1>${title}</h1><p class="lede">${desc}</p>
  <div class="card">${definitions.map(([h,p])=>`<h2>${h}</h2><p>${p}</p>`).join("")}</div>
  <div class="card"><h2>${en?"Sources checked 23 Dec 2026":"Lähteet tarkistettu 23.12.2026"}</h2>
  <ul class="ev">
    <li><a href="https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/vaerak/11ra.px">StatFin 11ra · 31.12.2025</a></li>
    ${[2024,2025,2026].map(year=>`<li><a href="https://budjetti.vm.fi/sisalto.jsp?lang=fi&amp;maindoc=%2F${year}%2Fltae1%2FhallituksenEsitys%2FhallituksenEsitys.xml&amp;opennode=0%3A1%3A3%3A5%3A&amp;year=${year}">VM · ${year} · ${en?"Original appropriations":"Alkuperäiset määrärahat"}</a></li>`).join("")}
    <li><a href="https://www.finlex.fi/fi/lainsaadanto/2025/1140">Finlex 1140/2025</a> · <a href="https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/being-an-employer/social-insurance-contributions/">Vero 2026</a></li>
  </ul>
  <details><summary>${en?"Unit prices":"Yksikköhinnat"}</summary><ul class="ev">${rows(data.units)}</ul></details>
  <details><summary>${en?"Spending and project figures":"Menoerät ja hankkeet"}</summary><ul class="ev">${rows(data.items)}</ul></details>
  </div>`;
  return shell({title,desc,site,path,lang,body,altPath:en?"/menetelma/":"/en/method/"});
}
