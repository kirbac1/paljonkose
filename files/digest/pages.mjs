/** pages.mjs — news, database, subscription and editor pages (Finnish only for now). */
import { esc, fmt, shell } from "../render.mjs";
import { vertailut } from "./text.mjs";
import { AIHEET, ALUEET } from "./topics.mjs";
import { suomiRunko } from "./talous.mjs";

const TYYLI = `<style>
 .wrap{max-width:720px}
 .nav{display:flex;gap:4px 14px;flex-wrap:wrap;font-weight:700;font-size:15px;margin:0 0 22px}
 .nav a{padding:10px 0;text-decoration:none}.nav a[aria-current]{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}
 .chips{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 10px}
 .chip{font:inherit;font-size:14px;font-weight:600;background:rgba(23,18,58,.09);color:var(--ink);border-radius:99px;padding:10px 15px;text-decoration:none}
 .chip[aria-current]{background:var(--ink);color:#fff}
 .story h2,.story h1{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;line-height:1.15;margin:0 0 9px;letter-spacing:-.01em}
 .story h2{font-size:22px}.story h2 a{text-decoration:none}.story h2 a:hover{text-decoration:underline}
 .story h1{font-size:clamp(27px,6vw,38px)}
 .meta{font-size:13.5px;color:#5d5975;margin:0 0 8px}
 .instead{background:#0B7F63;color:#fff;border-radius:14px;padding:11px 15px;font-weight:700;margin:14px 0 0}
 .calcbox{border:2px dashed #17123A40;border-radius:16px;padding:16px;margin:20px 0 0}
 .calcbox h2{font-size:18px;margin:0 0 4px}.small{font-size:14px;color:#5d5975;margin:0 0 12px}
 .vote{display:flex;width:100%;justify-content:space-between;gap:12px;text-align:left;background:#F3F1FA;color:var(--ink);border-radius:13px;padding:14px 15px;margin:0 0 8px;position:relative;overflow:hidden}
 .vote small{display:block;font-weight:400;font-size:14px;line-height:1.35;margin-top:3px}
 .palkki{margin:0 0 13px}.palkki p{display:flex;justify-content:space-between;gap:12px;margin:0 0 4px}.palkki p b:last-child{white-space:nowrap}.palkki i{display:block;height:12px;min-width:4px;border-radius:4px;background:#0B7F63}
 .vote>*{position:relative}.vote .pc{white-space:nowrap}.vote i{position:absolute;inset:0 auto 0 0;background:#FFD84D;width:0;transition:width .4s}
 .vote[aria-pressed=true]{outline:3px solid var(--ink);outline-offset:-3px}
 .share{display:flex;gap:9px;flex-wrap:wrap;margin:20px 0 0}
 .share>*{flex:1 1 150px;text-align:center;font-weight:700;font-size:15px;border-radius:99px;padding:14px 18px;text-decoration:none;background:var(--ink);color:#fff}
 .share .alt{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
 button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #17123A;outline-offset:2px}
 fieldset{border:0;padding:0;margin:0 0 18px}legend{font-weight:700;margin:0 0 8px;padding:0}
 .check{display:inline-flex;align-items:center;gap:8px;background:#F3F1FA;border-radius:99px;padding:10px 15px;margin:0 6px 8px 0;font-size:15px;font-weight:600;cursor:pointer}
 .check input{width:18px;height:18px;margin:0;accent-color:#17123A}
 label.f{display:block;font-weight:700;font-size:15px;margin:0 0 14px}
 label.f input,label.f select,label.f textarea{display:block;width:100%;max-width:none;font:inherit;font-weight:400;margin-top:6px;padding:12px 13px;border:2px solid var(--ink);border-radius:11px;background:#fff}
 .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0 12px}
 .item{padding:15px 0;border-bottom:1px solid #EDEDED;display:grid;grid-template-columns:1fr auto;gap:4px 16px}
 .item:last-child{border:0}.item b{display:block}.item .eur{font-weight:800;font-size:18px;text-align:right;white-space:nowrap}
 .item .small{margin:2px 0 0}
 @media(max-width:520px){.item{grid-template-columns:1fr}.item .eur{text-align:left}}
 .signup h2{font-size:21px;line-height:1.2;margin:0 0 4px}
 .signup .go{display:flex;gap:9px;flex-wrap:wrap}.signup .go input{flex:1 1 220px;min-width:0;max-width:none;font:inherit;font-size:16px;padding:14px;border:2px solid var(--ink);border-radius:12px;background:#fff}
 .signup .go button{flex:0 1 auto;padding:14px 24px}@media(max-width:520px){.signup .go button{flex:1 1 100%}}
 .msg{background:#fff;border-left:5px solid #0B7F63;border-radius:12px;padding:13px 16px;font-weight:600;margin:0 0 16px}
 .msg.bad{border-color:#D81E4A}
</style>`;

