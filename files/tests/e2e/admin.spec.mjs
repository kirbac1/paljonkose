import { test, expect } from "@playwright/test";
import express from "express";
import { avaa } from "../../digest/db.mjs";
import { lisaaReitit } from "../../digest/routes.mjs";
import { totp, stepOf, fromBase32 } from "../../digest/signin.mjs";
import { monitor } from "../../digest/observe.mjs";

for(const width of [360,1280]) test("newsletter and observatory "+width,async({browser})=>{
  const password="local-example-password";
  Object.assign(process.env,{ADMIN_PASSWORD:password,SMTP_HOST:"example.invalid",MAIL_FROM:"a@example.org",CONTACT_EMAIL:"a@example.org"});
  const db=await avaa(":memory:");
  db.vahvista(db.tilaa("reader@example.org",[],[]).avain);
  const sent=[];
  const app=express();
  app.use(express.json());
  monitor(app,()=>db);
  db.ehdota({otsikko:"Silta maksoi miljoonan",tiivistelma:"Teksti",summa:1e6,aihe:"raha",alue:"valtio",lahde_nimi:"Lähde",lahde_url:"https://example.fi/silta"});
  const server=await new Promise(resolve=>{const s=app.listen(0,"127.0.0.1",()=>resolve(s))});
  const site="http://127.0.0.1:"+server.address().port;
  lisaaReitit(app,{site,db,laheta:async mail=>sent.push(mail),data:()=>({units:[]})});
  const page=await browser.newPage({baseURL:site,viewport:{width,height:840}});
  page.setDefaultTimeout(4500);
  const button=name=>page.getByRole("button",{name,exact:true});
  const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  try{
    await page.goto("/hallinta/");
    await fits();
    await page.getByLabel("Salasana").fill("wrong");
    await button("Jatka").click();
    await expect(page.getByRole("alert")).toContainText("Väärä salasana");
    await page.getByLabel("Salasana").fill(password);
    await button("Jatka").click();
    await expect(page.getByRole("img",{name:"QR-koodi"})).toBeVisible();
    await fits();
    await page.getByText("En voi skannata koodia").click();
    const key=fromBase32((await page.locator("code").textContent()).replaceAll(" ",""));
    await page.getByLabel("Käyttäjätunnus").fill("editor");
    await page.getByLabel("Kertakoodi").fill(totp(key,stepOf(Date.now())));
    await button("Ota käyttöön").click();
    await expect(button("Kirjaudu ulos")).toBeVisible();
    await expect.poll(()=>sent.length).toBe(1);
    expect(sent.pop().subject).toContain("Hallinnan kirjautuminen");
    await fits();
    const draft=page.locator("details",{hasText:"Silta maksoi"});
    await expect(draft.getByLabel("Tiivistelmä")).toBeHidden();
    await draft.locator("summary").click();
    await expect(draft.getByLabel("Tiivistelmä")).toBeVisible();
    await fits();
    await draft.getByLabel("Tiivistelmä").fill("Uusi teksti");
    await draft.getByRole("button",{name:"Tallenna"}).click();
    await expect(page.getByRole("status")).toContainText("Tallennettu");
    await expect(draft.getByLabel("Tiivistelmä")).toHaveValue("Uusi teksti");
    await expect(page.getByRole("link",{name:"Jutut"})).toHaveAttribute("aria-current","page");
    await page.locator('a[href="/hallinta/uutiskirjeet/"]').click();
    await page.getByLabel("Otsikko").fill("Talous nyt");
    await page.getByLabel("Viesti",{exact:true}).fill("Yksi & kaksi\n<b>Hei</b>");
    await button("Tallenna ja esikatsele").click();
    await fits();
    await expect(page.frameLocator("iframe").locator("body")).toContainText("<b>Hei</b>");
    await page.getByLabel("Tietokone").check();
    await fits();
    await page.getByLabel("Oma sähköpostiosoite").fill("editor@example.org");
    await button("Lähetä testiviesti").click();
    await expect(page.getByRole("status")).toContainText("Testiviesti");
    expect(sent[0].to).toBe("editor@example.org");
    await page.getByRole("checkbox").check();
    if(width===360){
      await page.getByLabel("Ajastus Suomen ajassa").fill("2035-02-20T14:30");
      await button("Ajasta lähetys").click();
      await button("Peru jonossa olevat").click();
      await expect(page.locator("summary")).toContainText("Peruttu");
      expect(sent).toHaveLength(1);
    } else {
      await button("Lähetä nyt").click();
      await expect.poll(()=>sent.length).toBe(2);
      expect(sent[1].to).toBe("reader@example.org");
      expect(sent[1].headers["List-Unsubscribe"]).toContain("/peru/");
    }
    await page.goto("/hallinta/analytiikka/?days=90");
    await fits();
    await page.getByRole("link",{name:"Alle 760 px"}).click();
    await expect(page.locator("h1")).toHaveText("Analytiikka ja valvonta");
    await fits();
    await page.goto("/hallinta/");
    await button("Kirjaudu ulos").click();
    await page.goto("/hallinta/uutiskirjeet/");
    await fits();
    await page.getByLabel("Käyttäjätunnus").fill("editor");
    await page.getByLabel("Salasana").fill(password);
    await page.getByLabel("Kertakoodi").fill(totp(key,stepOf(Date.now())+1));
    await button("Kirjaudu sisään").click();
    await expect(page.locator("h1")).toHaveText("Uutiskirjeet");
  } finally {await page.close();server.close();db.sulje()}
});

test("opt-in, data minimisation and opt-out",async({page})=>{
  const calls=[];
  page.on("request",r=>{if(r.url().endsWith("/api/observe")) calls.push(r)});
  await page.goto("/?amount=9876543");
  expect(calls).toHaveLength(0);
  await page.getByText("Analytiikan asetukset").click();
  const result=page.waitForResponse(r=>r.url().endsWith("/api/observe"));
  await page.getByText("Salli analytiikka").click();
  expect((await result).status()).toBe(204);
  await page.getByLabel("Summa euroina").fill("543210");
  await page.getByLabel("Summa euroina").press("Enter");
  await expect.poll(()=>calls.some(c=>c.postDataJSON().event==="custom")).toBe(true);
  for(const c of calls){
    expect(Object.keys(c.postDataJSON()).sort()).toEqual(["event","screen"]);
    expect(c.headers().referer || "").toBe("");
  }
  await page.getByText("Poista analytiikka käytöstä").click();
  const n=calls.length;
  await page.reload();
  expect(calls).toHaveLength(n);
});

test("rejects extra analytics fields and cross-site reports",async({request})=>{
  const data={event:"view",screen:"phone"};
  const headers={"sec-fetch-site":"same-origin"};
  expect((await request.post("/api/observe",{data:{...data,value:1234},headers})).status()).toBe(400);
  expect((await request.post("/api/observe",{data:{...data,event:"arbitrary"},headers})).status()).toBe(400);
  expect((await request.post("/api/observe",{data,headers:{"sec-fetch-site":"cross-site"}})).status()).toBe(403);
  expect((await request.post("/api/observe",{data,headers:{...headers,"sec-gpc":"1"}})).status()).toBe(403);
});
