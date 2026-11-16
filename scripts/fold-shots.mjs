#!/usr/bin/env node
/**
 * v5: first-screen (cold load) check + viewport screenshots of the 4 locale homes at 1280x800 and 390x844.
 * Measures header, H1 / subtitle lines, primary "Start listening" button and keyboard against the fold.
 * Usage: node scripts/fold-shots.mjs [siteRoot] [outDir]   (siteRoot must contain dist/ + scripts/preview.mjs)
 * 127.0.0.1 only (PORT default 4175, DBG 9335). Server and Chrome are stopped at the end. No external requests.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const self = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = path.resolve(process.argv[2] || self);
const out = path.resolve(process.argv[3] || path.join(self, "selftest", "v5", "fold"));
fs.mkdirSync(out, { recursive: true });
const PORT = Number(process.env.PORT || 4175);
const DBG = Number(process.env.DBG || 9335);
const base = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn(process.execPath, ["scripts/preview.mjs"], { cwd: site, env: { ...process.env, PORT: String(PORT) }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => srv.stdout.once("data", r));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "singmatch-fold-"));
const chrome = spawn(process.env.CHROME || "google-chrome", [
  "--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-component-update",
  "--disable-sync", "--disable-domain-reliability", "--hide-scrollbars", `--user-data-dir=${profile}`,
  "--remote-debugging-address=127.0.0.1", `--remote-debugging-port=${DBG}`, "about:blank",
], { stdio: "ignore" });
let ws, id = 0;
const pending = new Map(), waiters = [];
const send = (method, params = {}) => new Promise((resolve) => { const i = ++id; pending.set(i, resolve); ws.send(JSON.stringify({ id: i, method, params })); });
const external = [];
const result = { site, generated: new Date().toString(), pages: {} };
try {
  let targets;
  for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json(); if (targets.some((t) => t.type === "page")) break; } catch {} await sleep(200); }
  ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === "Network.requestWillBeSent" && !m.params.request.url.startsWith(base) && !/^(data|about|blob):/.test(m.params.request.url)) external.push(m.params.request.url);
    for (const w of waiters.splice(0)) if (m.method === w.method) w.r(); else waiters.push(w);
  };
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  const foldExpr = `(() => {
    const box = (el) => { const r = el.getBoundingClientRect(); return { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), height: +r.height.toFixed(1) }; };
    const lines = (el) => { const cs = getComputedStyle(el); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2; return Math.round(el.getBoundingClientRect().height / lh); };
    const h1 = document.querySelector('h1'), sub = document.querySelector('.hero-sub');
    const btn = document.querySelector('#panel-practice .btn-primary'), kb = document.querySelector('.kb');
    const hb = document.querySelector('.site-header').getBoundingClientRect().bottom, vh = innerHeight;
    const inFold = (el) => el.getBoundingClientRect().top >= hb - 1 && el.getBoundingClientRect().bottom <= vh;
    const kbTop = kb.getBoundingClientRect().top;
    return { viewport: { w: innerWidth, h: vh }, headerBottom: +hb.toFixed(1), h1: box(h1), sub: box(sub), h1Lines: lines(h1), subLines: lines(sub),
      headingLines: lines(h1) + lines(sub), button: { text: btn.textContent.trim(), ...box(btn) }, keyboard: box(kb),
      inFold: { h1: inFold(h1), button: inFold(btn), keyboardFull: inFold(kb), keyboardTopVisible: kbTop >= hb - 1 && kbTop < vh },
      logoAlt: document.querySelector('.brand-mark').getAttribute('alt'), scrollY };
  })()`;
  for (const [w, h, tag] of [[1280, 800, "desktop"], [390, 844, "narrow"]]) {
    for (const l of ["en", "ja", "de", "es"]) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
      const loaded = new Promise((r) => waiters.push({ method: "Page.loadEventFired", r }));
      await send("Page.navigate", { url: `${base}${l === "en" ? "/" : `/${l}/`}` });
      await loaded; await sleep(700);
      const r = await send("Runtime.evaluate", { expression: foldExpr, returnByValue: true });
      const f = r.result.value;
      const name = `${tag}-${w}x${h}-${l}-fold.png`;
      const s = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(out, name), Buffer.from(s.data, "base64"));
      f.screenshot = name;
      f.pass = w > 500 ? f.inFold.h1 && f.inFold.button && f.inFold.keyboardFull && f.headingLines <= 3 : f.inFold.button; // mobile AC: primary button in first screen (H1+sub line limit is the 1280x800 AC-F1 rule; lines recorded for info)
      result.pages[`${w}x${h} ${l}`] = f;
      console.log(`${w}x${h} ${l}`, JSON.stringify({ h1Lines: f.h1Lines, subLines: f.subLines, button: f.button.bottom, kbBottom: f.keyboard.bottom, inFold: f.inFold, pass: f.pass }));
    }
  }
  result.externalRequests = external;
  result.pass = Object.values(result.pages).every((p) => p.pass) && external.length === 0;
} catch (e) { result.error = String(e?.stack || e); console.error(e); }
finally {
  chrome.kill("SIGTERM"); srv.kill("SIGTERM"); await sleep(500);
  fs.rmSync(profile, { recursive: true, force: true });
  fs.writeFileSync(path.join(out, "fold.json"), JSON.stringify(result, null, 2) + "\n");
}
console.log("FOLD", result.pass ? "PASS" : "FAIL", "external:", external.length);
process.exit(result.pass ? 0 : 1);
