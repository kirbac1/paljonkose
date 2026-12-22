/**
 * talous.mjs — "Suomi nyt": the economy in a few long series from Eurostat.
 *
 * The figures below were read from Eurostat on 22.12.2026 and are what the
 * page starts with. The server asks for newer ones once a day and only swaps
 * a series in when the answer looks right, so a broken reply never shows.
 */
import { esc, fmt } from "../render.mjs";

const API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const ALKU = 2005;
const des = (n, d = 1) => n.toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d }).replace("-", "−");
const pros = n => `${des(n)} %`;

export const SARJAT = [
  { id: "tyottomyys", nimi: "Työttömyys", otsikko: "Työttömyysaste", yksikko: "% työvoimasta, 15–74-vuotiaat", muoto: pros, tyyppi: "viiva",
    haku: "lfsa_urgan?format=JSON&geo=FI&age=Y15-74&unit=PC&sex=T&citizen=TOTAL", taulu: "lfsa_urgan",
    huom: "Tilastointitapa on muuttunut muun muassa vuonna 2021, joten eri vuodet eivät ole täysin vertailukelpoisia.",
    arvot: [8.4, 7.7, 6.9, 6.4, 8.2, 8.4, 7.8, 7.7, 8.2, 8.7, 9.4, 8.8, 8.6, 7.4, 6.7, 7.8, 7.7, 6.8, 7.2, 8.4, 9.7] },
  { id: "kasvu", nimi: "Talouskasvu", otsikko: "Talouskasvu", yksikko: "bruttokansantuotteen muutos edellisvuodesta, %", muoto: pros, tyyppi: "pylvas",
    haku: "nama_10_gdp?format=JSON&geo=FI&unit=CLV_PCH_PRE&na_item=B1GQ", taulu: "nama_10_gdp",
    arvot: [2.8, 4.0, 5.3, 0.8, -8.1, 3.2, 2.4, -1.5, -1.0, -0.5, 0.5, 2.6, 3.3, 1.2, 1.3, -2.5, 2.7, 0.6, -1.2, 1.0, 0.7] },
  { id: "velka", nimi: "Julkinen velka", otsikko: "Julkinen velka", yksikko: "% bruttokansantuotteesta", muoto: pros, tyyppi: "viiva",
    haku: "gov_10dd_edpt1?format=JSON&geo=FI&unit=PC_GDP&sector=S13&na_item=GD", taulu: "gov_10dd_edpt1", huom: "Valtio, kunnat, hyvinvointialueet ja sosiaaliturvarahastot yhteensä.",
    arvot: [42.1, 40.2, 36.0, 34.7, 44.1, 50.1, 52.0, 57.9, 60.8, 64.8, 68.8, 68.6, 66.6, 65.4, 65.3, 75.3, 73.1, 74.1, 77.2, 82.5, 88.4] },
  { id: "alijaama", nimi: "Yli- ja alijäämä", otsikko: "Julkisen talouden yli- tai alijäämä", yksikko: "% bruttokansantuotteesta", muoto: pros, tyyppi: "pylvas",
    haku: "gov_10dd_edpt1?format=JSON&geo=FI&unit=PC_GDP&sector=S13&na_item=B9", taulu: "gov_10dd_edpt1", huom: "Nollan alapuolella menot olivat tuloja suuremmat.",
    arvot: [2.7, 4.0, 5.1, 4.2, -2.5, -2.6, -1.0, -2.2, -2.5, -3.0, -2.4, -1.7, -0.6, -0.9, -0.9, -5.5, -2.7, -0.2, -3.0, -4.4, -3.8] },
  { id: "korot", nimi: "Velan korot", otsikko: "Julkisen velan korkomenot", yksikko: "miljoonaa euroa vuodessa", muoto: n => `${fmt(Math.round(n))} M€`, tyyppi: "viiva", nollasta: true, euroina: 1e6,
    haku: "gov_10a_main?format=JSON&geo=FI&unit=MIO_EUR&sector=S13&na_item=D41PAY", taulu: "gov_10a_main",
    arvot: [2653, 2581, 2650, 2713, 2414, 2637, 2930, 3040, 2740, 2684, 2565, 2481, 2342, 2266, 2033, 1584, 1265, 1497, 3173, 4340, 4559] },
  { id: "inflaatio", nimi: "Hintojen nousu", otsikko: "Hintojen nousu", yksikko: "yhdenmukaistettu kuluttajahintaindeksi, vuosimuutos %", muoto: pros, tyyppi: "pylvas",
    haku: "prc_hicp_ainr?format=JSON&geo=FI&unit=RCH_A_AVG&coicop18=TOTAL", taulu: "prc_hicp_ainr",
    arvot: [0.8, 1.3, 1.6, 3.9, 1.6, 1.7, 3.3, 3.2, 2.2, 1.2, -0.2, 0.4, 0.8, 1.2, 1.1, 0.4, 2.1, 7.2, 4.3, 1.0, 1.8] },
  { id: "syntyneet", nimi: "Syntyneet", otsikko: "Syntyneet lapset", yksikko: "lasta vuodessa", muoto: n => fmt(Math.round(n)), tyyppi: "viiva", nollasta: true,
    haku: "demo_gind?format=JSON&geo=FI&indic_de=LBIRTH", taulu: "demo_gind", huom: "Vaikuttaa tuleviin koulu-, päivähoito- ja eläkemenoihin.",
    arvot: [57745, 58840, 58729, 59530, 60430, 60980, 59961, 59493, 58134, 57232, 55472, 52814, 50323, 47577, 45613, 46463, 49594, 44951, 43383, 43720, 45832] }
];

