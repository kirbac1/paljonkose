#!/usr/bin/env node
/**
 * fetch-data.mjs — fetches figures from open APIs and writes data.json.
 *
 * Run:  node fetch-data.mjs
 * Scheduled by: .github/workflows/update-data.yml (once a day)
 *
 * Why at build time, not in the browser:
 *   Government APIs don't guarantee CORS headers, so a direct call from
 *   the browser can fail. The fetch happens on the server; the page only
 *   ever reads its own data.json. The site stays static.
 *
 * Budget and wage comparisons use fixed reference years. Refresh them
 * together with their source notes and the corresponding plan prices.
 */

import fs from "node:fs/promises";
import { ITEMS_EN, UNITS_EN, SCOPES_EN, PAALUOKAT_EN } from "./i18n-data.mjs";

const OUT = "data.json";
const now = new Date().toISOString();

/* ── Source registry ────────────────────────────────────────────────────
   Every figure carries its own origin. This same object drives both the
   fetch and the page's "where does this figure come from" info. One
   source of truth, not two lists.                                       */

const SOURCES = {
  statfin: {
    name: "Tilastokeskus — StatFin (PxWeb API)",
    api: "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin",
    docs: "https://stat.fi/fi/palvelut/tilastodatapalvelut/avoin-data-ja-rajapinnat/tietokantojen-rajapintakaytto",
    licence: "CC BY 4.0",
    kind: "api"
  },
  plm: { name: "Puolustusministeriö — 8.12.2026", docs: "https://defmin.fi/-/puolustusministeri-hakkanen-suomelta-vahva-puolustustarvikeapupaketti-ukrainaan", kind: "manual" },
  kruunu: { name: "Helsingin kaupunki — 2021", docs: "https://www.sttinfo.fi/tiedote/69911837/pormestari-jan-vapaavuori-kaynnistaa-erityisselvityksen-kruunusillat-hankkeen-kustannusarvio--ja-paatoksentekoprosessista", kind: "manual" },
  jokeri2: { name: "Kaupunkiliikenne Oy", docs: "https://www.sttinfo.fi/tiedote/70077274/raide-jokeri-alitti-budjetin-lopullinen-kustannus-tarkentuu-jalkivastuuajan-jalkeen", kind: "manual" },
  yle: { name: "Yle", docs: "https://yle.fi/a/3-12447617", kind: "manual" },
  tkuta: { name: "Turku — 2026", docs: "https://www.turku.fi/sites/default/files/document/turun-kaupungin-toimintasuunnitelma-vuoden-2026-talousarvio-ja-vuosien-2026-2029-taloussuunnitelma.pdf", kind: "manual" },
  hum: { name: "Ulkoministeriö", docs: "https://um.fi/suomen-tuki-ukrainalle", kind: "manual" },
  def: { name: "VM — 2026 TA", docs: "https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026", kind: "manual" },
  budget: { name: "VM — 2026 TA", docs: "https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2026%2Fltae1%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A5%3A&year=2026", kind: "manual" },
  save: { name: "Valtioneuvosto — 1.9.2026", docs: "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10", kind: "manual" },
  stea: { name: "VM — 2027 TAE", docs: "https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2027%2Ftae%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A35%3A&year=2027", kind: "manual" },
  hel: { name: "Helsinki — 2026", docs: "https://www.hel.fi/static/helsinki/talousarvio/helsinki-talousarvio-tiivistelma-2026.pdf", kind: "manual" },
  tre: { name: "Tampere — 2026", docs: "https://www.tampere.fi/sites/default/files/2025-11/Talousarvio-2026.pdf", kind: "manual" },
  oul: { name: "Oulu — 2026", docs: "https://www.ouka.fi/media/15873/download", kind: "manual" },
  metro: { name: "Länsimetro Oy", docs: "https://www.lansimetro.fi/tietoa-meista/talous/ruoholahti-matinkyla/", kind: "manual" },
  stad: { name: "VTV", docs: "https://vtv.fi/raportti/valtiontalouden-tarkastusviraston-vuosikertomus-eduskunnalle-2021-2/", kind: "manual" },
  oo: { name: "Oodi", docs: "https://oodihelsinki.fi/mika-oodi/usein-kysyttya/", kind: "manual" },
  trat2: { name: "Tampereen Raitiotie Oy", docs: "https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/", kind: "manual" },
  tun: { name: "Liikennevirasto — 2018", docs: "https://www.doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?isAllowed=y&sequence=5#page=45", kind: "manual" },
  tram: { name: "Turku — 2026", docs: "https://www.turku.fi/ajankohtaista/turkuun-rakennetaan-raitiotie-raitiovaunut-kulkevat-turussa-vuonna-2033", kind: "manual" },
  apo2: { name: "HUS — 2022", docs: "https://arviointikertomushus.fi/wp-content/uploads/2023/04/Arviointikertomus-2022.pdf#page=65", kind: "manual" },
  ol: { name: "TVO — 2022", docs: "https://www.tvo.fi/material/sites/vanhattvo/20230215113517/HqC4RsY9z/TVO_Hallituksen-toimintakertomus-ja-tilinpaatos_2022.pdf#page=36", kind: "manual" },
  suo: { name: "Valtioneuvosto — VM", docs: "https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia", kind: "manual" },
  len: { name: "Suomi-rata Oy", docs: "https://lentorata.fi/wp-content/uploads/2022/10/Suomirata_Suurnopeusradan-paasuuntaselvitys_Vantaa-Tampere_RevB.pdf#page=17", kind: "manual" },
  kela: { name: "Kela — 2026", docs: "https://www.kela.fi/documents/d/guest/etuuksien-euromaaria-ja-tulorajoja-1-1-2026-pdf#page=1", kind: "manual" },
  sal: { name: "Tilastokeskus — 2024", docs: "https://stat.fi/fi/julkaisu/cmfzekguk478y07uqsyc5xfpt", kind: "manual" },
  sch: { name: "Opetushallitus — 2024", docs: "https://www.oph.fi/fi/uutiset/2025/koulutuksen-kustannukset-kasvoivat-edellisvuosia-vahemman-vuonna-2024", kind: "manual" },
  arvio: {
    name: "Paljonkose — esimerkkihinta",
    api: null,
    docs: null,
    licence: "suuruusluokka-arvio",
    kind: "estimate"
  }
};

