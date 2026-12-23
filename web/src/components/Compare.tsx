import { activity } from "../lib/observe";
import { useState } from "react";
import type { Item, Lang } from "../types";
import { label } from "../i18n";
import { num, locale } from "../lib/format";
import { parseEuros, perPerson } from "../../../files/money.mjs";
import cities from "../data/municipalities.json";

const historical = [
  [2024,87867388000],[2025,89213031000]
] as const;
const cityList = Object.entries(cities).sort(([a],[b])=>a.localeCompare(b,"fi"));
function Bar({name,value,max,lang}:{name:string;value:number;max:number;lang:Lang}) {
  return <div className="bar"><div><span>{name}</span><b>{num(value,lang)} €</b></div>
    <div aria-hidden="true"><span style={{width:100*value/max+"%"}}/></div></div>;
}

export function Compare({items,item,budget,lang,onPick}:{items:Item[];item:Item;budget:number;lang:Lang;onPick:(id:string)=>void}) {
  const en=lang==="en";
  const [mode, setMode]=useState(0);
  const [other, setOther]=useState("hki-oodi");
  const [town,setTown]=useState("Tampere");
  const [monthly,setMonthly]=useState("3000");
  const options=items.filter(i=>i.id!==item.id);
  const second=options.find(i=>i.id===other)??options[0];
  const population=cityList.find(([name])=>name===town)![1];
  const income=parseEuros(monthly);
  const max=Math.max(item.amount,second?.amount??0);
  const years=[...historical,[2026,budget] as const];
  const [year,setYear]=useState(2024);
  const baseline=years.find(([y])=>y===year)![1];
  return <section className="card compare" id="compare">
    <h2>{en?"Put it in perspective":"Vertaile summia"}</h2>
    <div className="modes">
      {(en?["Spending","Years","Municipality","Household"]:["Menot","Vuodet","Kunta","Kotitalous"]).map((text,i)=>
        <button key={i} aria-pressed={mode===i} onClick={()=>{activity("compare");setMode(i)}}>{text}</button>)}
    </div>
    {mode===0&&second&&<>
      <label>{en?"Compare against":"Vertailukohde"}
        <select value={second.id} onChange={e=>setOther(e.target.value)}>
          {options.map(o=><option key={o.id} value={o.id}>{label(o,lang)}</option>)}
        </select>
      </label>
      <Bar name={label(item,lang)} value={item.amount} max={max} lang={lang}/>
      <Bar name={label(second,lang)} value={second.amount} max={max} lang={lang}/>
      <p>{en?"Difference":"Erotus"} <strong>{num(Math.abs(item.amount-second.amount),lang)} €</strong></p>
      <button className="textlink" onClick={()=>onPick(second.id)}>{en?"Open comparison item":"Avaa vertailukohde laskurissa"} ↑</button>
    </>}
    {mode===1&&<>
      <p>{en?"Original Finnish state budgets, nominal euros":"Valtion varsinaiset talousarviot, nimelliseuroina"}</p>
      {years.map(([y,value])=><Bar key={y} name={String(y)} value={value} max={Math.max(...years.map(x=>x[1]))} lang={lang}/>)}
      <label>{en?"Compare 2026 with":"Vertaa vuotta 2026 vuoteen"}
        <select value={year} onChange={e=>setYear(Number(e.target.value))}><option>2024</option><option>2025</option></select>
      </label>
      <strong className="metric">{(budget/baseline-1).toLocaleString(locale(lang),{style:"percent",maximumFractionDigits:2,signDisplay:"always"})}</strong>
    </>}
    {mode===2&&<>
      <label>{en?"Municipality":"Kotikunta"}
        <select value={town} onChange={e=>setTown(e.target.value)}>
          {cityList.map(([name])=><option key={name}>{name}</option>)}
        </select>
      </label>
      <p>{label(item,lang)} · {num(item.amount,lang)} € ÷ {num(population,lang)}</p>
      <strong className="metric">{perPerson(item.amount/population,locale(lang))}</strong>
      <p className="muted">{en?"Hypothetical split among residents at the end of 2025. This is not a local tax.":"Jos summa jaettaisiin kunnan asukkaiden kesken (31.12.2025). Kyse ei ole kuntaverosta."}</p>
    </>}
    {mode===3&&<>
      <label>{en?"Monthly household budget (€)":"Kotitalouden kuukausibudjetti (€)"}
        <input inputMode="decimal" value={monthly} onChange={e=>setMonthly(e.target.value)}/>
      </label>
      {income?<><p>{label(item,lang)} · {num(item.amount,lang)} €</p>
        <strong className="metric">{perPerson(income*item.amount/budget,locale(lang))}</strong>
        <p className="muted">{en?"The same share of your monthly budget as the selected amount represents of Finland’s 2026 state budget.":"Sama osuus kuukausibudjetistasi kuin valittu summa on valtion vuoden 2026 talousarviosta."}</p></>:<p role="alert">{en?"Enter a positive budget.":"Syötä positiivinen budjetti."}</p>}
    </>}
    <a className="more" href={en?"/en/method/":"/menetelma/"}>{en?"Method and sources":"Laskutapa ja lähteet"} ↗</a>
  </section>;
}
