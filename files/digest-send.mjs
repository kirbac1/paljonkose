#!/usr/bin/env node
/** Sends the daily letter. Run once a day; running it twice sends nothing twice. */
import fs from "node:fs/promises";
import { avaa } from "./digest/db.mjs";
import { lahetaKooste, lahetin, postiValmis } from "./digest/mail.mjs";

const juuri = f => new URL(f, import.meta.url);
try { process.loadEnvFile(juuri(".env")); } catch {}
const site = (process.env.SITE_URL || "").replace(/\/$/, "");
if (!postiValmis() || !/^https?:\/\//.test(site)) {
  console.error("SITE_URL, SMTP_HOST, MAIL_FROM ja CONTACT_EMAIL tarvitaan ennen lähetystä.");
  process.exit(1);
}
const db = await avaa();
const { units } = JSON.parse(await fs.readFile(juuri("data.json"), "utf8"));
const t = await lahetaKooste(db, { site, yksikot: units, laheta: await lahetin() });
console.log(`lähetetty ${t.lahetetty}, ei uutta ${t.eiUutta}, virheitä ${t.virheita}, huomiselle ${t.huomiselle}`);
db.sulje();
process.exitCode = t.virheita ? 1 : 0;
