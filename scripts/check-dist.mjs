#!/usr/bin/env node
/**
 * Post-build guard: every built page exists and is indexable (no noindex), robots.txt
 * allows /, sitemap line is present, and closed-gate copy values are absent from the JS bundle.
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
  if (/googletagmanager|google-analytics|gtag\(|clarity\.ms|adsbygoogle|plausible|umami/i.test(html)) {
    fail(`tracking/ads marker found ${p}`);
  }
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

// v7 content checks (do not relax the indexable-page / robots rules above)
const privacyHtml = fs.readFileSync(path.join(dist, "privacy/index.html"), "utf8");
if (!privacyHtml.includes("Operator contact: support@singmatch.app")) fail("privacy page missing Operator contact: support@singmatch.app");
if (privacyHtml.includes("[Pending: operator name and contact details]")) fail("privacy page still has pending-operator placeholder");
const deHtml = fs.readFileSync(path.join(dist, "de/index.html"), "utf8");
if (!deHtml.includes("Cis4") || !deHtml.includes("Cis, Dis, Fis, Gis und Ais")) fail("de page missing approved Cis display names");
if (deHtml.includes("C#4")) fail("de page still has letter-mode C#4");

if (bad) process.exit(1);
console.log(
  `check-dist OK: ${pages.length} pages indexable (no noindex meta), robots Allow: / + Sitemap: https://singmatch.app/sitemap.xml, no X-Robots-Tag noindex, gated copy absent from bundle, sitemap.xml/llms.txt/og-image.png present, all img alt, og:site_name, v7 operator contact + de Cis names`,
);
