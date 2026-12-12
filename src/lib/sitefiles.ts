/**
 * Build-time site files (v4, GEO): sitemap.xml and llms.txt, generated from the copy JSON by
 * scripts/gen-pages.ts into public/. Updated copy JSON flows in without code changes.
 * Site origin (D2, confirmed 2026-11-16): SITE.origin = https://singmatch.app.
 * 阁主 confirmed launch on 2026-11-16 in 剑主's chat; these v6 files were then updated in place
 * (no v7 folder, per 阁主). robots.txt allows crawling and lists the sitemap; this module does not generate robots.txt.
 */
import { SITE } from "./config.ts";
import { absoluteUrl, alternates, localePath, PAGES, pageLocales, shippedLocales, type PageId } from "./i18n.ts";
import { getStrings } from "../strings/index.ts";
import { contentDate, esc, listeningCopy, pageTitle, toolCopy, visibleSections } from "./render.ts";

function urlEntry(page: PageId, code: string): string {
  const alts = alternates(page)
    .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}"/>`)
    .join("\n");
  return `  <url>\n    <loc>${esc(absoluteUrl(localePath(code, page)))}</loc>\n    <lastmod>${contentDate(page)}</lastmod>\n${alts}\n  </url>`;
}

/** Sitemap: 4 locale homes, the English listening pages, and the English reverse-audio suite. Homes keep reciprocal hreflang. Tool pages are en + x-default only. */
export function sitemapXml(): string {
  const urls = [
    ...shippedLocales().map((l) => urlEntry("home", l.code)),
    urlEntry("perfect-pitch", "en"),
    urlEntry("intervals", "en"),
    urlEntry("reverse-audio", "en"),
    urlEntry("guess-word", "en"),
    urlEntry("reverse-challenges", "en"),
    urlEntry("pitch-detector", "en"),
    urlEntry("pitch-shifter", "en"),
    // /fine-pitch-test/ (added 2026-12-12): English-only landing variant. It is not a PageId in
    // i18n.ts, so it is emitted directly with the same en + x-default alternates as the tool pages.
    `  <url>\n    <loc>${esc(`${SITE.origin}/fine-pitch-test/`)}</loc>\n    <lastmod>2026-12-12</lastmod>\n    <xhtml:link rel="alternate" hreflang="en" href="${esc(`${SITE.origin}/fine-pitch-test/`)}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${SITE.origin}/fine-pitch-test/`)}"/>\n  </url>`,
  ].join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

/** llms.txt: English site summary + page list, built only from existing copy (titles, description, H2s). */
export function llmsTxt(): string {
  const en = getStrings("en");
  const lines: string[] = [`# ${SITE.brand}`, "", `> ${en["meta.description"]}`, "", en["page.h1"], "", "## Pages", ""];
  for (const l of shippedLocales()) {
    const t = getStrings(l.code);
    lines.push(`- [${t["meta.title"]}](${absoluteUrl(localePath(l.code, "home"))}): ${t["meta.description"]}`);
  }
  for (const p of PAGES.filter((x): x is Exclude<PageId, "home"> => x !== "home")) {
    if (!pageLocales(p).length) continue;
    lines.push(`- [${pageTitle(en, p)}](${absoluteUrl(localePath(pageLocales(p)[0].code, p))})`);
  }
  lines.push("", "## On the home page", "");
  for (const [h] of visibleSections()) lines.push(`- ${en[h]}`);
  lines.push(`- ${en["body.h2.sources"]}`, `- ${en["error.blockedHelpLink"]}`, `- ${en.faqTitle}`, "");
  lines.push("## Listening tools (English)", "");
  for (const page of ["perfect-pitch", "intervals"] as const) {
    const copy = listeningCopy(page);
    if (!copy) continue;
    lines.push(`- [${copy.title}](${absoluteUrl(localePath("en", page))}): ${copy.description}`);
  }
  lines.push("", "## Other tools (English)", "");
  for (const page of ["reverse-audio", "guess-word", "reverse-challenges", "pitch-detector", "pitch-shifter"] as const) {
    const copy = toolCopy(page);
    if (!copy) continue;
    lines.push(`- [${copy.title}](${absoluteUrl(localePath("en", page))}): ${copy.description}`);
  }
  lines.push("");
  return lines.join("\n");
}
