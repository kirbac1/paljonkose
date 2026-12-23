// GENERATED FILE — do not edit by hand.
// Created by: node gen-fallback.mjs ../files/data.json
import type { Dataset } from "../types";

export const FALLBACK: Dataset = {
  "generated": "2026-09-07T14:25:18.443Z",
  "ylityshistoria": {
    "mediaani": 1.6400560224089635,
    "otos": 7,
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
        "suhde": 1.581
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
        "label": "Olkiluoto 3",
        "suhde": 1.812
      },
      {
        "label": "Kruunusillat",
        "suhde": 1.86
      }
    ]
  },
  "vakiluku": 5600000,
  "vakilukuSource": {
    "name": "Tilastokeskus — StatFin (PxWeb API)",
    "api": "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin",
    "docs": "https://stat.fi/fi/palvelut/tilastodatapalvelut/avoin-data-ja-rajapinnat/tietokantojen-rajapintakaytto",
    "licence": "CC BY 4.0",
    "kind": "api",
    "retrieved": null
  },
  "scopes": {
    "valtio": {
      "id": "valtio",
      "label": "Valtio",
      "vakiluku": 5600000,
      "label_en": "State"
    },
    "helsinki": {
      "id": "helsinki",
      "label": "Helsinki",
      "vakiluku": 680000,
      "label_en": "Helsinki"
    },
    "tampere": {
      "id": "tampere",
      "label": "Tampere",
      "vakiluku": 260000,
      "label_en": "Tampere"
    },
    "turku": {
      "id": "turku",
      "label": "Turku",
      "vakiluku": 200000,
      "label_en": "Turku"
    },
    "oulu": {
      "id": "oulu",
      "label": "Oulu",
      "vakiluku": 215000,
      "label_en": "Oulu"
    },
    "tuleva": {
      "id": "tuleva",
      "label": "Suunnitteilla",
      "vakiluku": 5600000,
      "label_en": "Planned"
    },
    "uusimaa": {
      "id": "uusimaa",
      "label": "Uusimaa",
      "vakiluku": 1750000,
      "label_en": "Uusimaa"
    }
  },
  "vakilukuLahde": {
    "name": "Tilastokeskus — Kuntien avainluvut",
    "api": "https://pxdata.stat.fi/PxWeb/api/v1/fi/Kuntien_avainluvut",
    "docs": "https://stat.fi/fi/palvelut/tilastodatapalvelut/tilastotietokannat/kuntien-avainluvut",
    "licence": "CC BY 4.0",
    "kind": "api"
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
      "vakiluku": 5600000,
      "note": "kertymä 2022–12/2026, 36 pakettia",
      "status": "kasin",
      "source": {
        "name": "Puolustusministeriö — tiedotteet puolustustarvikeavusta",
        "api": null,
        "docs": "https://defmin.fi/-/puolustusministeri-hakkanen-suomelta-vahva-puolustustarvikeapupaketti-ukrainaan",
        "licence": "julkinen tiedote",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "cumulative, incl. reception costs",
      "vakiluku": 5600000,
      "note": "kertymä, sis. vastaanottokuluja",
      "status": "kasin",
      "source": {
        "name": "Ulkoministeriö — Ukrainan tukitilastot",
        "api": null,
        "docs": "https://um.fi/",
        "licence": "julkinen tiedote",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "f35",
      "scope": "valtio",
      "label": "hävittäjät",
      "amount": 1400000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "fighter jets",
      "note_en": "2026 budget",
      "vakiluku": 5600000,
      "note": "talousarvio 2026",
      "status": "varaluku",
      "source": {
        "name": "Valtiokonttori — Valtion talous -API",
        "api": "https://api.tutkihallintoa.fi/talous/v1/luvut",
        "docs": "https://avoindata.tutkihallintoa.fi/apis",
        "licence": "CC BY 4.0",
        "kind": "api",
        "retrieved": null
      }
    },
    {
      "id": "pmh",
      "scope": "valtio",
      "label": "puolustushankinnat",
      "amount": 1500000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "defence procurement",
      "note_en": "2026 budget",
      "vakiluku": 5600000,
      "note": "talousarvio 2026",
      "status": "varaluku",
      "source": {
        "name": "Valtiokonttori — Valtion talous -API",
        "api": "https://api.tutkihallintoa.fi/talous/v1/luvut",
        "docs": "https://avoindata.tutkihallintoa.fi/apis",
        "licence": "CC BY 4.0",
        "kind": "api",
        "retrieved": null
      }
    },
    {
      "id": "pvtm",
      "scope": "valtio",
      "label": "Puolustusvoimat",
      "amount": 2600000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Defence Forces",
      "note_en": "operating expenses 2026",
      "vakiluku": 5600000,
      "note": "toimintamenot 2026",
      "status": "varaluku",
      "source": {
        "name": "Valtiokonttori — Valtion talous -API",
        "api": "https://api.tutkihallintoa.fi/talous/v1/luvut",
        "docs": "https://avoindata.tutkihallintoa.fi/apis",
        "licence": "CC BY 4.0",
        "kind": "api",
        "retrieved": null
      }
    },
    {
      "id": "koko",
      "scope": "valtio",
      "label": "koko valtion budjetti",
      "amount": 91836719000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "the entire state budget",
      "note_en": "2026 budget",
      "vakiluku": 5600000,
      "note": "talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Valtiokonttori — Valtion talous -API",
        "api": "https://api.tutkihallintoa.fi/talous/v1/luvut",
        "docs": "https://avoindata.tutkihallintoa.fi/apis",
        "licence": "CC BY 4.0",
        "kind": "api",
        "retrieved": null
      }
    },
    {
      "id": "saasto27",
      "scope": "tuleva",
      "label": "menosäästöt 2027",
      "amount": 4800000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "spending cuts, 2027",
      "note_en": "2027 budget proposal, +0.9bn on 2026",
      "vakiluku": 5600000,
      "note": "talousarvioesitys 2027, +0,9 mrd vuodesta 2026",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "korko27",
      "scope": "tuleva",
      "label": "valtionvelan korot 2027",
      "amount": 4400000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "interest on the state debt, 2027",
      "note_en": "estimate, 2027 budget proposal",
      "vakiluku": 5600000,
      "note": "arvio, talousarvioesitys 2027",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "alij27",
      "scope": "tuleva",
      "label": "budjetin alijäämä 2027",
      "amount": 12400000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "the 2027 budget deficit",
      "note_en": "revenue 80.1bn, spending 92.5bn",
      "vakiluku": 5600000,
      "note": "tulot 80,1 mrd, menot 92,5 mrd",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "kehy27",
      "scope": "tuleva",
      "label": "säästö: kehitysyhteistyö",
      "amount": 500000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: development cooperation",
      "note_en": "from 2027 onwards",
      "vakiluku": 5600000,
      "note": "vuodesta 2027 eteenpäin",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "hall27",
      "scope": "tuleva",
      "label": "säästö: hallinnon toimintamenot",
      "amount": 592000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: government running costs",
      "note_en": "at 2027 level, c. 700m by 2030",
      "vakiluku": 5600000,
      "note": "vuoden 2027 tasolla, n. 700 milj. vuonna 2030",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "stea27",
      "scope": "tuleva",
      "label": "säästö: Stea-avustukset",
      "amount": 190000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: STEA grants to NGOs",
      "note_en": "from 2027 onwards",
      "vakiluku": 5600000,
      "note": "vuodesta 2027 eteenpäin",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "koto27",
      "scope": "tuleva",
      "label": "säästö: kotoutuminen",
      "amount": 150000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "cut: integration services",
      "note_en": "at 2027 level",
      "vakiluku": 5600000,
      "note": "vuoden 2027 tasolla",
      "status": "kasin",
      "source": {
        "name": "Valtiovarainministeriö — budjettiriihen esitysmateriaali 1.9.2026",
        "api": null,
        "docs": "https://budjetti.vm.fi/",
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "external operating expenses, 2026 budget; excludes health, social and rescue services (3.29 bn €), which the state mostly funds",
      "vakiluku": 680000,
      "note": "ulkoiset toimintamenot, talousarvio 2026; ei sisällä sosiaali-, terveys- ja pelastustoimea (3,29 mrd €), jonka valtio pääosin rahoittaa",
      "status": "kasin",
      "source": {
        "name": "Kaupungin talousarvio 2026",
        "licence": null,
        "kind": "manual",
        "retrieved": null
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
      "note_en": "Ruoholahti–Matinkylä, a joint project of Espoo and Helsinki; final cost 1,171 M€, the 2008 estimate approved by the councils was 714 M€",
      "vakiluku": 680000,
      "note": "Ruoholahti–Matinkylä, Espoon ja Helsingin yhteinen hanke; loppukustannus 1 171 M€, valtuustojen hyväksymä arvio 2008 oli 714 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "tram link to Laajasalo including related projects; the package presented to the council in 2016 was 430 M€, almost 800 M€ is a 2021 estimate — no final cost has been published",
      "vakiluku": 680000,
      "note": "raitiotieyhteys Laajasaloon liittyvine hankkeineen; valtuustolle 2016 esitetty kokonaisuus oli 430 M€, lähes 800 M€ on vuoden 2021 arvio — lopullista hintaa ei ole julkaistu",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "tram infrastructure without the depot; the estimate approved by the councils in 2016 was 275 M€, the raised budget 386 M€; the actual 382 M€ will be finalised in 2028",
      "vakiluku": 680000,
      "note": "raitiotieinfra ilman varikkoa; valtuustojen 2016 hyväksymä arvio oli 275 M€, korotettu budjetti 386 M€; toteutunut 382 M€ tarkentuu 2028",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "final cost 337 M€; according to the National Audit Office the estimate was 197 M€",
      "vakiluku": 680000,
      "note": "lopullinen hinta 337 M€, VTV:n mukaan arvio oli 197 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "central library, completed 2018; construction cost, about a third of it paid by the state",
      "vakiluku": 680000,
      "note": "keskustakirjasto, valmistui 2018; rakennuskustannukset, joista valtio maksoi noin kolmanneksen",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "tre-budjetti",
      "scope": "tampere",
      "label": "Tampereen budjetti",
      "amount": 1116800000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tampere city budget",
      "note_en": "external operating expenses, 2026 budget",
      "vakiluku": 260000,
      "note": "ulkoiset toimintamenot, talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Kaupungin talousarvio 2026",
        "licence": null,
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "tre-ratikka",
      "scope": "tampere",
      "label": "Ratikka, osa 1",
      "amount": 240000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tram, part 1",
      "note_en": "Hervanta–centre–Tays; state share 71 M€",
      "vakiluku": 260000,
      "note": "Hervanta–keskusta–Tays; valtion osuus 71 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "tre-ratikka2",
      "scope": "tampere",
      "label": "Ratikka, osa 2",
      "amount": 44000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tram, part 2",
      "note_en": "centre–Hiedanranta–Lentävänniemi, 2016 estimate",
      "vakiluku": 260000,
      "note": "keskusta–Hiedanranta–Lentävänniemi, arvio 2016",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "tre-vaunut",
      "scope": "tampere",
      "label": "Ratikkavaunut",
      "amount": 81000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Tram vehicles",
      "note_en": "rolling stock, 2016 estimate",
      "vakiluku": 260000,
      "note": "kalustohankinta, arvio 2016",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "original target cost 180 M€, raised to 196 M€ after scope changes; the forecast 192 M€ before bonuses came in under the raised target",
      "vakiluku": 260000,
      "note": "alkuperäinen tavoitekustannus 180 M€, laajuusmuutosten jälkeen 196 M€; ennuste 192 M€ ennen bonuksia alitti korotetun tavoitteen",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "the city's share: deck 34.4 M€ and a loan to the arena 26 M€; the whole project is worth over 550 M€, mostly private money",
      "vakiluku": 260000,
      "note": "kaupungin osuus: kansi 34,4 M€ ja laina areenalle 26 M€; koko hankkeen arvo on yli 550 M€, pääosin yksityistä rahaa",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "external operating expenses, 2026 budget",
      "vakiluku": 200000,
      "note": "ulkoiset toimintamenot, talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Kaupungin talousarvio 2026",
        "licence": null,
        "kind": "manual",
        "retrieved": null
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
      "note_en": "2026 estimate excluding vehicles, port–Varissuo; the city's share would be about 338 M€. The council voted to build it on 18 May 2026",
      "vakiluku": 200000,
      "note": "kustannusarvio 2026 ilman vaunuja, satama–Varissuo; kaupungin osuus olisi noin 338 M€. Valtuusto päätti rakentamisesta 18.5.2026",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "external operating expenses, 2026 budget",
      "vakiluku": 215000,
      "note": "ulkoiset toimintamenot, talousarvio 2026",
      "status": "kasin",
      "source": {
        "name": "Kaupungin talousarvio 2026",
        "licence": null,
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "apotti",
      "scope": "uusimaa",
      "label": "Apotti",
      "amount": 626000000,
      "arvio": 396000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Apotti",
      "note_en": "HUS evaluation report: 625.6 M€ is an August 2021 forecast and includes the cost of the ongoing service; 229.5 M€ above the original estimate, largely because there were more users than forecast",
      "vakiluku": 1750000,
      "note": "HUSin arviointikertomus: 625,6 M€ on elokuun 2021 ennuste ja sisältää jatkuvan palvelun kustannukset; 229,5 M€ yli alkuperäisen arvion, merkittävä syy oli arvioitua suurempi käyttäjämäärä",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "ol3",
      "scope": "tuleva",
      "label": "Olkiluoto 3",
      "amount": 5800000000,
      "arvio": 3200000000,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": true,
      "label_en": "Olkiluoto 3",
      "note_en": "TVO's investment 5.8 bn €; the 2003 contract price was 3.2 bn €. Total cost including the supplier's losses has been estimated at about 11 bn €. NOT public money — included for comparison only",
      "vakiluku": 5600000,
      "note": "TVO:n investointi 5,8 mrd €; sopimushinta 2003 oli 3,2 mrd €. Kokonaiskustannus laitostoimittajan tappiot mukaan lukien on arvioitu n. 11 mrd €:ksi. EI julkista rahaa — mukana vain vertailukohtana",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "preliminary estimate, 2022 price level; nominal value 4.82 bn €; benefit-cost ratio 0.44",
      "vakiluku": 5600000,
      "note": "alustava arvio, v. 2022 hintataso; nimellisarvo 4,82 mrd €; hyöty-kustannussuhde 0,44",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "30 km of track, 28 km of it in tunnel; Pasila–airport–Kerava",
      "vakiluku": 5600000,
      "note": "30 km rataa, josta 28 km tunnelissa; Pasila–lentoasema–Kerava",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "Helsinki–Porvoo–Kouvola; nominal value 3.48 bn €; preliminary planning under way",
      "vakiluku": 5600000,
      "note": "Helsinki–Porvoo–Kouvola; nimellisarvo 3,48 mrd €; esisuunnittelu kesken",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "airport line + new high-speed track; cheaper option 4.0 bn €; planning suspended",
      "vakiluku": 5600000,
      "note": "lentorata + uusi suurnopeusrata; halvempi vaihtoehto 4,0 mrd €; suunnittelu keskeytetty",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "actual 1171 M€, estimate was 714 M€",
      "vakiluku": 680000,
      "note": "toteutunut 1171 M€, arvio oli 714 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "2021 estimate 800 M€, original estimate 430 M€",
      "vakiluku": 680000,
      "note": "arvio 2021 oli 800 M€, alkuperäinen arvio 430 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "actual 382 M€, estimate was 275 M€",
      "vakiluku": 680000,
      "note": "toteutunut 382 M€, arvio oli 275 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "actual 337 M€, estimate was 197 M€",
      "vakiluku": 680000,
      "note": "toteutunut 337 M€, arvio oli 197 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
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
      "note_en": "actual 192 M€, estimate was 180 M€",
      "vakiluku": 260000,
      "note": "toteutunut 192 M€, arvio oli 180 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    },
    {
      "id": "apotti-ylitys",
      "scope": "uusimaa",
      "label": "Apotti: ylitys",
      "amount": 230000000,
      "arvio": null,
      "tuleva": false,
      "paatos": null,
      "vainRekisteri": false,
      "label_en": "Apotti: overrun",
      "note_en": "2021 forecast 626 M€, original estimate 396 M€",
      "vakiluku": 1750000,
      "note": "ennuste 2021 oli 626 M€, alkuperäinen arvio 396 M€",
      "status": "kasin",
      "source": {
        "name": "Hankepäätös, tilinpäätös tai VTV:n tarkastuskertomus",
        "api": null,
        "docs": null,
        "licence": "julkinen asiakirja",
        "kind": "manual",
        "retrieved": null
      }
    }
  ],
  "paaluokat": [
    {
      "id": "28",
      "label": "Valtiovarainministeriö",
      "amount": 42253386000,
      "note": "sis. hyvinvointialueiden ja kuntien rahoituksen sekä EU-maksut",
      "status": "kasin",
      "label_en": "Ministry of Finance",
      "note_en": "incl. funding for the wellbeing services counties and municipalities, and EU payments"
    },
    {
      "id": "33",
      "label": "Sosiaali- ja terveysministeriö",
      "amount": 14709639000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Social Affairs and Health",
      "note_en": ""
    },
    {
      "id": "29",
      "label": "Opetus- ja kulttuuriministeriö",
      "amount": 9010779000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Education and Culture",
      "note_en": ""
    },
    {
      "id": "27",
      "label": "Puolustusministeriö",
      "amount": 6660962000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Defence",
      "note_en": ""
    },
    {
      "id": "31",
      "label": "Liikenne- ja viestintäministeriö",
      "amount": 3995258000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Transport and Communications",
      "note_en": ""
    },
    {
      "id": "36",
      "label": "Valtionvelan korot",
      "amount": 3546941000,
      "note": "",
      "status": "kasin",
      "label_en": "Interest on central government debt",
      "note_en": ""
    },
    {
      "id": "32",
      "label": "Työ- ja elinkeinoministeriö",
      "amount": 3432259000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Economic Affairs and Employment",
      "note_en": ""
    },
    {
      "id": "30",
      "label": "Maa- ja metsätalousministeriö",
      "amount": 2586154000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Agriculture and Forestry",
      "note_en": ""
    },
    {
      "id": "26",
      "label": "Sisäministeriö",
      "amount": 2270877000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of the Interior",
      "note_en": ""
    },
    {
      "id": "25",
      "label": "Oikeusministeriö",
      "amount": 1288793000,
      "note": "",
      "status": "kasin",
      "label_en": "Ministry of Justice",
      "note_en": ""
    },
    {
      "id": "24",
      "label": "Ulkoministeriö",
      "amount": 1161416000,
      "note": "sis. kehitysyhteistyön",
      "status": "kasin",
      "label_en": "Ministry for Foreign Affairs",
      "note_en": "incl. development cooperation"
    },
    {
      "id": "muu",
      "label": "Muut pääluokat",
      "amount": 920255000,
      "note": "eduskunta, presidentti, valtioneuvoston kanslia ja ympäristöministeriö",
      "status": "kasin",
      "label_en": "Other main classes",
      "note_en": "Parliament, the President, the Prime Minister's Office and the Ministry of the Environment"
    }
  ],
  "units": [
    {
      "id": "ruoka",
      "label": "viikon ruokaostosta",
      "cost": 150,
      "note": "perhe, viikko",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "weekly grocery shops",
      "note_en": "family, one week"
    },
    {
      "id": "lapsi",
      "label": "lapsilisää vuodeksi",
      "cost": 1139,
      "note": "ensimmäinen lapsi, 94,88 € kuukaudessa vuonna 2026",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "years of child benefit",
      "note_en": "first child, 94.88 € a month in 2026"
    },
    {
      "id": "palkka",
      "label": "kuukauden palkkaa",
      "cost": 3600,
      "note": "mediaaniansio, brutto",
      "status": "varaluku",
      "source": {
        "name": "Tilastokeskus — StatFin (PxWeb API)",
        "api": "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin",
        "docs": "https://stat.fi/fi/palvelut/tilastodatapalvelut/avoin-data-ja-rajapinnat/tietokantojen-rajapintakaytto",
        "licence": "CC BY 4.0",
        "kind": "api",
        "retrieved": null
      },
      "label_en": "months of salary",
      "note_en": "median earnings, gross"
    },
    {
      "id": "opp",
      "label": "oppilasvuotta peruskoulussa",
      "cost": 10000,
      "note": "per oppilas",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "pupil-years of basic education",
      "note_en": "per pupil"
    },
    {
      "id": "hoit",
      "label": "hoitajan vuosipalkkaa",
      "cost": 48000,
      "note": "palkka + työnantajakulut",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "nurses' annual salaries",
      "note_en": "salary plus employer costs"
    },
    {
      "id": "tie",
      "label": "kilometriä tienkorjausta",
      "cost": 400000,
      "note": "päällystetty tie",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "kilometres of road repair",
      "note_en": "paved road"
    },
    {
      "id": "pk",
      "label": "uutta päiväkotia",
      "cost": 6000000,
      "note": "n. 100 paikkaa",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "new daycare centres",
      "note_en": "approx. 100 places"
    },
    {
      "id": "oodi",
      "label": "Oodia",
      "cost": 98000000,
      "note": "toteutunut rakennuskustannus",
      "status": "arvio",
      "source": {
        "name": "Oma laskelma julkisista tilastoista",
        "api": null,
        "docs": null,
        "licence": "suuruusluokka-arvio",
        "kind": "estimate",
        "retrieved": null
      },
      "label_en": "Oodi libraries",
      "note_en": "actual construction cost"
    }
  ]
} as unknown as Dataset;
