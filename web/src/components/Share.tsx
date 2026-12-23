import { activity } from "../lib/observe";
import { useRef, useState, useEffect } from "react";
import type { Calculation, Lang } from "../types";
import { UI, label } from "../i18n";
import { fraction, num } from "../lib/format";
import { comboPath, OWN_ID } from "../lib/calc";

interface Props { calc: Calculation; lang: Lang; site?: string }

export function shareParams(calc: Calculation) {
  const params = new URLSearchParams({unit:calc.unit.id});
  if (calc.item.id === OWN_ID) params.set("amount", String(calc.item.amount));
  else params.set("item", calc.item.id);
  if (calc.edited) params.set("price", String(calc.cost));
  return params.toString();
}

export function Share({calc, lang, site}: Props) {
  const en = lang === "en";
  const t = UI[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [format, setFormat] = useState("square");
  const prefix = en ? "/en" : "";
  const query = shareParams(calc);
  const path = comboPath(calc, lang) ?? prefix + "/s/?" + query;
  const url = (site || location.origin).replace(/\/$/, "") + path;
  const count = calc.fraction == null ? num(calc.count, lang) : fraction(calc.fraction, lang) + " " + t.ofOne;
  const text = label(calc.item,lang) + " · " + num(calc.item.amount,lang) + " € ≈ " + count + " " + label(calc.unit,lang) +
    " (" + num(calc.cost,lang) +  " €/" + (en ? "unit" : "kpl") + (calc.edited ? en ? ", edited" : ", muokattu" : "") + ")";
  const image = prefix + "/social/" + format + ".png?" + query;
  // Prepare the selected PNG before the tap. Web Share needs an active user gesture.
  useEffect(()=>{
    setFile(null);
    if (!open || typeof navigator.canShare !== "function") return;
    const controller = new AbortController();
    fetch(image, {signal:controller.signal}).then(async response=>{
      if(!response.ok) return;
      const blob = await response.blob();
      if(blob.type!=="image/png" || controller.signal.aborted) return;
      const png = new File([blob],"paljonkose-"+format+".png",{type:"image/png"});
      if(navigator.canShare({files:[png]})) setFile(png);
    }).catch(()=>{ /* The link and direct download remain available. */ });
    return ()=>controller.abort();
  },[open,image,format]);
  const link = encodeURIComponent(url);
  const post = encodeURIComponent(text + "\n" + url);
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      activity("copy"); setMsg(t.copied);
    } catch { setMsg(en ? "Select and copy the link below." : "Valitse ja kopioi linkki alta."); }
  }
  async function share(asImage=false) {
    try { await navigator.share(asImage && file ? {files:[file]} : { title:t.title, text, url }); activity("native"); }
    catch (e) { if ((e as Error).name !== "AbortError") setMsg(t.copyFailed); }
  }
  return <div className="sharing">
    <button className="go" type="button" onClick={() => {setMsg(""); activity("share"); setOpen(true); dialog.current?.showModal();}}>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 12v9h14v-9"/></svg>{t.copy}
    </button>
    <dialog ref={dialog} onClose={()=>setOpen(false)} aria-labelledby="share-title" onClick={e=>{if(e.target===dialog.current) dialog.current.close();}}>
      <div className="sheet">
        <header><h2 id="share-title">{t.copy}</h2><button className="close" aria-label={en?"Close":"Sulje"} onClick={()=>dialog.current?.close()}>×</button></header>
        <p>{text}</p>
        <div className="actions">
          {typeof navigator.share === "function" && <button className="go" onClick={()=>share()}>{en?"Share via…":"Jaa sovelluksessa…"}</button>}
          <button onClick={()=>copy(url)}>{en?"Copy link":"Kopioi linkki"}</button>
          <button onClick={()=>copy(text+"\n"+url)}>{en?"Copy post":"Kopioi julkaisu"}</button>
        </div>
        <div aria-live="polite">{msg}</div>
        <input readOnly value={url} onFocus={e=>e.currentTarget.select()} aria-label={en?"Share link":"Jaettava linkki"}/>
        <div className="social">
          <a target="_blank" rel="noopener noreferrer" href={"https://wa.me/?text="+post}>WhatsApp</a>
          <a target="_blank" rel="noopener noreferrer" href={"https://www.facebook.com/sharer/sharer.php?u="+link}>Facebook</a>
          <a target="_blank" rel="noopener noreferrer" href={"https://www.linkedin.com/sharing/share-offsite/?url="+link}>LinkedIn</a>
          <a target="_blank" rel="noopener noreferrer" href={"https://twitter.com/intent/tweet?text="+post}>X</a>
        </div>
        <div className="export">
          { /* Only request a graphic when the dialog is opened. */ }
          {open && <img src={image} alt={text}/>}
          <div>
            <label>{en?"Image format":"Kuvamuoto"}
              <select value={format} onChange={e=>{setFile(null);setFormat(e.target.value);}}>
                <option value="square">{en?"Post":"Julkaisu"} · 1:1</option>
                <option value="story">Story · 9:16</option>
                <option value="wide">{en?"Landscape":"Vaaka"} · 1.91:1</option>
              </select>
            </label>
            {file && <button className="send-image" onClick={()=>share(true)}>{en?"Share image":"Jaa kuva"}</button>}
            <a className="download" href={image} download={"paljonkose-"+format+".png"}>{en?"Download PNG":"Lataa PNG"} ↓</a>
          </div>
        </div>
      </div>
    </dialog>
  </div>;
}