/** JSON-stat → [[year, value], …]. Only the time dimension may have more than one member. */
export function lueJsonStat(d) {
  const i = d?.id?.indexOf("time");
  if (!(i >= 0) || d.size.some((n, k) => k !== i && n !== 1)) throw new Error("odottamaton muoto");
  return Object.entries(d.dimension.time.category.index).sort((a, b) => a[1] - b[1])
    .map(([v, k]) => [Number(v), d.value[k]]).filter(([v, x]) => Number.isInteger(v) && Number.isFinite(x));
}

const omat = s => s.arvot.map((x, i) => [ALKU + i, x]);
/** A new series must be as long as ours and close to it where they overlap. */
export function uskottava(s, uusi) {
  const v = Object.fromEntries(uusi), o = omat(s), vali = Math.max(...s.arvot) - Math.min(...s.arvot);
  return o.every(([y, x]) => Number.isFinite(v[y]) && Math.abs(v[y] - x) <= vali * 0.25);
}

export function sarjat(db) {
  return SARJAT.map(s => { const t = db.sarja(s.id); return { ...s, pisteet: t ? JSON.parse(t.pisteet) : omat(s), haettu: t?.haettu ?? "2026-12-22" }; });
}

let viimeksi = 0;
export async function paivitaSarjat(db, { haku = fetch, loki = console.warn, nyt = Date.now(), pakota = false } = {}) {
  if (!pakota && nyt - viimeksi < 864e5) return 0;
  viimeksi = nyt;
  let n = 0;
  for (const s of SARJAT) try {
    const r = await haku(`${API}${s.haku}&sinceTimePeriod=${ALKU}`, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const p = lueJsonStat(await r.json());
    if (!uskottava(s, p)) throw new Error("luvut poikkeavat liikaa");
    db.tallennaSarja(s.id, p); n++;
  } catch (e) { loki(`Eurostat ${s.id}: ${e.message}`); }
  return n;
}

/** Round axis steps: 1, 2 or 5 times a power of ten. */
function askel(vali) { const p = 10 ** Math.floor(Math.log10(vali / 4)), k = vali / 4 / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; }

function kuvaaja(s) {
  const W = 640, H = 270, vas = 70, oik = 120, yla = 26, ala = 30, p = s.pisteet, xs = p.map(q => q[1]);
  const pohja = s.tyyppi === "pylvas" || s.nollasta ? Math.min(0, ...xs) : Math.min(...xs);
  const a = askel(Math.max(...xs) - pohja), lo = Math.floor(pohja / a) * a, hi = Math.ceil(Math.max(...xs) / a) * a;
  const lev = (W - vas - oik) / p.length, X = i => vas + lev * (i + 0.5), Y = v => yla + (H - yla - ala) * (hi - v) / (hi - lo);
  let g = "";
  for (let k = 0; lo + k * a <= hi + a / 100; k++) {
    const v = lo + k * a, y = Y(v), nolla = Math.abs(v) < a / 100;
    g += `<line x1="${vas}" x2="${W - oik}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${nolla ? "#8a87a0" : "#E4E2EE"}"/><text x="${vas - 8}" y="${(y + 5).toFixed(1)}" text-anchor="end">${esc(v.toLocaleString("fi-FI").replace("-", "−"))}</text>`;
  }
  p.forEach(([v], i) => { if (v % 5 === 0) g += `<text x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">${v}</text>`; });
  if (s.tyyppi === "pylvas") p.forEach(([, x], i) => { const y = Math.min(Y(x), Y(0)), h = Math.max(1, Math.abs(Y(x) - Y(0))); g += `<rect x="${(X(i) - lev / 2 + 2).toFixed(1)}" y="${y.toFixed(1)}" width="${(lev - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="#0B7F63"/>`; });
  else g += `<polyline fill="none" stroke="#0B7F63" stroke-width="2.5" stroke-linejoin="round" points="${p.map(([, x], i) => `${X(i).toFixed(1)},${Y(x).toFixed(1)}`).join(" ")}"/>`;
  const n = p.length - 1, [, vx] = p[n];
  if (s.tyyppi === "viiva") g += `<circle cx="${X(n).toFixed(1)}" cy="${Y(vx).toFixed(1)}" r="5" fill="#0B7F63" stroke="#fff" stroke-width="2"/>`;
  g += `<text class="viime" x="${(X(n) + lev / 2 + 5).toFixed(1)}" y="${(Y(vx) + 5).toFixed(1)}">${esc(s.muoto(vx))}</text>`;
  // the whole column answers to a finger or the mouse, not only the thin mark
  g += p.map(([v, x], i) => `<rect class="osuma" x="${(X(i) - lev / 2).toFixed(1)}" y="${yla}" width="${lev.toFixed(1)}" height="${H - yla - ala}" data-t="${v}: ${esc(s.muoto(x))}" data-x="${X(i).toFixed(1)}"/>`).join("");
  return `<svg class="kuvaaja" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${s.otsikko} ${p[0][0]}–${p[n][0]}. Viimeisin ${s.muoto(vx)}. Luvut taulukossa alla.`)}">${g}<line class="osoitin" y1="${yla}" y2="${H - ala}" stroke="#17123A" visibility="hidden"/></svg>`;
}

