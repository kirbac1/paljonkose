#!/usr/bin/env node
/** Reads the feeds and leaves tips and drafts for the editor. Run every few hours. */
import fs from "node:fs/promises";
import { avaa } from "./digest/db.mjs";
import { keraa } from "./digest/agent.mjs";

const juuri = f => new URL(f, import.meta.url);
try { process.loadEnvFile(juuri(".env")); } catch {}
const db = await avaa();
const { syotteet } = JSON.parse(await fs.readFile(juuri("digest/feeds.json"), "utf8"));
const t = await keraa(db, syotteet);
const poistettu = db.siivoa();
console.log(`vinkkejä ${t.vinkkeja}, luonnoksia ${t.luonnoksia}, virheitä ${t.virheita}, vanhentuneita tilauksia poistettu ${poistettu}`);
db.sulje();
process.exitCode = t.virheita && !t.vinkkeja ? 1 : 0;
