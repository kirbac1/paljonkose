import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import express from "express";

const paths = ["/hallinta/", "/hallinta/uutiskirjeet/", "/hallinta/analytiikka/"];
const destination = value => paths.includes(value) ? value : paths[0];
const hash = text => createHash("sha256").update(text).digest();
const lifetime = 8 * 60 * 60 * 1000;

function login(path, error = "") {
  return `<!doctype html><html lang="fi"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow"><title>Kirjaudu · Paljonko se on?</title>
  <style>
  *{box-sizing:border-box}body{margin:0;padding:24px 16px;background:#ffd84d;color:#17123a;
  font:16px/1.5 system-ui,sans-serif;min-height:100svh;display:grid;place-items:center}
  main{width:min(100%,420px);min-width:0}a{color:inherit;font-weight:700}
  .brand{display:flex;align-items:center;gap:10px;font-size:21px;text-decoration:none;margin-bottom:20px}
  .brand b{display:grid;place-items:center;background:#17123a;color:#ffd84d;border-radius:12px;width:40px;height:40px;font-size:30px}
  form{background:white;border-radius:24px;padding:clamp(20px,6vw,36px);box-shadow:0 4px #17123a18}
  h1{font-size:clamp(26px,6vw,34px);line-height:1.15;letter-spacing:-.04em;margin:8px 0 24px}
  small{font-weight:800;letter-spacing:.1em;color:#08765b}label{font-weight:650}
  input,button{font:inherit;border:2px solid #17123a;border-radius:12px;width:100%;padding:13px;margin:6px 0 14px}
  button{font-weight:750;background:#17123a;color:white;cursor:pointer;margin-bottom:0}
  button:hover{background:#33295d}:focus-visible{outline:3px solid #08765b;outline-offset:3px}
  p{padding:10px 12px;border-radius:10px;background:#ffe0e8}footer{text-align:center;margin-top:22px}
  </style></head><body><main><a class="brand" href="/"><b>÷</b>paljonkose.fi</a>
  <form method="post" action="/hallinta/kirjaudu/"><small>HALLINTA</small>
  <h1>Kirjaudu sisään</h1>
  ${error ? `<p role="alert">${error}</p>` : ""}
  <input type="hidden" name="next" value="${destination(path)}">
  <label for="password">Salasana</label>
  <input type="password" id="password" name="password" autocomplete="current-password" required>
  <button>Kirjaudu sisään</button></form>
  <footer><a href="/">← Takaisin laskuriin</a></footer></main></body></html>`;
}

export function adminAccess(app,db,site,allowAttempt) {
  const secure = site.startsWith("https://");
  const name = secure ? "__Host-hallinta" : "hallinta";
  const cookie = {httpOnly:true, secure, sameSite:"strict", path:"/"};
  const query = sql => db.raw.prepare(sql);
  const digest = token => createHmac("sha256",process.env.ADMIN_PASSWORD).update(token).digest("hex");
  const session = req => {
    const value = req.get("cookie")?.split(/;\s*/).find(x=>x.startsWith(name+"="))?.slice(name.length+1);
    return value && /^[a-f0-9]{64}$/.test(value) ? digest(value) : "";
  };
  app.use("/hallinta",(req,res,next)=>{
    res.set({"Cache-Control":"no-store","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer"});
    if ((process.env.ADMIN_PASSWORD||"").length<12) return res.sendStatus(404);
    if (!["GET","HEAD"].includes(req.method) && req.get("sec-fetch-site")!=="same-origin") {
      let same=false;
      try {same=new URL(req.get("origin")).host===req.get("host");} catch {}
      if(!same) return res.sendStatus(403);
    }
    next();
  });
  app.post("/hallinta/kirjaudu/",express.urlencoded({extended:false,limit:"4kb"}),(req,res)=>{
    const {password,next}=req.body||{};
    if(!allowAttempt(req.ip)) return res.status(429).send(login(next,"Liian monta yritystä. Yritä uudelleen 15 minuutin kuluttua."));
    if(typeof password!=="string"||!timingSafeEqual(hash(password),hash(process.env.ADMIN_PASSWORD)))
      return res.status(401).send(login(next,"Väärä salasana. Yritä uudelleen."));
    const token=randomBytes(32).toString("hex");
    query("DELETE FROM admin_sessions WHERE expires<=? OR id=?").run(Date.now(),session(req));
    query("INSERT INTO admin_sessions VALUES(?,?)").run(digest(token),Date.now()+lifetime);
    res.cookie(name,token,{...cookie,maxAge:lifetime}).redirect(303,destination(next));
  });
  app.post("/hallinta/ulos/",(req,res)=>{
    query("DELETE FROM admin_sessions WHERE id=?").run(session(req));
    res.clearCookie(name,cookie).redirect(303,paths[0]);
  });
  app.use("/hallinta",(req,res,next)=>{
    const id=session(req);
    if(id && query("SELECT 1 FROM admin_sessions WHERE id=? AND expires>?").get(id,Date.now())) return next();
    // Existing non-browser clients may authenticate without a browser challenge.
    const auth=req.get("authorization");
    if(auth?.startsWith("Basic ") && req.get("sec-fetch-mode")!=="navigate") {
      if(!allowAttempt(req.ip)) return res.sendStatus(429);
      const password=Buffer.from(auth.slice(6),"base64").toString().split(":").slice(1).join(":");
      if(timingSafeEqual(hash(password),hash(process.env.ADMIN_PASSWORD))) return next();
      return res.sendStatus(401);
    }
    if(["GET","HEAD"].includes(req.method)) return res.send(login(req.originalUrl.split("?")[0]));
    res.status(401).send(login(paths[0],"Istunto on päättynyt. Kirjaudu uudelleen."));
  });
}