/** One plain sentence, worked out from the figures and nothing else. */
export function tiivis(s) {
  const p = s.pisteet, [v, x] = p.at(-1), [v0, x0] = p[0], m = p.reduce((a, b) => (b[1] > a[1] ? b : a));
  return `Vuonna ${v} luku oli ${s.muoto(x)}${m[0] === v ? ", koko jakson korkein" : ""}. Vuonna ${v0} se oli ${s.muoto(x0)}.` + (m[0] === v || m[0] === v0 ? "" : ` Korkeimmillaan se oli ${s.muoto(m[1])} vuonna ${m[0]}.`);
}

export const TALOUSTYYLI = `<style>
 .wrap{max-width:1040px}
 .talous{display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:start}
 .sivuvalikko{position:sticky;top:16px;display:grid;gap:4px}
 .sivuvalikko a{display:block;padding:11px 14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none}
 .sivuvalikko a:hover{background:rgba(23,18,58,.09)}.sivuvalikko a[aria-current]{background:var(--ink);color:#fff}
 .talous section{scroll-margin-top:70px}.talous h2{font-size:22px;margin:0 0 2px}
 .kuvaaja{display:block;width:100%;height:auto;touch-action:pan-y}.kuvaaja text{font:13px Inter,Arial,sans-serif;fill:#5d5975}.kuvaaja .viime{font-weight:700;font-size:15px;fill:#17123A}
 .osuma{fill:transparent}.lukema{min-height:1.4em;font-weight:700;font-size:15px;margin:6px 0 2px}
 .talous table{border-collapse:collapse;font-size:15px;width:100%}.talous td,.talous th{text-align:right;padding:6px 4px;border-bottom:1px solid #EDEDED;font-variant-numeric:tabular-nums}.talous td:first-child,.talous th:first-child{text-align:left}
 @media(max-width:760px){.talous{grid-template-columns:minmax(0,1fr);gap:12px}
  .sivuvalikko{display:flex;overflow-x:auto;top:0;z-index:2;background:#FFD84D;margin:0 -16px;padding:8px 16px}.sivuvalikko a{white-space:nowrap;background:rgba(23,18,58,.09);border-radius:99px}
  .kuvaaja text{font-size:23px}.kuvaaja .viime{font-size:26px}}
</style>`;

