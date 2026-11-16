#!/usr/bin/env node
/**
 * SEO / GEO audit of the BUILT site (dist/), static HTML + rendered DOM in local headless Chrome.
 * Records per page: h3 count, heading outline, images missing alt, social meta tags, JSON-LD types,
 * lists/tables in the explainer, footer "Last updated", plus /sitemap.xml, /llms.txt, /robots.txt.
 * Also saves viewport + full-page screenshots (1280x800, 390x844) of the 4 locale homes for visual diff.
 * Usage: node scripts/seo-audit.mjs <label>   → selftest/seo-audit-<label>/
 * 127.0.0.1 only (PORT, default 4173; DBG 9334). Server and Chrome are stopped at the end.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const label = process.argv[2] || "run";
const out = path.join(root, "selftest", `seo-audit-${label}`);
fs.mkdirSync(out, { recursive: true });
const PORT = Number(process.env.PORT || 4173);
const DBG = 9334;
const base = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pages = JSON.parse(fs.readFileSync(path.join(root, "pages.json"), "utf8")).map((f) => "/" + f.replace(/index\.html$/, ""));

function staticAudit(html) {
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  const metas = [...html.matchAll(/<meta\s+(?:property|name)="((?:og|twitter):[^"]+)"\s+content="([^"]*)"/g)].map((m) => [m[1], m[2]]);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const content = html.match(/<article class="content">([\s\S]*?)<\/article>/)?.[1] ?? "";
  return {
    title: html.match(/<title>([^<]*)<\/title>/)?.[1] ?? null,
    h1: (html.match(/<h1\b/g) || []).length,
    h2: (html.match(/<h2\b/g) || []).length,
    h3: (html.match(/<h3\b/g) || []).length,
    imgCount: imgs.length,
    imgAltMissing: imgs.filter((i) => !/\balt=/.test(i)).length,
    imgAltEmpty: imgs.filter((i) => /\balt=""/.test(i)).length,
    socialMeta: metas,
    jsonLdTypes: ld.map((o) => o["@type"]),
    jsonLdHasSameAs: JSON.stringify(ld).includes("sameAs"),
    explainerLists: (content.match(/<(ul|ol)\b/g) || []).length,
    explainerTables: (content.match(/<table\b/g) || []).length,
    footerLastUpdated: /class="footer-updated"/.test(html),
    footerAboutLink: /<footer[\s\S]*href="\/about\/"[\s\S]*<\/footer>/.test(html),
    noindex: html.includes('<meta name="robots" content="noindex, nofollow"'),
  };
}

const domExpr = `(() => {
  const imgs = [...document.querySelectorAll('img')];
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
  let skip = false; for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i-1] + 1) skip = true;
  const svgs = [...document.querySelectorAll('svg')];
  const roleImg = [...document.querySelectorAll('[role=img]')];
  return {
    h1: document.querySelectorAll('h1').length,
    h2: document.querySelectorAll('h2').length,
    h3: document.querySelectorAll('h3').length,
    h3Texts: [...document.querySelectorAll('h3')].map(h => h.textContent.trim().slice(0, 60)),
    headingLevels: hs.join(''),
    headingSkip: skip,
    imgCount: imgs.length,
    imgAltMissing: imgs.filter(i => !i.hasAttribute('alt')).length,
    imgAltEmpty: imgs.filter(i => i.getAttribute('alt') === '').length,
    imgs: imgs.map(i => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), ariaHidden: i.getAttribute('aria-hidden') })),
    svgCount: svgs.length,
    svgUnlabelledVisible: svgs.filter(s => s.getAttribute('aria-hidden') !== 'true' && !s.getAttribute('aria-label') && !s.querySelector('title')).length,
    roleImgUnlabelled: roleImg.filter(e => !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).length,
    socialMetaCount: document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]').length,
    faqDetails: document.querySelectorAll('.faq details').length,
  };
})()`;

const srv = spawn(process.execPath, ["scripts/preview.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT) }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => srv.stdout.once("data", r));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "singmatch-audit-"));
const chrome = spawn(process.env.CHROME || "google-chrome", [
  "--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-component-update",
  "--disable-sync", "--disable-domain-reliability", "--hide-scrollbars", `--user-data-dir=${profile}`,
  "--remote-debugging-address=127.0.0.1", `--remote-debugging-port=${DBG}`, "about:blank",
], { stdio: "ignore" });
let ws, id = 0;
const pending = new Map();
const listeners = [];
const requests = [];
const send = (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => { const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
async function nav(url) {
  const loaded = new Promise((r) => listeners.push({ method: "Page.loadEventFired", once: r }));
  await send("Page.navigate", { url });
  await loaded;
  await sleep(700);
}
const result = { label, generated: new Date().toString(), pages: {}, files: {} };
try {
  let targets;
  for (let i = 0; i < 60; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json(); if (targets.some((t) => t.type === "page")) break; } catch { /* starting */ }
    await sleep(200);
  }
  ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); return; }
    if (msg.method === "Network.requestWillBeSent") requests.push({ method: msg.params.request.method, url: msg.params.request.url });
    for (const l of [...listeners]) if (l.method === msg.method) { listeners.splice(listeners.indexOf(l), 1); l.once(msg.params); }
  };
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  for (const p of pages) {
    const file = path.join(root, "dist", p.slice(1), "index.html");
    const st = staticAudit(fs.readFileSync(file, "utf8"));
    await nav(base + p);
    result.pages[p] = { static: st, dom: await evaluate(domExpr) };
  }
  for (const f of ["/sitemap.xml", "/llms.txt", "/robots.txt", "/og-image.png"]) {
    const r = await fetch(base + f);
    const body = Buffer.from(await r.arrayBuffer());
    result.files[f] = { status: r.status, type: r.headers.get("content-type"), bytes: body.length, xRobots: r.headers.get("x-robots-tag"), text: f.endsWith(".png") || r.status !== 200 ? undefined : body.toString("utf8") };
  }
  // screenshots for visual diff (cold load, top of page + full page)
  for (const [w, h, tag] of [[1280, 800, "desktop"], [390, 844, "narrow"]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    for (const l of ["en", "ja", "de", "es"]) {
      await nav(base + (l === "en" ? "/" : `/${l}/`));
      const vp = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(out, `${tag}-${w}x${h}-${l}-fold.png`), Buffer.from(vp.data, "base64"));
      const full = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
      fs.writeFileSync(path.join(out, `${tag}-${w}x${h}-${l}-full.png`), Buffer.from(full.data, "base64"));
    }
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  }
  result.externalRequests = requests.filter((r) => !r.url.startsWith(base) && !r.url.startsWith("data:") && r.url !== "about:blank");
  result.requestCount = requests.length;
} finally {
  try { ws?.close(); } catch { /* noop */ }
  chrome.kill("SIGTERM");
  srv.kill("SIGTERM");
  await sleep(500);
  fs.rmSync(profile, { recursive: true, force: true });
}
fs.writeFileSync(path.join(out, "audit.json"), JSON.stringify(result, null, 2));
const summary = Object.fromEntries(Object.entries(result.pages).map(([p, v]) => [p, {
  title: v.static.title, h3_static: v.static.h3, h3_dom: v.dom.h3, levels: v.dom.headingLevels, skip: v.dom.headingSkip,
  img: v.dom.imgCount, altMissing: v.dom.imgAltMissing, altEmpty: v.dom.imgAltEmpty, svgUnlabelled: v.dom.svgUnlabelledVisible, roleImgUnlabelled: v.dom.roleImgUnlabelled,
  social: v.static.socialMeta.length, ld: v.static.jsonLdTypes.join("+"), sameAs: v.static.jsonLdHasSameAs, lists: v.static.explainerLists, tables: v.static.explainerTables,
  lastUpdated: v.static.footerLastUpdated, aboutInFooter: v.static.footerAboutLink, noindex: v.static.noindex,
}]));
console.log(JSON.stringify({ summary, files: Object.fromEntries(Object.entries(result.files).map(([k, v]) => [k, v.status])), externalRequests: result.externalRequests.length }, null, 1));
