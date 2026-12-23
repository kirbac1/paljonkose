/**
 * signin.mjs — who gets into /hallinta/: user name, password and a one-time
 * code from an authenticator app (TOTP, RFC 6238).
 *
 * The first sign-in with ADMIN_PASSWORD leads to the setup page, where the
 * editor picks a user name and scans the code. The TOTP key is stored
 * encrypted with a key derived from ADMIN_PASSWORD. So a database backup alone
 * does not give it away, and changing ADMIN_PASSWORD starts the setup again:
 * that is also the way back in after losing the phone.
 */
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import express from "express";
import qrcode from "qrcode-generator";
import { esc } from "../render.mjs";

const paths = ["/hallinta/", "/hallinta/uutiskirjeet/", "/hallinta/analytiikka/"];
const destination = value => paths.includes(value) ? value : paths[0];
const setupPath = "/hallinta/kayttoonotto/";
const hash = text => createHash("sha256").update(text).digest();
const same = (a, b) => timingSafeEqual(hash(a), hash(b));
const text = value => typeof value === "string" ? value : "";
const userName = value => text(value).trim().toLowerCase();
const password = () => process.env.ADMIN_PASSWORD || "";
const lifetime = 8 * 60 * 60 * 1000, setupTime = 15 * 60 * 1000;

/* ── one-time codes ── */
const STEP = 30_000, LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const stepOf = time => Math.floor(time / STEP);
export const base32 = bytes => [...bytes].map(b => b.toString(2).padStart(8, "0")).join("")
  .match(/.{1,5}/g).map(x => LETTERS[parseInt(x.padEnd(5, "0"), 2)]).join("");
export const fromBase32 = value => Buffer.from([...value].map(c => LETTERS.indexOf(c).toString(2).padStart(5, "0")).join("")
  .match(/.{8}/g).map(x => parseInt(x, 2)));
export function totp(key, step) {
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", key).update(counter).digest(), at = h[19] & 15;
  return String((h.readUInt32BE(at) & 0x7fffffff) % 1e6).padStart(6, "0");
}
/** The matching time step, or 0. One step of clock drift is allowed each way. */
export function matchingStep(key, code, time = Date.now()) {
  const digits = text(code).replace(/\s/g, ""), now = stepOf(time);
  let found = 0;
  for (const step of [now - 1, now, now + 1]) if (same(totp(key, step), digits)) found = step;
  return found;
}

