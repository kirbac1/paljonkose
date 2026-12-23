#!/usr/bin/env node
/**
 * server.mjs — dynamic version, for your own server.
 *
 * What this adds over the static version:
 *   • any combination is rendered on the fly, including the reader's
 *     own edited unit price → /p/pma-hoit-52000/
 *   • the share image is generated for that exact URL → the link preview is correct
 *   • a lightweight share counter, so you can see which comparisons actually spread
 *
 * No database. Counters are written to a JSON file on disk.
 *
 *   npm install
 *   node fetch-data.mjs
 *   PORT=3000 SITE_URL=https://paljonkose.fi node server.mjs
 */

import { monitor } from "./digest/observe.mjs";
import express from "express";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parseEuros } from "./money.mjs";
import { readShare, previewHtml, graphic } from "./social.mjs";
import { Resvg } from "@resvg/resvg-js";
import { puuttuuHtml, combo, methodHtml, pageHtml, fmt, eur, ylityksetHtml, kuittiHtml, summaHtml,
         ratkaisutHtml, ratkaisuHtml } from "./render.mjs";
import { PATHS, LANGS, DEFAULT_LANG } from "./i18n-ui.mjs";
import { avaa, alusta, datakansio } from "./digest/db.mjs";
import { lisaaReitit } from "./digest/routes.mjs";
import { lahetin, postiValmis } from "./digest/mail.mjs";
import { ajaPutki } from "./digest/putki.mjs";

/* Passenger doesn't guarantee a working directory, so every path is
   computed from this file's own location. A relative path works in
   development and silently breaks in production, since cwd can be anything. */
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const P = (...xs) => path.join(ROOT, ...xs);

/* Passenger passes only the variables configured in the Plesk panel, so a
   deploy could not carry its own settings. Loading .env here means config
   travels with the release. Node 20.12+ has this built in — no dependency.
   Absent or unreadable .env is fine; process.env still wins over it. */
try {
  process.loadEnvFile(P(".env"));
} catch {
  // no .env in this release, or it is not readable — fall through to defaults
}

const PORT  = process.env.PORT || 3000;
// A relative STATS_FILE would sit inside one release and be lost with the next
// deploy, so the counts live beside the database. The old place is read once.
const STATS_OLD = process.env.STATS_FILE || "./stats.json";
const STATS = path.isAbsolute(STATS_OLD) ? STATS_OLD : path.join(datakansio(), "stats.json");

/* SITE is baked into canonical links, og:url and og:image, so getting it
   wrong is not cosmetic: it tells search engines the wrong address and makes
   every shared link preview point somewhere that does not exist. Production
   ran for months without SITE_URL set, emitting http://localhost:3000 into
   every share page — hence the loud warning rather than a silent default. */
const SITE_URL_RAW = (process.env.SITE_URL || "").trim();
if (!SITE_URL_RAW) {
  console.warn(
    "SITE_URL is not set. Falling back to localhost — canonical URLs, " +
    "og:url and og:image will all be wrong outside local development."
  );
} else if (!/^https?:\/\//i.test(SITE_URL_RAW)) {
  console.warn(`SITE_URL=${SITE_URL_RAW} has no http(s):// scheme and will be ignored.`);
}

const SITE = (
  /^https?:\/\//i.test(SITE_URL_RAW) ? SITE_URL_RAW : `http://localhost:${PORT}`
).replace(/\/$/, "");

/* One address, so the site does not compete with itself in search results.
   Any other host that reaches this app is redirected to the canonical one. */
const CANONICAL_HOST = (() => {
  try {
    return new URL(SITE).host;
  } catch {
    return null;
  }
})();

/* ── data, reloadable without a restart ────────────────────────────── */
let DATA = JSON.parse(await fs.readFile(P("data.json"), "utf8"));

/* alternatives.json is optional: it is written by hand or by the
   allocator agent, not by fetch-data.mjs, so a release can legitimately
   arrive without it. A missing file leaves /ratkaisut/ empty and says so
   on the page — it does not stop the server from starting. */
