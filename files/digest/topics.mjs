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
