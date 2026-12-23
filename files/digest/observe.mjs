import { sivu } from "./pages.mjs";
import { day } from "./letters.mjs";

const actions={view:"Sivun lataus",item:"Menokohteen valinta",unit:"Yksikön valinta",amount:"Oma summa",compare:"Vertailu",
  share:"Jakovalikon avaus",copy:"Kopiointi",native:"Jako sovelluksessa",download:"Kuvan lataus",link:"Linkin avaus",
  news:"Uutissivu",subscribe:"Tilaussivu",signup:"Tilauslomakkeen lähetys",error:"Selainvirhe"};
const profiles={visit:"Välilehdet",explore:"Vertailijat",custom:"Oman summan käyttäjät",read:"Uutisten lukijat",
  distribute:"Jakajat ja kopioijat",after:"Vertailusta jakoon"};
const categories={home:"Etusivu",news:"Uutiset",subscribe:"Tilaus",share:"Jaettu tulos",tax:"Verokuitti",solutions:"Ratkaisut",methods:"Laskutapa",database:"Tietokanta",api:"Rajapinnat",other:"Muut sivut"};
function group(path){
  const first=path.replace(/^\/en\//,"/").split("/")[1];
  if(!first) return "home";
  if(first==="uutiset") return "news";
  if(first==="tilaa") return "subscribe";
  if(["p","s"].includes(first)) return "share";
  if(["verokuitti","kuitti","tax-receipt"].includes(first)) return "tax";
  if(["ratkaisut","solutions"].includes(first)) return "solutions";
  if(["menetelma","method"].includes(first)) return "methods";
  if(first==="tietokanta") return "database";
  if(first==="api") return "api";
  return "other";
}

export function observe(db,category,metric,ms=0) {
  try {
    db.raw.prepare(`INSERT INTO observations VALUES(?,?,?,1,?)
      ON CONFLICT(day,category,metric) DO UPDATE SET n=n+1, ms=ms+excluded.ms`)
      .run(day(Date.now()),category,metric,ms);
  } catch { /* Metrics must not interrupt site requests. */ }
}

export function monitor(app,getDb) {
  let last="";
  app.post("/api/observe",(req,res)=>{
    const db=getDb(), b=req.body;
    if(!db) return res.sendStatus(503);
    if(req.get("sec-fetch-site")!=="same-origin" || req.get("dnt")==="1" || req.get("sec-gpc")==="1") return res.sendStatus(403);
    if(!req.is("application/json")||!b||Object.keys(b).length!==2||!["phone","large"].includes(b.screen)||typeof b.event!=="string"||
      !(Object.hasOwn(actions,b.event)||Object.hasOwn(profiles,b.event))) return res.sendStatus(400);
    observe(db,b.screen,b.event);
    res.status(204).end();
  });
  app.use((req,res,next)=>{
    const db=getDb();
    if(!db||req.path==="/observe.js"||/^\/(hallinta|assets|healthz|peru|social)(\/|$)/.test(req.path)||req.path.includes("/vahvista/")) return next();
    const start=performance.now(), section=group(req.path);
    res.once("finish",()=>{
      const today=day(Date.now());
      if(last!==today) {
        try {
          db.raw.prepare("DELETE FROM observations WHERE day<?").run(day(Date.now()-89*86400000));
          last=today;
        } catch { /* Retry later. */ }
      }
      observe(db,section,res.statusCode>=500?"server":res.statusCode>=400?"client":"ok",Math.round(performance.now()-start));
    });
    next();
  });
}

export function dashboard(db,site,query) {
  const days=["1","7","30","90"].includes(query.days)?Number(query.days):7;
  const device=["phone","large"].includes(query.device)?query.device:"all";
  const dates=Array.from({length:days},(_,i)=>new Date(day(Date.now())+"T12:00Z").getTime()-(days-i-1)*86400000).map(day);
  const rows=db.raw.prepare("SELECT * FROM observations WHERE day>=?").all(dates[0]);
  const sum=(list,field="n")=>list.reduce((s,r)=>s+r[field],0);
  const events=rows.filter(r=>["phone","large"].includes(r.category)&&(device==="all"||device===r.category));
  const n=k=>sum(events.filter(r=>r.metric===k));
  const requests=rows.filter(r=>Object.hasOwn(categories,r.category));
  const total=sum(requests), errors=sum(requests.filter(r=>r.metric==="server"));
  const bars=labels=>{
    const max=Math.max(1,...Object.keys(labels).map(n));
    return Object.entries(labels).map(([k,label])=>`<div class="measure">${label}<b>${n(k)}</b>
      <span><i style="width:${100*n(k)/max}%"></i></span></div>`).join("");
  };
  const filter=(items,selected,href)=>`<div class="chips">${Object.entries(items).map(([k,v])=>
    `<a class="chip" href="?${href(k)}" ${String(selected)===k?'aria-current="true"':""}>${v}</a>`).join("")}</div>`;
  const trend=dates.map(d=>sum(events.filter(r=>r.day===d&&r.metric==="view")));
  const body=`<style>.wrap{max-width:980px}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px}
  .metrics .card{margin:0;min-width:0}.metrics h2{margin-top:0}.measure{display:grid;grid-template-columns:1fr auto;gap:6px;margin:15px 0}
  .measure span{grid-column:1/-1;background:#eeedf7;height:7px;border-radius:8px}.measure i{display:block;background:#0b8064;height:100%;border-radius:8px}
  .trend{display:flex;align-items:end;gap:2px;height:104px;border-bottom:1px solid #bbb}.trend i{flex:1;background:#17123a;border-radius:5px 5px 0 0}
  .totals{display:flex;gap:12px;flex-wrap:wrap;margin:18px 0}.totals div{flex:1 1 130px;padding:14px;background:white;border-radius:16px}
  .totals b{font-size:26px;display:block}</style>
  <a href="/hallinta/">← Hallinta</a><h1>Analytiikka ja valvonta</h1>
  ${filter({1:"Tänään",7:"7 pv",30:"30 pv",90:"90 pv"},days,k=>"days="+k+"&device="+device)}
  <h2>Käyttö suostumuksella</h2>
  ${filter({all:"Kaikki näytöt",phone:"Alle 760 px",large:"Vähintään 760 px"},device,k=>"days="+days+"&device="+k)}
  <div class="totals"><div><b>${n("view")}</b>Sivulatausta</div><div><b>${n("visit")}</b>Uutta välilehteä</div>
  <div><b>${n("after")}</b>Vertailusta jakoon</div><div><b>${n("error")}</b>Selainvirhettä</div></div>
  <div class="metrics"><section class="card"><h2>Päivittäiset sivulataukset</h2>
  ${!n("view")?"Ei vielä havaintoja valitulla jaksolla.":""}
  <div class="trend">${trend.map((v,i)=>`<i title="${dates[i]} · ${v}" style="height:${100*v/Math.max(1,...trend)}%"></i>`).join("")}</div>
  <details><summary>${dates[0]} – ${dates.at(-1)}</summary>${trend.map((v,i)=>dates[i]+" · "+v).join("<br>")}</details>
  <h2 style="margin-top:24px">Käyttötavat</h2>${bars(profiles)}
  <p>Ryhmä lasketaan kerran välilehteä kohti. Sama välilehti voi kuulua useaan ryhmään. Jakaminen sisältää kopioinnin ja kuvan latauksen.</p></section>
  <section class="card"><h2>Toiminnot</h2>${bars(actions)}</section></div>
  <h2>Palvelimen tila · kaikki näytöt</h2><p>Palvelimen pyynnöt sisältävät myös botit. Luvut eivät kuvaa yksittäisiä ihmisiä. Välityspalvelimen virheet eivät näy täällä.</p>
  <div class="totals"><div><b>${total}</b>Pyyntöä</div><div><b>${Math.round(sum(requests,"ms")/(total||1))} ms</b>Keskimääräinen vaste</div>
  <div><b>${errors}</b>5xx-virhettä</div><div><b>${sum(rows.filter(r=>r.metric==="mailError"))}</b>Vahvistusviestin virhettä</div></div>
  <section class="card">${Object.entries(categories).map(([k,label])=>{
    const r=requests.filter(x=>x.category===k);
    return `<p><b>${label}</b> · ${sum(r)} pyyntöä · ${Math.round(sum(r,"ms")/(sum(r)||1))} ms · 4xx ${sum(r.filter(x=>x.metric==="client"))} · 5xx ${sum(r.filter(x=>x.metric==="server"))}</p>`;
  }).join("")}<p>Uusia vahvistettuja tilauksia ${sum(rows.filter(r=>r.metric==="confirmed"))}</p></section>`;
  return sivu({site,path:"/hallinta/analytiikka/",title:"Analytiikka ja valvonta",desc:"Hallinta",noindex:true,body});
}
