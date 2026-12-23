import { activity } from "./lib/observe";
import { useState } from "react";
import type { Item } from "./types";
import { UI } from "./i18n";
import { useData } from "./hooks/useData";
import { useLang } from "./hooks/useLang";
import { OWN_ID, bestUnitFor, calculate, comparableItems } from "./lib/calc";
import { parseEuros } from "../../files/money.mjs";
import { Calculator } from "./components/Calculator";
import { ScopeChips } from "./components/ScopeChips";
import { OwnSum } from "./components/OwnSum";
import { BudgetTicker } from "./components/BudgetTicker";
import { SiteLinks } from "./components/SiteLinks";
import { News, TopNav } from "./components/News";
import { Highlights } from "./components/Highlights";
import { Compare } from "./components/Compare";

export default function App() {
  const [lang,toggleLang] = useLang();
  const {status,data}=useData();
  const t=UI[lang];
  const en=lang==="en";
  const [params]=useState(()=>new URLSearchParams(location.search));
  const [scope,setScope]=useState("kaikki");
  const [itemId,setItem]=useState(params.get("item"));
  const [unitId,setUnit]=useState(params.get("unit"));
  const [cost,setCost]=useState(()=>parseEuros(params.get("price")??""));
  const [amount,setAmount]=useState(()=>parseEuros(params.get("amount")??""));
  const all=comparableItems(data);
  const visible=scope==="kaikki"?all:all.filter(i=>i.scope===scope);
  const own:Item|null=amount===null?null:{
    id:OWN_ID,scope:"valtio",amount,vakiluku:data.vakiluku,status:"kasin",
    label:UI.fi.ownSumLabel,label_en:UI.en.ownSumLabel,note:UI.fi.ownSumNote,note_en:UI.en.ownSumNote
  };
  const item=own??visible.find(i=>i.id===itemId)??visible[0]??all[0];
  const unit=data.units.find(u=>u.id===unitId)??data.units[0];
  if(!item||!unit) return <main className="wrap"><h1>{t.title}</h1><p>{t.loading}</p></main>;
  const calc=calculate(item,unit,cost??undefined);
  const budget=all.find(i=>i.id==="koko")?.amount??90_829_841_000;
  const day=Math.floor(Date.now()/86400000);
  const daily=all[day%all.length]??item;
  function pick(id:string,area=scope){
    setAmount(null); setScope(area); setItem(id); setCost(null);
  }
  function open(id:string){
    activity("compare");
    pick(id,"kaikki");
    document.getElementById("calculator")?.focus();
  }
  function submit(n:number){
    activity("amount");
    setAmount(n);setScope("kaikki");setCost(null);
    setUnit(bestUnitFor(n,data.units)?.id??null);
  }
  const report="https://github.com/kirbac1/paljonkose/issues/new?title="+encodeURIComponent((en?"Check calculation: ":"Tarkista laskelma: ")+item.id+" / "+unit.id);
  return <main className="wrap">
    <header className="top">
      <a className="brand" href={en?"/en/":"/"}><b>÷</b>paljonkose.fi</a>
      <SiteLinks lang={lang}/>
      <button className="langsw" onClick={toggleLang}>{t.otherLang}</button>
    </header>
    <TopNav lang={lang} />
    <div className="intro">
      <h1>{t.title}</h1>
      <p>{t.tagline}</p>
    </div>
    {status==="stale"&&<p className="warn" role="status">{t.loadFailed}</p>}
    <div className="layout">
      <section id="calculator" tabIndex={-1} className="card calculator">
        <ScopeChips data={data} lang={lang} value={scope} onChange={s=>pick("",s)}/>
        <Calculator data={data} lang={lang} items={visible} calc={calc}
          onItem={id=>{activity("item");pick(id)}} onUnit={id=>{activity("unit");setUnit(id);setCost(null);}} onCost={setCost}
          ownInput={<OwnSum lang={lang} initial={amount} key={amount??"empty"} onSubmit={submit}/>}/>
      </section>
      <aside><Highlights lang={lang} data={data} daily={daily} dailyUnit={data.units[day%data.units.length]??unit} onPick={()=>{
        open(daily.id);setUnit(data.units[day%data.units.length]?.id??null);
      }}/></aside>
      <Compare items={all} item={item} lang={lang} budget={budget} onPick={open}/>
      <div className="related">
        <BudgetTicker annualBudget={budget} lang={lang}/>
        <section className="card">
          <h2>{en?"Related spending":"Muita menoeriä"}</h2>
          {all.filter(x=>x.scope===item.scope&&x.id!==item.id).slice(0,3).map(x=>
            <button key={x.id} onClick={()=>open(x.id)}>{en?x.label_en:x.label} <span>↗</span></button>)}
        </section>
      </div>
    </div>
    <News lang={lang} />
    <footer><a href={en?"/en/method/":"/menetelma/"}>{en?"How we calculate":"Näin laskemme"}</a>
      <a href={report} target="_blank" rel="noopener noreferrer">{en?"Report an error":"Ilmoita virheestä"} ↗</a>
    </footer>
  </main>;
}
