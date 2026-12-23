/**
 * vero.mjs — a wage earner's income tax and contributions for 2026.
 *
 * The rules, not a rough model: the state scale, the deductions the tax
 * office makes on its own, and the employee's contributions. Sources:
 *   scale         valtioneuvosto.fi, "Vuoden 2026 veromuutokset kootusti"
 *   deductions    HE 98/2025, income tax act 95, 96, 106 and 125 §
 *   contributions stm.fi and Kela, employee shares for 2026
 *   municipal     Kuntaliitto, weighted average for mainland Finland 2026
 * Assumes the whole income is wages, no children, no church membership and
 * no deductions the person has to claim. Update every number together when
 * the tax year changes; tests/render.test.mjs has reference cases.
 */
export const VERO_2026 = {
  asteikko: [
    { raja:      0, vero:         0, pros: 12.64 },
    { raja: 22_000, vero:  2_780.80, pros: 19.00 },
    { raja: 32_600, vero:  4_794.80, pros: 30.25 },
    { raja: 40_100, vero:  7_063.55, pros: 33.25 },
    { raja: 52_100, vero: 11_053.55, pros: 37.50 }
  ],
  kuntavero: 7.57,
  elake: 7.30, tyottomyys: 0.89, sairaanhoito: 1.10,
  paivaraha: 0.88, paivarahaRaja: 17_255,
  tulonhankkiminen: 750,
  perus: { max: 4_265, pienenee: 18 },
  tyotulo: { pros: 18, max: 3_430, raja: 35_000, loppu: 50_550, pienenee: 2 },
  yle: { pros: 2.5, raja: 15_150, max: 160 }
};

export function stateTax(verotettava, S = VERO_2026) {
  const p = [...S.asteikko].reverse().find(x => verotettava >= x.raja);
  return p.vero + (verotettava - p.raja) * p.pros / 100;
}

export function laskeVero(palkka, kuntavero = VERO_2026.kuntavero, S = VERO_2026) {
  const pr = (x, p) => x * p / 100, yli0 = x => Math.max(0, x);

  const puhdas = yli0(palkka - S.tulonhankkiminen);
  const elakeJaTyottomyys = pr(palkka, S.elake + S.tyottomyys);
  const paivaraha = palkka >= S.paivarahaRaja ? pr(palkka, S.paivaraha) : 0;

  // these contributions are deductible, then the basic deduction tapers off
  const ennenPerus = yli0(puhdas - elakeJaTyottomyys - paivaraha);
  const perus = Math.min(ennenPerus, yli0(S.perus.max - pr(yli0(ennenPerus - S.perus.max), S.perus.pienenee)));
  const verotettava = ennenPerus - perus;

  const valtio = stateTax(verotettava, S);
  const kunta = pr(verotettava, kuntavero);
  const sairaanhoito = pr(verotettava, S.sairaanhoito);

  // the earned income credit comes off state tax first; what is left over
  // comes off municipal tax and the medical care contribution
  const t = S.tyotulo;
  const hyvitys = Math.min(pr(palkka, t.pros), t.max)
    - pr(yli0(Math.min(puhdas, t.loppu) - t.raja), t.pienenee);
  const loput = yli0(hyvitys - valtio), muut = kunta + sairaanhoito;
  const jaa = muut > 0 ? yli0(1 - loput / muut) : 0;

  return {
    verotettava,
    valtionvero: yli0(valtio - hyvitys),
    kunnallisvero: kunta * jaa,
    ylevero: Math.min(S.yle.max, pr(yli0(puhdas - S.yle.raja), S.yle.pros)),
    maksut: elakeJaTyottomyys + paivaraha + sairaanhoito * jaa
  };
}
