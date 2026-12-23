import { perPerson } from "../../../files/money.mjs";
import type { Calculation, Dataset, Item, Lang, Unit } from "../types";
import { label, UI, note } from "../i18n";
import { eur, fraction, num } from "../lib/format";
import { CalculationDetail } from "./Calculation";
import { Share } from "./Share";
import { PriceInput } from "./PriceInput";

interface Props {
  data: Dataset;
  lang: Lang;
  items: Item[];
  calc: Calculation;
  onItem: (id: string) => void;
  onUnit: (id: string) => void;
  onCost: (cost: number | null) => void;
  ownInput: React.ReactNode;
}

const ORDER = ["valtio", "helsinki", "tampere", "turku", "oulu", "uusimaa", "tuleva"];

export function Calculator(p: Props) {
  const t = UI[p.lang];
  const { calc } = p;
  const en = p.lang === "en";
  const item = calc.item;
  const own = item.id === "__oma";
  const year = note(item,p.lang).match(/20[12]\d/)?.[0];
  const badge = own ? t.ownSum : item.id.endsWith("-ylitys") ? en ? "Calculated difference" : "Laskettu erotus"
    : item.scope === "tuleva" || item.arvio || ["tre-areena","tku-ratikka","hum","pma"].includes(item.id)
      ? en ? "Estimate / project" : "Arvio / hanke"
      : en ? "Published figure" : "Julkaistu luku";
  /* Only group scopes that have both items and a label — an unknown
     scope in the data must not crash the dropdown. */
  const groups = ORDER
    .map(scope => ({
      scope,
      title: p.data.scopes[scope],
      items: p.items.filter(i => i.scope === scope)
    }))
    .filter((g): g is typeof g & { title: NonNullable<typeof g.title> } =>
      g.items.length > 0 && g.title != null);

  return (
    <>
      <div className="pills">
        <label className="pill">{p.lang==="en"?"Expenditure":"Menoerä"}
          <select
            value={calc.item.id}
            onChange={e => p.onItem(e.target.value)}
            aria-label={p.lang === "en" ? "Choose an expenditure" : "Valitse menoerä"}
          >
            {groups.map(g => (
              <optgroup key={g.scope} label={label(g.title, p.lang)}>
                {g.items.map(i => (
                  <option key={i.id} value={i.id}>{label(i, p.lang)}</option>
                ))}
              </optgroup>
            ))}
            {!p.items.some(i => i.id === calc.item.id) && (
              <option value={calc.item.id}>{label(calc.item, p.lang)}</option>
            )}
          </select>
        </label>
        {p.ownInput}
        <label className="pill">{p.lang==="en"?"Measure":"Mittari"}
          <select
            value={calc.unit.id}
            onChange={e => p.onUnit(e.target.value)}
            aria-label={p.lang === "en" ? "Choose a measure" : "Valitse mittari"}
          >
            {p.data.units.map((u: Unit) => (
              <option key={u.id} value={u.id}>{label(u, p.lang)}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="result" aria-live="polite">
      <p className="amount">{label(calc.item,p.lang)} · {eur(calc.item.amount,p.lang)} {t.is}</p>

      {calc.fraction != null ? (
        <>
          <p className="count" data-testid="count">{fraction(calc.fraction, p.lang)}</p>
          <p className="what">{t.ofOne} {label(calc.unit, p.lang)}</p>
        </>
      ) : (
        <>
          <p className="count" data-testid="count">{num(calc.count, p.lang)}</p>
          <p className="what">{label(calc.unit, p.lang)}</p>
        </>
      )}

      <p className="share-line">
        {t.yourShare} {perPerson(calc.perCapita, p.lang)}
      </p>

      </div>
      <div className="edit">
      <PriceInput value={calc.cost} lang={p.lang} onChange={p.onCost} />

      {calc.edited && <button className="textlink" onClick={()=>p.onCost(null)}>{p.lang==="en"?"Reset":"Palauta"}</button>}
      </div>
      <div className="badges">
        <span>{badge}{year && !own && (item.id.endsWith("-budjetti") || item.scope==="valtio" && !["pma","hum"].includes(item.id) || item.id.endsWith("27")) ? " · "+(item.id.endsWith("27")?"2027":year):""}</span>
        <span>{calc.edited ? p.lang==="en"?"Edited price":"Muokattu hinta" : calc.unit.status==="arvio"? p.lang==="en"?"Assumed price":"Hinta-arvio":p.lang==="en"?"Sourced price":"Lähdehinta"}</span>
      </div>
      <Share calc={calc} lang={p.lang} site={p.data.site}/>
      <CalculationDetail calc={calc} data={p.data} lang={p.lang} />

    </>
  );
}
