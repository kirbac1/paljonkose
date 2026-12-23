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
  hum:            ["Ukraine: civilian aid", "cumulative, incl. reception costs"],
  f35:            ["fighter jets", "2026 budget"],
  pmh:            ["defence procurement", "2026 budget"],
  pvtm:           ["Defence Forces", "operating expenses 2026"],
  koko:           ["the entire state budget", "2026 budget"],

  // Budget session 1-2 Sep 2026 — the 2027 proposal, not yet passed
  saasto27:       ["spending cuts, 2027", "2027 budget proposal, +0.9bn on 2026"],
  korko27:        ["interest on the state debt, 2027", "estimate, 2027 budget proposal"],
  alij27:         ["the 2027 budget deficit", "revenue 80.1bn, spending 92.5bn"],
  kehy27:         ["cut: development cooperation", "from 2027 onwards"],
  hall27:         ["cut: government running costs", "at 2027 level, c. 700m by 2030"],
  stea27:         ["cut: STEA grants to NGOs", "from 2027 onwards"],
  koto27:         ["cut: integration services", "at 2027 level"],

  "hki-budjetti":    ["Helsinki city budget", "external operating expenses, 2026 budget; excludes health, social and rescue services (3.29 bn €), which the state mostly funds"],
  "hki-lansimetro":  ["West Metro, phase 1", "Ruoholahti–Matinkylä, a joint project of Espoo and Helsinki; final cost 1,171 M€, the 2008 estimate approved by the councils was 714 M€"],
  "hki-kruunusillat":["Crown Bridges", "tram link to Laajasalo including related projects; the package presented to the council in 2016 was 430 M€, almost 800 M€ is a 2021 estimate — no final cost has been published"],
  "hki-jokeri":      ["Jokeri Light Rail", "tram infrastructure without the depot; the estimate approved by the councils in 2016 was 275 M€, the raised budget 386 M€; the actual 382 M€ will be finalised in 2028"],
  "hki-stadion":     ["Olympic Stadium renovation", "final cost 337 M€; according to the National Audit Office the estimate was 197 M€"],
  "hki-oodi":        ["Oodi", "central library, completed 2018; construction cost, about a third of it paid by the state"],

  "tre-budjetti":  ["Tampere city budget", "external operating expenses, 2026 budget"],
  "tre-ratikka":   ["Tram, part 1", "Hervanta–centre–Tays; state share 71 M€"],
  "tre-ratikka2":  ["Tram, part 2", "centre–Hiedanranta–Lentävänniemi, 2016 estimate"],
  "tre-vaunut":    ["Tram vehicles", "rolling stock, 2016 estimate"],
  "tre-tunneli":   ["Rantatunneli", "original target cost 180 M€, raised to 196 M€ after scope changes; the forecast 192 M€ before bonuses came in under the raised target"],
  "tre-areena":    ["Deck and Arena, the city's share", "the city's share: deck 34.4 M€ and a loan to the arena 26 M€; the whole project is worth over 550 M€, mostly private money"],

  "tku-budjetti":  ["Turku city budget", "external operating expenses, 2026 budget"],
  "tku-ratikka":   ["Turku tram", "2026 estimate excluding vehicles, port–Varissuo; the city's share would be about 338 M€. The council voted to build it on 18 May 2026"],
  "oul-budjetti":  ["Oulu city budget", "external operating expenses, 2026 budget"],

  apotti: ["Apotti", "HUS evaluation report: 625.6 M€ is an August 2021 forecast and includes the cost of the ongoing service; 229.5 M€ above the original estimate, largely because there were more users than forecast"],
  ol3: ["Olkiluoto 3", "TVO's investment 5.8 bn €; the 2003 contract price was 3.2 bn €. Total cost including the supplier's losses has been estimated at about 11 bn €. NOT public money — included for comparison only"],
  "apotti-ylitys": ["Apotti: overrun", "2021 forecast 626 M€, original estimate 396 M€"],
  "ol3-ylitys": ["Olkiluoto 3: overrun", "actual 5.8 bn €, estimate was 3.2 bn €"],

  lansirata:  ["Western Railway (Turku one-hour train)", "preliminary estimate, 2022 price level; nominal value 4.82 bn €; benefit-cost ratio 0.44"],
  lentorata:  ["Airport Rail Line", "30 km of track, 28 km of it in tunnel; Pasila–airport–Kerava"],
  itarata:    ["Eastern Railway", "Helsinki–Porvoo–Kouvola; nominal value 3.48 bn €; preliminary planning under way"],
  suomirata:  ["Finland Line (high-speed option)", "airport line + new high-speed track; cheaper option 4.0 bn €; planning suspended"],


  "hki-lansimetro-ylitys":   ["West Metro, phase 1: overrun", "actual 1171 M€, estimate was 714 M€"],
  "hki-kruunusillat-ylitys": ["Crown Bridges: overrun", "2021 estimate 800 M€, original estimate 430 M€"],
  "hki-jokeri-ylitys":       ["Jokeri Light Rail: overrun", "actual 382 M€, estimate was 275 M€"],
  "hki-stadion-ylitys":      ["Olympic Stadium renovation: overrun", "actual 337 M€, estimate was 197 M€"],
  "tre-tunneli-ylitys":      ["Rantatunneli: overrun", "actual 192 M€, estimate was 180 M€"]
};

export const UNITS_EN = {
  ruoka:  ["weekly grocery shops", "family, one week"],
  lapsi:  ["years of child benefit", "first child, 94.88 € a month in 2026"],
  palkka: ["months of salary", "median earnings, gross"],
  opp:    ["pupil-years of basic education", "per pupil"],
  hoit:   ["nurses' annual salaries", "salary plus employer costs"],
  tie:    ["kilometres of road repair", "paved road"],
  pk:     ["new daycare centres", "approx. 100 places"],
  oodi:   ["Oodi libraries", "actual construction cost"]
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
  "28":  ["Ministry of Finance", "incl. funding for the wellbeing services counties and municipalities, and EU payments"],
  "29":  ["Ministry of Education and Culture", ""],
  "27":  ["Ministry of Defence", ""],
  "32":  ["Ministry of Economic Affairs and Employment", ""],
  "31":  ["Ministry of Transport and Communications", ""],
  "36":  ["Interest on central government debt", ""],
  "30":  ["Ministry of Agriculture and Forestry", ""],
  "26":  ["Ministry of the Interior", ""],
  "24":  ["Ministry for Foreign Affairs", "incl. development cooperation"],
  "25":  ["Ministry of Justice", ""],
  muu:   ["Other main classes", "Parliament, the President, the Prime Minister's Office and the Ministry of the Environment"]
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
