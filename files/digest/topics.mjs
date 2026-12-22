/** Topics and areas a reader can choose. The ids are stored in the database
 *  and used in addresses, so add new ones freely but do not rename old ones. */
export const AIHEET = {
  raha:       "Julkinen raha",
  yritystuet: "Yritystuet",
  kyber:      "Kyberturva",
  teknologia: "Teknologia",
  energia:    "Energia",
  krypto:     "Krypto"
};

export const ALUEET = {
  valtio:      "Koko Suomi",
  helsinki:    "Helsinki",
  tampere:     "Tampere",
  turku:       "Turku",
  oulu:        "Oulu",
  pohjoismaat: "Pohjoismaat"
};

/** Keeps only known ids. Reader input never reaches the database unchecked. */
export const vainTunnetut = (arvot, sallitut) =>
  [...new Set([arvot ?? []].flat().map(String))].filter(a => Object.hasOwn(sallitut, a));

/** Official sites: the only ones the researcher searches and the checker opens. */
export const VIRALLISET = {
  "tampere.fi": { nimi: "Tampereen kaupunki", alue: "tampere" }, "hel.fi": { nimi: "Helsingin kaupunki", alue: "helsinki" },
  "turku.fi": { nimi: "Turun kaupunki", alue: "turku" }, "ouka.fi": { nimi: "Oulun kaupunki", alue: "oulu" },
  "espoo.fi": { nimi: "Espoon kaupunki", alue: "valtio" }, "vantaa.fi": { nimi: "Vantaan kaupunki", alue: "valtio" },
  "jyvaskyla.fi": { nimi: "Jyväskylän kaupunki", alue: "valtio" }, "lahti.fi": { nimi: "Lahden kaupunki", alue: "valtio" }, "kuopio.fi": { nimi: "Kuopion kaupunki", alue: "valtio" },
  "valtioneuvosto.fi": { nimi: "Valtioneuvosto", alue: "valtio" }, "vm.fi": { nimi: "Valtiovarainministeriö", alue: "valtio" },
  "tem.fi": { nimi: "Työ- ja elinkeinoministeriö", alue: "valtio" }, "okm.fi": { nimi: "Opetus- ja kulttuuriministeriö", alue: "valtio" },
  "lvm.fi": { nimi: "Liikenne- ja viestintäministeriö", alue: "valtio" }, "businessfinland.fi": { nimi: "Business Finland", alue: "valtio" },
  "vayla.fi": { nimi: "Väylävirasto", alue: "valtio" }, "traficom.fi": { nimi: "Traficom", alue: "valtio" },
  "energiavirasto.fi": { nimi: "Energiavirasto", alue: "valtio" }, "vtv.fi": { nimi: "Valtiontalouden tarkastusvirasto", alue: "valtio" }
};
