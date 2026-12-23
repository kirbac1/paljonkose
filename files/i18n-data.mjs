/**
 * i18n-data.mjs — English-language equivalents for the data's labels.
 *
 * Kept separate from fetch-data.mjs so the spending-item definitions
 * stay readable and the translations live in one place. fetch-data.mjs
 * attaches these to data.json as the label_en and note_en fields.
 *
 * If you add a spending item or a unit, add its translation here. A
 * missing translation doesn't break anything — the page falls back to
 * the Finnish label, which is more noticeable than a silent blank spot.
 */

export const ITEMS_EN = {
  pma:            ["Ukraine: military aid", "cumulative 2022–12/2026, 36 packages"],
  hum:            ["Ukraine: civilian aid", "development and humanitarian aid, including reception costs"],
  f35:            ["fighter jets", "original 2026 appropriation, 27.10.19"],
  pmh:            ["defence procurement", "original 2026 appropriation, 27.10.18"],
  pvtm:           ["Defence Forces", "original 2026 appropriation, 27.10.01"],
  koko:           ["the entire state budget", "original 2026 appropriations"],

  // Budget session 1-2 Sep 2026 — the 2027 proposal, not yet passed
  saasto27:       ["spending cuts, 2027", "rounded 2027 estimate from the budget session"],
  korko27:        ["interest on the state debt, 2027", "rounded 2027 estimate from the budget session"],
  alij27:         ["the 2027 budget deficit", "rounded 2027 estimate from the budget session"],
  kehy27:         ["cut: development cooperation", "rounded 2027 estimate from the budget session"],
  hall27:         ["cut: government running costs", "rounded 2027 estimate from the budget session"],
  stea27:         ["STEA grant reduction, 2026–2027", "proposed €190m, down €84m from the original 2026 appropriation"],
  koto27:         ["cut: integration services", "rounded 2027 estimate from the budget session"],

  "hki-budjetti":    ["Helsinki city budget", "operating expenditure, 2026 budget; excludes health, social and rescue services (€3.29bn), which the state mostly funds"],
  "hki-lansimetro":  ["West Metro, phase 1", "joint project of Espoo and Helsinki; final cost against the 2008 estimate of €714m, not indexed"],
  "hki-kruunusillat":["Crown Bridges", "tram link to Laajasalo including related projects; the package presented to the council in 2016 was €430m, almost €800m is a 2021 estimate — no final cost has been published"],
  "hki-jokeri":      ["Jokeri Light Rail", "tram infrastructure without the depot; the estimate approved by the councils in 2016 was €275m, the raised budget €386m; the actual €382m will be finalised in 2028"],
  "hki-stadion":     ["Olympic Stadium renovation", "estimate at audit completion compared with 2012 estimate"],
  "hki-oodi":        ["Oodi", "total project cost"],

  "tre-budjetti":  ["Tampere city budget", "operating expenditure, 2026 budget"],
  "tre-ratikka":   ["Tram, part 1", "gross investment, phase 1"],
  "tre-ratikka2":  ["Tram, part 2", "gross investment, phase 2"],
  "tre-vaunut":    ["Tram vehicles", "rolling stock, phase 1"],
  "tre-tunneli":   ["Rantatunneli", "original target cost €180m, raised to €196m after scope changes; the forecast €192m before bonuses came in under the raised target"],
  "tre-areena":    ["Deck and Arena, the city's share", "the city's share: deck €34.4m and a loan to the arena €26m; the whole project is worth over €550m, mostly private money"],

  "tku-budjetti":  ["Turku city budget", "operating expenditure, 2026 budget approved by the council"],
  "tku-ratikka":   ["Turku tram", "2026 estimate excluding vehicles, port–Varissuo; the city's share would be about €338m. The council voted to build it on 18 May 2026"],
  "oul-budjetti":  ["Oulu city budget", "operating expenditure, 2026 budget"],

  apotti: ["Apotti", "2021 forecast for the project and ongoing services across all owners"],
  ol3: ["Olkiluoto 3", "TVO investment estimate against the 2003 price-level plan, for comparison only"],
  "apotti-ylitys": ["Apotti: overrun"],
  "ol3-ylitys": ["Olkiluoto 3: overrun"],

  lansirata:  ["Western Railway (Turku one-hour train)", "preliminary estimate at 2022 prices"],
  lentorata:  ["Airport Rail Line", "estimate, MAKU 120 (2015 = 100)"],
  itarata:    ["Eastern Railway", "preliminary estimate at 2022 prices"],
  suomirata:  ["Finland Line (high-speed option)", "preliminary estimate at 2022 prices"],


  "hki-lansimetro-ylitys":   ["West Metro, phase 1: overrun"],
  "hki-kruunusillat-ylitys": ["Crown Bridges: overrun"],
  "hki-jokeri-ylitys":       ["Jokeri Light Rail: overrun"],
  "hki-stadion-ylitys":      ["Olympic Stadium renovation: overrun"],
  "tre-tunneli-ylitys":      ["Rantatunneli: overrun"]
};

export const UNITS_EN = {
  ruoka:  ["weekly grocery shops", "assumption: one family, one week"],
  lapsi:  ["years of child benefit", "first child aged 3 or older, 12 × €94.88 without supplements"],
  palkka: ["months of salary", "median gross total monthly earnings, full-time employees, 2024"],
  opp:    ["pupil-years of basic education", "2024 average per pupil in basic education"],
  hoit:   ["nurses' annual salaries", "assumption: salary and employer costs"],
  tie:    ["kilometres of road repair", "assumption: paved road"],
  pk:     ["new daycare centres", "assumption: about 100 places"],
  oodi:   ["Oodi libraries", "total project cost"]
};

export const SCOPES_EN = {
  valtio:   "State",
  helsinki: "Helsinki",
  tampere:  "Tampere",
  turku:    "Turku",
  oulu:     "Oulu",
  tuleva:   "Planned",
  uusimaa:  "Uusimaa"
};

export const PAALUOKAT_EN = {
  "33":  ["Ministry of Social Affairs and Health", ""],
  "28":  ["Ministry of Finance", "incl. funding for the wellbeing services counties"],
  "29":  ["Ministry of Education and Culture", ""],
  "27":  ["Ministry of Defence", ""],
  "32":  ["Ministry of Economic Affairs and Employment", ""],
  "31":  ["Ministry of Transport and Communications", ""],
  "36":  ["Interest on central government debt", ""],
  "30":  ["Ministry of Agriculture and Forestry", ""],
  "26":  ["Ministry of the Interior", ""],
  "24":  ["Ministry for Foreign Affairs", "incl. development cooperation"],
  "25":  ["Ministry of Justice", ""],
  muu:   ["Other main classes", ""]
};

/* Demonyms for the per-capita line. Bare nouns, because the translation
   adds "per" in front — "per every person" would be wrong. */
export const ASUKAS_EN = {
  valtio:   "person in Finland",
  helsinki: "Helsinki resident",
  tampere:  "Tampere resident",
  turku:    "Turku resident",
  oulu:     "Oulu resident",
  tuleva:   "person in Finland",
  uusimaa:  "Uusimaa resident"
};