/* ── Helpers ─────────────────────────────────────────────────────────── */

async function getJSON(url, opts = {}) {
  const res = await fetch(url, {
    headers: { "Accept": "application/json", "User-Agent": "paljonkose/1.0" },
    ...opts
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res.json();
}

/* Population comes from one table for the whole site.
 *
 * It used to come from two: Kuntien avainluvut for the cities and
 * vaerak for the country. While both were falling back to the same
 * hand-typed round numbers nobody noticed, but the moment they started
 * answering, they answered from different years — the key-figures
 * database is organised by regional division and its newest one is
 * 2023, while vaerak is at 2025. That put two different populations of
 * Finland on the same site: one under a state spending item, another
 * under the reader's own sum. A 0.9% gap nobody can explain is worse
 * than either figure alone.
 *
 * vaerak/11ra.px carries both — 568 regions including every
 * municipality, and KOKO MAA — so it is now the only population source
 * here, and the divisor under a city item and the one under the
 * reader's own figure are the same number from the same year. */
const VAKILUKU_TAULU = "vaerak/11ra.px";

async function haeVakiluvut() {
  const url = `${SOURCES.statfin.api}/${VAKILUKU_TAULU}`;

  // 1) metadata: which variables, and which codes
  const meta = await getJSON(url);
  const vars = meta.variables || [];

  const alue = vars.find(v => /alue/i.test(`${v.code} ${v.text}`));
  const tied = vars.find(v => /contentscode|tiedot/i.test(`${v.code} ${v.text}`));
  const aika = vars.find(v => /vuosi|aika|period/i.test(`${v.code} ${v.text}`));
  if (!alue || !tied) throw new Error("Could not find the Region or Data variable");

  /* "Väestö 31.12." — picked by name, not by code. The row directly
     below it is "Väkiluvun muutos", the year's change rather than the
     population, and picking by position would eventually land there. */
  const vi = tied.valueTexts.findIndex(t => /^väestö 31/i.test(t.trim()));
  if (vi < 0) throw new Error("Could not find a population value in the Data variable");

  // 2) data for every region, most recent year
  const query = [
    { code: alue.code, selection: { filter: "all",  values: ["*"] } },
    { code: tied.code, selection: { filter: "item", values: [tied.values[vi]] } }
  ];
  if (aika) {
    query.push({ code: aika.code,
      selection: { filter: "item", values: [aika.values[aika.values.length - 1]] } });
  }

  const data = await getJSON(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, response: { format: "json-stat2" } })
  });

  // 3) json-stat2 → { municipality name: population }
  const dim    = data.dimension?.[alue.code] ?? data.dimension?.[Object.keys(data.dimension)[0]];
  const labels = dim?.category?.label || {};
  const index  = dim?.category?.index || {};
  const out    = {};
  for (const [code, pos] of Object.entries(index)) {
    const v = data.value[pos];
    if (Number.isFinite(v)) out[code === "MK01" ? "Uusimaa" : labels[code] || code] = v;
  }
  if (!Object.keys(out).length) throw new Error("Could not parse any population figures");
  return out;
}