async function readAlt() {
  try {
    return JSON.parse(await fs.readFile(P("alternatives.json"), "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") console.warn("alternatives.json unreadable:", e.message);
    return { schema: 1, generated: null, plans: [] };
  }
}
let ALT = await readAlt();

async function reload() {
  DATA = JSON.parse(await fs.readFile(P("data.json"), "utf8"));
  ALT = await readAlt();
  ogCache.clear();
  console.log("data.json reloaded:", DATA.generated, "— packages:", ALT.plans.length);
}

/* ── fonts ────────────────────────────────────────────────────────────── */
let fontFiles = [];
if (existsSync("fonts")) {
  fontFiles = (await fs.readdir("fonts"))
    .filter(f => /\.(ttf|otf)$/i.test(f))
    .map(f => path.resolve("fonts", f));
}

/* ── image cache: the same URL is rendered once ────────────────────── */
const ogCache = new Map();
const OG_MAX  = 100;

function renderOg(c,format="wide") {
  // language is part of the key, otherwise the English page would get the Finnish image
  const key = `${c.lang || DEFAULT_LANG}:${format}:${c.slug??c.query}`;
  if (ogCache.has(key)) return ogCache.get(key);
  const png = new Resvg(graphic(c,format), {
    font: { loadSystemFonts: true, fontFiles, defaultFontFamily: "DejaVu Sans" },
    fitTo: { mode: "width", value: format==="wide"?1200:1080 }
  }).render().asPng();
  if (ogCache.size >= OG_MAX) ogCache.delete(ogCache.keys().next().value);
  ogCache.set(key, png);
  return png;
}

const svgPng = svg => new Resvg(svg, {
  font: { loadSystemFonts: true, fontFiles, defaultFontFamily: "DejaVu Sans" }
}).render().asPng();

/* ── share counter ────────────────────────────────────────────────── */
let stats = {};
for (const f of [STATS, STATS_OLD]) try { stats = JSON.parse(await fs.readFile(f, "utf8")); break; } catch {}
let dirty = false;
setInterval(async () => {
  if (!dirty) return;
  dirty = false;
  try { await fs.mkdir(path.dirname(STATS), { recursive: true, mode: 0o700 }); await fs.writeFile(STATS, JSON.stringify(stats), "utf8"); }
  catch (e) { console.warn("writing stats failed:", e.message); }
}, 30_000);

const bump = (slug, key) => {
  stats[slug] ??= { views: 0, shares: 0 };
  stats[slug][key]++;
  dirty = true;
};

/* ── routes ───────────────────────────────────────────────────────────── */
let digest = null;
const app = express();
app.disable("x-powered-by");
// nginx and Passenger run on this machine; only they may say who the reader is
app.set("trust proxy", "loopback");
app.use(express.json({ limit: "4kb" }));

/* Redirect every other hostname to the canonical one, before any route runs.
   paljonkose.kirbac.fi and paljonkose.fi both reach this app and served
   identical content, which splits search ranking between two addresses.

   Localhost and bare IPs are left alone so development and the server's own
   health probe keep working, and /healthz is exempt for the same reason —
   a monitor hitting it by IP should get a body, not a 301. */
app.use((req, res, next) => {
  if (!CANONICAL_HOST || req.path === "/healthz") return next();

  const host = (req.headers.host || "").toLowerCase();
  const isLocal = !host || /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
                  /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(host);

  if (isLocal || host === CANONICAL_HOST.toLowerCase()) return next();

  res.set("Cache-Control", "public, max-age=3600");
  return res.redirect(301, `${SITE}${req.originalUrl}`);
});

monitor(app,()=>digest);

/* Baseline security headers. The policy leaves scripts and styles alone,
   because the pages use inline ones. /hallinta/ sets stricter values. */
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy": "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'"
  });
  if (SITE.startsWith("https://")) res.set("Strict-Transport-Security", "max-age=15552000");
  next();
});

/** Slug: {item}-{unit} or {item}-{unit}-{own price}.
 *  The ids can themselves contain a hyphen (tre-ratikka), so instead of
 *  guessing the separator, match against known ids, longest match first. */
