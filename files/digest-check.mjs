#!/usr/bin/env node
/** Checks the settings without publishing or spending anything.
 *  node digest-check.mjs                    settings, AI key, mail server
 *  node digest-check.mjs oma@osoite.fi      the same, and one test message */
import { MALLIT } from "./digest/malli.mjs";
import { postiValmis } from "./digest/mail.mjs";
import { avaa } from "./digest/db.mjs";

try { process.loadEnvFile(new URL(".env", import.meta.url)); } catch {}
const e = process.env; let vika = 0;
const rivi = (ok, t) => { if (!ok) vika++; console.log(`${ok ? "OK   " : "PUUTE"} ${t}`); };
try { const db = await avaa(); rivi(true, `tietokanta, ${db.menojaYhteensa()} menoa`); db.sulje(); } catch (x) { rivi(false, `tietokanta: ${x.message}`); }
rivi((e.ADMIN_PASSWORD || "").length >= 12, "ADMIN_PASSWORD, vähintään 12 merkkiä");
rivi(/^https:\/\//.test(e.SITE_URL || ""), "SITE_URL");
if (!e.ANTHROPIC_API_KEY) rivi(false, "ANTHROPIC_API_KEY puuttuu: vain vinkit, ei luonnoksia");
else for (const m of new Set(Object.values(MALLIT()))) {
  try {
    const r = await fetch(`https://api.anthropic.com/v1/models/${m}`, { headers: { "x-api-key": e.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" }, signal: AbortSignal.timeout(15_000) });
    rivi(r.ok, r.ok ? `malli ${m}` : `malli ${m}: HTTP ${r.status}`);
  } catch (x) { rivi(false, `malli ${m}: ${x.message}`); }
}
if (!postiValmis()) rivi(false, "Postipalvelu, MAIL_FROM tai CONTACT_EMAIL puuttuu: kirje on kiinni");
else try {
  const { lahetin } = await import("./digest/mail.mjs"), laheta = await lahetin();
  await laheta.tarkista(); rivi(true, `postipalvelu ${e.BREVO_API_KEY ? "Brevo API" : e.SMTP_HOST}`);
  if (process.argv[2]) { await laheta({ to: process.argv[2], subject: "Testi: Päivän rahat", text: "Kirjeen lähetys toimii." }); rivi(true, `testiviesti lähti: ${process.argv[2]}`); }
} catch (x) { rivi(false, `posti: ${x.message}`); }
process.exitCode = vika ? 1 : 0;
