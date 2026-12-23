// GENERATED FILE — do not edit by hand.
// Created by: node gen-fallback.mjs ../files/data.json
import type { Dataset } from "../types";

export const FALLBACK: Dataset = {
  "generated": "2026-12-23T08:28:35.896Z",
  "ylityshistoria": {
    "mediaani": 1.6097275820199324,
    "otos": 6,
    "hankkeet": [
      {
        "label": "Rantatunneli",
        "suhde": 1.067
      },
      {
        "label": "Raide-Jokeri",
        "suhde": 1.389
      },
      {
        "label": "Apotti",
        "suhde": 1.579
      },
      {
        "label": "Länsimetro, 1. vaihe",
        "suhde": 1.64
      },
      {
        "label": "Olympiastadionin remontti",
        "suhde": 1.711
      },
      {
        "label": "Kruunusillat",
        "suhde": 1.86
      }
    ]
  },
  "vakiluku": 5652881,
  "vakilukuSource": {
    "name": "Tilastokeskus — StatFin (PxWeb API)",
    "api": "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin",
    "docs": "https://stat.fi/fi/palvelut/tilastodatapalvelut/avoin-data-ja-rajapinnat/tietokantojen-rajapintakaytto",
    "licence": "CC BY 4.0",
    "kind": "api",
    "retrieved": "2026-12-23T08:28:35.896Z"
  },
  "scopes": {
    "valtio": {
      "id": "valtio",
      "label": "Valtio",
      "vakiluku": 5652881,
      "label_en": "State"
    },
    "helsinki": {
      "id": "helsinki",
      "label": "Helsinki",
      "vakiluku": 694392,
      "label_en": "Helsinki"
    },
    "tampere": {
      "id": "tampere",
      "label": "Tampere",
      "vakiluku": 263337,
      "label_en": "Tampere"
    },
    "turku": {
      "id": "turku",
      "label": "Turku",
      "vakiluku": 209633,
      "label_en": "Turku"
    },
    "oulu": {
      "id": "oulu",
      "label": "Oulu",
      "vakiluku": 217469,
      "label_en": "Oulu"
    },
    "tuleva": {
      "id": "tuleva",
      "label": "Suunnitteilla",
      "vakiluku": 5652881,
      "label_en": "Planned"
    },
    "uusimaa": {
      "id": "uusimaa",
      "label": "Uusimaa",
      "vakiluku": 1799629,
      "label_en": "Uusimaa"
    }
  },
  "vakilukuLahde": {
    "name": "Tilastokeskus — StatFin (PxWeb API)",
    "api": "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin",
    "docs": "https://stat.fi/fi/palvelut/tilastodatapalvelut/avoin-data-ja-rajapinnat/tietokantojen-rajapintakaytto",
    "licence": "CC BY 4.0",
    "kind": "api",
    "retrieved": "2026-12-23T08:28:35.896Z"
  },
  "items": [
    {
      "id": "pma",
      "scope": "valtio",
      "label": "Ukraina: aseapu",
      "amount": 4200000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Ukraine: military aid",
      "note_en": "cumulative 2022–12/2026, 36 packages",
      "vakiluku": 5652881,
      "note": "kertymä 2022–12/2026, 36 pakettia",
      "status": "kasin",
      "source": {
        "name": "Puolustusministeriö — 8.12.2026",
        "docs": "https://defmin.fi/-/puolustusministeri-hakkanen-suomelta-vahva-puolustustarvikeapupaketti-ukrainaan",
        "kind": "manual"
      }
    },
    {
      "id": "hum",
      "scope": "valtio",
      "label": "Ukraina: siviiliapu",
      "amount": 1200000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Ukraine: civilian aid",
      "note_en": "development and humanitarian aid, including reception costs",
      "vakiluku": 5652881,
      "note": "kehitysyhteistyö ja humanitaarinen apu, sis. vastaanottokuluja",
      "status": "kasin",
      "source": {
        "name": "Ulkoministeriö",
        "docs": "https://um.fi/suomen-tuki-ukrainalle",
        "kind": "manual"
      }
    },
    {
      "id": "f35",
      "scope": "valtio",
      "label": "hävittäjät",
      "amount": 1354600000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "fighter jets",
      "note_en": "original 2026 appropriation, 27.10.19",
      "vakiluku": 5652881,
      "note": "varsinainen talousarvio 2026, 27.10.19",
      "status": "kasin",
      "source": {
        "name": "VM — 2026 TA",
        "docs": "https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026",
        "kind": "manual"
      }
    },
    {
      "id": "pmh",
      "scope": "valtio",
      "label": "puolustushankinnat",
      "amount": 1452194000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "defence procurement",
      "note_en": "original 2026 appropriation, 27.10.18",
      "vakiluku": 5652881,
      "note": "varsinainen talousarvio 2026, 27.10.18",
      "status": "kasin",
      "source": {
        "name": "VM — 2026 TA",
        "docs": "https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026",
        "kind": "manual"
      }
    },
    {
      "id": "pvtm",
      "scope": "valtio",
      "label": "Puolustusvoimat",
      "amount": 2622218000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Defence Forces",
      "note_en": "original 2026 appropriation, 27.10.01",
      "vakiluku": 5652881,
      "note": "varsinainen talousarvio 2026, 27.10.01",
      "status": "kasin",
      "source": {
        "name": "VM — 2026 TA",
        "docs": "https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026",
        "kind": "manual"
      }
    },
    {
      "id": "koko",
      "scope": "valtio",
      "label": "koko valtion budjetti",
      "amount": 90829841000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "the entire state budget",
      "note_en": "original 2026 appropriations",
      "vakiluku": 5652881,
      "note": "varsinainen talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "VM — 2026 TA",
        "docs": "https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2026%2Fltae1%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A5%3A&year=2026",
        "kind": "manual"
      }
    },
    {
      "id": "saasto27",
      "scope": "valtio",
      "label": "menosäästöt 2027",
      "amount": 4800000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "spending cuts, 2027",
      "note_en": "rounded 2027 estimate from the budget session",
      "vakiluku": 5652881,
      "note": "budjettiriihen arvio vuodelle 2027, pyöristetty",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — 1.9.2026",
        "docs": "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10",
        "kind": "manual"
      }
    },
    {
      "id": "korko27",
      "scope": "valtio",
      "label": "valtionvelan korot 2027",
      "amount": 4400000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "interest on the state debt, 2027",
      "note_en": "rounded 2027 estimate from the budget session",
      "vakiluku": 5652881,
      "note": "budjettiriihen arvio vuodelle 2027, pyöristetty",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — 1.9.2026",
        "docs": "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10",
        "kind": "manual"
      }
    },
    {
      "id": "alij27",
      "scope": "valtio",
      "label": "budjetin alijäämä 2027",
      "amount": 12400000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "the 2027 budget deficit",
      "note_en": "rounded 2027 estimate from the budget session",
      "vakiluku": 5652881,
      "note": "budjettiriihen arvio vuodelle 2027, pyöristetty",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — 1.9.2026",
        "docs": "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10",
        "kind": "manual"
      }
    },
    {
      "id": "kehy27",
      "scope": "valtio",
      "label": "säästö: kehitysyhteistyö",
      "amount": 500000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: development cooperation",
      "note_en": "rounded 2027 estimate from the budget session",
      "vakiluku": 5652881,
      "note": "budjettiriihen arvio vuodelle 2027, pyöristetty",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — 1.9.2026",
        "docs": "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10",
        "kind": "manual"
      }
    },
    {
      "id": "hall27",
      "scope": "valtio",
      "label": "säästö: hallinnon toimintamenot",
      "amount": 592000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: government running costs",
      "note_en": "rounded 2027 estimate from the budget session",
      "vakiluku": 5652881,
      "note": "budjettiriihen arvio vuodelle 2027, pyöristetty",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — 1.9.2026",
        "docs": "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10",
        "kind": "manual"
      }
    },
    {
      "id": "stea27",
      "scope": "valtio",
      "label": "STEA-avustusten vähennys 2026–2027",
      "amount": 84000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "STEA grant reduction, 2026–2027",
      "note_en": "proposed €190m, down €84m from the original 2026 appropriation",
      "vakiluku": 5652881,
      "note": "esitys 190 M€, 84 M€ alle vuoden 2026 varsinaisen määrärahan",
      "status": "kasin",
      "source": {
        "name": "VM — 2027 TAE",
        "docs": "https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2027%2Ftae%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A35%3A&year=2027",
        "kind": "manual"
      }
    },
    {
      "id": "koto27",
      "scope": "valtio",
      "label": "säästö: kotoutuminen",
      "amount": 150000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: integration services",
      "note_en": "rounded 2027 estimate from the budget session",
      "vakiluku": 5652881,
      "note": "budjettiriihen arvio vuodelle 2027, pyöristetty",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — 1.9.2026",
        "docs": "https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10",
        "kind": "manual"
      }
    },
    {
      "id": "hki-budjetti",
      "scope": "helsinki",
      "label": "Helsingin budjetti",
      "amount": 3480000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Helsinki city budget",
      "note_en": "operating expenditure, 2026 budget; excludes health, social and rescue services (€3.29bn), which the state mostly funds",
      "vakiluku": 694392,
      "note": "toimintamenot, talousarvio 2026; ei sisällä sosiaali-, terveys- ja pelastustoimea (3,29 mrd €), jonka valtio pääosin rahoittaa",
      "status": "kasin",
      "source": {
        "name": "Helsinki — 2026",
        "docs": "https://www.hel.fi/static/helsinki/talousarvio/helsinki-talousarvio-tiivistelma-2026.pdf",
        "kind": "manual"
      }
    },
    {
      "id": "hki-lansimetro",
      "scope": "helsinki",
      "label": "Länsimetro, 1. vaihe",
      "amount": 1171000000,
      "arvio": 714000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "West Metro, phase 1",
      "note_en": "joint project of Espoo and Helsinki; final cost against the 2008 estimate of €714m, not indexed",
      "vakiluku": 694392,
      "note": "Espoon ja Helsingin yhteinen hanke; loppukustannus verrattuna vuoden 2008 arvioon 714 M€ ilman indeksikorjausta",
      "status": "kasin",
      "source": {
        "name": "Länsimetro Oy",
        "docs": "https://www.lansimetro.fi/tietoa-meista/talous/ruoholahti-matinkyla/",
        "kind": "manual"
      }
    },
    {
      "id": "hki-kruunusillat",
      "scope": "helsinki",
      "label": "Kruunusillat",
      "amount": 800000000,
      "arvio": 430000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Crown Bridges",
      "note_en": "tram link to Laajasalo including related projects; the package presented to the council in 2016 was €430m, almost €800m is a 2021 estimate — no final cost has been published",
      "vakiluku": 694392,
      "note": "raitiotieyhteys Laajasaloon liittyvine hankkeineen; valtuustolle 2016 esitetty kokonaisuus oli 430 M€, lähes 800 M€ on vuoden 2021 arvio — lopullista hintaa ei ole julkaistu",
      "status": "kasin",
      "source": {
        "name": "Helsingin kaupunki — 2021",
        "docs": "https://www.sttinfo.fi/tiedote/69911837/pormestari-jan-vapaavuori-kaynnistaa-erityisselvityksen-kruunusillat-hankkeen-kustannusarvio--ja-paatoksentekoprosessista",
        "kind": "manual"
      }
    },
    {
      "id": "hki-jokeri",
      "scope": "helsinki",
      "label": "Raide-Jokeri",
      "amount": 382000000,
      "arvio": 275000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Jokeri Light Rail",
      "note_en": "tram infrastructure without the depot; the estimate approved by the councils in 2016 was €275m, the raised budget €386m; the actual €382m will be finalised in 2028",
      "vakiluku": 694392,
      "note": "raitiotieinfra ilman varikkoa; valtuustojen 2016 hyväksymä arvio oli 275 M€, korotettu budjetti 386 M€; toteutunut 382 M€ tarkentuu 2028",
      "status": "kasin",
      "source": {
        "name": "Kaupunkiliikenne Oy",
        "docs": "https://www.sttinfo.fi/tiedote/70077274/raide-jokeri-alitti-budjetin-lopullinen-kustannus-tarkentuu-jalkivastuuajan-jalkeen",
        "kind": "manual"
      }
    },
    {
      "id": "hki-stadion",
      "scope": "helsinki",
      "label": "Olympiastadionin remontti",
      "amount": 337000000,
      "arvio": 197000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Olympic Stadium renovation",
      "note_en": "estimate at audit completion compared with 2012 estimate",
      "vakiluku": 694392,
      "note": "arvio tarkastuksen päättyessä verrattuna vuoden 2012 arvioon",
      "status": "kasin",
      "source": {
        "name": "VTV",
        "docs": "https://vtv.fi/raportti/valtiontalouden-tarkastusviraston-vuosikertomus-eduskunnalle-2021-2/",
        "kind": "manual"
      }
    },
    {
      "id": "hki-oodi",
      "scope": "helsinki",
      "label": "Oodi",
      "amount": 98000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Oodi",
      "note_en": "total project cost",
      "vakiluku": 694392,
      "note": "kokonaiskustannus",
      "status": "kasin",
      "source": {
        "name": "Oodi",
        "docs": "https://oodihelsinki.fi/mika-oodi/usein-kysyttya/",
        "kind": "manual"
      }
    },
    {
      "id": "tre-budjetti",
      "scope": "tampere",
      "label": "Tampereen budjetti",
      "amount": 1116811000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tampere city budget",
      "note_en": "operating expenditure, 2026 budget",
      "vakiluku": 263337,
      "note": "toimintamenot, talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Tampere — 2026",
        "docs": "https://www.tampere.fi/sites/default/files/2025-11/Talousarvio-2026.pdf",
        "kind": "manual"
      }
    },
    {
      "id": "tre-ratikka",
      "scope": "tampere",
      "label": "Ratikka, osa 1",
      "amount": 265200000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tram, part 1",
      "note_en": "gross investment, phase 1",
      "vakiluku": 263337,
      "note": "bruttoinvestointi, osa 1",
      "status": "kasin",
      "source": {
        "name": "Tampereen Raitiotie Oy",
        "docs": "https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/",
        "kind": "manual"
      }
    },
    {
      "id": "tre-ratikka2",
      "scope": "tampere",
      "label": "Ratikka, osa 2",
      "amount": 100200000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tram, part 2",
      "note_en": "gross investment, phase 2",
      "vakiluku": 263337,
      "note": "bruttoinvestointi, osa 2",
      "status": "kasin",
      "source": {
        "name": "Tampereen Raitiotie Oy",
        "docs": "https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/",
        "kind": "manual"
      }
    },
    {
      "id": "tre-vaunut",
      "scope": "tampere",
      "label": "Ratikkavaunut",
      "amount": 82000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tram vehicles",
      "note_en": "rolling stock, phase 1",
      "vakiluku": 263337,
      "note": "vaunut, osa 1",
      "status": "kasin",
      "source": {
        "name": "Tampereen Raitiotie Oy",
        "docs": "https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/",
        "kind": "manual"
      }
    },
    {
      "id": "tre-tunneli",
      "scope": "tampere",
      "label": "Rantatunneli",
      "amount": 192000000,
      "arvio": 180000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Rantatunneli",
      "note_en": "original target cost €180m, raised to €196m after scope changes; the forecast €192m before bonuses came in under the raised target",
      "vakiluku": 263337,
      "note": "alkuperäinen tavoitekustannus 180 M€, laajuusmuutosten jälkeen 196 M€; ennuste 192 M€ ennen bonuksia alitti korotetun tavoitteen",
      "status": "kasin",
      "source": {
        "name": "Liikennevirasto — 2018",
        "docs": "https://www.doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?isAllowed=y&sequence=5#page=45",
        "kind": "manual"
      }
    },
    {
      "id": "tre-areena",
      "scope": "tampere",
      "label": "Kansi ja Areena, kaupungin osuus",
      "amount": 60400000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Deck and Arena, the city's share",
      "note_en": "the city's share: deck €34.4m and a loan to the arena €26m; the whole project is worth over €550m, mostly private money",
      "vakiluku": 263337,
      "note": "kaupungin osuus: kansi 34,4 M€ ja laina areenalle 26 M€; koko hankkeen arvo on yli 550 M€, pääosin yksityistä rahaa",
      "status": "kasin",
      "source": {
        "name": "Yle",
        "docs": "https://yle.fi/a/3-12447617",
        "kind": "manual"
      }
    },
    {
      "id": "tku-budjetti",
      "scope": "turku",
      "label": "Turun budjetti",
      "amount": 866100000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Turku city budget",
      "note_en": "operating expenditure, 2026 budget approved by the council",
      "vakiluku": 209633,
      "note": "toimintamenot, valtuuston hyväksymä talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Turku — 2026",
        "docs": "https://www.turku.fi/sites/default/files/document/turun-kaupungin-toimintasuunnitelma-vuoden-2026-talousarvio-ja-vuosien-2026-2029-taloussuunnitelma.pdf",
        "kind": "manual"
      }
    },
    {
      "id": "tku-ratikka",
      "scope": "turku",
      "label": "Turun raitiotie",
      "amount": 465200000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Turku tram",
      "note_en": "2026 estimate excluding vehicles, port–Varissuo; the city's share would be about €338m. The council voted to build it on 18 May 2026",
      "vakiluku": 209633,
      "note": "kustannusarvio 2026 ilman vaunuja; kaupungin osuus olisi noin 338 M€",
      "status": "kasin",
      "source": {
        "name": "Turku — 2026",
        "docs": "https://www.turku.fi/ajankohtaista/turkuun-rakennetaan-raitiotie-raitiovaunut-kulkevat-turussa-vuonna-2033",
        "kind": "manual"
      }
    },
    {
      "id": "oul-budjetti",
      "scope": "oulu",
      "label": "Oulun budjetti",
      "amount": 839800000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Oulu city budget",
      "note_en": "operating expenditure, 2026 budget",
      "vakiluku": 217469,
      "note": "toimintamenot, talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Oulu — 2026",
        "docs": "https://www.ouka.fi/media/15873/download",
        "kind": "manual"
      }
    },
    {
      "id": "apotti",
      "scope": "uusimaa",
      "label": "Apotti",
      "amount": 625600000,
      "arvio": 396100000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Apotti",
      "note_en": "2021 forecast for the project and ongoing services across all owners",
      "vakiluku": 1799629,
      "note": "hanke ja jatkuva palvelu, ennuste 2021 kaikille omistajille",
      "status": "kasin",
      "source": {
        "name": "HUS — 2022",
        "docs": "https://arviointikertomushus.fi/wp-content/uploads/2023/04/Arviointikertomus-2022.pdf#page=65",
        "kind": "manual"
      }
    },
    {
      "id": "ol3",
      "scope": "tuleva",
      "label": "Olkiluoto 3",
      "amount": 5800000000,
      "arvio": 3000000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": true,
      "label_en": "Olkiluoto 3",
      "note_en": "TVO investment estimate against the 2003 price-level plan, for comparison only",
      "vakiluku": 5652881,
      "note": "TVO:n arvio investoinnista verrattuna vuoden 2003 hintatasoon, vain vertailukohta",
      "status": "kasin",
      "source": {
        "name": "TVO — 2022",
        "docs": "https://www.tvo.fi/material/sites/vanhattvo/20230215113517/HqC4RsY9z/TVO_Hallituksen-toimintakertomus-ja-tilinpaatos_2022.pdf#page=36",
        "kind": "manual"
      }
    },
    {
      "id": "lansirata",
      "scope": "tuleva",
      "label": "Länsirata (Turun tunnin juna)",
      "amount": 3400000000,
      "arvio": null,
      "tuleva": true,
      "paatos": "ratahankkeet",
      "vainRekisteri": false,
      "label_en": "Western Railway (Turku one-hour train)",
      "note_en": "preliminary estimate at 2022 prices",
      "vakiluku": 5652881,
      "note": "alustava arvio, vuoden 2022 hintataso",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — VM",
        "docs": "https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia",
        "kind": "manual"
      }
    },
    {
      "id": "lentorata",
      "scope": "tuleva",
      "label": "Lentorata",
      "amount": 2700000000,
      "arvio": null,
      "tuleva": true,
      "paatos": "ratahankkeet",
      "vainRekisteri": false,
      "label_en": "Airport Rail Line",
      "note_en": "estimate, MAKU 120 (2015 = 100)",
      "vakiluku": 5652881,
      "note": "arvio, MAKU 120 (2015 = 100)",
      "status": "kasin",
      "source": {
        "name": "Suomi-rata Oy",
        "docs": "https://lentorata.fi/wp-content/uploads/2022/10/Suomirata_Suurnopeusradan-paasuuntaselvitys_Vantaa-Tampere_RevB.pdf#page=17",
        "kind": "manual"
      }
    },
    {
      "id": "itarata",
      "scope": "tuleva",
      "label": "Itärata",
      "amount": 1800000000,
      "arvio": null,
      "tuleva": true,
      "paatos": "ratahankkeet",
      "vainRekisteri": false,
      "label_en": "Eastern Railway",
      "note_en": "preliminary estimate at 2022 prices",
      "vakiluku": 5652881,
      "note": "alustava arvio, vuoden 2022 hintataso",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — VM",
        "docs": "https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia",
        "kind": "manual"
      }
    },
    {
      "id": "suomirata",
      "scope": "tuleva",
      "label": "Suomi-rata (suurnopeusvaihtoehto)",
      "amount": 5500000000,
      "arvio": null,
      "tuleva": true,
      "paatos": "ratahankkeet",
      "vainRekisteri": false,
      "label_en": "Finland Line (high-speed option)",
      "note_en": "preliminary estimate at 2022 prices",
      "vakiluku": 5652881,
      "note": "alustava arvio, vuoden 2022 hintataso",
      "status": "kasin",
      "source": {
        "name": "Valtioneuvosto — VM",
        "docs": "https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia",
        "kind": "manual"
      }
    },
    {
      "id": "hki-lansimetro-ylitys",
      "scope": "helsinki",
      "label": "Länsimetro, 1. vaihe: ylitys",
      "amount": 457000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "West Metro, phase 1: overrun",
      "note_en": "joint project of Espoo and Helsinki; final cost against the 2008 estimate of €714m, not indexed",
      "vakiluku": 694392,
      "note": "Espoon ja Helsingin yhteinen hanke; loppukustannus verrattuna vuoden 2008 arvioon 714 M€ ilman indeksikorjausta",
      "status": "kasin",
      "source": {
        "name": "Länsimetro Oy",
        "docs": "https://www.lansimetro.fi/tietoa-meista/talous/ruoholahti-matinkyla/",
        "kind": "manual"
      }
    },
    {
      "id": "hki-kruunusillat-ylitys",
      "scope": "helsinki",
      "label": "Kruunusillat: ylitys",
      "amount": 370000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Crown Bridges: overrun",
      "note_en": "tram link to Laajasalo including related projects; the package presented to the council in 2016 was €430m, almost €800m is a 2021 estimate — no final cost has been published",
      "vakiluku": 694392,
      "note": "raitiotieyhteys Laajasaloon liittyvine hankkeineen; valtuustolle 2016 esitetty kokonaisuus oli 430 M€, lähes 800 M€ on vuoden 2021 arvio — lopullista hintaa ei ole julkaistu",
      "status": "kasin",
      "source": {
        "name": "Helsingin kaupunki — 2021",
        "docs": "https://www.sttinfo.fi/tiedote/69911837/pormestari-jan-vapaavuori-kaynnistaa-erityisselvityksen-kruunusillat-hankkeen-kustannusarvio--ja-paatoksentekoprosessista",
        "kind": "manual"
      }
    },
    {
      "id": "hki-jokeri-ylitys",
      "scope": "helsinki",
      "label": "Raide-Jokeri: ylitys",
      "amount": 107000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Jokeri Light Rail: overrun",
      "note_en": "tram infrastructure without the depot; the estimate approved by the councils in 2016 was €275m, the raised budget €386m; the actual €382m will be finalised in 2028",
      "vakiluku": 694392,
      "note": "raitiotieinfra ilman varikkoa; valtuustojen 2016 hyväksymä arvio oli 275 M€, korotettu budjetti 386 M€; toteutunut 382 M€ tarkentuu 2028",
      "status": "kasin",
      "source": {
        "name": "Kaupunkiliikenne Oy",
        "docs": "https://www.sttinfo.fi/tiedote/70077274/raide-jokeri-alitti-budjetin-lopullinen-kustannus-tarkentuu-jalkivastuuajan-jalkeen",
        "kind": "manual"
      }
    },
    {
      "id": "hki-stadion-ylitys",
      "scope": "helsinki",
      "label": "Olympiastadionin remontti: ylitys",
      "amount": 140000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Olympic Stadium renovation: overrun",
      "note_en": "estimate at audit completion compared with 2012 estimate",
      "vakiluku": 694392,
      "note": "arvio tarkastuksen päättyessä verrattuna vuoden 2012 arvioon",
      "status": "kasin",
      "source": {
        "name": "VTV",
        "docs": "https://vtv.fi/raportti/valtiontalouden-tarkastusviraston-vuosikertomus-eduskunnalle-2021-2/",
        "kind": "manual"
      }
    },
    {
      "id": "tre-tunneli-ylitys",
      "scope": "tampere",
      "label": "Rantatunneli: ylitys",
      "amount": 12000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Rantatunneli: overrun",
      "note_en": "original target cost €180m, raised to €196m after scope changes; the forecast €192m before bonuses came in under the raised target",
      "vakiluku": 263337,
      "note": "alkuperäinen tavoitekustannus 180 M€, laajuusmuutosten jälkeen 196 M€; ennuste 192 M€ ennen bonuksia alitti korotetun tavoitteen",
      "status": "kasin",
      "source": {
        "name": "Liikennevirasto — 2018",
        "docs": "https://www.doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?isAllowed=y&sequence=5#page=45",
        "kind": "manual"
      }
    },
    {
      "id": "apotti-ylitys",
      "scope": "uusimaa",
      "label": "Apotti: ylitys",
      "amount": 229500000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Apotti: overrun",
      "note_en": "2021 forecast for the project and ongoing services across all owners",
      "vakiluku": 1799629,
      "note": "hanke ja jatkuva palvelu, ennuste 2021 kaikille omistajille",
      "status": "kasin",
      "source": {
        "name": "HUS — 2022",
        "docs": "https://arviointikertomushus.fi/wp-content/uploads/2023/04/Arviointikertomus-2022.pdf#page=65",
        "kind": "manual"
      }
    }
  ],
  "paaluokat": [
    {
      "id": "33",
      "label": "Sosiaali- ja terveysministeriö",
      "amount": 14885410000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Social Affairs and Health",
      "note_en": ""
    },
    {
      "id": "28",
      "label": "Valtiovarainministeriö",
      "amount": 41851973000,
      "note": "sis. hyvinvointialueiden rahoituksen",
      "status": "kasin",
      "label_en": "Ministry of Finance",
      "note_en": "incl. funding for the wellbeing services counties"
    },
    {
      "id": "29",
      "label": "Opetus- ja kulttuuriministeriö",
      "amount": 8997052000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Education and Culture",
      "note_en": ""
    },
    {
      "id": "27",
      "label": "Puolustusministeriö",
      "amount": 6397905000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Defence",
      "note_en": ""
    },
    {
      "id": "32",
      "label": "Työ- ja elinkeinoministeriö",
      "amount": 3549041000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Economic Affairs and Employment",
      "note_en": ""
    },
    {
      "id": "31",
      "label": "Liikenne- ja viestintäministeriö",
      "amount": 3936129000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Transport and Communications",
      "note_en": ""
    },
    {
      "id": "36",
      "label": "Valtionvelan korot",
      "amount": 3246066000,
      "note": "",
      "status": "kasin",
      "label_en": "Interest on central government debt",
      "note_en": ""
    },
    {
      "id": "30",
      "label": "Maa- ja metsätalousministeriö",
      "amount": 2557403000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Agriculture and Forestry",
      "note_en": ""
    },
    {
      "id": "26",
      "label": "Sisäministeriö",
      "amount": 2094342000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of the Interior",
      "note_en": ""
    },
    {
      "id": "24",
      "label": "Ulkoministeriö",
      "amount": 1151253000,
      "note": "sis. kehitysyhteistyön",
      "status": "kasin",
      "label_en": "Ministry for Foreign Affairs",
      "note_en": "incl. development cooperation"
    },
    {
      "id": "25",
      "label": "Oikeusministeriö",
      "amount": 1243011000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Justice",
      "note_en": ""
    },
    {
      "id": "muu",
      "label": "Muut pääluokat",
      "amount": 920256000,
      "note": "",
      "status": "kasin",
      "label_en": "Other main classes",
      "note_en": ""
    }
  ],
  "units": [
    {
      "id": "ruoka",
      "label": "viikon ruokaostosta",
      "cost": 150,
      "note": "oletus: perhe, viikko",
      "status": "arvio",
      "source": {
        "name": "Paljonkose — esimerkkihinta",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate"
      },
      "label_en": "weekly grocery shops",
      "note_en": "assumption: one family, one week"
    },
    {
      "id": "lapsi",
      "label": "lapsilisää vuodeksi",
      "cost": 1138.56,
      "note": "ensimmäinen lapsi, vähintään 3 vuotta, 12 × 94,88 €, ei korotuksia",
      "status": "kasin",
      "source": {
        "name": "Kela — 2026",
        "docs": "https://www.kela.fi/documents/d/guest/etuuksien-euromaaria-ja-tulorajoja-1-1-2026-pdf#page=1",
        "kind": "manual"
      },
      "label_en": "years of child benefit",
      "note_en": "first child aged 3 or older, 12 × €94.88 without supplements"
    },
    {
      "id": "palkka",
      "label": "kuukauden palkkaa",
      "cost": 3615,
      "note": "kokoaikaisten mediaanikokonaisansio 2024, brutto",
      "status": "kasin",
      "source": {
        "name": "Tilastokeskus — 2024",
        "docs": "https://stat.fi/fi/julkaisu/cmfzekguk478y07uqsyc5xfpt",
        "kind": "manual"
      },
      "label_en": "months of salary",
      "note_en": "median gross total monthly earnings, full-time employees, 2024"
    },
    {
      "id": "opp",
      "label": "oppilasvuotta peruskoulussa",
      "cost": 11650,
      "note": "perusopetus, keskimäärin oppilasta kohti 2024",
      "status": "kasin",
      "source": {
        "name": "Opetushallitus — 2024",
        "docs": "https://www.oph.fi/fi/uutiset/2025/koulutuksen-kustannukset-kasvoivat-edellisvuosia-vahemman-vuonna-2024",
        "kind": "manual"
      },
      "label_en": "pupil-years of basic education",
      "note_en": "2024 average per pupil in basic education"
    },
    {
      "id": "hoit",
      "label": "hoitajan vuosipalkkaa",
      "cost": 48000,
      "note": "oletus: palkka ja työnantajakulut",
      "status": "arvio",
      "source": {
        "name": "Paljonkose — esimerkkihinta",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate"
      },
      "label_en": "nurses' annual salaries",
      "note_en": "assumption: salary and employer costs"
    },
    {
      "id": "tie",
      "label": "kilometriä tienkorjausta",
      "cost": 400000,
      "note": "oletus: päällystetty tie",
      "status": "arvio",
      "source": {
        "name": "Paljonkose — esimerkkihinta",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate"
      },
      "label_en": "kilometres of road repair",
      "note_en": "assumption: paved road"
    },
    {
      "id": "pk",
      "label": "uutta päiväkotia",
      "cost": 6000000,
      "note": "oletus: noin 100 paikkaa",
      "status": "arvio",
      "source": {
        "name": "Paljonkose — esimerkkihinta",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate"
      },
      "label_en": "new daycare centres",
      "note_en": "assumption: about 100 places"
    },
    {
      "id": "oodi",
      "label": "Oodia",
      "cost": 98000000,
      "note": "kokonaiskustannus",
      "status": "kasin",
      "source": {
        "name": "Oodi",
        "docs": "https://oodihelsinki.fi/mika-oodi/usein-kysyttya/",
        "kind": "manual"
      },
      "label_en": "Oodi libraries",
      "note_en": "total project cost"
    }
  ]
} as unknown as Dataset;