const SCOPES = {
  valtio:   { id:"valtio",   label:"Valtio",    vakiluku: 5_652_881 },
  helsinki: { id:"helsinki", label:"Helsinki",  vakiluku:   694_392 },
  tampere:  { id:"tampere",  label:"Tampere",   vakiluku:   263_337 },
  turku:    { id:"turku",    label:"Turku",     vakiluku:   209_633 },
  oulu:     { id:"oulu",     label:"Oulu",      vakiluku:   217_469 },
  tuleva:   { id:"tuleva",   label:"Suunnitteilla", vakiluku: 5_652_881 },
  uusimaa:  { id:"uusimaa",  label:"Uusimaa",       vakiluku: 1_799_629 }
};

const PLAN = {
  items: [
    { id:"pma",  label:"Ukraina: aseapu",       source:"plm",
      fallback: 4_200_000_000, note:"kertymä 2022–12/2026, 36 pakettia" },
    { id:"hum",  label:"Ukraina: siviiliapu",   source:"hum",
      fallback: 1_200_000_000, note:"kehitysyhteistyö ja humanitaarinen apu, sis. vastaanottokuluja" },
    { id:"f35",  label:"hävittäjät",            source:"def",
      fallback: 1_354_600_000, note:"varsinainen talousarvio 2026, 27.10.19" },
    { id:"pmh",  label:"puolustushankinnat",    source:"def",
      fallback: 1_452_194_000, note:"varsinainen talousarvio 2026, 27.10.18" },
    { id:"pvtm", label:"Puolustusvoimat",       source:"def",
      fallback: 2_622_218_000, note:"varsinainen talousarvio 2026, 27.10.01" },
    { id:"koko", label:"koko valtion budjetti", source:"budget",
      fallback: 90_829_841_000, note:"varsinainen talousarvio 2026" },

    /* ── Budjettiriihi 1.–2.9.2026, talousarvioesitys 2027 ───────────
       Hallituksen esitys, ei vielä eduskunnan hyväksymä — eduskunnalle
       21.9.2026. Luvut ministeriön omasta esitysmateriaalista. */
    { id:"saasto27", label:"menosäästöt 2027", source:"save",
      fallback: 4_800_000_000, note:"budjettiriihen arvio vuodelle 2027, pyöristetty" },
    { id:"korko27",  label:"valtionvelan korot 2027", source:"save",
      fallback: 4_400_000_000, note:"budjettiriihen arvio vuodelle 2027, pyöristetty" },
    { id:"alij27",   label:"budjetin alijäämä 2027", source:"save",
      fallback: 12_400_000_000, note:"budjettiriihen arvio vuodelle 2027, pyöristetty" },
    { id:"kehy27",   label:"säästö: kehitysyhteistyö", source:"save",
      fallback: 500_000_000, note:"budjettiriihen arvio vuodelle 2027, pyöristetty" },
    { id:"hall27",   label:"säästö: hallinnon toimintamenot", source:"save",
      fallback: 592_000_000, note:"budjettiriihen arvio vuodelle 2027, pyöristetty" },
    { id:"stea27",   label:"STEA-avustusten vähennys 2026–2027", source:"stea",
      fallback: 84_000_000, note:"esitys 190 M€, 84 M€ alle vuoden 2026 varsinaisen määrärahan" },
    { id:"koto27",   label:"säästö: kotoutuminen", source:"save",
      fallback: 150_000_000, note:"budjettiriihen arvio vuodelle 2027, pyöristetty" },

    /* ── Cities and projects ──────────────────────────────────────────
       arvio = the original cost estimate, amount/fallback = the actual
       cost. If arvio is given, the script automatically creates its own
       "budget overrun" spending item from the difference. */

    { id:"hki-budjetti", scope:"helsinki", label:"Helsingin budjetti", source:"hel",
      fallback: 3_480_000_000, note:"toimintamenot, talousarvio 2026; ei sisällä sosiaali-, terveys- ja pelastustoimea (3,29 mrd €), jonka valtio pääosin rahoittaa" },
    { id:"hki-lansimetro", scope:"helsinki", label:"Länsimetro, 1. vaihe", source:"metro",
      fallback: 1_171_000_000, arvio: 714_000_000, note:"Espoon ja Helsingin yhteinen hanke; loppukustannus verrattuna vuoden 2008 arvioon 714 M€ ilman indeksikorjausta" },
    { id:"hki-kruunusillat", scope:"helsinki", label:"Kruunusillat", source:"kruunu",
      fallback: 800_000_000, arvio: 430_000_000, note:"raitiotieyhteys Laajasaloon liittyvine hankkeineen; valtuustolle 2016 esitetty kokonaisuus oli 430 M€, lähes 800 M€ on vuoden 2021 arvio — lopullista hintaa ei ole julkaistu" },
    { id:"hki-jokeri", scope:"helsinki", label:"Raide-Jokeri", source:"jokeri2",
      fallback: 382_000_000, arvio: 275_000_000, note:"raitiotieinfra ilman varikkoa; valtuustojen 2016 hyväksymä arvio oli 275 M€, korotettu budjetti 386 M€; toteutunut 382 M€ tarkentuu 2028" },
    { id:"hki-stadion", scope:"helsinki", label:"Olympiastadionin remontti", source:"stad",
      fallback: 337_000_000, arvio: 197_000_000, note:"arvio tarkastuksen päättyessä verrattuna vuoden 2012 arvioon" },
    { id:"hki-oodi", scope:"helsinki", label:"Oodi", source:"oo",
      fallback: 98_000_000, note:"kokonaiskustannus" },

    { id:"tre-budjetti", scope:"tampere", label:"Tampereen budjetti", source:"tre",
      fallback: 1_116_811_000, note:"toimintamenot, talousarvio 2026" },
    { id:"tre-ratikka", scope:"tampere", label:"Ratikka, osa 1", source:"trat2",
      fallback: 265_200_000, note:"bruttoinvestointi, osa 1" },
    { id:"tre-ratikka2", scope:"tampere", label:"Ratikka, osa 2", source:"trat2",
      fallback: 100_200_000, note:"bruttoinvestointi, osa 2" },
    { id:"tre-vaunut", scope:"tampere", label:"Ratikkavaunut", source:"trat2",
      fallback: 82_000_000, note:"vaunut, osa 1" },
    { id:"tre-tunneli", scope:"tampere", label:"Rantatunneli", source:"tun",
      fallback: 192_000_000, arvio: 180_000_000, note:"alkuperäinen tavoitekustannus 180 M€, laajuusmuutosten jälkeen 196 M€; ennuste 192 M€ ennen bonuksia alitti korotetun tavoitteen" },
    { id:"tre-areena", scope:"tampere", label:"Kansi ja Areena, kaupungin osuus", source:"yle",
      fallback: 60_400_000, note:"kaupungin osuus: kansi 34,4 M€ ja laina areenalle 26 M€; koko hankkeen arvo on yli 550 M€, pääosin yksityistä rahaa" },

    { id:"tku-budjetti", scope:"turku", label:"Turun budjetti", source:"tkuta",
      fallback: 866_100_000, note:"toimintamenot, valtuuston hyväksymä talousarvio 2026" },
    { id:"tku-ratikka", scope:"turku", label:"Turun raitiotie", source:"tram",
      fallback: 465_200_000, note:"kustannusarvio 2026 ilman vaunuja; kaupungin osuus olisi noin 338 M€" },

    { id:"oul-budjetti", scope:"oulu", label:"Oulun budjetti", source:"oul",
      fallback: 839_800_000, note:"toimintamenot, talousarvio 2026" },

    /* Apotti — the patient record system for HUS and the municipalities
       of Uusimaa. The figures vary depending on what's counted in.
       Using HUS's audit committee's figure (625.6 M€, 229.5 M€ over
       estimate), since it's the audited figure and Apotti itself
       arrives at the same 58% increase. */
    { id:"apotti", scope:"uusimaa", label:"Apotti", source:"apo2",
      fallback: 625_600_000, arvio: 396_100_000, note:"hanke ja jatkuva palvelu, ennuste 2021 kaikille omistajille" },

    /* In the register only as a comparison point: NOT state or municipal
       money, but an investment by TVO and its owners. Hence vainRekisteri
       ("register-only") — this doesn't belong in budget comparisons or
       the per-capita calculation. */
    { id:"ol3", scope:"tuleva", vainRekisteri: true,
      label:"Olkiluoto 3", source:"ol",
      fallback: 5_800_000_000, arvio: 3_000_000_000, note:"TVO:n arvio investoinnista verrattuna vuoden 2003 hintatasoon, vain vertailukohta" },

    /* ── Planned ────────────────────────────────────────────────────
       These are estimates, not actual costs. Planning is at different
       stages and the figures will be refined — marked tuleva: true. */

    { id:"lansirata", scope:"tuleva", tuleva:true, paatos:"ratahankkeet", label:"Länsirata (Turun tunnin juna)", source:"suo",
      fallback: 3_400_000_000, note:"alustava arvio, vuoden 2022 hintataso" },
    { id:"lentorata", scope:"tuleva", tuleva:true, paatos:"ratahankkeet", label:"Lentorata", source:"len",
      fallback: 2_700_000_000, note:"arvio, MAKU 120 (2015 = 100)" },
    { id:"itarata", scope:"tuleva", tuleva:true, paatos:"ratahankkeet", label:"Itärata", source:"suo",
      fallback: 1_800_000_000, note:"alustava arvio, vuoden 2022 hintataso" },
    { id:"suomirata", scope:"tuleva", tuleva:true, paatos:"ratahankkeet", label:"Suomi-rata (suurnopeusvaihtoehto)", source:"suo",
      fallback: 5_500_000_000, note:"alustava arvio, vuoden 2022 hintataso" },
  ],
  // Original 2026 appropriations. muu groups classes 21, 22, 23 and 35.
  paaluokat: [
    { id:"33", label:"Sosiaali- ja terveysministeriö", fallback: 14_885_410_000,
      note:"" },
    { id:"28", label:"Valtiovarainministeriö",         fallback: 41_851_973_000,
      note:"sis. hyvinvointialueiden rahoituksen" },
    { id:"29", label:"Opetus- ja kulttuuriministeriö", fallback:  8_997_052_000 },
    { id:"27", label:"Puolustusministeriö",            fallback:  6_397_905_000 },
    { id:"32", label:"Työ- ja elinkeinoministeriö",    fallback:  3_549_041_000 },
    { id:"31", label:"Liikenne- ja viestintäministeriö", fallback: 3_936_129_000 },
    { id:"36", label:"Valtionvelan korot",             fallback:  3_246_066_000 },
    { id:"30", label:"Maa- ja metsätalousministeriö",  fallback:  2_557_403_000 },
    { id:"26", label:"Sisäministeriö",                 fallback:  2_094_342_000 },
    { id:"24", label:"Ulkoministeriö",                 fallback:  1_151_253_000,
      note:"sis. kehitysyhteistyön" },
    { id:"25", label:"Oikeusministeriö",               fallback:  1_243_011_000 },
    { id:"muu", label:"Muut pääluokat",                fallback:  920_256_000 }
  ],

  units: [
    { id:"ruoka",  label:"viikon ruokaostosta",         source:"arvio",
      fallback: 150, note:"oletus: perhe, viikko" },
    { id:"lapsi",  label:"lapsilisää vuodeksi",         source:"kela",
      fallback: 1_138.56, note:"ensimmäinen lapsi, vähintään 3 vuotta, 12 × 94,88 €, ei korotuksia" },
    { id:"palkka", label:"kuukauden palkkaa",           source:"sal",
      fallback: 3_615, note:"kokoaikaisten mediaanikokonaisansio 2024, brutto" },
    { id:"opp",    label:"oppilasvuotta peruskoulussa", source:"sch",
      fallback: 11_650, note:"perusopetus, keskimäärin oppilasta kohti 2024" },
    { id:"hoit",   label:"hoitajan vuosipalkkaa",       source:"arvio",
      fallback: 48_000, note:"oletus: palkka ja työnantajakulut" },
    { id:"tie",    label:"kilometriä tienkorjausta",    source:"arvio",
      fallback: 400_000, note:"oletus: päällystetty tie" },
    { id:"pk",     label:"uutta päiväkotia",            source:"arvio",
      fallback: 6_000_000, note:"oletus: noin 100 paikkaa" },
    { id:"oodi",   label:"Oodia",                       source:"oo",
      fallback: 98_000_000, note:"kokonaiskustannus" }
  ],
};

