#!/usr/bin/env node
/**
 * Self-test with a locally installed headless Chrome (no browser download), via raw CDP.
 *  - Fake microphone: --use-fake-device-for-media-stream --use-fake-ui-for-media-stream
 *  - Captures EVERY network request (Network domain) during a Live practice session and a
 *    1-round Match test, and checks nothing leaves 127.0.0.1 and nothing is sent after page load.
 *  - Exercises the denied path with Browser.setPermission(audioCapture: denied).
 *  - Saves screenshots (1280x800, 390x844) into selftest/.
 * Everything binds to 127.0.0.1; the preview server and Chrome are stopped at the end.
 * Usage: npm run build && node scripts/netcheck.mjs   (CHROME=/path/to/chrome to override)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// v5: SELFTEST_OUT=selftest/v5 keeps each run's logs/screenshots in its own folder (default: selftest/).
const out = process.env.SELFTEST_OUT ? path.resolve(root, process.env.SELFTEST_OUT) : path.join(root, "selftest");
fs.mkdirSync(out, { recursive: true });
const PORT = 4173;
const DBG = 9333;
const base = `http://127.0.0.1:${PORT}`;
const chromeBin = process.env.CHROME || "google-chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const srv = spawn(process.execPath, ["scripts/preview.mjs"], { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => srv.stdout.once("data", r));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "singmatch-chrome-"));
// Fake mic input: a steady sine at C4 + 20 cents (≈264.66 Hz), written as a temp WAV (deleted at the end).
const TONE_HZ = 261.6256 * Math.pow(2, 20 / 1200);
const wav = path.join(profile, "tone.wav");
{
  const sr = 48000;
  const n = sr * 30;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(0.3 * 32767 * Math.sin((2 * Math.PI * TONE_HZ * i) / sr)), 44 + i * 2);
  fs.writeFileSync(wav, buf);
}
const log = { started: new Date().toString(), chrome: "", fakeMicInputHz: Number(TONE_HZ.toFixed(2)), steps: [], requests: [], websockets: [], verdict: {} };
let ws;
let id = 0;
const pending = new Map();
const listeners = [];
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, { resolve, reject });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
}
async function evaluate(expr) {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
}
async function shot(name, w, h) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await sleep(400);
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(out, name), Buffer.from(r.data, "base64"));
  log.steps.push({ screenshot: name, w, h });
}
async function nav(url) {
  const loaded = new Promise((r) => listeners.push({ method: "Page.loadEventFired", once: r }));
  await send("Page.navigate", { url });
  await loaded;
  await sleep(500);
}
const step = (name, data) => {
  log.steps.push({ step: name, ...data });
  console.log(name, JSON.stringify(data));
};
let phase = "load";

let chrome;
function launchChrome(denyMode) {
  const flags = [
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-sync",
    "--metrics-recording-only",
    "--disable-domain-reliability",
    `--user-data-dir=${path.join(profile, denyMode ? "deny" : "allow")}`,
    "--remote-debugging-address=127.0.0.1",
    `--remote-debugging-port=${DBG}`,
    "--use-fake-device-for-media-stream",
    `--use-file-for-fake-audio-capture=${wav}`,
    "--autoplay-policy=no-user-gesture-required",
  ];
  // allow run: auto-accept the permission prompt; deny run: auto-deny it (P-E1 / T5 path)
  flags.push(denyMode ? "--deny-permission-prompts" : "--use-fake-ui-for-media-stream");
  flags.push("about:blank");
  chrome = spawn(chromeBin, flags, { stdio: ["ignore", "ignore", "ignore"] });
}

async function connect() {
  let targets;
  for (let i = 0; i < 60; i++) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json();
      if (targets.some((t) => t.type === "page")) break;
    } catch {
      /* not up yet */
    }
    await sleep(200);
  }
  log.chrome = (await (await fetch(`http://127.0.0.1:${DBG}/json/version`)).json()).Browser;
  const page = targets.find((t) => t.type === "page");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = onMessage;
  await send("Network.enable");
  await send("Page.enable");
  await send("Runtime.enable");
}

