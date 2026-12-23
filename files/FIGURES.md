# Paljonkose figure review · 23 December 2026

The published figures use the years and definitions below. Refreshing the population does not update a historical appropriation or a wage reference. Budget and earnings values are fixed to their source editions in fetch-data.mjs. Change the corresponding plan amounts and tests when rebasing.

## Scope and limitations

- [2026 income tax scale](https://www.finlex.fi/fi/lainsaadanto/2025/1140) and [employee insurance](https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/being-an-employer/social-insurance-contributions/). The receipt models an insured employee aged 18–64. Gross pay approximates taxable income, with no deductions or tax credits. The municipal rate of 7.5% is illustrative. It is not a personal tax or take-home pay calculator. Categories and total are rounded independently.
- All 12 budget groups use original 2026 parliamentary appropriations. The four smaller classes are grouped in muu. The defence rows use TA, excluding supplementary budgets. The 2027 figures refer to proposals. The STEA comparison is specifically year-on-year, not cumulative savings.
- [StatFin 11ra](https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/vaerak/11ra.px), 31 December 2025, population in the whole country, Helsinki, Tampere, Turku, Oulu and MK01 Uusimaa. National planned projects use the same national denominator. Helsinki operating spending covers Kunta-Helsinki. Municipal service scopes differ.
- Project changes compare the two stated figures and may include indexation, changed scope and forecasts. The median of six public project ratios is descriptive only. OL3 is excluded. Its original estimate comes from [TVO](https://www.tvo.fi/ajankohtaista/tiedotteetporssitiedotteet/2004/i4V04CrNM.html). [Helsinki's decision](https://kruunusillat.hel.fi/tiedotteet/kruunusillat-hankkeen-raitiotien-rakentamisen-vaiheistus-ja-enimmaishinnan-korotus-paatoksentekoon/) gives the €59m increase to €326m. The Tampere arena figure is the developer’s project estimate, not the city's expenditure.
- Four editable comparison prices have no single official tariff. Weekly groceries, annual nurse employment costs, road reconstruction per kilometre and a 100-place daycare centre remain examples. Each is marked as an assumption. Proposals are illustrative, including staffing, employer overhead, housing sizes and procedure mix.
- The eight proposals cite their evidence in alternatives.json. [StatFin 13mx](https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/ashi/13mx.px) uses existing flats, 2025. [StatFin 15gj](https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/asyta/15gj.px) uses k3010 for apartment buildings outside the capital region, 486 cents per square metre per month. [Vero](https://www.vero.fi/henkiloasiakkaat/asuminen/varainsiirtovero/) gives the 1.5% transfer tax. The [THL](https://thl.fi/data-ja-tilastot/hoitoon-paasy/erikoissairaanhoito) procedure scenario uses a rounded queue floor and annual percentages. It is not an exact patient count. Bridge repair costs are derived from [Väylävirasto](https://www.doria.fi/handle/10024/194944), €396m divided by 905, rounded to the nearest euro before calculating capacity.
- The separate untracked procurement snapshot was checked against the cached [Hansel invoice data](https://www.avoindata.fi/data/fi/dataset/tutkihankintoja-data) for 2024–2026. Latest voucher 14 September 2026. This was not a fresh download. Amounts are accumulated in cents, with whole-euro rounding per reported aggregate. Independently rounded subtotals can differ from a rounded grand total.

## Source index

The values below are a snapshot. All six derived differences use the sources of their parent projects.

| ID | Euro amount | Basis | Source |
|---|---:|---|---|
| pma | 3,600,000,000 | approximate cumulative support since February 2022 | [Ulkoministeriö](https://um.fi/suomen-tuki-ukrainalle) |
| hum | 1,200,000,000 | development and humanitarian aid, including reception costs | [Ulkoministeriö](https://um.fi/suomen-tuki-ukrainalle) |
| f35 | 1,354,600,000 | original 2026 appropriation, 27.10.19 | [VM — 2026 TA](https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026) |
| pmh | 1,452,194,000 | original 2026 appropriation, 27.10.18 | [VM — 2026 TA](https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026) |
| pvtm | 2,622,218,000 | original 2026 appropriation, 27.10.01 | [VM — 2026 TA](https://budjetti.vm.fi/indox/sisalto.jsp?id=%2F2026%2Faky%2FYksityiskohtaisetPerustelut%2F27%2F27.html&lang=fi&maindoc=%2F2026%2Faky%2Faky.xml&year=2026) |
| koko | 90,829,841,000 | original 2026 appropriations | [VM — 2026 TA](https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2026%2Fltae1%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A5%3A&year=2026) |
| saasto27 | 4,800,000,000 | rounded 2027 estimate from the budget session | [Valtioneuvosto — 1.9.2026](https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10) |
| korko27 | 4,400,000,000 | rounded 2027 estimate from the budget session | [Valtioneuvosto — 1.9.2026](https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10) |
| alij27 | 12,400,000,000 | rounded 2027 estimate from the budget session | [Valtioneuvosto — 1.9.2026](https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10) |
| kehy27 | 500,000,000 | rounded 2027 estimate from the budget session | [Valtioneuvosto — 1.9.2026](https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10) |
| hall27 | 592,000,000 | rounded 2027 estimate from the budget session | [Valtioneuvosto — 1.9.2026](https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10) |
| stea27 | 84,000,000 | proposed €190m, down €84m from the original 2026 appropriation | [VM — 2027 TAE](https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2027%2Ftae%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A35%3A&year=2027) |
| koto27 | 150,000,000 | rounded 2027 estimate from the budget session | [Valtioneuvosto — 1.9.2026](https://valtioneuvosto.fi/documents/194055633/200124281/Hallituksen%2Bbudjettiriihen%2Btiedotustilaisuuden%2Besitysmateriaali%2B1.9.2026.pdf/42142b91-83ab-7bb5-370f-183de76b2d80#page=10) |
| hki-budjetti | 3,480,000,000 | operating expenditure, 2026 budget (municipal services excluding health, social and rescue services) | [Helsinki — 2026](https://www.hel.fi/static/helsinki/talousarvio/helsinki-talousarvio-tiivistelma-2026.pdf) |
| hki-lansimetro | 1,171,000,000 | final cost compared with the original €714m plan before indexation | [Länsimetro Oy](https://www.lansimetro.fi/tietoa-meista/talous/ruoholahti-matinkyla/) |
| hki-kruunusillat | 326,000,000 | 2021 phase 1 tram infrastructure ceiling, increased by €59m | [Helsinki — Kruunusillat](https://kruunusillat.hel.fi/tiedotteet/kaupunginvaltuusto-paatti-kruunusillat-raitiotien-rakentamisen-vaiheistuksesta-ja-kustannuksista/) |
| hki-jokeri | 386,000,000 | tram infrastructure estimate compared with the 2015 project plan | [Raide-Jokeri](https://raidejokeri.info/usein-kysyttya/paljonko-raide-jokerin-rakentaminen-maksaa/) |
| hki-stadion | 337,000,000 | estimate at audit completion compared with 2012 estimate | [VTV](https://vtv.fi/raportti/valtiontalouden-tarkastusviraston-vuosikertomus-eduskunnalle-2021-2/) |
| hki-oodi | 98,000,000 | total project cost | [Oodi](https://oodihelsinki.fi/mika-oodi/usein-kysyttya/) |
| tre-budjetti | 1,116,811,000 | operating expenditure, 2026 budget | [Tampere — 2026](https://www.tampere.fi/sites/default/files/2025-11/Talousarvio-2026.pdf) |
| tre-ratikka | 265,200,000 | gross investment, phase 1 | [Tampereen Raitiotie Oy](https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/) |
| tre-ratikka2 | 100,200,000 | gross investment, phase 2 | [Tampereen Raitiotie Oy](https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/) |
| tre-vaunut | 82,000,000 | rolling stock, phase 1 | [Tampereen Raitiotie Oy](https://www.tampereenratikka.fi/tampereen-ratikka/ratikan-kustannukset/) |
| tre-tunneli | 192,183,048 | 2017 pre-bonus forecast against the adjusted target | [Liikennevirasto — 2018](https://www.doria.fi/bitstream/handle/10024/149451/LR%202018_Rantatunneli_978-952-317-517-4.pdf?isAllowed=y&sequence=5#page=45) |
| tre-areena | 550,000,000 | 2019 estimate for the entire development, includes private investment | [SRV — 2019](https://cdn.srv.fi/2023-06/osavuosikatsaus_q1_2019_esitys_fi-1.pdf#page=26) |
| tku-budjetti | 868,500,000 | operating expenditure, 2026 budget | [Turku — 2026](https://www.turku.fi/sites/default/files/document/osavuosikatsaus-1-2026.pdf) |
| tku-ratikka | 465,200,000 | 2026 project estimate excluding rolling stock | [Turku — 2026](https://www.turku.fi/ajankohtaista/turkuun-rakennetaan-raitiotie-raitiovaunut-kulkevat-turussa-vuonna-2033) |
| oul-budjetti | 839,800,000 | operating expenditure, 2026 budget | [Oulu — 2026](https://www.ouka.fi/media/15873/download) |
| apotti | 625,600,000 | 2021 forecast for the project and ongoing services across all owners | [HUS — 2022](https://arviointikertomushus.fi/wp-content/uploads/2023/04/Arviointikertomus-2022.pdf#page=65) |
| ol3 | 5,800,000,000 | TVO investment estimate against the 2003 price-level plan, for comparison only | [TVO — 2022](https://www.tvo.fi/material/sites/vanhattvo/20230215113517/HqC4RsY9z/TVO_Hallituksen-toimintakertomus-ja-tilinpaatos_2022.pdf#page=36) |
| lansirata | 3,400,000,000 | preliminary estimate at 2022 prices | [Valtioneuvosto — VM](https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia) |
| lentorata | 2,700,000,000 | estimate, MAKU 120 (2015 = 100) | [Suomi-rata Oy](https://lentorata.fi/wp-content/uploads/2022/10/Suomirata_Suurnopeusradan-paasuuntaselvitys_Vantaa-Tampere_RevB.pdf#page=17) |
| itarata | 1,800,000,000 | preliminary estimate at 2022 prices | [Valtioneuvosto — VM](https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia) |
| suomirata | 5,500,000,000 | preliminary estimate at 2022 prices | [Valtioneuvosto — VM](https://valtioneuvosto.fi/-/10623/suuret-raideliikennehankkeet-olisivat-huomattavia-investointeja-ja-niiden-vaikutukset-monipuolisia) |
| ruoka | 150 | assumption: one family, one week | Assumption |
| lapsi | 1,138.56 | first child aged 3 or older, 12 × €94.88 without supplements | [Kela — 2026](https://www.kela.fi/documents/d/guest/etuuksien-euromaaria-ja-tulorajoja-1-1-2026-pdf#page=1) |
| palkka | 3,615 | median gross total monthly earnings, full-time employees, 2024 | [Tilastokeskus — 2024](https://stat.fi/fi/julkaisu/cmfzekguk478y07uqsyc5xfpt) |
| opp | 11,650 | 2024 average per pupil in basic education | [Opetushallitus — 2024](https://www.oph.fi/fi/uutiset/2025/koulutuksen-kustannukset-kasvoivat-edellisvuosia-vahemman-vuonna-2024) |
| hoit | 48,000 | assumption: salary and employer costs | Assumption |
| tie | 400,000 | assumption: paved road | Assumption |
| pk | 6,000,000 | assumption: about 100 places | Assumption |
| oodi | 98,000,000 | total project cost | [Oodi](https://oodihelsinki.fi/mika-oodi/usein-kysyttya/) |