function parseSlug(slug, lang = DEFAULT_LANG) {
  let rest = String(slug), cost = null;

  const m = rest.match(/-(\d+(?:\.\d{1,2})?)$/);
  if (m) {
    const withoutNum = rest.slice(0, -m[0].length);
    // the number is a price only if the remainder is valid without it
    if (matchIds(withoutNum)) { cost = parseEuros(m[1]); if (!cost) return null; rest = withoutNum; }
  }

  const ids = matchIds(rest);
  return ids ? combo(DATA, ids.itemId, ids.unitId, cost, lang) : null;
}

function matchIds(slug) {
  const items = DATA.items.map(i => i.id).sort((a, b) => b.length - a.length);
  const units = DATA.units.map(u => u.id).sort((a, b) => b.length - a.length);
  for (const itemId of items) {
    if (!slug.startsWith(itemId + "-")) continue;
    const tail = slug.slice(itemId.length + 1);
    for (const unitId of units) if (tail === unitId) return { itemId, unitId };
  }
  return null;
}

for (const lang of LANGS) {
  const B = PATHS[lang].root;

  app.get(`${B}/og-default.png`, (req,res)=>{
    const key="default-"+lang;
    if(!ogCache.has(key)){
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
        <rect width="1200" height="630" fill="#FFD84D"/>
        <rect x="64" y="74" width="1072" height="482" rx="50" fill="white"/>
        <g font-family="sans-serif" font-weight="bold" fill="#17123A">
          <text x="122" y="180" font-size="46">paljonkose.fi</text>
          <text x="112" y="318" font-size="${lang==="en"?80:96}">${lang==="en"?"What would that buy?":"Paljonko se on?"}</text>
          <rect x="122" y="380" width="680" height="64" rx="26" fill="#FF4A6E"/>
          <rect x="122" y="466" width="390" height="36" rx="18" fill="#0FBF95"/>
        </g></svg>`;
      ogCache.set(key,new Resvg(svg,{font:{loadSystemFonts:true,defaultFontFamily:"DejaVu Sans"}}).render().asPng());
    }
    res.type("png").set("Cache-Control","public, max-age=86400").send(ogCache.get(key));
  });

  app.get(`${B}/s/`, async (req,res,next)=>{
    const c=readShare(DATA,req.query,lang);
    if(!c) return res.sendStatus(400);
    try {
      const html=await fs.readFile(P("public","index.html"),"utf8");
      res.type("html").send(previewHtml(html,c,SITE));
    } catch (error) { next(error); }
  });
  app.get(`${B}/social/:format.png`, (req,res)=>{
    const format=req.params.format;
    if(!["wide","square","story"].includes(format)) return res.sendStatus(404);
    const c=readShare(DATA,req.query,lang);
    if(!c) return res.sendStatus(400);
    res.type("png").set("Cache-Control","public, max-age=3600").send(renderOg(c,format));
  });

  app.get(`${B}/p/:slug/og.png`, (req, res) => {
    const c = parseSlug(req.params.slug, lang);
    if (!c) return res.status(404).end();
    res.set("Content-Type", "image/png");
    res.set("Cache-Control", "public, max-age=86400");
    res.send(renderOg(c));
  });

  // Express treats /p/x and /p/x/ as the same route, so one handler is enough.
  app.get(`${B}/p/:slug`, (req, res) => {
    const c = parseSlug(req.params.slug, lang);
    if (!c) return res.status(404).send(
      lang === "en" ? "Unknown calculation" : "Tuntematon laskutoimitus");

    const also = DATA.units
      .filter(u => u.id !== c.unit.id)
      .map(u => combo(DATA, c.item.id, u.id, null, lang))
      .filter(Boolean)
      .sort((a, b) => (stats[b.slug]?.shares || 0) - (stats[a.slug]?.shares || 0))
      .slice(0, 4);

    bump(c.item.id+"-"+c.unit.id, "views");
    res.set("Cache-Control", "public, max-age=600");
    res.send(pageHtml(c, DATA, { site: SITE, also }));
  });
}

app.post("/api/share/:slug", (req, res) => {
  const c = parseSlug(req.params.slug);
  if (!c) return res.status(404).json({ ok: false });
  const key=c.item.id+"-"+c.unit.id;
  bump(key, "shares");
  res.json({ ok: true, shares: stats[key].shares });
});

/** Which comparison is spreading — use this to pick the day's entry. */
app.get("/api/top", (req, res) => {
  const top = Object.entries(stats)
    .filter(([slug])=>matchIds(slug))
    .map(([slug, s]) => ({ slug, ...s }))
    .sort((a, b) => b.shares - a.shares || b.views - a.views)
    .slice(0, 20);
  res.json({ generated: DATA.generated, top });
});

app.get("/api/data", (req, res) => {
  res.set("Cache-Control", "public, max-age=300");
  /* `site` is the canonical address, so the browser can build share links
     that always point at it. Without this the frontend can only use
     location.origin, and a reader who arrived on an alternate hostname
     would copy links pointing back at that alternate. */
  res.json({ ...DATA, site: SITE });
});

/** Call this once fetch-data.mjs has run (cron / systemd timer). */
app.post("/api/reload", async (req, res) => {
  if (process.env.RELOAD_TOKEN &&
      req.get("x-token") !== process.env.RELOAD_TOKEN) {
    return res.status(403).json({ ok: false });
  }
  await reload();
  res.json({ ok: true, generated: DATA.generated });
});

/* ── news, database, letter ───────────────────────────────────────────
   Optional by design: if the database cannot be opened (an old Node, a
   read-only disk), the calculator must keep working without it. */
try {
  digest = await avaa();
  alusta(digest, DATA, JSON.parse(await fs.readFile(P("digest", "seed.json"), "utf8")));
  lisaaReitit(app, { db: digest, data: () => DATA, site: SITE, png: svgPng,
    laheta: postiValmis() ? await lahetin() : null,
    aja: async () => ajaPutki(digest, { syotteet: JSON.parse(await fs.readFile(P("digest", "feeds.json"), "utf8")).syotteet, yksikot: DATA.units }) });
} catch (e) {
  digest = null;
  console.warn("News and database pages are off:", e.message);
}

app.get("/sitemap.xml", (req, res) => {
  const urls = [];
  if (digest) {
    for (const x of ["uutiset", "tietokanta", "suomi", "tilastot", "tilaa"]) urls.push(`  <url><loc>${SITE}/${x}/</loc></url>`);
    for (const j of digest.julkaistut({ koko: 1000 })) urls.push(`  <url><loc>${SITE}/uutiset/${j.id}/</loc><lastmod>${j.julkaistu.slice(0, 10)}</lastmod></url>`);
  }
  for (const i of DATA.items)
    for (const u of DATA.units) {
      const c = combo(DATA, i.id, u.id);
      if (c) {
        const lm = DATA.generated.slice(0, 10);
        urls.push(`  <url><loc>${SITE}/p/${c.slug}/</loc><lastmod>${lm}</lastmod></url>`);
        urls.push(`  <url><loc>${SITE}/en/p/${c.slug}/</loc><lastmod>${lm}</lastmod></url>`);
      }
    }
  res.type("application/xml").send(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc></url>
  <url><loc>${SITE}/ylitykset/</loc></url>
  <url><loc>${SITE}/menetelma/</loc></url>
  <url><loc>${SITE}/en/method/</loc></url>
  <url><loc>${SITE}/kuitti/</loc></url>
  <url><loc>${SITE}/summa/</loc></url>
  <url><loc>${SITE}/en/</loc></url>
  <url><loc>${SITE}/en/overruns/</loc></url>
  <url><loc>${SITE}/en/tax-receipt/</loc></url>
  <url><loc>${SITE}/en/sum/</loc></url>
  <url><loc>${SITE}/ratkaisut/</loc></url>
  <url><loc>${SITE}/en/solutions/</loc></url>
${ALT.plans.map(pl =>
`  <url><loc>${SITE}/ratkaisut/${pl.id}/</loc></url>
  <url><loc>${SITE}/en/solutions/${pl.id}/</loc></url>`).join("\n")}
${urls.join("\n")}
</urlset>`);
});

/* Routes are built per language from the same handler. One definition,
   two languages — otherwise the paths would drift apart from each other. */
for (const lang of LANGS) {
  const p = PATHS[lang], B = p.root;

  app.get(`${B}/${p.overruns}/`, (req, res) =>
    res.type("html").send(ylityksetHtml(DATA, { site: SITE, lang })));

  const kuitti = (v, res) => {
    const a = parseEuros(v, 5_000_000);
    if (v != null && !a) return res.sendStatus(400);
    res.type("html").send(kuittiHtml(DATA,
      Number.isFinite(a) && a > 0 ? Math.min(a, 5_000_000) : null, { site: SITE, lang }));
  };
  app.get(`${B}/${p.receipt}/`, (req, res) => kuitti(null, res));
  app.get(`${B}/${p.receipt}/:ansio/`, (req, res) => kuitti(req.params.ansio, res));

  const summa = (v, res) => {
    const n = parseEuros(v, 1e12);
    if (v != null && !n) return res.sendStatus(400);
    res.type("html").send(summaHtml(DATA,
      Number.isFinite(n) ? Math.min(n, 1e12) : 0, { site: SITE, lang }));
  };
  app.get(`${B}/${p.sum}/`, (req, res) => summa(null, res));
  app.get(`${B}/${p.sum}/:summa/`, (req, res) => summa(req.params.summa, res));

  app.get(lang === "en" ? "/en/method/" : "/menetelma/", (req,res)=>
    res.type("html").send(methodHtml(DATA,{site:SITE,lang})));

  app.get(`${B}/${p.solutions}/`, (req, res) =>
    res.type("html").send(ratkaisutHtml(DATA, ALT, { site: SITE, lang })));

  /* An unknown id is a 404 rather than an empty page: these addresses are
     meant to be shared, and a package that has been withdrawn should say
     so plainly instead of rendering a shell with nothing in it. */
  app.get(`${B}/${p.solutions}/:id/`, (req, res) => {
    const html = ratkaisuHtml(DATA, ALT, req.params.id, { site: SITE, lang });
    if (!html) return res.status(404).type("html").send(ratkaisutHtml(DATA, ALT, { site: SITE, lang }));
    res.type("html").send(html);
  });
}


app.get("/healthz", (req, res) => res.json({ ok: true, generated: DATA.generated }));

// the static homepage and other files
/* The homepage in both languages from the same file. The page reads the
   language from the path, so /en/ has to be a shareable address, not
   browser-internal state. */
app.get(["/","/en/"],async(req,res,next)=>{
  try {
    const en=req.path.startsWith("/en");
    const html=await fs.readFile(P("public","index.html"),"utf8");
    const title=en?"What would that buy?":"Paljonko se on?";
    const desc=en?"Explore Finnish public spending in everyday units.":"Vertaa Suomen julkisia menoja arjen hintoihin.";
    res.type("html").send(html.replace('<html lang="fi">','<html lang="'+(en?"en":"fi")+'">')
      .replace(/<title>.*?<\/title>/,"<title>"+title+"</title>")
      .replace(/<meta property="og:(title|description|image|url)"[^>]*>\s*/g,"")
      .replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${en?"/en/":"/"}">
<link rel="alternate" hreflang="fi" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}${en?"/en":""}/og-default.png">
<meta property="og:url" content="${SITE}${en?"/en/":"/"}">`));
  } catch(error) { next(error); }
});

app.use(express.static(P("public"), { extensions: ["html"], maxAge: "1h" }));

app.use((req, res) => {
  res.status(404);
  if (req.path.startsWith("/api/")) return res.json({ ok: false });
  if (!["GET", "HEAD"].includes(req.method) || /\.[a-z0-9]{2,5}$/i.test(req.path)) return res.type("txt").send("404");
  res.type("html").send(puuttuuHtml({ site: SITE, lang: /^\/en(\/|$)/.test(req.path) ? "en" : "fi" }));
});

app.listen(PORT, () => {
  console.log(`Running: ${SITE} (port ${PORT})`);
  console.log(`Root: ${ROOT}`);
  console.log(`Data: ${DATA.items.length} items × ${DATA.units.length} units`);
});
