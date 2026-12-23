/**
 * Where each figure in the estimate-vs-actual register comes from, checked
 * 2026-12-23 by opening the page and finding the figure on it.
 * A project in the register needs both links; tests/render.test.mjs enforces it.
 * Everything else links the `source` in data.json.
 */
const stt = "https://www.sttinfo.fi/tiedote/";
const L = (nimi, url) => ({ nimi, url });

export const LAHTEET = {
  "hki-lansimetro": {
    arvio: L("HSL, aiesopimus 2008", "https://www.hsl.fi/sites/default/files/uploads/aiesopimus_plj2007_toteutumisesta.pdf"),
    toteutunut: L("Länsimetro Oy", "https://www.lansimetro.fi/tietoa-meista/historia/nain-ykkosvaihe-rakentui/")
  },
  "hki-kruunusillat": {
    arvio: L("Helsingin kaupunki 2021", `${stt}69911837/pormestari-jan-vapaavuori-kaynnistaa-erityisselvityksen-kruunusillat-hankkeen-kustannusarvio--ja-paatoksentekoprosessista`),
    toteutunut: L("Helsingin kaupunki, arvio 2021", `${stt}69911837/pormestari-jan-vapaavuori-kaynnistaa-erityisselvityksen-kruunusillat-hankkeen-kustannusarvio--ja-paatoksentekoprosessista`)
  },
  "hki-jokeri": {
    arvio: L("Verkkouutiset 2019", "https://www.verkkouutiset.fi/a/raide-jokerin-toteutus-etenee-hinta-noin-450-miljoonaa/"),
    toteutunut: L("Kaupunkiliikenne Oy", `${stt}70077274/raide-jokeri-alitti-budjetin-lopullinen-kustannus-tarkentuu-jalkivastuuajan-jalkeen`)
  },
  "hki-stadion": {
    arvio: L("Verkkouutiset 2021", "https://www.verkkouutiset.fi/a/olympiastadion-varoittava-esimerkki-valtion-valvottava-rahoittamiaan-hankkeita/"),
    toteutunut: L("Olympiastadion", "https://www.stadion.fi/en/info/news/total-cost-olympic-stadium-refurbishment-and-renovation-project-confirmed")
  },
  "tre-tunneli": {
    arvio: L("Liikennevirasto 2018 (PDF)", "https://doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?sequence=5&isAllowed=y"),
    toteutunut: L("Liikennevirasto 2018 (PDF)", "https://doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?sequence=5&isAllowed=y")
  },
  apotti: {
    arvio: L("HUSin arviointikertomus", "https://arviointikertomushus.fi/arviointikertomus/apotin-kaytettavyys-ja-johtamisessa-tarvittavien-tietojen-tuottaminen/"),
    toteutunut: L("HUSin arviointikertomus, ennuste 2021", "https://arviointikertomushus.fi/arviointikertomus/apotin-kaytettavyys-ja-johtamisessa-tarvittavien-tietojen-tuottaminen/")
  },
  ol3: {
    arvio: L("TVO 2004", "https://www.tvo.fi/ajankohtaista/tiedotteetporssitiedotteet/2004/i4V04CrNM.html"),
    toteutunut: L("TVO Q1/2023 (PDF)", "https://www.tvo.fi/material/collections/20230420104726/HrmJBwern/TVO-Q1-EN.pdf")
  }
};

/** The derived "…-ylitys" rows share their project's sources. */
export const lahteet = id => LAHTEET[String(id).replace(/-ylitys$/, "")] || null;
