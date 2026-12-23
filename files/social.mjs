import { divideEuros, parseEuros, perPerson } from "./money.mjs";

const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Only database labels, validated prices and amounts can enter the graphic.
// Never send user-entered notes, location or household income to social sites.
export function readShare(data, query, lang) {
  const keys = ["item","unit","amount","price"];
  if (keys.some(k => query[k] !== undefined && typeof query[k] !== "string")) return null;
  const unit = data.units.find(u => u.id === query.unit);
  const own = query.amount !== undefined;
  if (!unit || own === (query.item !== undefined)) return null;
  const item = own ? {
    amount:parseEuros(query.amount), label:"Oma summa", label_en:"Your own figure",
    vakiluku:data.vakiluku, id:"__oma"
  } : data.items.find(i=>i.id===query.item && !i.vainRekisteri && !i.nosto);
  const cost = query.price === undefined ? unit.cost : parseEuros(query.price);
  if (!item?.amount || !cost) return null;
  const {count} = divideEuros(item.amount, cost);
  const params = new URLSearchParams({unit:unit.id});
  params.set(own?"amount":"item",own?String(item.amount):item.id);
  if (cost !== unit.cost) params.set("price",String(cost));
  return {item,unit,cost,count,lang,edited:cost!==unit.cost,query:params.toString()};
}

function describe(c) {
  const en=c.lang==="en", locale=en?"en-GB":"fi-FI";
  const label=x=>en?x.label_en||x.label:x.label;
  const fmt=x=>x.toLocaleString(locale);
  const ratio=c.item.amount/c.cost;
  const result=c.count ? fmt(c.count) : ratio.toLocaleString(locale,
    ratio<.01?{maximumSignificantDigits:2}:{maximumFractionDigits:ratio>=.995?8:2});
  const unit=(c.count?"":en?"of one: ":"yhdestä: ")+label(c.unit);
  const name=label(c.item), amount=fmt(c.item.amount)+" €";
  const price=fmt(c.cost)+" €";
  const status=c.edited ? en?"Edited price":"Muokattu hinta" :
    c.unit.status==="arvio" ? en?"Assumed price":"Hinta-arvio" : en?"Unit price":"Yksikköhinta";
  const per=(en?"Per resident: ":"Asukasta kohti: ")+perPerson(c.item.amount/c.item.vakiluku,locale);
  return {name,amount,result,unit,price,status,per,
    title:name+" · "+amount+" ≈ "+result+" "+unit,
    description:status+" "+price+". "+per+". "+(en?"See the calculation and sources.":"Katso laskelma ja lähteet.")};
}

export function previewHtml(html,c,site) {
  const {title,description}=describe(c);
  const base=site+(c.lang==="en"?"/en":"");
  const url=base+"/s/?"+c.query, image=base+"/social/wide.png?"+c.query;
  return html.replace('<html lang="fi">','<html lang="'+c.lang+'">')
    .replace(/<meta (?:property="og:|name="twitter:)[^>]*>\s*/g,"")
    .replace(/<title>.*?<\/title>/,"<title>"+escape(title)+"</title>")
    .replace(/<meta name="description"[^>]*>/,`
<meta name="robots" content="noindex">
<meta name="description" content="${escape(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${escape(url)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${escape(image)}">
<meta property="og:image:alt" content="${escape(title)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${escape(image)}">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">`);
}

export function graphic(c,format="wide") {
  const {name,amount,result,unit,status,price,per}=describe(c);
  const wide=format==="wide", story=format==="story";
  const w=wide?1200:1080,h=wide?630:story?1920:1080;
  const ink="#17123A",pink="#E9355C";
  const x=wide?96:92, start=story?385:wide?39:83;
  const line=(y,value,size,color=ink,weight=700,left=x,width=w-2*x)=>{
    const font=Math.min(size,Math.floor(width/(Math.max(1,value.length)*.73)));
    return `<text x="${left}" y="${start+y}" font-family="sans-serif" font-weight="${weight}" font-size="${font}" fill="${color}" stroke="${color}" stroke-width="${weight===700?font*.021:0}">${escape(value)}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="#FFD84D"/>
    ${story?line(-95,c.lang==="en"?"What would that buy?":"Paljonko se on?",68):""}
    ${story?line(1075,c.lang==="en"?"Try it at paljonkose.fi":"Kokeile itse · paljonkose.fi",46):""}
    <rect x="42" y="${start+12}" width="${w-84}" height="${wide?545:925}" rx="46" fill="#17123A" opacity=".14"/>
    <rect x="42" y="${start}" width="${w-84}" height="${wide?545:925}" rx="46" fill="white"/>
    ${line(wide?67:97,name,wide?36:48)}
    ${line(wide?126:196,amount+" ÷ "+price,wide?38:50,ink,400)}
    ${line(wide?283:432,result,wide?144:173,pink)}
    ${line(wide?349:534,unit,wide?49:56)}
    <rect x="${x}" y="${start+(wide?382:609)}" width="${w-2*x}" height="${wide?68:98}" rx="25" fill="#0FBF95"/>
    ${line(wide?428:674,per,wide?32:42,ink,700,x+22,w-2*x-44)}
    ${line(wide?502:789,status+" "+price,wide?26:34,ink,400,x,wide?620:w-2*x)}
    ${line(wide?502:873,"paljonkose.fi",wide?32:42,ink,700,wide?825:x,wide?300:w-2*x)}
  </svg>`;
}