function resolve(entry) {
  const source = SOURCES[entry.source];
  return { ...entry, scope: entry.scope || "valtio", value: entry.fallback,
    status: source.kind === "estimate" ? "arvio" : "kasin", source };
}

console.log("Fetching municipal population figures…");
try {
  const vak = await haeVakiluvut();
  let osui = 0;
  for (const sc of Object.values(SCOPES)) {
    if (sc.id === "valtio" || sc.id === "tuleva") {
      if (vak["KOKO MAA"]) { sc.vakiluku = vak["KOKO MAA"]; osui++; }
      continue;
    }
    const nimi = sc.label;
    if (vak[nimi]) { sc.vakiluku = vak[nimi]; osui++; }
    else console.warn(`  ! ${nimi}: population figure not found, using the fallback value`);
  }
  SOURCES.statfin.retrieved = now;
  console.log(`  ✓ ${osui}/${Object.keys(SCOPES).length} scopes from the API ` +
              `(${Object.keys(vak).length} municipalities available)`);
} catch (err) {
  console.warn(`  ! fetching population figures failed (${err.message}) — using fallback values`);
}

console.log("Fetching spending items…");
const items = [];
for (const e of PLAN.items) items.push(resolve(e));

// A budget overrun as its own spending item. An under-run is marked separately.
const johdetut = [];
for (const it of items) {
  if (!it.arvio || it.tuleva || it.vainRekisteri) continue;
  const ero = it.value - it.arvio;
  if (Math.abs(ero) < 1_000_000) continue;
  johdetut.push({
    ...it,
    arvio: null,            // a derived entry isn't itself comparable
    johdettu: true,
    id: it.id + "-ylitys",
    label: it.label + (ero > 0 ? ": ylitys" : ": alitus"),
    value: Math.abs(ero),
    note: it.note,
    note_en: ITEMS_EN[it.id]?.[1],
    status: it.status
  });
}
items.push(...johdetut);
console.log(`  → ${johdetut.length} derived overrun/under-run entries`);

