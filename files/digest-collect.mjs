#!/usr/bin/env node
/** Runs the agents and leaves tips and drafts for the editor. Safe to run several times a day. */
import fs from "node:fs/promises";
import { avaa, varmuuskopioi } from "./digest/db.mjs";
import { ajaPutki } from "./digest/putki.mjs";

const juuri = f => new URL(f, import.meta.url);
try { process.loadEnvFile(juuri(".env")); } catch {}
const db = await avaa();
const { syotteet } = JSON.parse(await fs.readFile(juuri("digest/feeds.json"), "utf8"));
const { units } = JSON.parse(await fs.readFile(juuri("data.json"), "utf8"));
const t = await ajaPutki(db, { syotteet, yksikot: units });
const poistettu = db.siivoa();
try { varmuuskopioi(db); } catch (e) { console.error("varmuuskopio:", e.message); process.exitCode = 1; }
if (t) console.log(`vinkkejä ${t.vinkkeja}, luonnoksia ${t.luonnoksia}, vertailuja ${t.vertailuja}, analyysejä ${t.analyyseja}, virheitä ${t.virheita}, vanhentuneita tilauksia poistettu ${poistettu}${t.rajat.length ? `. ${t.rajat.join(", ")}` : ""}`);
db.sulje();
if (t?.virheita && !t.vinkkeja) process.exitCode = 1;
