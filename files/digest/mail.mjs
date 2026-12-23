/** mail.mjs — the confirmation message and the daily digest. */
import { esc, fmt } from "../render.mjs";
import { vertailut } from "./text.mjs";
import { AIHEET, ALUEET } from "./topics.mjs";

/** Sign-up stays closed until there is a mailbox to send from and a contact
 *  address for the privacy notice. */
// Older deployments store a Brevo API key in the SMTP password field.
const brevoKey = e => e.BREVO_API_KEY || (e.SMTP_HOST === "smtp-relay.brevo.com" &&
  e.SMTP_PASS?.startsWith("xkeysib-") ? e.SMTP_PASS : null);

export const postiValmis = (e = process.env) => !!((e.SMTP_HOST || brevoKey(e)) && e.MAIL_FROM && e.CONTACT_EMAIL);

/** Messages a day. Brevo's free plan allows 300, confirmations included. */
export const postiraja = (e = process.env) => (Number(e.MAIL_DAILY_LIMIT) > 0 ? Number(e.MAIL_DAILY_LIMIT) : 300);
const VARALLA = 20;   // kept for new readers' confirmation messages

export async function lahetin(e = process.env, request = fetch) {
  const key = brevoKey(e);
  if (key) {
    const from = e.MAIL_FROM.trim();
    const parts = from.match(/^([^<>]*)<([^<>]+)>$/);
    const sender = parts ? { name: parts[1].trim(), email: parts[2].trim() } : { email: from };
    const send = async ({ to, subject, text, html, headers }) => {
      const response = await request("https://api.brevo.com/v3/smtp/email", {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
        headers: { "api-key": key, "content-type": "application/json" },
        body: JSON.stringify({ sender, to: [{ email: to }], subject, textContent: text, htmlContent: html, headers })
      });
      if (!response.ok) throw Object.assign(new Error("Brevo HTTP " + response.status), { code: "BREVO", responseCode: response.status });
      return response.json();
    };
    send.tarkista = () => send({ to: "test@example.com", subject: "Test", text: "Test",
      headers: { "X-Sib-Sandbox": "drop" } });
    return send;
  }
  const { default: nodemailer } = await import("nodemailer");
  const portti = Number(e.SMTP_PORT || 587);
  const t = nodemailer.createTransport({ host: e.SMTP_HOST, port: portti, secure: portti === 465, requireTLS: portti !== 465,
    auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS } : undefined });
  const laheta = viesti => t.sendMail({ from: e.MAIL_FROM, ...viesti });
  laheta.tarkista = () => t.verify();
  return laheta;
}

export const runko = (sisus, alas) => `<!DOCTYPE html><html lang="fi"><body style="margin:0;background:#FFD84D;font-family:Arial,sans-serif;color:#17123A">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">${sisus}
<p style="font-size:13px;line-height:1.5;margin:24px 4px 0">${alas}</p></div></body></html>`;

export function vahvistusviesti(site, avain) {
  const url = `${site}/tilaa/vahvista/${avain}/`;
  return { subject: "Vahvista tilaus: Päivän rahat",
    text: `Hei!\n\nValitse aiheet ja vahvista, että haluat Päivän rahat -kirjeen:\n${url}\n\nJos et tilannut tätä, älä tee mitään. Osoite poistetaan viikon kuluttua.`,
    html: runko(`<div style="background:#fff;border-radius:20px;padding:22px"><h1 style="font-size:24px;margin:0 0 12px">Vielä yksi painallus</h1>
<p style="font-size:16px;line-height:1.5">Valitse aiheet ja vahvista, että haluat Päivän rahat -kirjeen.</p>
<p><a href="${esc(url)}" style="display:inline-block;background:#17123A;color:#fff;text-decoration:none;font-weight:bold;border-radius:99px;padding:14px 22px">Valitse aiheet ja vahvista</a></p></div>`,
      "Jos et tilannut tätä, älä tee mitään. Osoite poistetaan viikon kuluttua.") };
}

/** Tells the editor about a new reader. No address: the privacy page promises
 *  that it is deleted when the reader leaves, and a mailbox would keep it. */
export function uusiTilaaja(site, { aiheet, alueet }, yhteensa) {
  const lista = (v, nimet) => v.length ? v.map(x => nimet[x] || x).join(", ") : "kaikki";
  const rivit = [`Aiheet: ${lista(aiheet, AIHEET)}`, `Alueet: ${lista(alueet, ALUEET)}`, `Vahvistettuja tilaajia yhteensä: ${yhteensa}`];
  return ilmoitus(site, "Uusi tilaaja: Päivän rahat", "Uusi tilaaja vahvisti tilauksen", rivit);
}

export const hallintaKayttoon = site => ilmoitus(site, "Hallinnan kirjautuminen otettiin käyttöön", "Hallinnan kirjautuminen otettiin käyttöön",
  ["Käyttäjätunnus ja kertakoodi asetettiin juuri.", "Jos se et ollut sinä, vaihda ADMIN_PASSWORD heti ja käynnistä sovellus uudelleen."]);