console.log("Fetching unit prices…");
const units = [];
for (const e of PLAN.units) units.push(resolve(e));

const vak = { value: SCOPES.valtio.vakiluku, source: SOURCES.statfin };
if (PLAN.paaluokat.reduce((sum, p) => sum + p.fallback, 0) !== items.find(i => i.id === "koko").value)
  throw new Error("Budget classes must match the original appropriation total");

/* Historical overrun record. Used for planned projects: "if this behaves
   like previous ones, the cost is X". Median, not average, so one
   runaway project doesn't skew it. Under-runs are counted in. */
const suhteet = items
  .filter(i => i.arvio && !i.tuleva && !i.vainRekisteri && i.arvio > 0)
  .map(i => ({ label: i.label, suhde: i.value / i.arvio }))
  .sort((a, b) => a.suhde - b.suhde);

const mediaani = suhteet.length
  ? (suhteet[Math.floor((suhteet.length - 1) / 2)].suhde + suhteet[Math.floor(suhteet.length / 2)].suhde) / 2
  : null;

if (mediaani) {
  console.log(`\nHistorical overrun record (${suhteet.length} projects):`);
  for (const x of suhteet) console.log(`  ${x.suhde.toFixed(2)}×  ${x.label}`);
  console.log(`  median ${mediaani.toFixed(2)}×`);
}

