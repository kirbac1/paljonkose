/**
 * Where each figure in the estimate-vs-actual register comes from, checked
 * 2026-12-23 by opening the page and finding the figure on it.
 * A project in the register needs both links; tests/render.test.mjs enforces it.
 * Anything else has one link, `lahde`.
 */
const L = (nimi, url) => ({ nimi, url });

export const LAHTEET = {
  "hki-lansimetro": {
    arvio: L("HSL, aiesopimus 2008", "https://www.hsl.fi/sites/default/files/uploads/aiesopimus_plj2007_toteutumisesta.pdf"),
    toteutunut: L("Länsimetro Oy", "https://www.lansimetro.fi/tietoa-meista/talous/ruoholahti-matinkyla/")
  },
  "hki-kruunusillat": {
    arvio: L("Helsinki — Kruunusillat", "https://kruunusillat.hel.fi/tiedotteet/kaupunginvaltuusto-paatti-kruunusillat-raitiotien-rakentamisen-vaiheistuksesta-ja-kustannuksista/"),
    toteutunut: L("Helsinki — Kruunusillat", "https://kruunusillat.hel.fi/tiedotteet/kaupunginvaltuusto-paatti-kruunusillat-raitiotien-rakentamisen-vaiheistuksesta-ja-kustannuksista/")
  },
  "hki-jokeri": {
    arvio: L("Verkkouutiset 2019", "https://www.verkkouutiset.fi/a/raide-jokerin-toteutus-etenee-hinta-noin-450-miljoonaa/"),
    toteutunut: L("Raide-Jokeri", "https://raidejokeri.info/usein-kysyttya/paljonko-raide-jokerin-rakentaminen-maksaa/")
  },
  "hki-stadion": {
    arvio: L("VTV", "https://vtv.fi/raportti/valtiontalouden-tarkastusviraston-vuosikertomus-eduskunnalle-2021-2/"),
    toteutunut: L("VTV", "https://vtv.fi/raportti/valtiontalouden-tarkastusviraston-vuosikertomus-eduskunnalle-2021-2/")
  },
  "tre-tunneli": {
    arvio: L("Liikennevirasto — 2018", "https://www.doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?isAllowed=y&sequence=5#page=45"),
    toteutunut: L("Liikennevirasto — 2018", "https://www.doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?isAllowed=y&sequence=5#page=45")
  },
  apotti: {
    arvio: L("HUS — 2022", "https://arviointikertomushus.fi/wp-content/uploads/2023/04/Arviointikertomus-2022.pdf#page=65"),
    toteutunut: L("HUS — 2022", "https://arviointikertomushus.fi/wp-content/uploads/2023/04/Arviointikertomus-2022.pdf#page=65")
  },
  ol3: {
    arvio: L("World Nuclear News", "https://world-nuclear-news.org/Articles/Olkiluoto-3-EPR-parties-agree-settlement"),
    toteutunut: L("TVO — 2022", "https://www.tvo.fi/material/sites/vanhattvo/20230215113517/HqC4RsY9z/TVO_Hallituksen-toimintakertomus-ja-tilinpaatos_2022.pdf#page=36")
  },
  "hki-budjetti": { lahde: L("Helsinki — 2026", "https://www.hel.fi/static/helsinki/talousarvio/helsinki-talousarvio-tiivistelma-2026.pdf") },
  "tre-budjetti": { lahde: L("Tampere — 2026", "https://www.tampere.fi/sites/default/files/2025-11/Talousarvio-2026.pdf") },
  "tku-budjetti": { lahde: L("Turku — 2026", "https://www.turku.fi/sites/default/files/document/osavuosikatsaus-1-2026.pdf") },
  "oul-budjetti": { lahde: L("Oulu — 2026", "https://www.ouka.fi/media/15873/download") },
  "hki-oodi": { lahde: L("Oodi", "https://oodihelsinki.fi/mika-oodi/usein-kysyttya/") },
  "tre-areena": { lahde: L("SRV — 2019", "https://cdn.srv.fi/2023-06/osavuosikatsaus_q1_2019_esitys_fi-1.pdf#page=26") },
  "tku-ratikka": { lahde: L("Turku — 2026", "https://www.turku.fi/ajankohtaista/turkuun-rakennetaan-raitiotie-raitiovaunut-kulkevat-turussa-vuonna-2033") }
};

/** The derived "…-ylitys" rows share their project's sources. */
export const lahteet = id => LAHTEET[String(id).replace(/-ylitys$/, "")] || null;