const nav = nyt => `<nav class="nav" aria-label="Sivut">${[["/", "Laskuri"], ["/uutiset/", "Uutiset"], ["/tietokanta/", "Tietokanta"], ["/suomi/", "Suomi nyt"], ["/tilaa/", "Tilaa"]]
  .map(([h, t]) => `<a href="${h}"${h === nyt ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;

export const sivu = ({ osa, body, kuva, noindex, valikko = nav(osa), ...o }) => {
  let h = shell({ ...o, body: TYYLI + valikko + body }).replace(/<div class="topbar">[\s\S]*?<\/div>\s*/, "");
  if (kuva) h = h.replace(`${o.site}/og-default.png`, kuva);
  h = h.replace('<meta name="twitter:card"', `<meta property="og:url" content="${o.site}${o.path}">\n<meta name="twitter:card"`);
  return noindex ? h.replace("<head>", '<head><meta name="robots" content="noindex">') : h;
};

export const euroa = n => n >= 1e9 ? `${(n / 1e9).toLocaleString("fi-FI", { maximumFractionDigits: 2 })} mrd €`
  : n >= 1e6 ? `${(n / 1e6).toLocaleString("fi-FI", { maximumFractionDigits: 1 })} M€` : `${fmt(Math.round(n))} €`;
const paiva = p => new Date(`${p.slice(0, 10)}T12:00:00Z`).toLocaleDateString("fi-FI");
const meta = j => `<p class="meta">${esc(AIHEET[j.aihe] || j.aihe)} · ${esc(ALUEET[j.alue] || j.alue)} · ${paiva(j.pvm)}</p>`;

const kohta = (nimi, arvo, kohdat, muu) => `<div class="chips" role="group" aria-label="${nimi}">${[["", "Kaikki"], ...Object.entries(kohdat)].map(([id, t]) => {
  const p = new URLSearchParams(Object.entries({ ...muu, [nimi.toLowerCase()]: id }).filter(([, v]) => v));
  return `<a class="chip"${id === arvo ? ' aria-current="true"' : ""} href="/uutiset/${p.size ? `?${p}` : ""}">${esc(t)}</a>`; }).join("")}</div>`;

/** Only the address is asked here. Topics come after the link in the first message. */
const tilausruutu = (auki, otsikko = "Päivän rahat sähköpostiin") => auki ? `<form class="card signup" method="post" action="/tilaa/"><h2>${otsikko}</h2>
<p class="small">Korkeintaan yksi lyhyt kirje päivässä. Ilmainen.</p>
<div class="go"><input type="email" name="email" required autocomplete="email" maxlength="254" aria-label="Sähköpostiosoite" placeholder="Sähköpostiosoitteesi"><button>Tilaa</button></div>
<div style="position:absolute;left:-9999px" aria-hidden="true"><label>Jätä tyhjäksi<input name="nettisivu" tabindex="-1" autocomplete="off"></label></div>
<p class="small" style="margin:12px 0 0">Käytämme osoitetta vain kirjettä varten. <a href="/tietosuoja/">Tietosuoja</a></p></form>`
  : `<div class="card"><strong>Päivän rahat sähköpostiin:</strong> tilaus avautuu pian.</div>`;

export function uutisetHtml(jutut, { site, yksikot, aihe, alue, auki }) {
  const body = `<h1>Päivän rahat</h1>
<p class="lede">Mihin yhteistä rahaa käytettiin, ja mitä muuta samalla summalla saisi. Lyhyesti ja lähteen kanssa.</p>
${auki ? tilausruutu(true) : ""}
${kohta("Aihe", aihe, AIHEET, { alue })}${kohta("Alue", alue, ALUEET, { aihe })}
<div style="height:10px"></div>
${jutut.map(j => { const v = vertailut(j, yksikot, 1)[0]; return `<article class="card story">${meta(j)}
  <h2><a href="/uutiset/${j.id}/">${esc(j.otsikko)}</a></h2><p style="margin:0">${esc(j.tiivistelma)}</p>
  ${v ? `<p class="instead">Samalla rahalla: ${fmt(v.count)} ${esc(v.label)}</p>` : ""}</article>`; }).join("")
  || `<div class="card">${aihe || alue ? `Tällä rajauksella ei ole vielä uutisia. <a href="/uutiset/">Näytä kaikki</a>`
    : `Uutisia ei ole vielä julkaistu. Sillä välin voit selata <a href="/tietokanta/">tietokantaa</a>.`}</div>`}
${auki ? "" : tilausruutu(false)}`;
  return sivu({ osa: "/uutiset/", title: "Päivän rahat", path: "/uutiset/", site, body,
    desc: "Lyhyet uutiset julkisesta rahasta: mitä maksettiin ja mitä muuta samalla saisi." });
}

/** The vote's options: the comparisons, plus keeping the money where it went. */
export const vaihtoehdot = (j, yksikot) => {
  const v = vertailut(j, yksikot, 3);
  return v.length ? [...v.map(x => ({ id: x.id, teksti: `${fmt(x.count)} ${x.label}`, idea: x.idea, cost: x.cost })), { id: "sama", teksti: "Juuri tähän, mihin se meni" }] : [];
};

export function juttuHtml(j, { site, yksikot, auki }) {
  const url = `${site}/uutiset/${j.id}/`, valinnat = vaihtoehdot(j, yksikot);
  const body = `<article class="card story">${meta(j)}<h1>${esc(j.otsikko)}</h1>
<p style="font-size:18px;margin:0">${esc(j.tiivistelma)}</p>
<p style="margin:12px 0 0">Lähde: <a href="${esc(j.lahde_url)}" rel="noopener">${esc(j.lahde_nimi)}</a></p>
${j.muualla.length ? `<h2 style="font-size:20px;margin-top:24px">Miten muualla?</h2>${j.muualla.map(m =>
  `<p style="margin:0 0 8px"><strong>${esc(m.kuka)}:</strong> ${esc(euroa(m.summa))}. <a href="${esc(m.url)}" rel="noopener">Lähde</a></p>`).join("")}
  <p class="small">Sopimusten sisältö ja koko voivat erota, joten summat eivät ole suoraan vertailukelpoisia.</p>` : ""}
${valinnat.length ? `<section class="calcbox" aria-labelledby="q"><h2 id="q">Mihin sinä käyttäisit ${esc(euroa(j.summa))}?</h2>
<p class="small">Laskelma, ei väite siitä, mitä olisi pitänyt tehdä. Valitse yksi.</p>
<div id="votes">${valinnat.map(v => `<button type="button" class="vote" data-v="${v.id}" aria-pressed="false"><i></i><span>${esc(v.teksti)}${v.idea ? `<small>${esc(v.idea)}</small>` : ""}</span><span class="pc"></span></button>`).join("")}</div>
<p class="small" id="vn" role="status" style="margin:4px 0 0"></p>
<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700;padding:8px 0">Näin laskettiin</summary>
<p class="small" style="margin:6px 0 0">${valinnat.filter(v => v.cost).map(v => `${fmt(j.summa)} € ÷ ${fmt(v.cost)} € = ${esc(v.teksti)}`).join("<br>")}<br>Yksikköhinnat ovat suuruusluokka-arvioita. Raha ei ole vapaasti siirrettävissä menosta toiseen. <a href="/summa/${Math.round(j.summa)}/">Kaikki vertailut</a></p></details></section>` : ""}
${j.tekija === "agentti" ? `<p class="small" style="margin:16px 0 0">Tekoäly luonnosteli tekstin, ihminen tarkisti ja julkaisi sen.</p>` : j.analyysi.length ? `<p class="small" style="margin:16px 0 0">Tekoäly ehdotti vaihtoehtoja, ihminen tarkisti ne.</p>` : ""}
<div class="share"><button type="button" id="sh">Jaa</button>
<a class="alt" href="https://wa.me/?text=${encodeURIComponent(`${j.otsikko} ${url}`)}" rel="noopener">WhatsApp</a>
<a class="alt" href="/uutiset/${j.id}/kuva.png" download="paljonkose-${j.id}.png">Lataa kuva someen</a></div></article>
${tilausruutu(auki, "Lisää tällaisia sähköpostiin?")}
<script>
(function(){
 var u=${JSON.stringify(url)}, sh=document.getElementById("sh");
 sh.onclick=async function(){try{if(navigator.share){await navigator.share({title:document.title,url:u});return}await navigator.clipboard.writeText(u);sh.textContent="Linkki kopioitu ✓"}catch(e){if(e.name!=="AbortError")sh.textContent="Jakaminen ei onnistunut"}setTimeout(function(){sh.textContent="Jaa"},2200)};
 var box=document.getElementById("votes"); if(!box)return;
 var k="aani:${j.id}", b=[].slice.call(box.children), vn=document.getElementById("vn");
 function nayta(a,oma){var s=0;b.forEach(function(x){s+=a[x.dataset.v]||0});b.forEach(function(x){var p=s?Math.round(100*(a[x.dataset.v]||0)/s):0;x.querySelector("i").style.width=p+"%";x.querySelector(".pc").textContent=p+" %";x.setAttribute("aria-pressed",x.dataset.v===oma)});vn.textContent=s+(s===1?" vastaus":" vastausta")+". Leikkimielinen, ei otantatutkimus."}
 var oma=null;try{oma=localStorage.getItem(k)}catch(e){}
 if(oma)fetch("/api/aani/${j.id}").then(function(r){return r.json()}).then(function(d){nayta(d.aanet,oma)}).catch(function(){});
 b.forEach(function(x){x.onclick=function(){if(oma)return;var v=x.dataset.v;fetch("/api/aani/${j.id}",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({valinta:v})}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){oma=v;try{localStorage.setItem(k,v)}catch(e){}nayta(d.aanet,v)}).catch(function(){vn.textContent="Vastaus ei tallentunut. Yritä uudelleen."})}});
})();
</script>`;
  return sivu({ osa: "", title: j.otsikko, path: `/uutiset/${j.id}/`, site, body, desc: j.tiivistelma, kuva: `${site}/uutiset/${j.id}/og.png` });
}

export function tietokantaHtml({ yht, rivit }, { site, hae, alue, jarjestys, sivu: s, koko }) {
  const q = n => { const p = new URLSearchParams(Object.entries({ hae, alue, jarjestys: jarjestys === "suurin" ? "" : jarjestys, sivu: n > 1 ? n : "" }).filter(([, v]) => v)); return `/tietokanta/${p.size ? `?${p}` : ""}`; };
  const sivuja = Math.max(1, Math.ceil(yht / koko));
  const val = (o, a) => Object.entries(o).map(([id, t]) => `<option value="${id}"${id === a ? " selected" : ""}>${esc(t)}</option>`).join("");
  const body = `<h1>Tietokanta</h1><p class="lede">Julkisen rahan menoja yhdessä paikassa. Jokaisella luvulla on lähde. <a href="/tilastot/">Katso tilastot</a></p>
<form class="card" method="get" action="/tietokanta/"><label class="f">Hae<input type="search" name="hae" value="${esc(hae)}" placeholder="esim. ratikka tai ICEYE"></label>
<div class="row"><label class="f">Alue<select name="alue"><option value="">Kaikki</option>${val({ ...ALUEET, uusimaa: "Uusimaa" }, alue)}</select></label>
<label class="f">Järjestys<select name="jarjestys">${val({ suurin: "Suurin ensin", pienin: "Pienin ensin", uusin: "Uusin ensin" }, jarjestys)}</select></label></div><button>Hae</button></form>
<div class="card"><p class="small" role="status">${fmt(yht)} ${yht === 1 ? "meno" : "menoa"}. Osa riveistä sisältyy toisiinsa, joten niitä ei voi laskea yhteen.</p>
${rivit.map(m => `<div class="item"><div><b>${esc(m.nimi)}${m.saaja ? `: ${esc(m.saaja)}` : ""}</b><p class="small">${[m.maksaja, m.vuosi, m.kuvaus].filter(Boolean).map(esc).join(" · ")}${m.laatu === "arvio" ? " · arvio" : ""}<br>Lähde: ${/^https?:\/\//.test(m.lahde_url) ? `<a href="${esc(m.lahde_url)}" rel="noopener">${esc(m.lahde_nimi)}</a>` : esc(m.lahde_nimi)}</p></div>
<div class="eur">${esc(euroa(m.summa))}<p class="small"><a href="/summa/${Math.round(m.summa)}/">Paljonko se on?</a></p></div></div>`).join("") || "<p>Ei osumia. Kokeile lyhyempää hakusanaa.</p>"}
${sivuja > 1 ? `<p style="display:flex;justify-content:space-between;margin:16px 0 0;font-weight:700">${s > 1 ? `<a href="${esc(q(s - 1))}">← Edellinen</a>` : "<span></span>"}<span>${s} / ${sivuja}</span>${s < sivuja ? `<a href="${esc(q(s + 1))}">Seuraava →</a>` : "<span></span>"}</p>` : ""}</div>
<p>Lataa koko aineisto: <a href="/tietokanta.csv">CSV</a> tai <a href="/tietokanta.json">JSON</a></p>`;
  return sivu({ osa: "/tietokanta/", title: "Julkisen rahan tietokanta", path: "/tietokanta/", site, body, desc: "Hae valtion ja kaupunkien menoja lähteineen. Lataa CSV tai JSON." });
}

export const suomiHtml = (lista, { site }) => sivu({ osa: "/suomi/", title: "Suomi nyt: talous kuvaajina", path: "/suomi/", site, body: suomiRunko(lista),
  desc: "Työttömyys, talouskasvu, julkinen velka, korkomenot ja hinnat vuodesta 2005. Lähteenä Eurostat." });

const palkit = rivit => { const max = Math.max(...rivit.map(r => r.arvo), 1);
  return rivit.map(r => `<div class="palkki"><p><b>${r.url ? `<a href="${esc(r.url)}">${esc(r.nimi)}</a>` : esc(r.nimi)}</b><b>${esc(r.teksti)}</b></p><i style="width:${(100 * r.arvo / max).toFixed(1)}%"></i></div>`).join(""); };

export function tilastotHtml(t, { site, yksikot }) {
  const kortti = (otsikko, alla, rivit) => rivit.length ? `<section class="card"><h2 style="font-size:21px;margin:0 0 4px">${otsikko}</h2><p class="small">${alla}</p>${palkit(rivit)}</section>` : "";
  const nimet = { ...Object.fromEntries(yksikot.map(u => [u.id, u.label])), sama: "Juuri tähän, mihin raha meni" };
  const aanet = t.aanet.filter(a => nimet[a.valinta]), N = aanet.reduce((s, a) => s + a.n, 0);
  const body = `<h1>Tilastot</h1><p class="lede">Tietokannan luvut yhdellä silmäyksellä.</p>
${kortti("Suurimmat summat", "Mukana on myös suunnitelmia ja budjetin tunnuslukuja. Osa sisältyy toisiinsa, joten näitä ei voi laskea yhteen.", t.suurimmat.map(m => ({ nimi: [m.nimi, m.saaja, String(m.nimi).includes(m.vuosi) ? "" : m.vuosi].filter(Boolean).join(", "), arvo: m.summa, teksti: euroa(m.summa), url: `/summa/${Math.round(m.summa)}/` })))}
${kortti("Suurimmat saajat", "Tietokannan rivit, joissa saaja on nimetty. Ei kata kaikkea julkista rahaa.", t.saajat.map(s => ({ nimi: s.saaja, arvo: s.summa, teksti: euroa(s.summa), url: `/tietokanta/?hae=${encodeURIComponent(s.saaja)}` })))}
${N ? kortti("Mihin lukijat käyttäisivät rahan?", `${fmt(N)} vastausta kaikista uutisista. Leikkimielinen, ei otantatutkimus.`, aanet.map(a => ({ nimi: nimet[a.valinta], arvo: a.n, teksti: fmt(a.n) }))) : ""}
${kortti("Mistä tietoa on eniten?", "Rivien määrä tietokannassa.", t.alueet.map(a => ({ nimi: { ...ALUEET, uusimaa: "Uusimaa" }[a.alue] || a.alue, arvo: a.n, teksti: fmt(a.n), url: `/tietokanta/?alue=${encodeURIComponent(a.alue)}` })))}
<p><a href="/tietokanta/">Hae tietokannasta</a></p>`;
  return sivu({ osa: "/tietokanta/", title: "Tilastot julkisesta rahasta", path: "/tilastot/", site, body, desc: "Suurimmat menot ja saajat sekä se, mihin lukijat käyttäisivät rahan." });
}

const ruudut = (nimi, kohdat, valitut = []) => Object.entries(kohdat).map(([id, t]) => `<label class="check"><input type="checkbox" name="${nimi}" value="${id}"${valitut.includes(id) ? " checked" : ""}>${esc(t)}</label>`).join("");

export function tilaaHtml({ site, auki, viesti, huono }) {
  const body = `<h1>Päivän rahat sähköpostiin</h1><p class="lede">Korkeintaan yksi kirje päivässä, muutama lyhyt uutinen. Ilmainen, ja lopetat yhdellä painalluksella.</p>
${viesti ? `<p class="msg${huono ? " bad" : ""}" role="status">${esc(viesti)}</p>` : ""}
${auki ? (viesti && !huono ? "" : tilausruutu(true, "Aloita sähköpostista"))
  : `<div class="card">Kirjeen tilaus avautuu pian. Sillä välin uutiset löytyvät <a href="/uutiset/">täältä</a>, ja voit seurata niitä myös <a href="/uutiset.xml">RSS-syötteenä</a>.</div>`}`;
  return sivu({ osa: "/tilaa/", title: "Tilaa Päivän rahat", path: "/tilaa/", site, body, desc: "Lyhyt kirje julkisesta rahasta. Valitse aiheet ja kaupungit." });
}

/** Opened from the reader's own link: confirms the address and picks the topics. */
export const valinnatHtml = ({ site, tilaaja: t }) => sivu({ osa: "", title: "Valitse aiheet", path: "/tilaa/", site, noindex: true, desc: "Valitse aiheet",
  body: `<h1>${t.vahvistettu ? "Muuta aiheita" : "Mistä haluat kuulla?"}</h1><p class="lede">Valitse vapaasti. Jos et valitse mitään, saat kaiken.</p>
<form class="card" method="post" action="/tilaa/vahvista/${encodeURIComponent(t.avain)}/"><input type="hidden" name="valinnat" value="1">
<fieldset><legend>Aiheet</legend>${ruudut("aiheet", AIHEET, t.aiheet)}</fieldset>
<fieldset><legend>Alueet</legend>${ruudut("alueet", ALUEET, t.alueet)}</fieldset>
<button style="width:100%;padding:15px">${t.vahvistettu ? "Tallenna" : "Vahvista tilaus"}</button></form>` });

/** A button instead of acting on the link itself: mail scanners open every link. */
export const nappiHtml = ({ site, otsikko, teksti, nappi, polku }) => sivu({ osa: "", title: otsikko, path: "/tilaa/", site, noindex: true, desc: otsikko,
  body: `<h1>${esc(otsikko)}</h1><div class="card"><p style="margin-top:0">${esc(teksti)}</p>${nappi ? `<form method="post" action="${esc(polku)}"><button>${esc(nappi)}</button></form>` : `<a href="/uutiset/">Lue uutiset</a>`}</div>` });

export const tietosuojaHtml = ({ site, yhteys, brevo = /brevo\.com$/i.test(process.env.SMTP_HOST || "") }) => sivu({ osa: "", title: "Tietosuoja", path: "/tietosuoja/", site, desc: "Mitä tietoja Paljonko se on? tallentaa.",
  body: `<h1>Tietosuoja</h1><div class="card"><p style="margin-top:0"><strong>Kirjeen tilaajat.</strong> Tallennamme sähköpostiosoitteen, valitsemasi aiheet ja alueet sekä tilauksen ja viimeisen kirjeen ajan. Käytämme niitä vain kirjeen lähettämiseen, ja peruste on suostumuksesi.</p>
<p><strong>Kuinka kauan.</strong> Tiedot poistetaan heti, kun lopetat tilauksen, ja varmuuskopioista kahden viikon kuluessa. Vahvistamaton osoite poistetaan viikon kuluttua.</p>
<p><strong>Äänet.</strong> Äänestyksestä tallennetaan vain lukumäärä. Selaimesi muistaa, mitä valitsit.</p>
<p><strong>Analytiikka.</strong> Laskemme pyyntöjä, vasteaikoja ja virheitä. Jos sallit analytiikan sivun alareunasta, laskemme myös toimintoja ja käyttötapoja näyttökoon mukaan. Valinta säilyy selaimessa ja ryhmät välilehden ajan. Voit perua luvan samasta paikasta. Tilastoihin tallennamme vain päiväkohtaiset summat 90 päivän ajaksi ilman henkilökohtaisia tunnisteita, lomaketietoja tai syöttämiäsi summia.</p>
<p><strong>Uutiskirjeet.</strong> Kirjeissä ei ole seurantakuvia, emmekä myy osoitteita.${brevo ? " Kirjeet lähtevät Brevo-palvelun kautta, joka käsittelee osoitetta puolestamme." : ""} Sivuston fontit haetaan Googlen palvelimelta, joka näkee IP-osoitteesi.</p>
<p style="margin-bottom:0"><strong>Oikeutesi.</strong> Voit pyytää tietosi, korjata ne tai poistaa ne${yhteys ? `: ${esc(yhteys)}` : ""}. Voit myös valittaa tietosuojavaltuutetulle (tietosuoja.fi).</p></div>` });

/* ── editor ── */
const HALLINTA = { "/hallinta/": "Jutut", "/hallinta/uutiskirjeet/": "Uutiskirjeet", "/hallinta/analytiikka/": "Analytiikka" };
const HALLINTATYYLI = `<style>
 .wrap{max-width:940px}
 .yla{display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap;border-bottom:2px solid var(--ink);padding:0 0 14px;margin:0 0 26px}
 .yla .logo{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:20px;text-decoration:none}
 .yla nav{display:flex;gap:4px;flex-wrap:wrap;flex:1}
 .yla nav a{padding:10px 15px;border-radius:99px;font-weight:700;font-size:15px;text-decoration:none}
 .yla nav a:hover{background:rgba(23,18,58,.09)}.yla nav a[aria-current]{background:var(--ink);color:#fff}
 .yla form{margin:0}.yla button{background:#fff;color:var(--ink);border:2px solid var(--ink);border-radius:99px;padding:9px 16px;font-size:14px}
 .tila{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 16px}
 .tila div{background:#fff;border-radius:16px;padding:14px 16px;font-size:14px}.tila b{display:block;font-size:24px;line-height:1.2}
 .avaa{background:#fff;border-radius:18px;margin:0 0 10px}
 .avaa>summary{display:grid;grid-template-columns:1fr auto auto;gap:4px 14px;align-items:center;padding:16px 20px;cursor:pointer;list-style:none;border-radius:18px}
 .avaa>summary::-webkit-details-marker{display:none}.avaa>summary::after{content:"+";font-size:24px;font-weight:700;line-height:1}
 .avaa[open]>summary::after{content:"−"}.avaa>summary:hover b{text-decoration:underline}
 .avaa>summary:focus-visible{outline:3px solid #17123A;outline-offset:2px}
 .avaa>summary b{overflow-wrap:anywhere}.avaa>summary .small{display:block;margin:3px 0 0}.avaa .summa{font-weight:800;white-space:nowrap}
 .avaa>.sis{padding:4px 20px 14px}
 @media(max-width:620px){.yla nav{order:3;flex:1 0 100%;gap:2px}.yla nav a{padding:10px 12px}.yla .logo{flex:1}
  .tila{grid-template-columns:1fr 1fr}.avaa>summary{padding:14px 16px}.avaa>.sis{padding:4px 16px 12px}}
</style>`;

/** The three admin pages share one header: where you are, and the way out. */
export const hallintaSivu = ({ path, body, ...o }) => sivu({ ...o, path, desc: "Hallinta", noindex: true,
  valikko: `${HALLINTATYYLI}<header class="yla"><a class="logo" href="/">÷ paljonkose.fi</a>
<nav aria-label="Hallinta">${Object.entries(HALLINTA).map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
<form method="post" action="/hallinta/ulos/"><button>Kirjaudu ulos</button></form></header>`, body });

const valinta = (nimi, o, a) => `<select name="${nimi}">${Object.entries(o).map(([id, t]) => `<option value="${id}"${id === a ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
const lomake = (j, nappi, polku, lisa = "") => `<form method="post" action="${polku}"><label class="f">Otsikko<input name="otsikko" maxlength="120" required value="${esc(j.otsikko || "")}"></label>
<label class="f">Tiivistelmä, omin sanoin<textarea name="tiivistelma" rows="3" maxlength="400" required>${esc(j.tiivistelma || "")}</textarea></label>
<div class="row"><label class="f">Summa euroina<input name="summa" inputmode="numeric" value="${j.summa ? Math.round(j.summa) : ""}"></label>
<label class="f">Aihe${valinta("aihe", AIHEET, j.aihe || "raha")}</label><label class="f">Alue${valinta("alue", ALUEET, j.alue || "valtio")}</label></div>
<div class="row"><label class="f">Lähteen nimi<input name="lahde_nimi" required value="${esc(j.lahde_nimi || "")}"></label><label class="f">Lähteen linkki<input name="lahde_url" type="url" required value="${esc(j.lahde_url || "")}"></label></div>
<label class="f">Miten muualla? Yksi riville: kuka; summa; linkki<textarea name="muualla" rows="2">${esc((j.muualla || []).map(m => `${m.kuka}; ${m.summa}; ${m.url}`).join("\n"))}</textarea></label>${lisa}${nappi}</form>`;

export function hallintaHtml({ site, ehdotukset, vinkit, julkaistut, viesti, huono, avoin, postiAuki, agentit: g }) {
  const nappi = (t, arvo, alt) => `<button name="toiminto" value="${arvo}" style="margin:0 8px 8px 0${alt ? ";background:#E9E7F2;color:#17123A" : ""}">${t}</button>`;
  const body = `<h1>Jutut</h1>${viesti ? `<p class="msg${huono ? " bad" : ""}" role="status">${esc(viesti)}</p>` : ""}
<div class="tila"><div><b>${ehdotukset.length}</b>odottaa sinua</div><div><b>${vinkit.length}</b>vinkkiä</div><div><b>${postiAuki ? "Auki" : "Kiinni"}</b>uutiskirje</div><div><b>${g.avain ? "Päällä" : "Pois"}</b>tekoäly</div></div>
<details class="avaa"${!g.avain || !postiAuki || g.ajo?.tulos?.virheita ? " open" : ""}><summary><b>Agentit ja kirje</b><span></span></summary><div class="sis">
<p>${g.avain ? `Tekoälyavain on paikallaan. Tässä kuussa noin ${g.kulut.kuukausi.toFixed(2).replace(".", ",")} $, raja ${g.rajat.kuukausi} $.` : "ANTHROPIC_API_KEY puuttuu: syötteistä tulee vain vinkkejä, ei luonnoksia."}<br>
${g.avain ? `Tänään: ${[["luonnos", "luonnoksia"], ["etsinta", "etsintöjä"], ["vertailu", "vertailuja"], ["analyysi", "analyysejä"]].map(([k, t]) => `${t} ${g.kulut.tanaan[k] || 0}/${g.rajat.paiva[k]}`).join(", ")}.<br>` : ""}
${postiAuki ? `Kirje on auki. Viestejä tänään ${g.posti}/${g.postiraja}.` : "Kirje on kiinni: SMTP_HOST, MAIL_FROM tai CONTACT_EMAIL puuttuu."}<br>
${g.ajo ? `Viime ajo ${new Date(g.ajo.alku).toLocaleString("fi-FI", { timeZone: "Europe/Helsinki", dateStyle: "short", timeStyle: "short" })}: ${g.ajo.tulos ? `vinkkejä ${g.ajo.tulos.vinkkeja}, luonnoksia ${g.ajo.tulos.luonnoksia}, vertailuja ${g.ajo.tulos.vertailuja}, analyysejä ${g.ajo.tulos.analyyseja}, virheitä ${g.ajo.tulos.virheita}${g.ajo.tulos.rajat?.length ? `. ${esc(g.ajo.tulos.rajat.join(", "))}` : ""}` : "kesken"}.` : "Agentteja ei ole vielä ajettu."}</p>
<form method="post" action="/hallinta/aja/"><button>Aja agentit nyt</button></form></div></details>
<h2>Odottaa sinua (${ehdotukset.length})</h2><p>Tarkista luku ja nimi lähteestä ennen julkaisua.</p>
${ehdotukset.map(j => `<details class="avaa"${j.id === avoin ? " open" : ""}><summary><span><b>${esc(j.otsikko)}</b><span class="small">${j.tekija === "agentti" ? "Agentin luonnos" : "Käsin tehty"} · ${esc(ALUEET[j.alue] || j.alue)} · ${paiva(j.pvm)}</span></span><span class="summa">${j.summa ? esc(euroa(j.summa)) : ""}</span></summary><div class="sis"><p class="meta"><a href="${esc(j.lahde_url)}" target="_blank" rel="noopener noreferrer">Avaa lähde</a></p>
${lomake(j, (j.analyysi.length ? `<fieldset><legend>Analyytikon vaihtoehdot. Poista rasti, jos et halua.</legend><input type="hidden" name="analyysi" value="1">${j.analyysi.map(a => `<label class="check"><input type="checkbox" name="pida" value="${esc(a.id)}" checked>${j.summa ? fmt(Math.floor(j.summa / a.cost)) : ""} ${esc(a.label)}</label><label class="f"><input name="idea_${esc(a.id)}" maxlength="120" value="${esc(a.idea)}" aria-label="Idea: ${esc(a.label)}"></label>`).join("")}</fieldset>` : "") + nappi("Julkaise", "julkaise") + nappi("Tallenna", "tallenna", 1) + nappi("Hylkää", "hylkaa", 1), `/hallinta/juttu/${j.id}/`)}</div></details>`).join("") || '<div class="card">Ei odottavia juttuja.</div>'}
<h2>Vinkit syötteistä (${vinkit.length})</h2>
<div class="card">${vinkit.map(v => `<div class="item"><div><b><a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(v.otsikko)}</a></b><p class="small">${esc(v.lahde_nimi)}${v.pvm ? ` · ${paiva(v.pvm)}` : ""}</p></div>
<div class="eur">${v.summa ? esc(euroa(v.summa)) : ""}<form method="post" action="/hallinta/vinkki/"><input type="hidden" name="url" value="${esc(v.url)}"><button style="padding:7px 12px;font-size:13px;background:#E9E7F2;color:#17123A">Poista</button></form></div></div>`).join("") || "Ei uusia vinkkejä."}</div>
<h2>Uusi juttu</h2><details class="avaa"${avoin === "uusi" ? " open" : ""}><summary><b>Kirjoita uusi juttu</b><span></span></summary><div class="sis">${lomake({}, "<button>Lisää odottamaan</button>", "/hallinta/uusi/")}</div></details>
<h2>Julkaistut</h2><div class="card">${julkaistut.map(j => `<div class="item"><div><b><a href="/uutiset/${j.id}/">${esc(j.otsikko)}</a></b></div><form method="post" action="/hallinta/juttu/${j.id}/">${nappi("Poista näkyvistä", "piilota", 1)}</form></div>`).join("") || "Ei vielä yhtään."}</div>`;
  return hallintaSivu({ title: "Hallinta", path: "/hallinta/", site, body });
}

/* ── images ── */
const rivita = (s, n, max) => {
  const ulos = [""];
  for (const w of String(s).split(/\s+/)) {
    if ((ulos.at(-1) + " " + w).trim().length > n && ulos.at(-1)) ulos.push(w); else ulos[ulos.length - 1] = (ulos.at(-1) + " " + w).trim();
  }
  return ulos.length > max ? [...ulos.slice(0, max - 1), ulos[max - 1].slice(0, n - 1) + "…"] : ulos;
};
const T = (x, y, koko, vari, s, lisa = "") => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${koko}" font-weight="bold" fill="${vari}" ${lisa}>${esc(s)}</text>`;

/** Share image. The tall one suits an Instagram or Facebook feed. */
export function juttuSvg(j, yksikot, pysty = false) {
  const W = pysty ? 1080 : 1200, H = pysty ? 1350 : 630, v = vertailut(j, yksikot, pysty ? 3 : 1);
  const ots = rivita(j.otsikko, pysty ? 24 : 36, pysty ? 5 : 3), fs = pysty ? 60 : 42;
  let y = pysty ? 190 : 140, s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#FFD84D"/><rect x="48" y="48" width="${W - 96}" height="${H - 96}" rx="40" fill="#fff"/>`;
  for (const r of ots) { s += T(96, y, fs, "#17123A", r); y += fs * 1.2; }
  if (v.length) {
    y += pysty ? 60 : 24; s += T(96, y, pysty ? 34 : 28, "#5d5975", "Samalla rahalla saisi"); y += pysty ? 40 : 18;
    for (const x of v) { const k = pysty ? 88 : 104, l = fmt(x.count); y += k; s += T(96, y, k, "#D81E4A", l) + (pysty ? T(96, y + 46, 36, "#17123A", x.label) : T(96, y + 48, 38, "#17123A", x.label)); y += pysty ? 78 : 48; }
  } else for (const r of rivita(j.tiivistelma, pysty ? 36 : 48, pysty ? 7 : 4)) { y += pysty ? 50 : 42; s += T(96, y, pysty ? 38 : 32, "#5d5975", r); }
  return s + T(96, H - 86, pysty ? 32 : 26, "#17123A", `paljonkose.fi · lähde: ${j.lahde_nimi}`.slice(0, 54)) + "</svg>";
}

export const oletusSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#FFD84D"/>${T(80, 250, 132, "#17123A", "PALJONKO", 'letter-spacing="-4"')}${T(80, 385, 132, "#17123A", "SE ON?", 'letter-spacing="-4"')}${T(80, 480, 34, "#17123A", "Yhteinen raha arkisiksi asioiksi. Lähteet näkyvissä.")}<rect x="80" y="515" width="270" height="58" rx="29" fill="#17123A"/>${T(108, 554, 30, "#fff", "paljonkose.fi")}</svg>`;

export const syoteXml = (jutut, site) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Päivän rahat</title><link>${site}/uutiset/</link><description>Lyhyet uutiset julkisesta rahasta</description><language>fi</language>
${jutut.map(j => `<item><title>${esc(j.otsikko)}</title><link>${site}/uutiset/${j.id}/</link><guid>${site}/uutiset/${j.id}/</guid><pubDate>${new Date(j.julkaistu).toUTCString()}</pubDate><description>${esc(j.tiivistelma)}</description></item>`).join("\n")}
</channel></rss>`;
