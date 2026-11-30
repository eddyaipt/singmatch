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

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function generatedFiles(): string[] {
  const out: string[] = [];
  for (const p of PAGES) for (const l of pageLocales(p)) out.push(outputFile(l.code, p));
  return out;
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
  // Removed from this round. Kept here so a leftover folder is deleted and not regenerated.
  "guess-the-song",
  ...LOCALES.map((l) => l.code),
]);
for (const name of owned) {
  const dir = path.join(root, name);
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) fs.rmSync(dir, { recursive: true });
}

for (const p of PAGES) {
  for (const l of pageLocales(p)) {
    const rel = outputFile(l.code, p);
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, renderPage(l.code, p));
  }
}
fs.writeFileSync(path.join(root, "pages.json"), JSON.stringify(generatedFiles(), null, 2) + "\n");
// v4 GEO: site files generated from the copy JSON (copied to dist/ by Vite from public/).
fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemapXml());
fs.writeFileSync(path.join(root, "public", "llms.txt"), llmsTxt());
console.log(`generated ${generatedFiles().length} pages + public/sitemap.xml + public/llms.txt`);
