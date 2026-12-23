/**
 * i18n-ui.mjs — UI copy.
 *
 * Functions take arguments wherever the text contains a number. This
 * preserves language-specific word order — concatenating strings works
 * in Finnish and breaks in English, or the other way around.
 */

export const LANGS = ["fi", "en"];
export const DEFAULT_LANG = "fi";

/* Paths per language. English pages live under the /en/ prefix and use
   English-language slugs, so the address itself is readable. */
export const PATHS = {
  fi: { root: "",    p: "p", overruns: "ylitykset", receipt: "kuitti", sum: "summa", solutions: "ratkaisut" },
  en: { root: "/en", p: "p", overruns: "overruns",  receipt: "tax-receipt", sum: "sum", solutions: "solutions" }
};

export const T = {
  fi: {
    locale: "fi-FI",
    siteName: "Paljonko se on?",
    langName: "Suomeksi",
    otherLangName: "In English",

    yourShare: "Asukasta kohti:",
    perPerson: (who) => `${who} kohden`,
    ifEveryone: "Jos jokainen suomalainen ostaisi tämän kerran:",
    showCalc: "Miten tämä laskettiin?",
    copyLink: "Kopioi linkki",
    copied: "Kopioitu ✓",
    copyFailed: "Kopiointi ei onnistunut",
    downloadImage: "Lataa kuva",
    sameSum: "Sama summa toisin mitattuna",
    unitPrice: "yksikköhinta",
    residents: (scope) => `asukasta (${scope})`,
    wholeCountry: "koko maa",
    leftOver: (n) => `jää yli ${n} €`,

    numerator: "Summan lähde",
    denominator: "Hinnan lähde",
    retrieved: "haettu",
    originalSource: "alkuperäinen lähde:",
    edited: (orig, used) =>
      `Huom: yksikköhintaa on muutettu. Alkuperäinen arvio oli ${orig} €, tässä on käytetty ${used} €.`,

    caveatTitle: "Hyvä tietää",
    caveatState: (unit) =>
      `Jakolasku olettaa että euro on euro. Oikeasti raha on sidottu momenttiin ja hallinnonalaan, eikä ${unit} makseta samasta pussista. Luku kertoo mittasuhteen, ei toteutettavaa vaihtoehtoa.`,
    caveatCity:
      "Asukaskohtainen luku kuvaa hankkeen mittakaavaa. Rahoittajina voi olla useita kuntia, valtio tai yksityisiä tahoja.",

    rivalTitle: "Muita ratahankkeita.",
    rivalBody: "Suunnitelmien laajuus ja hintataso vaihtelevat.",
    rivalTail:
      "Hankkeet voivat olla osin päällekkäisiä.",

    forecastTitle: "Tämä on arvio, ei toteutunut hinta.",
    forecastBody: (n, kerroin, hinta, maara, unit) =>
      `${n} hankkeen päivitetty arvio tai toteuma oli mediaaniltaan ${kerroin}× arvionsa. Jos sama toistuu, hinta olisi ${hinta} — eli ${maara} ${unit}.`,
    forecastTail: "Tämä on laskuesimerkki, ei kustannusennuste.",

    /* Overrun register */
    overrunsTitle: "Hankkeiden kustannusvertailu",
    overrunsLede:
      "Vertailussa on sekä arvioita että toteumia. Olkiluoto 3 on mukana vain vertailukohtana eikä vaikuta mediaaniin.",
    colProject: "Hanke", colEstimate: "Arvio", colActual: "Uudempi luku",
    sources: "Lähteet –",
    colDiff: "Erotus", colRatio: "Kerroin",
    medianLine: (m, n) => `<strong>Mediaani ${m}×</strong> (${n} hanketta). Mediaani eikä keskiarvo, jottei yksi karkaava hanke vääristä kuvaa.`,
    overrunsCaveat:
      "Vertailukelpoisuus on tulkinnanvaraista: hankkeen sisältö, laajuus ja hintataso muuttuvat suunnittelun aikana, eikä jokainen ylitys ole virhe. Osa eroista selittyy inflaatiolla, osa laajennuksilla, joista on päätetty erikseen. Otos on pieni.",

    /* Tax receipt */
    receiptTitle: "Verokuitti",
    receiptLede:
      "Syötä vuosiansiosi, niin näet arvion maksamastasi verosta ja siitä, mihin valtion osuus siitä jakautuu. Karkea suuruusluokka-arvio — ei veroneuvo.",
    grossIncome: "Vuosiansio, brutto",
    calculate: "Laske",
    stateTax: "Valtion tulovero",
    municipalTax: "Kunnallisvero", yleTax: "Yle-vero",
    noStateTax: "Tällä palkalla valtion tuloveroa ei jää maksettavaksi vähennysten jälkeen.",
    receiptSources: "Lähteet.", srcScale: "Tuloveroasteikko 2026", srcDeductions: "Vähennykset (HE 98/2025)", srcBudget: "Valtion talousarvio 2026",
    municipalNote: (p) => `keskimäärin ${p} % — vaihtelee kunnittain`,
    contributions: "Eläke-, työttömyys- ja sairausvakuutusmaksut",
    contributionsNote: "ei veroa, mutta palkasta",
    total: "Yhteensä",
    whereItWent: "Mihin valtion tuloverosi meni",
    colMainClass: "Pääluokka", colShare: "Osuus", colYourEuros: "Sinun euroistasi",
    receiptCaveat: (p) =>
      `Laskelma käyttää vuoden 2026 perusteita: valtion tuloveroasteikkoa, keskimääräistä ${p} %:n kunnallisveroa ja vähennyksiä, jotka verottaja tekee automaattisesti. Oletuksena on, että koko tulo on palkkaa. Kirkollisveroa, lapsikorotusta, pääomatuloja, itse haettavia vähennyksiä tai kotikuntasi omaa veroprosenttia ei ole huomioitu, joten todellinen verosi voi poiketa tästä. Jako pääluokkiin on laskennallinen: verot menevät yhteiseen kassaan, eikä yksittäistä euroa voi jäljittää tiettyyn menoon. Kunnallisveroa ei ole jaettu tässä lainkaan.`,

    /* Free-form sum */
    sumTitle: "Mitä sillä sais?",
    sumLede: "Mitä tällä summalla saisi? Syötä mikä tahansa luku — vaikka uutisesta poimittu.",
    sumEmpty: "Syötä summa yllä.",
    sumPerCapita: (e) => `Koko maan mitassa tämä on <strong>${e}</strong> jokaista suomalaista kohden.`,
    sumCaveat:
      "Jakolasku ei ole päätös. Yksikköhinnat ovat keskiarvoja, ja oikeassa hankkeessa hinta riippuu paikasta, laajuudesta ja ajankohdasta. Raha ei myöskään ole vapaasti siirrettävissä menokohteesta toiseen.",

    /* Packages — alternatives.json. The one part of the site that
       composes rather than measures, so the copy says so out loud. */
    solutionsTitle: "Mitä tällä rahalla ratkaisisi?",
    solutionsLede:
      "Muualla tällä sivustolla luku muutetaan mittayksiköksi. Täällä kysytään toisin päin: tämän verran julkista rahaa on olemassa täällä — mihin dokumentoituun ongelmaan se voisi mennä, ja mitä sillä tarkalleen ostettaisiin?",
    solutionsWhatTitle: "Mitä nämä paketit ovat.",
    solutionsWhat:
      "Nämä eivät ole sivuston suosituksia eivätkä kenenkään päätöksiä. Ne ovat koottuja vaihtoehtoja: taustalla on ongelma, jonka olemassaolon joku muu on mitannut ja julkaissut, ja jokainen rivi on hinnoiteltu joko tämän sivuston omalla yksikköhinnalla tai erikseen merkityllä lähteellä. Luvut ovat tarkistettavissa. Valinta ei ole.",
    solutionsEmpty: "Paketteja ei ole vielä julkaistu.",
    solutionsAll: "Kaikki paketit",
    sameSumTitle: "Sama summa, kaksi vastausta.",
    sameSumBody: "Näiden välillä valinta on aito: sama raha, sama päättäjä, kaksi eri ongelmaa.",
    sameSumLink: "Toinen vastaus samalle summalle:",
    theProblem: "Ongelma",
    theUrgency: "Miksi juuri nyt",
    theEvidence: "Mihin tämä perustuu",
    whatItBuys: "Mitä rahalla ostetaan",
    colLine: "Erä", colCost: "Hinta", colBasis: "Peruste",
    basisUnit: (count, unit, price) => `${count} × ${unit} · ${price} € kpl`,
    leftUnallocated: (n) => `Jakamatta jää ${n} €.`,
    runningTitle: "Mitä tämä maksaa ensi vuonna",
    runningNone: "Ei jatkuvia kuluja tämän jälkeen.",
    runningYearly: (n) => `${n} € joka vuosi tämän jälkeen.`,
    whoDecides: "Kuka tästä päättäisi",
    theTradeoff: "Mistä raha on pois",
    blindSpots: "Mitä tässä laskelmassa ei ole",
    confidenceLabel: {
      laskettu: "laskettu lähteistä",
      arvio: "hinnat ovat arvioita",
      karkea: "karkea suuruusluokka"
    },
    kindOnce: "kertaluonteinen",
    kindYearly: "vuodessa",
    solutionsCaveat:
      "Paketti ei ole toteutussuunnitelma. Yksikköhinnat ovat keskiarvoja, hankinta kilpailutetaan, ja raha on sidottu momenttiin: investointi ja käyttötalous ovat eri asia, eikä valtion rahaa voi siirtää kaupungin päätettäväksi. Siksi jokaisen paketin kohdalla lukee, kuka siitä oikeasti päättäisi — ja siksi paketteja verrataan vain sellaisiin, joilla on sama summa ja sama päättäjä."
  },

  en: {
    locale: "en-GB",
    siteName: "What would that buy?",
    langName: "In English",
    otherLangName: "Suomeksi",

    yourShare: "Per resident:",
    perPerson: (who) => `per ${who}`,
    ifEveryone: "If everyone in Finland bought this once:",
    showCalc: "How was this calculated?",
    copyLink: "Copy link",
    copied: "Copied ✓",
    copyFailed: "Copying failed",
    downloadImage: "Download image",
    sameSum: "The same sum, measured differently",
    unitPrice: "unit price",
    residents: (scope) => `residents (${scope})`,
    wholeCountry: "whole country",
    leftOver: (n) => `${n} € left over`,

    numerator: "Amount source",
    denominator: "Price source",
    retrieved: "retrieved",
    originalSource: "original source:",
    edited: (orig, used) =>
      `Note: the unit price has been changed. The original estimate was ${orig} €; ${used} € was used here.`,

    caveatTitle: "Good to know",
    caveatState: (unit) =>
      `The division assumes a euro is a euro. In reality the money is tied to a specific budget line and administrative branch, and ${unit} are not paid from the same pot. The figure shows a sense of scale, not a workable alternative.`,
    caveatCity:
      "The per-resident figure shows scale. Several municipalities, the state or private investors may share the cost.",

    rivalTitle: "Other rail projects.",
    rivalBody: "Plans vary in scope and price level.",
    rivalTail:
      "Some projects overlap.",

    forecastTitle: "This is an estimate, not a final cost.",
    forecastBody: (n, kerroin, hinta, maara, unit) =>
      `${n} projects had updated estimates or costs at a median of ${kerroin}× their estimate. If that repeats, the cost would be ${hinta} — that is ${maara} ${unit}.`,
    forecastTail: "This is an illustrative scenario, not a forecast.",

    overrunsTitle: "Project cost comparisons",
    overrunsLede:
      "Figures include revised estimates and actual costs. Olkiluoto 3 is shown for comparison and excluded from the median.",
    colProject: "Project", colEstimate: "Estimate", colActual: "Later figure",
    sources: "Sources –",
    colDiff: "Difference", colRatio: "Ratio",
    medianLine: (m, n) => `<strong>Median ${m}×</strong> (${n} projects). Median rather than mean, so that one runaway project does not distort the picture.`,
    overrunsCaveat:
      "Comparability is a matter of judgement: a project's content, scope and price level change during planning, and not every overrun is a mistake. Some of the difference is inflation, some is expansions decided separately. The sample is small.",

    receiptTitle: "Tax receipt",
    receiptLede:
      "Enter your annual earnings to see an estimate of the tax you pay and how the state's share of it is divided. A rough sense of scale — not tax advice.",
    grossIncome: "Annual earnings, gross",
    calculate: "Calculate",
    stateTax: "State income tax",
    municipalTax: "Municipal tax", yleTax: "Public broadcasting tax",
    noStateTax: "On this salary no state income tax is left to pay after deductions.",
    receiptSources: "Sources.", srcScale: "Income tax scale 2026", srcDeductions: "Deductions (HE 98/2025)", srcBudget: "State budget 2026",
    municipalNote: (p) => `${p} % on average — varies by municipality`,
    contributions: "Pension, unemployment and health insurance contributions",
    contributionsNote: "not tax, but taken from pay",
    total: "Total",
    whereItWent: "Where your state income tax went",
    colMainClass: "Main class", colShare: "Share", colYourEuros: "Of your euros",
    receiptCaveat: (p) =>
      `The calculation uses the 2026 rules: the state income tax scale, the average municipal rate of ${p} % and the deductions the tax office makes automatically. It assumes all income is wages. Church tax, the child increase, capital income, deductions you claim yourself and your own municipality's rate are not included, so your real tax may differ. The split by main class is notional: taxes go into a common pot, and no individual euro can be traced to a particular expenditure. Municipal tax is not allocated here at all.`,

    sumTitle: "What would that buy?",
    sumLede: "What would this sum buy? Enter any figure — one picked out of the news, for instance.",
    sumEmpty: "Enter a sum above.",
    sumPerCapita: (e) => `Across the whole country this is <strong>${e}</strong> per person in Finland.`,
    sumCaveat:
      "A division is not a decision. Unit prices are averages, and in a real project the price depends on location, scope and timing. Money is also not freely transferable from one purpose to another.",

    solutionsTitle: "What could this money solve?",
    solutionsLede:
      "Everywhere else on this site a figure is turned into a unit of measure. Here the question runs the other way: this much public money exists in this place — what documented problem could it go to, and what exactly would it buy?",
    solutionsWhatTitle: "What these packages are.",
    solutionsWhat:
      "They are not recommendations by this site and they are nobody's decision. They are composed alternatives: behind each one is a problem whose existence somebody else has measured and published, and every line is priced either from this site's own unit prices or from a source named beside it. The figures can be checked. The choice cannot.",
    solutionsEmpty: "No packages have been published yet.",
    solutionsAll: "All packages",
    sameSumTitle: "The same sum, two answers.",
    sameSumBody: "The choice between these is a real one: the same money, the same decision-maker, two different problems.",
    sameSumLink: "Another answer for the same sum:",
    theProblem: "The problem",
    theUrgency: "Why this year",
    theEvidence: "What this rests on",
    whatItBuys: "What the money buys",
    colLine: "Item", colCost: "Cost", colBasis: "Basis",
    basisUnit: (count, unit, price) => `${count} × ${unit} · ${price} € each`,
    leftUnallocated: (n) => `${n} € left unallocated.`,
    runningTitle: "What this costs next year",
    runningNone: "No continuing costs after this.",
    runningYearly: (n) => `${n} € every year after this.`,
    whoDecides: "Who would decide this",
    theTradeoff: "What the money is taken from",
    blindSpots: "What this calculation leaves out",
    confidenceLabel: {
      laskettu: "calculated from sources",
      arvio: "prices are estimates",
      karkea: "order of magnitude only"
    },
    kindOnce: "one-off",
    kindYearly: "per year",
    solutionsCaveat:
      "A package is not an implementation plan. Unit prices are averages, procurement goes to tender, and money is tied to a budget line: investment and operating costs are different things, and state money cannot be handed to a city to decide. That is why every package states who would actually decide it — and why packages are only set against others with the same sum and the same decision-maker."
  }
};

export const t = (lang) => T[lang] || T[DEFAULT_LANG];
export const paths = (lang) => PATHS[lang] || PATHS[DEFAULT_LANG];