async function closeChrome() {
  try {
    ws?.close();
  } catch {
    /* noop */
  }
  if (chrome && chrome.exitCode === null) {
    const exited = new Promise((r) => chrome.once("exit", r));
    chrome.kill("SIGTERM");
    await Promise.race([exited, sleep(3000)]);
  }
}

function onMessage(m) {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
      return;
    }
    if (msg.method === "Network.requestWillBeSent") {
      const r = msg.params.request;
      log.requests.push({ phase, method: r.method, url: r.url, type: msg.params.type, hasPostData: !!r.hasPostData || !!r.postData });
    }
    if (msg.method === "Network.webSocketCreated") log.websockets.push({ phase, url: msg.params.url });
    for (const l of [...listeners]) if (l.method === msg.method) {
      listeners.splice(listeners.indexOf(l), 1);
      l.once(msg.params);
    }
  }



try {
  launchChrome(false);
  await connect();

  // ---- desktop + narrow screenshots of initial state ----
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await nav(base + "/");
  await shot("desktop-1280x800-en-initial.png", 1280, 800);
  const foldExpr = `(() => {
    const box = (el) => { const r = el.getBoundingClientRect(); return { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), height: +r.height.toFixed(1) }; };
    const lines = (el) => { const cs = getComputedStyle(el); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) || 20; return Math.round(el.getBoundingClientRect().height / lh); };
    const h1 = document.querySelector('h1');
    const sub = document.querySelector('.hero-sub');
    const btn = document.querySelector('#panel-practice .btn-primary');
    const kb = document.querySelector('.kb');
    const header = document.querySelector('.site-header');
    const skip = document.querySelector('.skip');
    const lang = document.querySelector('.lang-switch');
    const vh = innerHeight;
    const hb = header.getBoundingClientRect().bottom;
    return {
      header: box(header),
      skipZ: getComputedStyle(skip).zIndex,
      langSummary: lang?.querySelector('summary')?.textContent?.trim() ?? null,
      langLinks: [...(lang?.querySelectorAll('a') ?? [])].map(a => a.getAttribute('hreflang') + ':' + a.getAttribute('href')),
      h1: box(h1),
      sub: box(sub),
      h1Lines: lines(h1),
      subLines: lines(sub),
      headingLines: lines(h1) + lines(sub),
      mainButton: box(btn),
      keyboard: box(kb),
      viewport: { w: innerWidth, h: vh },
      inFold: {
        h1: h1.getBoundingClientRect().top >= hb - 1 && h1.getBoundingClientRect().bottom <= vh,
        button: btn.getBoundingClientRect().top >= hb - 1 && btn.getBoundingClientRect().bottom <= vh,
        keyboard: kb.getBoundingClientRect().top >= hb - 1 && kb.getBoundingClientRect().bottom <= vh,
      }
    };
  })()`;
  const fold = await evaluate(foldExpr);
  step("AC-F1 fold check 1280x800", fold);
  fs.writeFileSync(path.join(out, "fold-1280x800.json"), JSON.stringify(fold, null, 2));
  await evaluate(`window.scrollTo(0, 1400)`);
  await shot("desktop-1280x800-en-scrolled-sticky.png", 1280, 800);
  const sticky = await evaluate(`(() => { const h = document.querySelector('.site-header').getBoundingClientRect(); return { headerTop: +h.top.toFixed(1), headerBottom: +h.bottom.toFixed(1), stuck: h.top === 0, scrollY }; })()`);
  step("sticky header after scroll", sticky);
  await evaluate(`window.scrollTo(0, 0)`);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await nav(base + "/");
  await shot("narrow-390x844-en-initial.png", 390, 844);
  const rows = await evaluate(`(() => [...document.querySelectorAll('.kb-row')].map(r => [...r.querySelectorAll('.key-white')].map(k => k.getAttribute('aria-label').split(',')[0])).map(a => a[0] + '–' + a[a.length-1]))()`);
  const mobFold = await evaluate(`(() => {
    const btn = document.querySelector('#panel-practice .btn-primary').getBoundingClientRect();
    const header = document.querySelector('.site-header').getBoundingClientRect();
    const h1 = document.querySelector('h1').getBoundingClientRect();
    return { headerBottom: +header.bottom.toFixed(1), h1Top: +h1.top.toFixed(1), h1Bottom: +h1.bottom.toFixed(1), mainButtonTop: +btn.top.toFixed(1), mainButtonBottom: +btn.bottom.toFixed(1), viewport: innerHeight, buttonInFold: btn.top >= header.bottom - 1 && btn.bottom <= innerHeight };
  })()`);
  step("narrow keyboard rows (390px)", { rows, ...mobFold });
  fs.writeFileSync(path.join(out, "fold-390x844.json"), JSON.stringify({ rows, ...mobFold }, null, 2));
  await evaluate(`window.scrollTo(0, document.querySelector('.kb').getBoundingClientRect().top + scrollY - 20)`);
  const r2 = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(out, "narrow-390x844-en-keyboard-rows.png"), Buffer.from(r2.data, "base64"));
  for (const l of ["ja", "de", "es"]) {
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await nav(`${base}/${l}/`);
    await shot(`desktop-1280x800-${l}-initial.png`, 1280, 800);
  }

  // ---- live practice with fake mic ----
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await nav(base + "/");
  const reqsAtLoad = log.requests.length;
  phase = "practice";
  await evaluate(`document.querySelector('#panel-practice .btn-primary').click()`);
  await sleep(5000);
  const live = await evaluate(`({ button: document.querySelector('#panel-practice .btn-primary').textContent, note: document.querySelector('.ro-note').textContent, hz: document.querySelector('.ro-hz').textContent, cents: document.querySelector('.ro-cents').textContent, status: document.querySelector('.ro-status').textContent, summary: document.querySelector('.ro-summary').textContent, liveKey: document.querySelector('.key.live')?.getAttribute('aria-label') ?? null, suspendedNoticeVisible: getComputedStyle(document.querySelector('.notice-btn')).display !== 'none', banner: document.querySelector('.banner').hidden ? null : document.querySelector('.banner').textContent, events: window.__singmatchEvents().map(e => e.name + (e.params.result ? ':' + e.params.result : '') + (e.params.processing_off ? ':' + e.params.processing_off : '')) })`);
  step("practice after 5 s with fake mic", live);
  await shot("desktop-1280x800-en-practice-live.png", 1280, 800);
  await evaluate(`[...document.querySelectorAll('.seg')][1].click()`);
  await sleep(2500);
  await shot("desktop-1280x800-en-pitch-line.png", 1280, 800);
  await evaluate(`document.querySelector('#panel-practice .btn-primary').click()`);
  await sleep(300);
  const stopped = await evaluate(`({ button: document.querySelector('#panel-practice .btn-primary').textContent, status: document.querySelector('.ro-status').textContent })`);
  step("practice stopped", stopped);

  // ---- match test (1 round) ----
  phase = "match-test";
  await evaluate(`document.querySelector('#tab-test').click(); const r = document.querySelector('#rounds'); r.value = '1'; r.dispatchEvent(new Event('change')); [...document.querySelectorAll('#panel-test .btn-primary')][0].click()`);
  await sleep(300);
  const t1 = await evaluate(`({ progress: document.querySelector('.progress').textContent, status: document.querySelector('.test-status').textContent })`);
  step("test T1 playing", t1);
  await shot("desktop-1280x800-en-test-playing.png", 1280, 800);
  await sleep(1200);
  const t2 = await evaluate(`({ status: document.querySelector('.test-status').textContent, target: document.querySelector('.target-note').textContent, record: document.querySelector('.btn-record').textContent })`);
  step("test T2 awaiting", t2);
  await evaluate(`document.querySelector('.btn-record').click()`);
  await sleep(2500);
  const t3 = await evaluate(`({ status: document.querySelector('.test-status').textContent, record: document.querySelector('.btn-record').textContent, liveTake: document.querySelector('.run .hint').textContent })`);
  step("test T3 recording", t3);
  await evaluate(`document.querySelector('.btn-record').click()`);
  await sleep(200);
  const t4 = await evaluate(`({ feedback: document.querySelector('.feedback').textContent })`);
  step("test T4 feedback", t4);
  await sleep(1700);
  const t6 = await evaluate(`({ done: !document.querySelector('.done').hidden, score: document.querySelector('.score').textContent, rows: [...document.querySelectorAll('.done-table tbody tr')].map(r => r.textContent) })`);
  step("test T6 done", t6);
  await shot("desktop-1280x800-en-test-done.png", 1280, 800);

  // ---- denied path ----
  phase = "denied";
  await closeChrome();
  launchChrome(true);
  await connect();
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await nav(base + "/");
  await evaluate(`document.querySelector('#panel-practice .btn-primary').click()`);
  await sleep(1000);
  const denied = await evaluate(`({ banner: document.querySelector('.banner').hidden ? null : document.querySelector('.banner').textContent, button: document.querySelector('#panel-practice .btn-primary').textContent, disabled: document.querySelector('#panel-practice .btn-primary').disabled })`);
  step("P-E1 denied", denied);
  await shot("desktop-1280x800-en-denied.png", 1280, 800);
  await evaluate(`document.querySelector('#tab-test').click(); const r = document.querySelector('#rounds'); r.value = '1'; r.dispatchEvent(new Event('change')); [...document.querySelectorAll('#panel-test .btn-primary')][0].click()`);
  await sleep(1500);
  await evaluate(`document.querySelector('.btn-record').click()`);
  await sleep(1000);
  const t5 = await evaluate(`({ micRequired: !document.querySelector('.run .hint-warn').hidden, text: document.querySelector('.run .hint-warn').textContent, status: document.querySelector('.test-status').textContent, bannerStillShown: !document.querySelector('.banner').hidden })`);
  step("T5 mic required (denied)", t5);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(300);
  await evaluate(`window.scrollTo(0,0)`);
  await shot("narrow-390x844-en-test-mic-required.png", 390, 844);

  // ---- verdict ----
  // Browser-initiated favicon fetches (GET, no body, same origin) are not app traffic.
  const afterLoad = log.requests.slice(reqsAtLoad).filter((r) => !/\/favicon(?:-192)?\.(?:svg|ico|png)(?:$|\?)/.test(r.url));
  const external = log.requests.filter((r) => !r.url.startsWith(base) && !r.url.startsWith("data:") && !r.url.startsWith("about:"));
  const nonGet = log.requests.filter((r) => r.method !== "GET" || r.hasPostData);
  log.verdict = {
    totalRequests: log.requests.length,
    requestsDuringPracticeAndTestList: afterLoad.filter((r) => r.phase === "practice" || r.phase === "match-test").map((r) => r.url),
    requestsDuringPracticeAndTest: afterLoad.filter((r) => r.phase === "practice" || r.phase === "match-test").length,
    externalRequests: external.length,
    nonGetOrBodyRequests: nonGet.length,
    websockets: log.websockets.length,
    pass: external.length === 0 && nonGet.length === 0 && log.websockets.length === 0 && afterLoad.filter((r) => r.phase === "practice" || r.phase === "match-test").length === 0,
  };
  console.log("VERDICT", JSON.stringify(log.verdict));
} catch (e) {
  log.error = String(e?.stack || e);
  console.error(e);
} finally {
  await closeChrome();
  srv.kill("SIGTERM");
  await sleep(500);
  fs.rmSync(profile, { recursive: true, force: true });
  fs.writeFileSync(path.join(out, "netcheck-log.json"), JSON.stringify(log, null, 2) + "\n");
}
process.exit(log.verdict.pass ? 0 : 1);
