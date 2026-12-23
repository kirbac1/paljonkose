(() => {
  const en = location.pathname.startsWith("/en/");
  const path = location.pathname.replace(/^\/en\//,"/");
  if (/^\/(hallinta|peru|tilaa\/vahvista)(\/|$)/.test(path)) return;
  const key = "paljonkose.analytics.v1";
  const groups = key+".groups";
  const blocked = navigator.globalPrivacyControl || navigator.doNotTrack==="1";
  const enabled = () => {
    try { return !blocked && localStorage.getItem(key)==="yes"; } catch { return false; }
  };
  function report(event) {
    if (!enabled()) return;
    fetch("/api/observe", {method:"POST",keepalive:true,referrerPolicy:"no-referrer",credentials:"omit",
      headers:{"Content-Type":"application/json"},body:JSON.stringify({event,screen:innerWidth<760?"phone":"large"})}).catch(()=>{});
  }
  function record(event) {
    if(!enabled()) return;
    report(event);
    const group=({item:"explore",unit:"explore",amount:"custom",compare:"explore",
      news:"read",copy:"distribute",native:"distribute",download:"distribute"})[event];
    try {
      const seen=new Set(JSON.parse(sessionStorage.getItem(groups)||"[]"));
      if (!seen.has("visit")) { report("visit"); seen.add("visit"); }
      if (group && !seen.has(group)) { report(group); seen.add(group); }
      if (group==="distribute" && (seen.has("explore")||seen.has("custom")) && !seen.has("after")) {
        report("after"); seen.add("after");
      }
      sessionStorage.setItem(groups,JSON.stringify([...seen]));
    } catch { /* Storage is optional. */ }
  }
  function view(){
    record("view");
    if(path.startsWith("/uutiset/")) record("news");
    if(path==="/tilaa/") record("subscribe");
  }
  const box=document.createElement("details");
  box.style.cssText="max-width:620px;margin:12px auto;padding:12px 18px;font:15px/1.5 system-ui;color:#17123a;overflow-wrap:anywhere";
  box.innerHTML=en?
    '<summary style="cursor:pointer">Analytics settings</summary><p>Help us improve the site by counting actions, screen sizes and usage groups in this tab. No entered values or identifiers are sent. Optional, off by default.</p>':
    '<summary style="cursor:pointer">Analytiikan asetukset</summary><p>Voit auttaa kehittämään sivustoa sallimalla toimintojen, näyttöluokan ja käyttötapojen laskennan tässä välilehdessä. Syötteitä tai tunnisteita ei lähetetä. Oletuksena pois päältä. <a href="/tietosuoja/">Tietosuoja</a></p>';
  const button=document.createElement("button");
  button.type="button";
  function update(){
    button.textContent=enabled()?(en?"Disable analytics":"Poista analytiikka käytöstä"):(en?"Allow analytics":"Salli analytiikka");
    if(blocked){button.disabled=true;button.textContent=en?"Disabled by browser":"Selain estää seurannan";}
  }
  button.onclick=()=>{
    try {
      const on=!enabled();
      localStorage.setItem(key,on?"yes":"no");
      sessionStorage.removeItem(groups);
      if(on) view();
      update();
    } catch { button.textContent=en?"Storage unavailable":"Tallennus ei onnistu"; }
  };
  update(); box.append(button); document.body.append(box);
  window.addEventListener("paljonkose-action",e=>record(e.detail));
  window.addEventListener("error",()=>report("error"));
  window.addEventListener("unhandledrejection",()=>report("error"));
  document.addEventListener("click",e=>{
    if(e.target.closest("a[download]")) record("download");
    else if(e.target.closest("a[href]")) report("link");
  });
  document.addEventListener("submit",e=>{
    if(e.target.getAttribute("action")==="/tilaa/") report("signup");
  });
  view();
})();
