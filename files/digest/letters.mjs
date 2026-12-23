import { createHash, randomUUID } from "node:crypto";
import { esc } from "../render.mjs";
import { kuuluuTilaajalle, postiraja, runko } from "./mail.mjs";

const dateFormatter = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Helsinki" });
export const day = date => dateFormatter.format(date);
export const clock = date => new Intl.DateTimeFormat("sv-SE", {
  timeZone:"Europe/Helsinki", dateStyle:"short", timeStyle:"short"
}).format(date).replace(" ", "T");

// Reject both missing and ambiguous wall-clock minutes on clock-change days.
export function helsinki(value) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return null;
  const utc = Date.parse(value+"Z");
  if (!Number.isFinite(utc)) return null;
  const times = [2,3].map(h=>utc-h*3600000).filter(t=>clock(t)===value);
  return times.length===1 ? times[0] : null;
}

export const matches = (letter,t) => kuuluuTilaajalle({aihe:letter.topic,alue:letter.area},t);
const key = (id,token) => createHash("sha256").update(id+":"+token).digest("hex");

export function message(site, letter, token) {
  const stop = site+"/peru/"+token+"/", edit = site+"/tilaa/vahvista/"+token+"/";
  const footer = token ? `<a href="${edit}">Muuta aiheita</a> · <a href="${stop}">Lopeta tilaus</a>`
    : "Esikatselu · Tilaajan omat linkit lisätään lähetyksessä.";
  return {
    subject:letter.subject,
    ...(token ? {headers:{"List-Unsubscribe":"<"+stop+">","List-Unsubscribe-Post":"List-Unsubscribe=One-Click"}} : {}),
    text: letter.body + (token ? "\n\nMuuta aiheita: "+edit+"\nLopeta tilaus: "+stop : ""),
    html: runko(`<div style="background:white;border-radius:20px;padding:22px;overflow-wrap:anywhere">
    <strong style="color:#08745a">÷ paljonkose.fi · Päivän rahat</strong>
    <h1 style="font-size:26px;line-height:1.15">${esc(letter.subject)}</h1>
    <div style="font-size:17px;line-height:1.55">${esc(letter.body).replace(/\r?\n/g,"<br>")}</div></div>`,footer)
  };
}

function atomic(db, fn) {
  db.raw.exec("BEGIN IMMEDIATE");
  try { const result=fn(); db.raw.exec("COMMIT"); return result; }
  catch(e) { db.raw.exec("ROLLBACK"); throw e; }
}

export function draft(db, {subject,body,topic,area}) {
  const id=randomUUID();
  db.raw.prepare("INSERT INTO letters VALUES(?,?,?,?,?,NULL,?,'draft')")
    .run(id,subject,body,topic,area,Date.now());
  return id;
}

export function queue(db,id,due,expected) {
  return atomic(db,()=>{
    const letter=db.raw.prepare("SELECT * FROM letters WHERE id=? AND state='draft'").get(id);
    if (!letter) return false;
    const readers=db.vahvistetut().filter(t=>matches(letter,t));
    if (!readers.length || readers.length!==expected) return false;
    const add=db.raw.prepare("INSERT INTO deliveries VALUES(?,?,'waiting',NULL)");
    for (const t of readers) add.run(id,key(id,t.avain));
    db.raw.prepare("UPDATE letters SET state='queued',due=? WHERE id=?").run(due,id);
    return true;
  });
}

export function cancel(db,id) {
  atomic(db,()=>{
    db.raw.prepare("UPDATE letters SET state='cancelled' WHERE id=? AND state='queued'").run(id);
    db.raw.prepare("UPDATE deliveries SET state='skipped' WHERE letter=? AND state='waiting'").run(id);
  });
}

// A committed claim precedes network I/O. Never automatically repeat an ambiguous send.
export async function deliver(db,site,send,now=Date.now(),limit=postiraja()) {
  if (!send) return;
  const q=sql=>db.raw.prepare(sql);
  q("UPDATE deliveries SET state='unknown' WHERE state='sending' AND stamp<?").run(now-900000);
  const letters=q("SELECT * FROM letters WHERE state='queued' AND due<=? ORDER BY due").all(now);
  for (const l of letters) {
    const readers=new Map(db.vahvistetut().map(t=>[key(l.id,t.avain),t.avain]));
    for (const {reader} of q("SELECT reader FROM deliveries WHERE letter=? AND state='waiting'").all(l.id)) {
      const t=atomic(db,()=>{
        const sub=readers.has(reader) && db.tilaaja(readers.get(reader));
        if (!sub || !sub.vahvistettu || !matches(l,sub)) {
          q("UPDATE deliveries SET state='skipped' WHERE letter=? AND reader=? AND state='waiting'").run(l.id,reader);
          return;
        }
        const stamp=new Date(now).toISOString();
        if (sub.lahetetty && day(new Date(sub.lahetetty))===day(now)) return;
        if (db.postia(stamp)>=limit-Math.min(20,limit/2)) return;
        if (!q("SELECT 1 FROM deliveries WHERE letter=? AND reader=? AND state='waiting'").get(l.id,reader)
          || !db.claimDay(sub.id,day(now))) return;
        if (!q("UPDATE deliveries SET state='sending',stamp=? WHERE letter=? AND reader=? AND state='waiting'")
          .run(now,l.id,reader).changes) return;
        db.kirjaaPosti(stamp);
        return sub;
      });
      if (!t) continue;
      let status="accepted";
      try { await send({to:t.email,...message(site,l,t.avain)}); }
      catch { status="failed"; db.releaseDay(t.id,day(now)); }
      q("UPDATE deliveries SET state=? WHERE letter=? AND reader=?").run(status,l.id,reader);
    }
    q(`UPDATE letters SET state='done' WHERE id=? AND state='queued' AND NOT EXISTS
      (SELECT 1 FROM deliveries WHERE letter=? AND state IN ('waiting','sending'))`).run(l.id,l.id);
  }
}