/* ── the stored key ── */
let cached = {};
function storageKey() {
  if (cached.password !== password()) cached = { password: password(), key: scryptSync(password(), "paljonkose/hallinta/totp", 32) };
  return cached.key;
}
function seal(key) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", storageKey(), iv);
  return Buffer.concat([iv, c.update(key), c.final(), c.getAuthTag()]).toString("base64");
}
function unseal(value) {
  try {
    const b = Buffer.from(value, "base64"), d = createDecipheriv("aes-256-gcm", storageKey(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(-16));
    return Buffer.concat([d.update(b.subarray(12, -16)), d.final()]);
  } catch { return null; }                       // ADMIN_PASSWORD has changed
}

/* ── pages ── */
const page = (title, body) => `<!doctype html><html lang="fi"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow"><title>${title} · Paljonko se on?</title>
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
  .help{display:block;font-size:14px;color:#57556d;margin:-8px 0 16px}
  .info{background:#eeedf7;border-radius:10px;padding:10px 12px;margin:0 0 16px}
  ol{padding-left:22px;margin:0 0 16px}li{margin-bottom:6px}.qr{width:min(100%,230px);margin:0 auto 12px}.qr svg{display:block;width:100%;height:auto}
  details{margin:0 0 18px}summary{cursor:pointer;font-weight:650;padding:8px 0}code{display:block;font-size:16px;overflow-wrap:anywhere;margin-top:6px}
  </style>
  </head><body><main><a class="brand" href="/"><b>÷</b>paljonkose.fi</a>
  ${body}
  <footer><a href="/">← Takaisin laskuriin</a></footer></main></body></html>`;
const alertBox = error => error ? `<p role="alert">${error}</p>` : "";
const codeField = `<label for="code">Kertakoodi</label>
  <input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required aria-describedby="codehelp">
  <span class="help" id="codehelp">6 numeroa puhelimesi todennussovelluksesta</span>`;
const nameField = value => `<label for="username">Käyttäjätunnus</label>
  <input id="username" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="60" value="${esc(value)}" required>`;

const loginPage = (ready, path, error, name = "") => page("Kirjaudu", `<form method="post" action="/hallinta/kirjaudu/"><small>HALLINTA</small>
  <h1>Kirjaudu sisään</h1>
  ${alertBox(error)}
  <input type="hidden" name="next" value="${destination(path)}">
  ${ready ? nameField(name) : '<div class="info">Kaksivaiheinen kirjautuminen otetaan käyttöön ensimmäisellä kerralla. Pidä puhelin lähellä.</div>'}
  <label for="password">Salasana</label>
  <input type="password" id="password" name="password" autocomplete="current-password" required>
  ${ready ? codeField : ""}
  <button>${ready ? "Kirjaudu sisään" : "Jatka"}</button></form>`);

function setupPage(key, error, name = "") {
  const secret = base32(key), q = qrcode(0, "M");
  q.addData(`otpauth://totp/${encodeURIComponent("paljonkose.fi:hallinta")}?secret=${secret}&issuer=paljonkose.fi`);
  q.make();
  return page("Käyttöönotto", `<form method="post" action="${setupPath}"><small>HALLINTA</small>
  <h1>Ota kertakoodi käyttöön</h1>
  ${alertBox(error)}
  <ol><li>Avaa puhelimessa todennussovellus, esimerkiksi Google Authenticator, Microsoft Authenticator tai Applen Salasanat.</li>
  <li>Skannaa koodi.</li><li>Valitse käyttäjätunnus ja kirjoita sovelluksen näyttämä koodi.</li></ol>
  <div class="qr" role="img" aria-label="QR-koodi todennussovellukselle">${q.createSvgTag({ cellSize: 4, margin: 16, scalable: true })}</div>
  <details><summary>En voi skannata koodia</summary>Lisää avain sovellukseen käsin: <code>${secret.match(/.{4}/g).join(" ")}</code></details>
  ${nameField(name)}
  ${codeField}
  <button>Ota käyttöön</button></form>`);
}

/* ── routes ── */
export function adminAccess(app, db, site, allowAttempt, onSetup = () => {}) {
  const secure = site.startsWith("https://"), prefix = secure ? "__Host-" : "";
  const name = prefix + "hallinta", setupName = prefix + "hallinta-alku";
  const cookie = { httpOnly: true, secure, sameSite: "strict", path: "/" };
  const query = sql => db.raw.prepare(sql);
  const sign = value => createHmac("sha256", password()).update(value).digest();
  const digest = token => sign(token).toString("hex");
  const read = (req, key) => req.get("cookie")?.split(/;\s*/).find(x => x.startsWith(key + "="))?.slice(key.length + 1) || "";
  const session = req => { const v = read(req, name); return /^[a-f0-9]{64}$/.test(v) ? digest(v) : ""; };
  const form = express.urlencoded({ extended: false, limit: "4kb" });

  const account = () => {
    const row = query("SELECT * FROM admin_account WHERE id=1").get(), key = row && unseal(row.secret);
    return key ? { ...row, key } : null;
  };
  const signIn = (req, res, next) => {
    const token = randomBytes(32).toString("hex");
    query("DELETE FROM admin_sessions WHERE expires<=? OR id=?").run(Date.now(), session(req));
    query("INSERT INTO admin_sessions VALUES(?,?)").run(digest(token), Date.now() + lifetime);
    res.cookie(name, token, { ...cookie, maxAge: lifetime }).redirect(303, destination(next));
  };
  /** The right to set up lasts 15 minutes and carries the new key, so nothing is stored before the code works. */
  const setupKey = req => {
    const [expires, random, mark] = read(req, setupName).split(".");
    if (!mark || !(Number(expires) > Date.now()) || !same(mark, digest(`setup.${expires}.${random}`))) return null;
    return sign(`totp.${expires}.${random}`).subarray(0, 20);
  };
  const tooMany = "Liian monta yritystä. Yritä uudelleen 15 minuutin kuluttua.";

  app.use("/hallinta", (req, res, next) => {
    res.set({ "Cache-Control": "no-store", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
    if (password().length < 12) return res.sendStatus(404);
    if (!["GET", "HEAD"].includes(req.method) && req.get("sec-fetch-site") !== "same-origin") {
      let own = false;
      try { own = new URL(req.get("origin")).host === req.get("host"); } catch {}
      if (!own) return res.sendStatus(403);
    }
    next();
  });

  app.post("/hallinta/kirjaudu/", form, (req, res) => {
    const b = req.body || {}, a = account(), user = userName(b.username);
    if (!allowAttempt(req.ip)) return res.status(429).send(loginPage(!!a, b.next, tooMany));
    const passwordOk = same(text(b.password), password());
    if (!a) {
      if (!passwordOk) return res.status(401).send(loginPage(false, b.next, "Väärä salasana. Yritä uudelleen."));
      const start = `${Date.now() + setupTime}.${randomBytes(20).toString("hex")}`;
      return res.cookie(setupName, `${start}.${digest(`setup.${start}`)}`, { ...cookie, maxAge: setupTime }).redirect(303, setupPath);
    }
    // Everything is checked before answering, and the answer does not say what was wrong.
    const userOk = same(user, a.username), step = matchingStep(a.key, b.code);
    // A code works once: the update succeeds only for a newer step than the last one used.
    if (!(userOk && passwordOk && step && query("UPDATE admin_account SET last_step=? WHERE id=1 AND last_step<?").run(step, step).changes))
      return res.status(401).send(loginPage(true, b.next, "Tunnus, salasana tai kertakoodi ei täsmää. Sama koodi käy vain kerran, joten odota tarvittaessa seuraavaa.", user));
    signIn(req, res, b.next);
  });

  app.get(setupPath, (req, res) => {
    const key = !account() && setupKey(req);
    key ? res.send(setupPage(key)) : res.redirect(303, paths[0]);
  });
  app.post(setupPath, form, (req, res) => {
    const key = !account() && setupKey(req), b = req.body || {}, user = userName(b.username);
    if (!key) return res.redirect(303, paths[0]);
    if (!allowAttempt(req.ip)) return res.status(429).send(setupPage(key, tooMany, user));
    if (user.length < 3 || user.length > 60) return res.status(400).send(setupPage(key, "Käyttäjätunnuksessa pitää olla vähintään 3 merkkiä.", user));
    const step = matchingStep(key, b.code);
    if (!step) return res.status(400).send(setupPage(key, "Koodi ei täsmää. Tarkista, että puhelimen kello on oikeassa.", user));
    query("DELETE FROM admin_sessions").run();
    query("INSERT OR REPLACE INTO admin_account(id,username,secret,last_step) VALUES(1,?,?,?)").run(user, seal(key), step);
    onSetup();
    res.clearCookie(setupName, cookie);
    signIn(req, res);
  });

  app.post("/hallinta/ulos/", (req, res) => {
    query("DELETE FROM admin_sessions WHERE id=?").run(session(req));
    res.clearCookie(name, cookie).redirect(303, paths[0]);
  });

  app.use("/hallinta", (req, res, next) => {
    const id = session(req), a = account();
    if (a && id && query("SELECT 1 FROM admin_sessions WHERE id=? AND expires>?").get(id, Date.now())) return next();
    if (["GET", "HEAD"].includes(req.method)) return res.send(loginPage(!!a, req.originalUrl.split("?")[0]));
    res.status(401).send(loginPage(!!a, paths[0], "Istunto on päättynyt. Kirjaudu uudelleen."));
  });
}