function ilmoitus(site, subject, otsikko, rivit) {
  const url = `${site}/hallinta/`;
  return { subject, text: `${otsikko}.\n\n${rivit.join("\n")}\n\n${url}`,
    html: runko(`<div style="background:#fff;border-radius:20px;padding:22px"><h1 style="font-size:22px;margin:0 0 12px">${esc(otsikko)}</h1>
<p style="font-size:16px;line-height:1.6;margin:0">${rivit.map(esc).join("<br>")}</p></div>`, `<a href="${esc(url)}" style="color:#17123A">Avaa hallinta</a>`) };
}

export function koosteviesti(site, jutut, yksikot, avain, pvm = new Date()) {
  const paiva = pvm.toLocaleDateString("fi-FI", { timeZone: "Europe/Helsinki", day: "numeric", month: "numeric" });
  const peru = `${site}/peru/${avain}/`, muuta = `${site}/tilaa/vahvista/${avain}/`;
  const osat = jutut.map(j => ({ j, v: vertailut(j, yksikot, 1)[0], url: `${site}/uutiset/${j.id}/` }));
  return {
    subject: `Päivän rahat ${paiva}: ${jutut[0].otsikko}`,
    headers: { "List-Unsubscribe": `<${peru}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    text: osat.map(({ j, v, url }) => `${j.otsikko}\n${j.tiivistelma}\n${v ? `Samalla rahalla: ${fmt(v.count)} ${v.label}\n` : ""}${url}\nLähde: ${j.lahde_nimi} ${j.lahde_url}`).join("\n\n") + `\n\nMuuta aiheita: ${muuta}\nLopeta tilaus: ${peru}`,
    html: runko(`<h1 style="font-size:28px;margin:0 0 16px">Päivän rahat ${esc(paiva)}</h1>` + osat.map(({ j, v, url }) =>
      `<div style="background:#fff;border-radius:20px;padding:20px;margin:0 0 14px">
<p style="font-size:13px;margin:0 0 6px;color:#5d5975">${esc(AIHEET[j.aihe])} · ${esc(ALUEET[j.alue])}</p>
<h2 style="font-size:19px;line-height:1.25;margin:0 0 8px"><a href="${esc(url)}" style="color:#17123A">${esc(j.otsikko)}</a></h2>
<p style="font-size:16px;line-height:1.5;margin:0">${esc(j.tiivistelma)}</p>
${v ? `<p style="background:#0B7F63;color:#fff;border-radius:12px;padding:10px 14px;font-weight:bold;margin:12px 0 0">Samalla rahalla: ${fmt(v.count)} ${esc(v.label)}</p>` : ""}
<p style="font-size:13px;margin:12px 0 0">Lähde: <a href="${esc(j.lahde_url)}" style="color:#17123A">${esc(j.lahde_nimi)}</a></p></div>`).join(""),
      `Vertailut ovat laskelmia, eivät väitteitä siitä, mitä olisi pitänyt tehdä. <a href="${esc(muuta)}" style="color:#17123A">Muuta aiheita</a> · <a href="${esc(peru)}" style="color:#17123A">Lopeta tilaus</a>`)
  };
}

export const kuuluuTilaajalle = (j, t) =>
  (!t.aiheet.length || t.aiheet.includes(j.aihe)) && (!t.alueet.length || j.alue === "valtio" || t.alueet.includes(j.alue));

/** Each reader gets the newest stories (at most six) published since their
 *  previous letter, so running this twice never sends the same story twice. */
export async function lahetaKooste(db, { site, yksikot, laheta, nyt = new Date(), loki = console.log, raja = postiraja() }) {
  const hetki = nyt.toISOString();
  const tulos = { lahetetty: 0, eiUutta: 0, virheita: 0, huomiselle: 0 };
  for (const t of db.vahvistetut()) {
    const jutut = db.julkaistut({ jalkeen: t.lahetetty || t.vahvistettu, koko: 50 })
      .filter(j => j.julkaistu <= hetki && kuuluuTilaajalle(j, t)).slice(0, 6);
    if (!jutut.length) { tulos.eiUutta++; continue; }
    // Whoever has waited longest is first in line, so the same readers are not left out twice.
    if (db.postia(hetki) >= raja - Math.min(VARALLA, raja / 2)) { tulos.huomiselle++; continue; }
    const day = nyt.toLocaleDateString("sv-SE", { timeZone:"Europe/Helsinki" });
    if (!db.claimDay(t.id,day)) { tulos.huomiselle++; continue; }
    try {
      db.kirjaaPosti(hetki);
      await laheta({ to: t.email, ...koosteviesti(site, jutut, yksikot, t.avain, nyt) });
      db.merkitseLahetetty(t.id, hetki);
      tulos.lahetetty++;
    } catch (e) { db.releaseDay(t.id,day); tulos.virheita++; loki(`tilaaja ${t.id}: ${e.message}`); }
  }
  return tulos;
}
