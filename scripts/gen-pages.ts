/**
 * Generates one static HTML entry per (shipped locale × page) at the project root,
 * e.g. index.html, privacy/index.html, ja/index.html, ja/privacy/index.html.
 * Run with: npm run gen  (also runs before dev/build).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOCALES, PAGES, outputFile, pageLocales } from "../src/lib/i18n.ts";
import { renderPage } from "../src/lib/render.ts";
import { llmsTxt, sitemapXml } from "../src/lib/sitefiles.ts";
import { SITE } from "../src/lib/config.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function generatedFiles(): string[] {
  const out: string[] = [];
  for (const p of PAGES) for (const l of pageLocales(p)) out.push(outputFile(l.code, p));
  return out;
}

// Authored pages: hand-written HTML that ships in the build but is not a
// renderPage() output (fine-pitch-test/index.html and ja/voice-tuner/index.html,
// content date 2026-12-12). They are registered in pages.json (vite.config.ts
// builds its inputs from it and the audits iterate it) and appended to
// public/sitemap.xml with their own content lastmod; optional `alts` entries
// render the same xhtml:link hreflang block the generated tool pages carry.
// Their folders stay out of the `owned` deletion set above so `npm run gen`
// never deletes the hand-written files.
const AUTHORED_PAGES: {
  file: string;
  url: string;
  lastmod: string;
  alts?: { hreflang: string; href: string }[];
}[] = [
  {
    file: "fine-pitch-test/index.html",
    url: "/fine-pitch-test/",
    lastmod: "2026-12-12",
    alts: [
      { hreflang: "en", href: "/fine-pitch-test/" },
      { hreflang: "x-default", href: "/fine-pitch-test/" },
    ],
  },
  { file: "ja/voice-tuner/index.html", url: "/ja/voice-tuner/", lastmod: "2026-12-12" },
];

function listedFiles(): string[] {
  return [...generatedFiles(), ...AUTHORED_PAGES.map((p) => p.file)];
}

// The en home page is the hub for the authored Japanese guide. The link is
// not part of the i18n copy, so it is stitched into the generated home page
// after renderPage(); the stitch is idempotent (already-stitched is kept).
const HOME_HUB_LINK = `        <li><a href="/ja/voice-tuner/" hreflang="ja" lang="ja">ボイスチューナーとは？（日本語ガイド）</a></li>`;

function stitchHomeHubLink(html: string): string {
  if (html.includes(`href="/ja/voice-tuner/"`)) return html;
  const lastToolItem = `        <li><a href="/interval-ear-training/">Identify intervals</a></li>`;
  return html.includes(lastToolItem) ? html.replace(lastToolItem, `${lastToolItem}\n${HOME_HUB_LINK}`) : html;
}

// Same idempotent stitch for the authored fine pitch test landing page: the
// home page must keep a visible link to /fine-pitch-test/ even if the
// renderer's tool list or the i18n copy changes underneath it.
const HOME_FINE_PITCH_LINK = `        <li><a href="/fine-pitch-test/">Fine pitch test: how in tune are you?</a></li>`;

function stitchHomeFinePitchLink(html: string): string {
  if (html.includes(`href="/fine-pitch-test/"`)) return html;
  const lastToolItem = `        <li><a href="/interval-ear-training/">Identify intervals</a></li>`;
  return html.includes(lastToolItem) ? html.replace(lastToolItem, `${lastToolItem}\n${HOME_FINE_PITCH_LINK}`) : html;
}

// Same idempotent stitch for the pitch shifter tool page: the home page tools
// section must keep a link to /pitch-shifter/ anchored exactly "pitch shifter"
// even if the renderer's tool list or the i18n copy changes underneath it. The
// guard matches the exact list item rather than the href, because the header
// menu and the footer already link /pitch-shifter/ elsewhere on the page.
const HOME_PITCH_SHIFTER_LINK = `        <li><a href="/pitch-shifter/">pitch shifter</a></li>`;

function stitchHomePitchShifterLink(html: string): string {
  if (html.includes(HOME_PITCH_SHIFTER_LINK)) return html;
  const lastToolItem = `        <li><a href="/interval-ear-training/">Identify intervals</a></li>`;
  return html.includes(lastToolItem) ? html.replace(lastToolItem, `${lastToolItem}\n${HOME_PITCH_SHIFTER_LINK}`) : html;
}

const HOME_VOCAL_RANGE_LINK = `        <li><a href="/vocal-range-test/">Vocal range test</a></li>`;

function stitchHomeVocalRangeLink(html: string): string {
  if (html.includes(HOME_VOCAL_RANGE_LINK)) return html;
  const lastToolItem = `        <li><a href="/interval-ear-training/">Identify intervals</a></li>`;
  return html.includes(lastToolItem) ? html.replace(lastToolItem, `${lastToolItem}\n${HOME_VOCAL_RANGE_LINK}`) : html;
}

// Growth strategies 2026-12-14 (strat-2026-12-14-c4bcbe5c / strat-2026-12-14-54af5b0c):
// the en home body must carry in-content links to /pitch-detector (anchor "pitch detector")
// and /reverse-audio (anchor "reverse audio"); both words otherwise appear on the home page
// only in the header menu and footer, which are navigation, not body copy. One appended
// sentence in the existing howTo paragraph carries both anchors. Idempotent like the
// stitches above; locale homes have no matching paragraph and stay untouched.
const HOME_BODY_LINKS_SENTENCE =
  ` You can also identify the pitch of an audio file with the <a href="/pitch-detector">pitch detector</a>, or play a sound backwards with <a href="/reverse-audio">reverse audio</a>.`;

function stitchHomeBodyLinks(html: string): string {
  if (html.includes(`<a href="/pitch-detector">pitch detector</a>`)) return html;
  const paragraph = `<p>The voice tuner works right on this page, and no account is needed.</p>`;
  if (!html.includes(paragraph)) return html;
  return html.replace(paragraph, `<p>The voice tuner works right on this page, and no account is needed.${HOME_BODY_LINKS_SENTENCE}</p>`);
}

// strat-2026-12-14-54af5b0c: /pitch-detector/ mentions Reverse Audio once in body copy
// ("What this page is not") without a link. Turn that mention into the required body link
// anchored exactly "reverse audio". Idempotent; other pages have no matching list item.
function stitchPitchDetectorReverseLink(html: string): string {
  if (html.includes(`<a href="/reverse-audio">reverse audio</a>`)) return html;
  const item = `<li>Play a sound backwards. That is Reverse Audio.</li>`;
  if (!html.includes(item)) return html;
  return html.replace(item, `<li>Play a sound backwards. That is <a href="/reverse-audio">reverse audio</a>.</li>`);
}

// strat-2026-12-15-54af5b0c: /pitch-shifter/ mentions Reverse Audio once in body copy
// ("What this page is not") without a link. Turn that mention into the required body link
// anchored exactly "reverse audio". Idempotent; matches the static pitch-shifter/index.html change.
function stitchPitchShifterReverseLink(html: string): string {
  if (html.includes(`<a href="/reverse-audio">reverse audio</a>`)) return html;
  const item = `<li>Play a sound backwards. That is Reverse Audio.</li>`;
  if (!html.includes(item)) return html;
  return html.replace(item, `<li>Play a sound backwards. That is <a href="/reverse-audio">reverse audio</a>.</li>`);
}

function sitemapWithAuthoredPages(): string {
  const authored = AUTHORED_PAGES.map((p) => {
    const alts = (p.alts ?? [])
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${SITE.origin}${a.href}"/>`)
      .join("\n");
    const altBlock = alts ? `\n${alts}` : "";
    return `  <url>\n    <loc>${SITE.origin}${p.url}</loc>\n    <lastmod>${p.lastmod}</lastmod>${altBlock}\n  </url>\n`;
  }).join("");
  return sitemapXml().replace("</urlset>", `${authored}</urlset>`);
}

// Remove previously generated locale/page folders (only ones we own).
const owned = new Set<string>([
  "about",
  "privacy",
  "terms",
  "licenses",
  "perfect-pitch-test",
  "interval-ear-training",
  "reverse-audio",
  "guess-the-word",
  "reverse-challenges",
  "pitch-detector",
  "pitch-shifter",
  "vocal-range-test",
  // Removed from this round. Kept here so a leftover folder is deleted and not regenerated.
  "guess-the-song",
  ...LOCALES.map((l) => l.code),
]);
// Locale folders that also hold hand-written pages keep those subfolders;
// only their generated entries are removed.
const preservedUnderLocale = new Set<string>(["ja/voice-tuner"]);
for (const name of owned) {
  const dir = path.join(root, name);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue;
  if ([...preservedUnderLocale].some((p) => p.startsWith(`${name}/`))) {
    for (const entry of fs.readdirSync(dir)) {
      if (preservedUnderLocale.has(`${name}/${entry}`)) continue;
      fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
    }
    continue;
  }
  fs.rmSync(dir, { recursive: true });
}

for (const p of PAGES) {
  for (const l of pageLocales(p)) {
    const rel = outputFile(l.code, p);
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const raw = renderPage(l.code, p);
    const html =
      rel === "index.html"
        ? stitchHomeBodyLinks(stitchHomeVocalRangeLink(stitchHomePitchShifterLink(stitchHomeFinePitchLink(stitchHomeHubLink(raw)))))
        : rel === "pitch-detector/index.html"
          ? stitchPitchDetectorReverseLink(raw)
          : rel === "pitch-shifter/index.html"
            ? stitchPitchShifterReverseLink(raw)
            : raw;
    fs.writeFileSync(full, html);
  }
}
fs.writeFileSync(path.join(root, "pages.json"), JSON.stringify(listedFiles(), null, 2) + "\n");
// v4 GEO: site files generated from the copy JSON (copied to dist/ by Vite from public/).
// public/sitemap.xml also lists the authored pages, each with its own content lastmod.
fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemapWithAuthoredPages());
fs.writeFileSync(path.join(root, "public", "llms.txt"), llmsTxt());
console.log(`generated ${generatedFiles().length} pages (${AUTHORED_PAGES.length} authored) + public/sitemap.xml + public/llms.txt`);