const out = {
  generated: now,
  ylityshistoria: mediaani ? {
    mediaani,
    otos: suhteet.length,
    hankkeet: suhteet.map(x => ({ label: x.label, suhde: Number(x.suhde.toFixed(3)) }))
  } : null,
  vakiluku: vak.value,
  vakilukuSource: vak.source,
  scopes: Object.fromEntries(Object.entries(SCOPES).map(([k, v]) =>
    [k, { ...v, label_en: SCOPES_EN[k] || v.label }])),
  vakilukuLahde: SOURCES.statfin,
  items: items.map(i => ({
    id:i.id, scope:i.scope, label:i.label, amount:i.value, arvio:i.arvio || null, tuleva:!!i.tuleva, paatos:i.paatos||null, vainRekisteri:!!i.vainRekisteri,
    label_en: (ITEMS_EN[i.id] || [])[0] || i.label,
    note_en:  i.note_en ?? (ITEMS_EN[i.id] || [])[1] ?? i.note,
    vakiluku: SCOPES[i.scope]?.vakiluku ?? vak.value,
    note:i.note, status:i.status, source:i.source
  })),
  paaluokat: PLAN.paaluokat.map(p => ({
    id:p.id, label:p.label, amount:p.fallback, note:p.note || "", status:"kasin",
    label_en: (PAALUOKAT_EN[p.id] || [])[0] || p.label,
    note_en:  (PAALUOKAT_EN[p.id] || [])[1] ?? (p.note || "")
  })),
  units: units.map(u => ({ id:u.id, label:u.label, cost:u.value,  note:u.note, status:u.status, source:u.source,
    label_en: (UNITS_EN[u.id] || [])[0] || u.label,
    note_en:  (UNITS_EN[u.id] || [])[1] ?? u.note }))
};

await fs.writeFile(OUT, JSON.stringify(out, null, 2), "utf8");

console.log(`Wrote ${OUT} — ${items.length} items and ${units.length} units.`);
