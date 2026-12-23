import type { Dataset, Item, Lang, Unit } from "../types";
import { label } from "../i18n";
import { eur, fraction, num } from "../lib/format";
import { calculate } from "../lib/calc";
import { plans } from "../../../files/alternatives.json";

const icons = [
  "M3 15 16 4l13 11M6 13v15h20V13M13 28V18h6v10",
  "M3 6q7-2 13 3 6-5 13-3v20q-7-2-13 2-6-4-13-2ZM16 9v19",
  "M4 10h24v17H4zM11 10V6h10v4M4 16q12 6 24 0M16 17v5"
];
export function Highlights({lang, data, daily, dailyUnit, onPick}: {lang:Lang; data:Dataset; daily:Item; dailyUnit:Unit; onPick:()=>void}) {
  const c=calculate(daily,dailyUnit);
  const en=lang==="en";
  const base=en?"/en/solutions/":"/ratkaisut/";
  return <>
    <section className="card ideas">
      <h2><a href={base}>{en?"What could this money solve?":"Mitä tällä rahalla ratkaisisi?"} ↗</a></h2>
      <p className="muted">{en?"Illustrative plans with their own budgets":"Esimerkkiratkaisuja eri budjeteilla"}</p>
      {["tampere-koti","tampere-oppimisen","oulu-"].map((id,i)=>{
        const plan=plans.find(p=>p.id.startsWith(id));
        if(!plan) return null;
        return <a className={"idea tone"+i} key={id} href={base+plan.id+"/"}>
          <svg viewBox="0 0 32 32" width="48" height="48" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" fill="none" aria-hidden="true"><path d={icons[i]}/></svg>
          <span><small>{eur(plan.budget,lang)} · {data.scopes[plan.scope]?.label}</small>
          {en?plan.title_en:plan.title}{i===2 && <small>{en?"Excludes employer costs":"Ilman työnantajakuluja"}</small>}</span><b>→</b>
        </a>
      })}
      <a className="more" href={base}>{en?"All plans":"Kaikki ratkaisut"} ({plans.length}) →</a>
    </section>
    <section className="card daily">
      <small>{en?"Today's comparison":"Päivän vertailu"}</small>
      <h2>{label(daily,lang)} · {eur(daily.amount,lang)}</h2>
      <p>{c.fraction === null ? num(c.count,lang) : fraction(c.fraction,lang)} {label(dailyUnit,lang)}</p>
      <button onClick={onPick}>{en?"Try in calculator":"Avaa laskurissa"} →</button>
    </section>
  </>;
}
