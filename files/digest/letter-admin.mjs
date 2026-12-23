import { esc } from "../render.mjs";
import { sivu } from "./pages.mjs";
import { AIHEET, ALUEET } from "./topics.mjs";
import { draft, queue, cancel, message, matches, clock, helsinki } from "./letters.mjs";
import { postiraja } from "./mail.mjs";

const path="/hallinta/uutiskirjeet/";
const options=(list,value)=>Object.entries(list).map(([id,name])=>
  `<option value="${id}" ${value===id?"selected":""}>${esc(name)}</option>`).join("");
const styles=`<style>
.wrap{max-width:900px}.letters{overflow-wrap:anywhere}.letters h2{margin:0 0 14px}
.letters .card{margin:16px 0}.letters .f :is(input,textarea,select){min-width:0;font-size:16px}
.letters textarea{resize:vertical;line-height:1.55}.letters button{min-height:44px;white-space:normal}
.letters .light{background:#eeedf7;color:#17123a}.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.letters iframe{border:0;width:100%;height:440px;display:block;margin:auto;background:#fff}
.letters .frame{background:#f1eff9;padding:10px;border-radius:16px;margin:12px 0;overflow:auto}
.letters .frame iframe{width:620px}.letters #mobile:checked~.frame iframe{width:360px;max-width:100%}
.letters input[type=radio]{width:18px;height:18px;vertical-align:middle;accent-color:#17123a}
.letters summary{cursor:pointer;padding:12px 0;font-weight:700}.letters details{border-top:1px solid #dedbe9}
.letters .msg{background:#c5f9e9;padding:14px;border-radius:12px}.letters .bad{background:#ffe0e8}
@media(max-width:560px){.letters button{width:100%}.letters .card{padding:16px}.letters .row{grid-template-columns:1fr}}
</style>`;
const states={draft:"Luonnos",queued:"Jonossa",done:"Käsitelty",cancelled:"Peruttu"};
const notes={test:"Testiviesti hyväksyttiin lähetettäväksi.",queued:"Kirje lisättiin lähetysjonoon.",cancel:"Jonossa olevat lähetykset peruttiin."};
const form=(action,body)=>`<form method="post" action="${path}${action}/">${body}</form>`;

