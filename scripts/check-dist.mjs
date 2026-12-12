#!/usr/bin/env node
/**
 * Post-build guard: every built page exists and is indexable (no noindex), robots.txt
 * allows /, sitemap line is present, and closed-gate copy values are absent from the JS bundle.
 * The owner's analytics tags (lib/site-config.json → analyticsTags) are allowed exactly one
 * footprint per page: the CSP meta that allows their vendor hosts. Tracking/ads markers
 * outside that meta, or a second clarity.ms reference, still fail the build.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const pages = JSON.parse(fs.readFileSync(path.join(root, "pages.json"), "utf8"));
const GATED_KEYS = [
  "chip.noUpload",
  "body.h2.privacy",
  "glance.inputValue",
  "faqGated.f1.q",
  "faqGated.f1.a",
  "bodyGated.privacy.p1",
  "faqGated.f4.q",
  "faqGated.f4.a",
  "bodyGated.scoring.rule",
];
let bad = 0;
function fail(msg) {
  console.error(msg);
  bad++;
}

for (const p of pages) {
  const f = path.join(dist, p);
  if (!fs.existsSync(f)) {
    fail(`missing ${p}`);
    continue;
  }
  const html = fs.readFileSync(f, "utf8");
  const robotsMetas = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi) ?? [];
  for (const tag of robotsMetas) {
    if (/noindex/i.test(tag)) fail(`noindex robots meta in ${p}`);
  }
  if (/no ads|ad-free|ad free|広告なし|広告ゼロ|werbefrei|ohne werbung|keine werbung|sin anuncios|sin publicidad/i.test(html)) {
    fail(`banned 'no ads' wording ${p}`);
  }
  // The owner's analytics tags (lib/site-config.json → analyticsTags) leave exactly one
  // footprint per built page: the CSP meta allowing their vendor hosts (render.ts headTags on
  // generated pages; the vite singmatch-analytics-html plugin on ja/voice-tuner). Strip that
  // meta before the marker checks: tracking/ads markers anywhere else, or a second clarity.ms
  // reference, still fail the build.
  const cspMeta = html.match(/<meta\b[^>]*\bhttp-equiv=["']Content-Security-Policy["'][^>]*>/i)?.[0] ?? "";
  const htmlWithoutCsp = cspMeta ? html.replace(cspMeta, "") : html;
  if (/googletagmanager|google-analytics|gtag\(|adsbygoogle|plausible|umami/i.test(htmlWithoutCsp)) {
    fail(`tracking/ads marker found ${p}`);
  }
  const clarityHits = htmlWithoutCsp.match(/clarity\.ms/g) ?? [];
  if (clarityHits.length !== 1) fail(`expected exactly one clarity.ms reference in ${p}, found ${clarityHits.length}`);
  const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
  if (!head.includes('t.src="https://www.clarity.ms/tag/"+i;')) fail(`official Clarity loader missing ${p}`);
  if (!head.includes('y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);')) fail(`official Clarity insert missing ${p}`);
  if (!head.includes('})(window, document, "clarity", "script", "zkq2w4lj43");')) fail(`Clarity project id zkq2w4lj43 missing ${p}`);
}

const robots = fs.readFileSync(path.join(dist, "robots.txt"), "utf8");
if (/Disallow:\s*\//i.test(robots)) fail("robots.txt has Disallow: /");
if (!/^User-agent:\s*\*\s*$/m.test(robots) || !/^Allow:\s*\/\s*$/m.test(robots)) {
  fail("robots.txt does not allow /");
}
if (!/^Sitemap: https:\/\/singmatch\.app\/sitemap\.xml$/m.test(robots)) {
  fail("robots.txt Sitemap line missing or wrong");
}

const headersFile = path.join(dist, "_headers");
if (fs.existsSync(headersFile)) {
  const headers = fs.readFileSync(headersFile, "utf8");
  if (/X-Robots-Tag\s*:.*noindex/i.test(headers)) fail("dist/_headers sets X-Robots-Tag noindex");
}

for (const f of ["sitemap.xml", "llms.txt", "og-image.png"]) {
  if (!fs.existsSync(path.join(dist, f))) fail(`missing ${f}`);
}

for (const p of pages) {
  const html = fs.readFileSync(path.join(dist, p), "utf8");
  if (/<img\b(?![^>]*\balt="[^"]+")[^>]*>/.test(html)) fail(`img without non-empty alt ${p}`);
  if (!html.includes('<meta property="og:site_name" content="SingMatch" />')) fail(`og:site_name missing ${p}`);
}

if (fs.existsSync(path.join(dist, "voice-tuner"))) fail("/voice-tuner/ must not be built (PRD §2.3)");

const previewOnly = ["en", "ja", "de", "es"].map((loc) => JSON.parse(fs.readFileSync(path.join(root, "i18n-copy", `${loc}.json`), "utf8")).footerPreview);
const llms = fs.readFileSync(path.join(dist, "llms.txt"), "utf8");
for (const pth of pages) {
  const html = fs.readFileSync(path.join(dist, pth), "utf8");
  for (const v of previewOnly) if (v && html.includes(v)) fail(`footerPreview shipped in ${pth}`);
}
for (const v of previewOnly) if (v && llms.includes(v)) fail("footerPreview shipped in llms.txt");

const assetsDir = path.join(dist, "assets");
const jsFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).filter((n) => n.endsWith(".js")) : [];
if (!jsFiles.length) fail("no dist/assets/*.js to check for gated copy");
const bundle = jsFiles.map((n) => fs.readFileSync(path.join(assetsDir, n), "utf8")).join("\n");
for (const loc of ["en", "ja", "de", "es"]) {
  const copy = JSON.parse(fs.readFileSync(path.join(root, "i18n-copy", `${loc}.json`), "utf8"));
  for (const k of GATED_KEYS) {
    const value = copy[k];
    if (typeof value === "string" && value && bundle.includes(value)) {
      fail(`gated value leaked into JS bundle: ${loc} ${k}`);
    }
  }
}

// Retired legal placeholders must not return in HTML, llms.txt, or the JS bundle.
const bannedPublic = [
  "Private preview — not published and not indexed.",
  "Private preview — not published, not indexed.",
  "Vista previa privada: no publicada ni indexada.",
  "非公開プレビュー：公開されておらず、検索エンジンにも登録されていません。",
  "Private Vorschau – nicht veröffentlicht und nicht indexiert.",
  "Private Vorschau - nicht veröffentlicht und nicht indexiert.",
  "[Pending] The terms of use have not been written yet.",
  "[Pending] More details will be added here before launch.",
  "has not been reviewed by a lawyer",
  "This text has not been reviewed by a lawyer.",
  "[Pending: operator name and contact details]",
  "待填占位",
  "placeholder in a private preview",
  "This preview sets no cookies",
  "loads no analytics",
  "not yet set",
  "A statutory name",
  "not stated on this page",
  "the operator of this website",
];
function scanBanned(label, text) {
  for (const phrase of bannedPublic) if (text.includes(phrase)) fail(`banned public string in ${label}: ${phrase}`);
}
for (const pth of pages) scanBanned(pth, fs.readFileSync(path.join(dist, pth), "utf8"));
scanBanned("llms.txt", llms);
scanBanned("js bundle", bundle);
if (fs.existsSync(path.join(dist, "assets"))) {
  for (const name of fs.readdirSync(path.join(dist, "assets")).filter((n) => n.endsWith(".css"))) {
    scanBanned(name, fs.readFileSync(path.join(dist, "assets", name), "utf8"));
  }
}

const termsHtml = fs.readFileSync(path.join(dist, "terms/index.html"), "utf8");
const privacyHtml = fs.readFileSync(path.join(dist, "privacy/index.html"), "utf8");
for (const h of ["1. About these terms", "2. Using the tools", "8. Changes and contact"]) {
  if (!termsHtml.includes(`<h2>${h}</h2>`)) fail(`terms missing heading ${h}`);
}
for (const h of ["1. Who is responsible", "2. Microphone access and audio", "5. Cookies, local storage and analytics"]) {
  if (!privacyHtml.includes(`<h2>${h}</h2>`)) fail(`privacy missing heading ${h}`);
}
if (!privacyHtml.includes("In the current client source, that Stop does not stop the microphone stream.")) {
  fail("privacy missing Stop versus End test distinction");
}
if (!privacyHtml.includes("End test does stop it")) fail("privacy missing End test stop path");
const termsDate = '<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>';
const privacyDate = '<p>Last updated: <time datetime="2026-11-28">2026-11-28</time>.</p>';
const operatingName = "This website is individually operated under the name singmatch";
if (!termsHtml.includes(termsDate)) fail("terms last-updated date is not 2026-11-22");
if (termsHtml.includes("2026-11-28") || termsHtml.includes("Microsoft Clarity")) fail("terms text or date changed");
if (!privacyHtml.includes(privacyDate)) fail("privacy last-updated date is not 2026-11-28");
if (privacyHtml.includes(termsDate)) fail("privacy notice still uses the terms date");
const privacyMain = privacyHtml.slice(privacyHtml.indexOf("<main"));
if (privacyMain.includes("zkq2w4lj43")) fail("Clarity project id leaked into the privacy notice");
if (privacyMain.includes("do not include a third-party analytics product")) fail("privacy still says there is no third-party analytics");
if (privacyMain.includes("analytics has the value none")) fail("privacy still treats analytics none as no analytics");
if (!privacyMain.includes("This website uses Microsoft Clarity, a third-party user-behavior analytics service provided by Microsoft")) {
  fail("privacy missing the Clarity description");
}
if (privacyHtml.includes("REVIEW WRAPPER") || privacyHtml.includes("By using our site")) fail("privacy ships review wrapper or agreement-by-browsing wording");
if (!termsHtml.includes(operatingName) || !privacyHtml.includes(operatingName)) fail("legal pages missing individual operator name singmatch");
if (termsHtml.includes("## ") || privacyHtml.includes("## ")) fail("raw markdown heading leaked into legal HTML");

// v7 content checks (do not relax the indexable-page / robots rules above)
if (!privacyHtml.includes("Operator contact: support@singmatch.app")) fail("privacy page missing Operator contact: support@singmatch.app");
if (privacyHtml.includes("[Pending: operator name and contact details]")) fail("privacy page still has pending-operator placeholder");
const deHtml = fs.readFileSync(path.join(dist, "de/index.html"), "utf8");
if (!deHtml.includes("Cis4") || !deHtml.includes("Cis, Dis, Fis, Gis und Ais")) fail("de page missing approved Cis display names");
if (deHtml.includes("C#4")) fail("de page still has letter-mode C#4");

const ico = fs.readFileSync(path.join(dist, "favicon.ico"));
if (ico.length < 22 || ico[0] !== 0 || ico[1] !== 0 || ico[2] !== 1 || ico[3] !== 0) fail("dist/favicon.ico is not an ICO");
if (ico.subarray(0, 15).includes(0x3c)) fail("dist/favicon.ico looks like HTML");
const png = fs.readFileSync(path.join(dist, "favicon-192.png"));
if (png.subarray(0, 8).toString("binary") !== "\x89PNG\r\n\x1a\n") fail("dist/favicon-192.png is not a PNG");
const pngW = png.readUInt32BE(16);
const pngH = png.readUInt32BE(20);
if (pngW !== 192 || pngH !== 192) fail(`favicon-192.png is ${pngW}x${pngH}, expected 192x192`);
const svg = fs.readFileSync(path.join(dist, "favicon.svg"), "utf8");
if (!svg.includes('fill="#16324f"') || !svg.includes('stroke="#ffb86b"')) fail("favicon.svg waveform mark changed");
if (!svg.includes('d="M5 16c4-9 7-9 11 0s7 9 11 0"')) fail("favicon.svg waveform is not centered on y=16");
if (svg.includes("M5 20c")) fail("favicon.svg waveform baseline is still y=20");
const iconLinks = [
  '<link rel="icon" href="/favicon.ico" sizes="48x48 192x192" />',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
  '<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192" />',
];
for (const p of ["index.html", "ja/index.html", "de/index.html", "es/index.html"]) {
  const html = fs.readFileSync(path.join(dist, p), "utf8");
  for (const link of iconLinks) if (!html.includes(link)) fail(`${p} missing ${link}`);
}

if (bad) process.exit(1);
console.log(
  `check-dist OK: ${pages.length} pages indexable (no noindex meta), robots Allow: / + Sitemap: https://singmatch.app/sitemap.xml, no X-Robots-Tag noindex, analytics only via the analytics CSP meta + one official Clarity snippet, gated copy absent from bundle, sitemap.xml/llms.txt/og-image.png present, all img alt, og:site_name, v7 operator contact + de Cis names`,
);