export function suomiRunko(lista) {
  return `${TALOUSTYYLI}<h1>Suomi nyt</h1><p class="lede">Talous yhdellä silmäyksellä vuodesta ${ALKU}. Kosketa kuvaajaa, niin näet vuoden luvun.</p>
<div class="talous"><nav class="sivuvalikko" aria-label="Kuvaajat">${lista.map((s, i) => `<a href="#${s.id}"${i ? "" : ' aria-current="true"'}>${esc(s.nimi)}</a>`).join("")}</nav>
<div>${lista.map(s => { const x = s.pisteet.at(-1)[1]; return `<section class="card" id="${s.id}"><h2>${esc(s.otsikko)}</h2><p class="small">${esc(s.yksikko)}</p>
${kuvaaja(s)}<p class="lukema" aria-hidden="true"></p><p style="margin:0 0 8px">${esc(tiivis(s))}${s.euroina ? ` <a href="/summa/${Math.round(x * s.euroina)}/">Paljonko se on?</a>` : ""}</p>
${s.huom ? `<p class="small">${esc(s.huom)}</p>` : ""}<details><summary style="cursor:pointer;font-weight:700;padding:8px 0">Luvut taulukkona</summary><table><thead><tr><th scope="col">Vuosi</th><th scope="col">Luku</th></tr></thead><tbody>${[...s.pisteet].reverse().map(([v, y]) => `<tr><td>${v}</td><td>${esc(s.muoto(y))}</td></tr>`).join("")}</tbody></table></details>
<p class="small" style="margin:8px 0 0">Lähde: <a href="https://ec.europa.eu/eurostat/databrowser/view/${s.taulu}/default/table" rel="noopener">Eurostat, ${s.taulu}</a>, haettu ${new Date(`${s.haettu.slice(0, 10)}T12:00:00Z`).toLocaleDateString("fi-FI")}</p></section>`; }).join("")}</div></div>
<script>
(function(){
 document.querySelectorAll(".kuvaaja").forEach(function(k){var o=k.querySelector(".osoitin"),l=k.nextElementSibling;
  function n(e){var r=document.elementFromPoint(e.clientX,e.clientY);if(!r||!r.dataset||!r.dataset.t||!k.contains(r))return;l.textContent=r.dataset.t;o.setAttribute("x1",r.dataset.x);o.setAttribute("x2",r.dataset.x);o.setAttribute("visibility","visible")}
  k.addEventListener("pointermove",n);k.addEventListener("pointerdown",n);
  k.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"){l.textContent="";o.setAttribute("visibility","hidden")}})});
 var v=[].slice.call(document.querySelectorAll(".sivuvalikko a")),s=v.map(function(a){return document.querySelector(a.getAttribute("href"))}),j=0;
 function p(){j=0;var i=0,loppu=innerHeight+scrollY>=document.body.scrollHeight-4;s.forEach(function(x,k){if(x.getBoundingClientRect().top<innerHeight*.35)i=k});if(loppu)i=s.length-1;v.forEach(function(a,k){if(k===i){if(!a.hasAttribute("aria-current")){a.setAttribute("aria-current","true");var n=a.parentNode;if(n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-40}}else a.removeAttribute("aria-current")})}
 addEventListener("scroll",function(){if(!j)j=requestAnimationFrame(p)},{passive:true});
})();
</script>`;
}