export function letterAdmin(app,{db,site,laheta,auki,wake}) {
  const q=sql=>db.raw.prepare(sql);
  const get=id=>typeof id==="string" && q("SELECT * FROM letters WHERE id=?").get(id);
  function show(res,id,error,note) {
    const l=get(id);
    const readers=db.vahvistetut();
    const pending=q("SELECT count(*) n FROM tilaajat WHERE vahvistettu IS NULL").get().n;
    const count=l ? readers.filter(t=>matches(l,t)).length : 0;
    const hidden=l ? `<input type="hidden" name="id" value="${esc(l.id)}">` : "";
    const history=q(`SELECT l.*,count(d.reader) total,
      coalesce(sum(d.state='accepted'),0) sent, coalesce(sum(d.state='failed'),0) failed,
      coalesce(sum(d.state='unknown'),0) uncertain, coalesce(sum(d.state='skipped'),0) skipped
      FROM letters l LEFT JOIN deliveries d ON d.letter=l.id GROUP BY l.id
      ORDER BY l.state='queued' DESC,l.created DESC LIMIT 50`).all();
    const body=styles+`<div class="letters"><a href="/hallinta/">← Hallinta</a>
      <h1>Uutiskirjeet</h1><p><strong>${readers.length} vahvistettua tilaajaa</strong> · ${pending} odottaa vahvistusta · Viestejä tänään ${db.postia()}/${postiraja()}</p>
      ${error?`<p role="alert" class="msg bad">${esc(error)}</p>`:Object.hasOwn(notes,note)?`<p role="status" class="msg">${notes[note]}</p>`:""}
      ${auki()?"":'<p class="msg bad">Postipalvelu ei ole käytössä. Voit tallentaa luonnoksia.</p>'}
      ${l?`<a href="${path}">+ Uusi kirje</a>
      <section class="card"><h2>${esc(l.subject)}</h2>
      <p>${AIHEET[l.topic]} · ${ALUEET[l.area]} · ${states[l.state]}</p>
      <input id="mobile" type="radio" name="screen" checked><label for="mobile"> Puhelin </label>
      <input id="wide" type="radio" name="screen"><label for="wide"> Tietokone</label>
      <div class="frame"><iframe sandbox title="Esikatselu" srcdoc="${esc(message(site,l).html)}"></iframe></div>
      <a href="#edit">Muokkaa kopiota</a></section>
      ${auki()?form("test",`<div class="card">${hidden}<h2>Testilähetys</h2>
      <label class="f">Oma sähköpostiosoite<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
      <button class="light">Lähetä testiviesti</button></div>`):""}
      ${l.state==="draft"?`<section class="card"><h2>Lähetys · ${count} vastaanottajaa</h2>
      <p>Vain aiheen ja alueen valinneet tai kaikkia seuraavat tilaajat. Enintään yksi kirje päivässä. Päivärajan ylittävät viestit jäävät jonoon.</p>
      ${auki()&&count?form("send",hidden+`<input type="hidden" name="count" value="${count}">
      <label class="f">Ajastus Suomen ajassa<input type="datetime-local" name="when"></label>
      <label class="check"><input type="checkbox" name="confirm" required>Vahvistan lähetyksen tilaajille</label>
      <div class="actions"><button name="mode" value="now">Lähetä nyt</button>
      <button class="light" name="mode" value="later">Ajasta lähetys</button></div>`):""}</section>`:""}`:""}
      <section class="card" id="edit"><h2>${l?"Muokkaa ja tallenna uutena":"Uusi uutiskirje"}</h2>
      ${form("draft",`<label class="f">Otsikko<input name="subject" required maxlength="140" value="${esc(l?.subject||"")}"></label>
      <label class="f">Viesti<textarea required rows="8" maxlength="8000" name="body" placeholder="Kirjoita uutiskirje tähän…">${esc(l?.body||"")}</textarea></label>
      <div class="row"><label class="f">Aihe<select name="topic">${options(AIHEET,l?.topic)}</select></label>
      <label class="f">Alue<select name="area">${options(ALUEET,l?.area)}</select></label></div>
      <button>Tallenna ja esikatsele</button>`)}
      </section>
      <section class="card" id="history"><h2>Luonnokset ja lähetyshistoria</h2><a href="${path}#history">Päivitä tila</a>
      <p>Uusimmat 50 kirjettä. Hyväksytty tarkoittaa postipalvelun vastaanottamaa viestiä. Kellonajat ovat Suomen aikaa. Ajastus on aikaisin mahdollinen lähetysaika.</p>
      ${history.map(x=>`<details ${x.state==="queued"?"open":""}><summary>${esc(x.subject)} · ${states[x.state]} · ${clock(x.due??x.created).replace("T"," ")}</summary>
      ${x.total?`<p>Hyväksytty ${x.sent}/${x.total} · Virheitä ${x.failed} · Ohitettu ${x.skipped} · Epävarma ${x.uncertain}</p>`:""}
      <div class="actions"><a href="${path}?id=${x.id}">Avaa kirje</a>
      ${x.state==="queued"?form("cancel",`<input type="hidden" name="id" value="${x.id}"><button class="light">Peru jonossa olevat</button>`):""}</div></details>`).join("")||"Ei vielä kirjeitä."}</section></div>`;
    res.type("html").send(sivu({site,path,title:"Uutiskirjeet",desc:"Kirjeiden hallinta",noindex:true,body}));
  }
  app.get(path,(req,res)=>show(res,req.query.id,null,req.query.note));
  app.post(path+":action/",async(req,res)=>{
    const b=req.body||{}, l=get(b.id), action=req.params.action;
    const fail=text=>show(res.status(400),l?.id,text);
    if(action==="draft"){
      if(typeof b.subject!=="string"||!b.subject.trim()||b.subject.length>140||/[\r\n]/.test(b.subject)
        ||typeof b.body!=="string"||!b.body.trim()||b.body.length>8000
        ||typeof b.topic!=="string"||!Object.hasOwn(AIHEET,b.topic)||typeof b.area!=="string"||!Object.hasOwn(ALUEET,b.area))
        return fail("Tarkista otsikko, viesti ja valinnat.");
      const id=draft(db,{...b,subject:b.subject.trim(),body:b.body.trim()});
      return res.redirect(303,path+"?id="+id);
    }
    if(!l) return fail("Kirjettä ei löydy.");
    if(action==="cancel"){
      cancel(db,l.id);
      return res.redirect(303,path+"?note=cancel");
    }
    if(!auki()) return fail("Postipalvelu ei ole käytössä.");
    if(action==="test"){
      if(typeof b.email!=="string"||b.email.length>254||!/^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]+$/.test(b.email))
        return fail("Tarkista sähköpostiosoite.");
      if(db.postia()>=postiraja()) return fail("Päivän viestiraja on täynnä.");
      db.kirjaaPosti();
      try { await laheta({...message(site,l),subject:"[TESTI] "+l.subject,to:b.email}); }
      catch { return fail("Testilähetys epäonnistui. Tarkista postipalvelu."); }
      return res.redirect(303,path+"?id="+l.id+"&note=test");
    }
    if(action!=="send"||b.confirm!=="on"||!["now","later"].includes(b.mode)) return fail("Vahvista lähetys.");
    if(b.mode==="now"&&b.when) return fail("Tyhjennä ajastus ennen välitöntä lähetystä.");
    const due=b.mode==="now"?Date.now():helsinki(b.when);
    if(!due||(b.mode==="later"&&due<=Date.now())) return fail("Valitse tuleva, yksiselitteinen kellonaika Suomen ajassa.");
    if(!queue(db,l.id,due,Number(b.count))) return fail("Kirje on jo jonossa tai vastaanottajamäärä muuttui. Tarkista tilanne.");
    res.redirect(303,path+"?note=queued#history");
    wake();
  });
}
