/**
 * Build-time HTML rendering for every (locale, page). Pure functions so they can be unit-tested.
 * Every page: self canonical, reciprocal hreflang alternates + x-default. No language auto-redirect.
 * 阁主 confirmed launch on 2026-11-16 in 剑主's chat; these v6 files were then updated in place
 * (no v7 folder, per 阁主). Pages omit a robots meta (default is index,follow) and must not ship noindex.
 */
import { CLARITY_PROJECT_ID, PRIVACY_LAST_UPDATED, SITE, TERMS_LAST_UPDATED } from "./config.ts";
import { analyticsLoaderHtml } from "./analyticsLoader.ts";
import { analyticsTags } from "./analyticsSettings.ts";
import { absoluteUrl, alternates, canonical, getLocale, linkPath, localePath, pageLocales, shippedLocales, type PageId } from "./i18n.ts";
import { INTERVAL_PAGE, NOTE_PAGE, type ListeningPageCopy, type ListeningSection } from "../strings/listeningPages.ts";
import { toolPage, type ToolPageCopy } from "../strings/toolPages.ts";
import { fmt, getStrings, type StringKey, type Strings } from "../strings/index.ts";
import { otherToolsMenuHtml } from "./tools/menu.ts";
import { pitchDetectorHtml, pitchShifterHtml, reverseToolHtml, vocalRangeHtml, wordToolHtml } from "./toolShell.ts";
import { THIRD_PARTY } from "./notices.ts";
import { gateOpen } from "../strings/copy.ts";

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Build clock (YYYY-MM-DD, Asia/Shanghai). BUILD_DATE overrides it for tests of this helper.
 * Published pages do not use it: a later build must not move footer, glance, JSON-LD, or sitemap dates.
 */
export function buildDate(now: Date = new Date()): string {
  const env = typeof process !== "undefined" ? process.env?.BUILD_DATE : undefined;
  if (env && /^\d{4}-\d{2}-\d{2}$/.test(env)) return env;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/**
 * Footer, glance, JSON-LD dateModified, and sitemap lastmod.
 * Live singmatch.app was rebuilt on 2026-11-22 (Asia/Shanghai) and shows that date.
 * Pin it. Do not fall back to the build clock, and do not restore the older 2026-11-16 snapshot.
 * SITE.contentUpdated overrides this pin when a real content date is chosen later.
 */
export const PUBLISHED_CONTENT_DATE = "2026-11-22";

/**
 * Content date for pages added after the 2026-11-22 listening release.
 * Already shipped pages stay on PUBLISHED_CONTENT_DATE. SITE.contentUpdated overrides both.
 */
export const NEW_TOOL_CONTENT_DATE = "2026-11-26";

/** Pitch detector and pitch shifter, added 2026-11-30. Earlier tool pages keep their own dates. */
export const PITCH_TOOL_CONTENT_DATE = "2026-11-30";

/** Vocal range test tool page, added 2026-12-19. */
export const VOCAL_RANGE_CONTENT_DATE = "2026-12-19";

const NEW_TOOL_PAGES: ReadonlySet<PageId> = new Set(["reverse-audio", "guess-word", "reverse-challenges"]);
const PITCH_TOOL_PAGES: ReadonlySet<PageId> = new Set(["pitch-detector", "pitch-shifter"]);

export function contentDate(page?: PageId): string {
  if (SITE.contentUpdated) return SITE.contentUpdated;
  if (page === "privacy") return PRIVACY_LAST_UPDATED;
  if (page === "vocal-range") return VOCAL_RANGE_CONTENT_DATE;
  if (page && PITCH_TOOL_PAGES.has(page)) return PITCH_TOOL_CONTENT_DATE;
  if (page && NEW_TOOL_PAGES.has(page)) return NEW_TOOL_CONTENT_DATE;
  return PUBLISHED_CONTENT_DATE;
}

/**
 * v5 (copy v3): the footer "Last updated" line comes from the localized key footerLastUpdated;
 * its {date} placeholder becomes <time datetime="YYYY-MM-DD">YYYY-MM-DD</time> (build/content date).
 */
export function footerUpdatedHtml(t: Strings, page: PageId = "home"): string {
  const d = contentDate(page);
  const time = `<time datetime="${d}">${d}</time>`;
  const label = esc(t.footerLastUpdated);
  return label.includes("{date}") ? label.replace("{date}", time) : `${label} ${time}`;
}

/** og:locale values. es_ES is a stand-in for the single neutral Spanish locale. */
export const OG_LOCALE: Record<string, string> = { en: "en_US", ja: "ja_JP", de: "de_DE", es: "es_ES" };

/** Self-hosted 1200×630 social image (public/og-image.png, made by scripts/gen-og-image.py). */
export const OG_IMAGE = { path: "/og-image.png", width: 1200, height: 630 } as const;

export function ogImageAlt(): string {
  // Describes what is drawn in the image: brand mark, wordmark and the existing English H1.
  return `${SITE.brand} logo and wordmark — ${getStrings("en")["page.h1"]}`;
}

export const ORG_ID = () => absoluteUrl("/#organization");
export const WEBSITE_ID = () => absoluteUrl("/#website");

export function pageTitle(t: Strings, page: PageId): string {
  const brand = SITE.brand;
  switch (page) {
    case "home":
      return t["meta.title"];
    case "about":
      return `${t.aboutTitle} | ${brand}`;
    case "privacy":
      return `${t.privacyTitle} | ${brand}`;
    case "terms":
      return `${t.termsTitle} | ${brand}`;
    case "licenses":
      return `${t.licensesTitle} | ${brand}`;
    case "perfect-pitch":
      return NOTE_PAGE.title;
    case "intervals":
      return INTERVAL_PAGE.title;
    default: {
      const tool = toolPage(page);
      if (tool) return tool.title;
      return t["meta.title"];
    }
  }
}

/** Visible FAQ = faq.* (F2, F3, F5, F7, F8, F9). faqGated.f1 (GATE-NET) / f4 (GATE-K1) only if flags on. */
export function faqVisible(): [StringKey, StringKey][] {
  const out: [StringKey, StringKey][] = [];
  if (SITE.renderGateNet) out.push(["faqGated.f1.q", "faqGated.f1.a"]);
  out.push(["faq.f2.q", "faq.f2.a"], ["faq.f3.q", "faq.f3.a"]);
  if (SITE.renderGateK1) out.push(["faqGated.f4.q", "faqGated.f4.a"]);
  out.push(["faq.f5.q", "faq.f5.a"], ["faq.f7.q", "faq.f7.a"], ["faq.f8.q", "faq.f8.a"], ["faq.f9.q", "faq.f9.a"]);
  return out;
}

/** JSON-LD FAQPage = exactly the visible FAQ (verbatim, PRD §9.4). */
export function jsonLd(locale: string, t: Strings): object[] {
  const app: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": canonical(locale, "home") + "#app",
    name: t["schema.appName"],
    url: canonical(locale, "home"),
    description: t["meta.description"],
    applicationCategory: "MultimediaApplication", // candidate value, K19 pending
    operatingSystem: "Any",
    browserRequirements: t["schema.browserRequirements"],
    inLanguage: getLocale(locale)?.hreflang ?? locale,
    isPartOf: { "@id": WEBSITE_ID() },
    publisher: { "@id": ORG_ID() },
    author: { "@id": ORG_ID() },
    dateModified: contentDate("home"),
  };
  // Offer price 0 intentionally omitted until D4.
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqVisible().map(([q, a]) => ({
      "@type": "Question",
      name: t[q],
      acceptedAnswer: { "@type": "Answer", text: t[a] },
    })),
  };
  return [app, faq];
}

/**
 * Site-level JSON-LD on every page: Organization + WebSite (placeholder origin, D2).
 * No sameAs (no real external accounts exist). Logo is the local favicon on the same origin.
 */
export function siteJsonLd(): object[] {
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID(),
    name: SITE.brand,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/favicon.svg"),
  };
  const site = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID(),
    name: SITE.brand,
    url: absoluteUrl("/"),
    inLanguage: shippedLocales().map((l) => l.hreflang),
    publisher: { "@id": ORG_ID() },
    author: { "@id": ORG_ID() },
    dateModified: contentDate("home"),
  };
  return [org, site];
}

export function listeningCopy(page: PageId): ListeningPageCopy | null {
  if (page === "perfect-pitch") return NOTE_PAGE;
  if (page === "intervals") return INTERVAL_PAGE;
  return null;
}

export function toolCopy(page: PageId): ToolPageCopy | null {
  return toolPage(page);
}

/** WebApplication for a listening page. No price, rating, or ability claim. */
export function listeningJsonLd(page: "perfect-pitch" | "intervals"): object[] {
  const copy = listeningCopy(page)!;
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": canonical("en", page) + "#app",
    name: copy.h1,
    url: canonical("en", page),
    description: copy.description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    browserRequirements: "Needs a modern browser with JavaScript and audio playback. This page does not use a microphone.",
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID() },
    publisher: { "@id": ORG_ID() },
    dateModified: contentDate(page),
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return [app, faq];
}

/** WebApplication or WebPage for a reverse-suite page. No price, rating, or song catalog. */
export function toolJsonLd(page: ToolPageCopy["id"]): object[] {
  const copy = toolPage(page)!;
  const base = {
    "@context": "https://schema.org",
    "@type": copy.jsonLd === "app" ? "WebApplication" : "WebPage",
    "@id": canonical("en", page) + (copy.jsonLd === "app" ? "#app" : "#page"),
    name: copy.h1,
    url: canonical("en", page),
    description: copy.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID() },
    publisher: { "@id": ORG_ID() },
    dateModified: contentDate(page),
  };
  const app =
    copy.jsonLd === "app"
      ? { ...base, applicationCategory: "MultimediaApplication", operatingSystem: "Any", browserRequirements: copy.browserRequirements }
      : base;
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return [app, faq];
}

/** Open Graph + Twitter card tags. Title/description reuse the page's existing <title> / meta description verbatim. */
export function socialTags(locale: string, page: PageId): string[] {
  const t = getStrings(locale);
  const title = pageTitle(t, page);
  const listening = listeningCopy(page);
  const tool = toolCopy(page);
  const desc = page === "home" ? t["meta.description"] : listening?.description ?? tool?.description ?? null;
  const img = absoluteUrl(OG_IMAGE.path);
  const alt = ogImageAlt();
  const out: [string, string, string][] = [
    ["property", "og:site_name", SITE.brand],
    ["property", "og:type", "website"],
    ["property", "og:title", title],
  ];
  if (desc) out.push(["property", "og:description", desc]);
  out.push(["property", "og:url", canonical(locale, page)], ["property", "og:locale", OG_LOCALE[locale] ?? locale]);
  for (const l of pageLocales(page)) if (l.code !== locale) out.push(["property", "og:locale:alternate", OG_LOCALE[l.code] ?? l.code]);
  out.push(
    ["property", "og:image", img],
    ["property", "og:image:type", "image/png"],
    ["property", "og:image:width", String(OG_IMAGE.width)],
    ["property", "og:image:height", String(OG_IMAGE.height)],
    ["property", "og:image:alt", alt],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", title],
  );
  if (desc) out.push(["name", "twitter:description", desc]);
  out.push(["name", "twitter:image", img], ["name", "twitter:image:alt", alt]);
  return out.map(([a, k, v]) => `<meta ${a}="${k}" content="${esc(v)}" />`);
}

/**
 * Official Microsoft Clarity manual install snippet (Settings → Setup → Get tracking code).
 * https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-setup
 * The loader requests https://www.clarity.ms/tag/<project id>. Injected once from renderPage.
 * The project id comes from analyticsTags.clarity (src/lib/analyticsSettings.ts — the
 * site's own settings, so a later id change needs no code); CLARITY_PROJECT_ID stays as
 * the fallback.
 */
export function clarityTrackingSnippet(projectId: string = analyticsTags.clarity ?? CLARITY_PROJECT_ID): string {
  if (!/^[a-z0-9]+$/.test(projectId)) throw new Error(`Clarity project id must be lowercase alphanumeric: ${projectId}`);
  return `<script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "${projectId}");
    </script>`;
}

/**
 * Vendor hosts the owner's analytics tags load from; the production CSP allows them in
 * script-src/frame-src on every generated page. The page's own code stays 'self' plus
 * the inline Clarity bootstrap ('unsafe-inline') this renderer has always emitted, and
 * with no default-src everything else the tool itself uses stays unrestricted.
 */
const ANALYTICS_CSP_HOSTS = [
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.clarity.ms",
  "https://static.cloudflareinsights.com",
  "https://cloudflareinsights.com",
];

/** The Plausible script's host, read from analyticsTags.plausible.src (never a literal). */
function plausibleCspHost(): string | null {
  const src = analyticsTags.plausible?.src;
  if (!src) return null;
  try {
    return `https://${new URL(src).host}`;
  } catch {
    return null;
  }
}

/** Production CSP allowing the analytics vendors in script-src/frame-src. */
export function analyticsCsp(): string {
  const hosts = [...ANALYTICS_CSP_HOSTS];
  const plausible = plausibleCspHost();
  if (plausible) hosts.push(plausible);
  return `script-src 'self' 'unsafe-inline' blob: ${hosts.join(" ")}; frame-src ${hosts.join(" ")}`;
}

export function headTags(locale: string, page: PageId): string {
  const t = getStrings(locale);
  const lines = [
    `<meta charset="utf-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `<meta http-equiv="Content-Security-Policy" content="${esc(analyticsCsp())}" />`,
    `<title>${esc(pageTitle(t, page))}</title>`,
  ];
  const description = page === "home" ? t["meta.description"] : listeningCopy(page)?.description ?? toolCopy(page)?.description;
  if (description) lines.push(`<meta name="description" content="${esc(description)}" />`);
  lines.push(`<link rel="canonical" href="${esc(canonical(locale, page))}" />`);
  for (const a of alternates(page)) lines.push(`<link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`);
  lines.push(`<link rel="icon" href="/favicon.ico" sizes="48x48 192x192" />`);
  lines.push(`<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`);
  lines.push(`<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192" />`);
  lines.push(...socialTags(locale, page));
  const tool = toolCopy(page);
  const extraLd = page === "home" ? jsonLd(locale, t) : page === "perfect-pitch" || page === "intervals" ? listeningJsonLd(page) : tool ? toolJsonLd(tool.id) : [];
  const ld = [...siteJsonLd(), ...extraLd];
  for (const obj of ld) lines.push(`<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`);
  return lines.join("\n    ");
}

/** Same-path locale URL when the page exists in that locale; otherwise that locale's home. */
function localeSwitchHref(toLocale: string, page: PageId): string {
  return pageLocales(page).some((l) => l.code === toLocale) ? localePath(toLocale, page) : localePath(toLocale, "home");
}

function langSwitcher(locale: string, page: PageId, t: Strings): string {
  const current = getLocale(locale)?.label ?? locale;
  const globe =
    '<svg class="lang-globe" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const items = shippedLocales()
    .map((l) => {
      const cur = l.code === locale ? ' aria-current="true"' : "";
      return `<li><a href="${localeSwitchHref(l.code, page)}" hreflang="${l.hreflang}" lang="${l.hreflang}"${cur}>${esc(l.label)}</a></li>`;
    })
    .join("");
  return `<nav class="lang-switch" aria-label="${esc(t.footerLanguage)}"><details><summary>${globe}<span>${esc(current)}</span></summary><ul>${items}</ul></details></nav>`;
}

function header(locale: string, page: PageId, t: Strings): string {
  return `<header class="site-header">
    <a class="skip" href="#tool">${esc(t.skipToTool)}</a>
    <div class="site-header-inner">
    <a class="brand" href="${localePath(locale)}"><img class="brand-mark" src="/favicon.svg" width="28" height="28" alt="${esc(SITE.brand)}" />${esc(SITE.brand)}</a>
    <div class="site-header-tools">${otherToolsMenuHtml(page)}${langSwitcher(locale, page, t)}<nav class="site-nav"><a href="${linkPath(locale, "about")}">${esc(t.navAbout)}</a><a href="${linkPath(locale, "privacy")}">${esc(t.navPrivacy)}</a></nav></div>
    </div>
  </header>`;
}

export function toolLinksHtml(): string {
  return `<a href="/perfect-pitch-test/">Name notes by ear</a> · <a href="/interval-ear-training/">Identify intervals</a> <span class="legal-note">English only.</span>`;
}

function footer(locale: string, page: PageId, t: Strings): string {
  // Language switcher lives in the sticky header. Footer keeps legal links and the English listening tools.
  const legalNote = locale === "en" ? "" : ` <span class="legal-note">${esc(t.footerLegalEnglish)}</span>`;
  return `<footer class="site-footer">
    <p class="footer-links"><span>${esc(SITE.brand)}</span> · <a href="${linkPath(locale, "about")}">${esc(t.navAbout)}</a> · <a href="${linkPath(locale, "privacy")}">${esc(t.navPrivacy)}</a> · <a href="${linkPath(locale, "terms")}">${esc(t.footerTerms)}</a> · <a href="${linkPath(locale, "licenses")}">${esc(t.footerLicenses)}</a>${legalNote}</p>
    <p class="footer-tools">Listening tools: ${toolLinksHtml()}</p>
    <p class="footer-tools">Other tools: <a href="/reverse-audio/">Reverse Audio</a> · <a href="/guess-the-word/">Guess the Word</a> · <a href="/reverse-challenges/">Reverse Challenges</a> · <a href="/pitch-detector/">Pitch Detector</a> · <a href="/pitch-shifter/">Pitch Shifter</a> · <a href="/vocal-range-test/">Vocal Range Test</a> <span class="legal-note">English only.</span></p>
    <p class="footer-updated">${footerUpdatedHtml(t, page)}</p>
  </footer>`;
}

export function glanceRows(t: Strings): [string, string][] {
  const rows: [string, string][] = [];
  if (SITE.renderGateNet) rows.push([t["glance.inputLabel"], t["glance.inputValue"]]);
  rows.push(
    [t["glance.showsLabel"], t["glance.showsValue"]],
    [t["glance.testLabel"], t["glance.testValue"]],
    [t["glance.notInLabel"], t["glance.notInValue"]],
  );
  if (SITE.renderGateFree) rows.push([t["glance.priceLabel"], t["glance.priceValue"]]);
  return rows;
}

export function chips(t: Strings): string[] {
  const c = [t["chip.browser"], t["chip.noAccount"]];
  if (SITE.renderGateNet) c.push(t["chip.noUpload"]);
  return c;
}

/**
 * H2 sections and their body keys (copy-v2-notes §1; copy v3 keeps the same keys). Gated H2s / body keys (GATES in copy.ts)
 * are dropped when their flag is off: body.h2.privacy + bodyGated.privacy.p1 (GATE-NET),
 * bodyGated.scoring.rule (GATE-K1). bodyPending is only a fallback for an H2 with no visible body.
 */
export const BODY_SECTIONS: [StringKey, StringKey[]][] = [
  ["body.h2.howTo", ["body.howTo.p1", "body.howTo.p2"]],
  ["body.h2.views", ["body.views.p1", "body.views.p2"]],
  ["body.h2.scoring", ["body.scoring.p1", "body.scoring.p2", "bodyGated.scoring.rule"]],
  ["body.h2.notation", ["body.notation.p1", "body.notation.p2"]],
  ["body.h2.privacy", ["bodyGated.privacy.p1"]],
  ["body.h2.tips", ["body.tips.p1"]],
  ["body.h2.notInVersion", ["body.notInVersion.p1"]],
];

export function visibleSections(): [StringKey, StringKey[]][] {
  return BODY_SECTIONS.filter(([h]) => gateOpen(h)).map(([h, ps]) => [h, ps.filter((p) => gateOpen(p))]);
}

/**
 * Split a string on its own "1. … 2. … 3. …" markers (in order, each preceded by start, whitespace or
 * sentence punctuation). Returns null unless at least 2 consecutive markers are found. The markers
 * themselves become <ol> numbering; every other character is kept (trimmed at the joins only).
 */
export function splitNumberedSteps(s: string): { intro: string; steps: string[] } | null {
  const pos: { at: number; len: number }[] = [];
  let from = 0;
  for (let n = 1; n <= 20; n++) {
    const re = new RegExp(`(^|[\\s。：:．])(${n}\\.\\s*)`, "g");
    re.lastIndex = from;
    const m = re.exec(s);
    if (!m) break;
    const at = m.index + m[1].length;
    pos.push({ at, len: m[2].length });
    from = at + m[2].length;
  }
  if (pos.length < 2) return null;
  const intro = s.slice(0, pos[0].at).trim();
  const steps = pos.map((p, i) => s.slice(p.at + p.len, i + 1 < pos.length ? pos[i + 1].at : s.length).trim());
  return steps.every(Boolean) ? { intro, steps } : null;
}

/** Split a paragraph into sentences without changing any character (concatenation === input). */
export function splitSentences(s: string): string[] {
  const parts = s.match(/[^.!?。！？]+(?:[.!?。！？]+["”»“」]?|$)\s*/g) ?? [s];
  return parts.join("") === s ? parts : [s];
}

/** Per-key list/table render rules (pure presentation; text comes from the copy JSON unchanged). */
export const LIST_KEYS = { steps: "body.howTo.p1", tips: "body.tips.p1" } as const;
/**
 * v5 (copy v3): every key whose text carries its own "1. 2. 3." markers renders as intro <p> + <ol class="steps">
 * via splitNumberedSteps (markers must follow start/whitespace/sentence punctuation, so 261.6 or 440 never split).
 */
export const NUMBERED_KEYS: readonly StringKey[] = ["body.howTo.p1", "body.scoring.p1", "body.notation.p1", "allowMicSteps"];

/**
 * v5 (copy v3): cited sources. Literal key pairs (label, url) — rendered in the Sources list and used for {citeN}.
 * A test checks this list against the cite.N.* keys in en.json, so a new source from 文胆 fails loudly.
 */
export const CITE_SOURCES: readonly (readonly [StringKey, StringKey])[] = [
  ["cite.1.label", "cite.1.url"],
  ["cite.2.label", "cite.2.url"],
  ["cite.3.label", "cite.3.url"],
  ["cite.4.label", "cite.4.url"],
];

/** External citation link attributes: new tab, no opener, no referrer. Links are never fetched or prefetched. */
export const CITE_LINK_ATTRS = 'rel="noopener noreferrer" target="_blank"';

/** Only absolute https: URLs without credentials are allowed as citation hrefs. Throws at build time otherwise. */
export function safeCiteHref(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error(`citation URL is not a valid absolute URL: ${url}`);
  }
  if (u.protocol !== "https:" || u.username || u.password || /\s/.test(url)) throw new Error(`citation URL must be plain https: ${url}`);
  return u.href;
}

function citeLink(t: Strings, n: number): string {
  const pair = CITE_SOURCES[n - 1];
  if (!pair) throw new Error(`{cite${n}} has no cite.${n}.* entry`);
  const [labelKey, urlKey] = pair;
  return `<a class="cite" href="${esc(safeCiteHref(t[urlKey]))}" ${CITE_LINK_ATTRS}>${esc(t[labelKey])}</a>`;
}

/** Escape the whole text first, then turn {citeN} into a link (built only from cite.N.url / cite.N.label). */
export function withCites(text: string, t: Strings): string {
  return esc(text).replace(/\{cite(\d+)\}/g, (_m, n: string) => citeLink(t, Number(n)));
}

/** Sources section: <h2 id="sources"> + <ol class="sources"> listing every cited source. */
export function sourcesBlock(t: Strings): string {
  const items = CITE_SOURCES.map((_, i) => `<li id="source-${i + 1}">${citeLink(t, i + 1)}</li>`).join("");
  return `<h2 id="sources">${esc(t["body.h2.sources"])}</h2>\n      <ol class="sources">${items}</ol>`;
}

/** Numbered-marker key → intro <p> + <ol class="steps">, or a plain <p> when no markers are found. */
export function numberedBlock(text: string, t: Strings): string[] {
  const sp = splitNumberedSteps(text);
  if (!sp) return [`<p>${withCites(text, t)}</p>`];
  const out: string[] = [];
  if (sp.intro) out.push(`<p>${withCites(sp.intro, t)}</p>`);
  out.push(`<ol class="steps">${sp.steps.map((x) => `<li>${withCites(x, t)}</li>`).join("")}</ol>`);
  return out;
}
export const VIEWS_TABLE: [StringKey, StringKey][] = [
  ["view.keyboard", "body.views.p1"],
  ["view.line", "body.views.p2"],
];

function renderSection(h: StringKey, ps: StringKey[], t: Strings): string {
  if (!ps.length) return `<h2>${esc(t[h])}</h2>\n      <p class="todo">${esc(t.bodyPending)}</p>`;
  const parts: string[] = [];
  const views = h === "body.h2.views" && VIEWS_TABLE.every(([, b]) => ps.includes(b));
  if (views) {
    parts.push(
      `<table class="views-table"><tbody>${VIEWS_TABLE.map(([k, b]) => `<tr><th scope="row">${esc(t[k])}</th><td>${esc(t[b])}</td></tr>`).join("")}</tbody></table>`,
    );
  }
  for (const p of ps) {
    if (views && VIEWS_TABLE.some(([, b]) => b === p)) continue;
    const text = t[p];
    if (NUMBERED_KEYS.includes(p)) {
      parts.push(...numberedBlock(text, t));
      continue;
    }
    if (p === LIST_KEYS.tips) {
      const ss = splitSentences(text);
      if (ss.length > 1) {
        parts.push(`<ul class="tips">${ss.map((x) => `<li>${esc(x.trim())}</li>`).join("")}</ul>`);
        continue;
      }
    }
    parts.push(`<p>${withCites(text, t)}</p>`);
  }
  return `<h2>${esc(t[h])}</h2>\n      ${parts.join("\n      ")}`;
}

function homeMain(locale: string, t: Strings): string {
  const sections = visibleSections()
    .map(([h, ps]) => renderSection(h, ps, t))
    .join("\n      ");
  return `<main>
    <section class="hero">
      <h1>${esc(t["page.h1"])}</h1>
      <p class="hero-sub">${esc(t["page.sub"])}</p>
    </section>
    <section id="tool" class="tool-wrap" data-locale="${locale}" aria-label="${esc(t["tabs.practice"])} / ${esc(t["tabs.test"])}">
      <noscript><p class="banner">${esc(t["error.noGetUserMedia"])}</p></noscript>
    </section>
    <nav class="tool-links" aria-label="Listening tools in English">
      <h2>Listening tools in English</h2>
      <ul>
        <li><a href="/perfect-pitch-test/">Name notes by ear</a></li>
        <li><a href="/interval-ear-training/">Identify intervals</a></li>
      </ul>
    </nav>
    <div class="spec-strip">
    <ul class="chips">${chips(t).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
    <section class="glance" aria-labelledby="glance-h">
      <h2 id="glance-h">${esc(fmt(t["glance.title"], { date: contentDate("home") }))}</h2>
      <dl>${glanceRows(t).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    </section>
    </div>
    <article class="content">
      ${sections}
      ${sourcesBlock(t)}
      <h2 id="allow-mic">${esc(t["error.blockedHelpLink"])}</h2>
      ${numberedBlock(t.allowMicSteps, t).join("\n      ")}
      <h2>${esc(t.faqTitle)}</h2>
      <div class="faq">
        ${faqVisible().map(([q, a]) => `<details><summary><h3 class="faq-q">${esc(t[q])}</h3></summary><p>${esc(t[a])}</p></details>`).join("\n        ")}
      </div>
    </article>
  </main>`;
}

const LEGAL_PATHS = ["/privacy/", "/terms/", "/licenses/", "/about/"];

/** https link for a legal-notice markdown URL. Rejects credentials and non-https schemes. */
export function legalHttpsHref(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error(`legal link is not a valid URL: ${url}`);
  }
  if (u.protocol !== "https:" || u.username || u.password || /\s/.test(url)) throw new Error(`legal link must be plain https: ${url}`);
  return u.href;
}

/**
 * Escape a legal inline span, then link in-site paths.
 * `code` becomes <code>. [label](https://...) becomes an external link.
 * Text with neither stays a paragraph, matching the terms renderer.
 */
export function renderLegalInline(raw: string): string {
  const text = raw.replace(/\s+/g, " ").trim();
  const re = /`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  let out = "";
  let last = 0;
  for (const m of text.matchAll(re)) {
    const index = m.index ?? 0;
    out += linkLegalPaths(esc(text.slice(last, index)));
    if (m[1] !== undefined) out += `<code>${esc(m[1])}</code>`;
    else out += `<a href="${esc(legalHttpsHref(m[3]))}" rel="noopener noreferrer" target="_blank">${esc(m[2])}</a>`;
    last = index + m[0].length;
  }
  out += linkLegalPaths(esc(text.slice(last)));
  return out;
}

/** Turn a blank-line legal body into escaped headings, paragraphs, and markdown lists. "## " blocks become h2. */
export function renderLegalBody(body: string): string {
  const blocks = body
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return blocks
    .map((block) => {
      const heading = /^##\s+([\s\S]+)$/.exec(block);
      if (heading) return `<h2>${esc(heading[1].replace(/\s+/g, " ").trim())}</h2>`;
      const lines = block.split(/\n/).map((line) => line.trim()).filter(Boolean);
      if (lines.length > 0 && lines.every((line) => /^- \S/.test(line))) {
        return `<ul>${lines.map((line) => `<li>${renderLegalInline(line.replace(/^- /, ""))}</li>`).join("")}</ul>`;
      }
      return `<p>${renderLegalInline(block)}</p>`;
    })
    .join("\n");
}

function linkLegalPaths(escaped: string): string {
  let out = escaped;
  for (const p of LEGAL_PATHS) out = out.split(p).join(`<a href="${p}">${p}</a>`);
  return out;
}

/** Legal-page publication line for one notice. Terms and Privacy pass their own dates. */
export function legalUpdatedHtml(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("legal last-updated date must be YYYY-MM-DD");
  return `<p>Last updated: <time datetime="${date}">${esc(date)}</time>.</p>`;
}

/**
 * Inline in-content links for listening-page paragraphs (strat-2026-12-13 growth round).
 * Paragraph text is escaped first; {token} placeholders then expand to fixed same-site
 * anchors, mirroring the {citeN} mechanism. Unknown tokens stay escaped literals.
 */
const LISTENING_LINKS: Record<"perfect-pitch" | "intervals", Record<string, string>> = {
  "perfect-pitch": {
    matchHome: `<a href="/">Match test on the voice tuner home page</a>`,
    intervalTraining: `<a href="/interval-ear-training/">interval ear training page</a>`,
    finePitchGuide: `<a href="/fine-pitch-test/">fine pitch test guide</a>`,
  },
  intervals: {},
};

function withListeningLinks(text: string, page: "perfect-pitch" | "intervals"): string {
  const map = LISTENING_LINKS[page];
  return esc(text).replace(/\{(\w+)\}/g, (m, key: string) => map[key] ?? esc(m));
}

function listeningSectionHtml(section: ListeningSection, page: "perfect-pitch" | "intervals"): string {
  const steps = section.steps ? `<ol class="steps">${section.steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol>` : "";
  const paragraphs = section.paragraphs.map((p) => `<p>${withListeningLinks(p, page)}</p>`).join("\n      ");
  return `<h2>${esc(section.h2)}</h2>\n      ${paragraphs}\n      ${steps}`;
}

function listeningMain(page: "perfect-pitch" | "intervals"): string {
  const copy = listeningCopy(page)!;
  const tool = page === "perfect-pitch" ? "notes" : "intervals";
  const other =
    page === "perfect-pitch"
      ? `<a href="/interval-ear-training/">Identify intervals by ear</a> · <a href="/fine-pitch-test/">Fine pitch test: see how sharp or flat you are</a>`
      : `<a href="/perfect-pitch-test/">Name a note without a reference</a>`;
  const sections = copy.sections.map((section) => listeningSectionHtml(section, page)).join("\n      ");
  const afterFaq = (copy.afterFaq ?? []).map((section) => listeningSectionHtml(section, page)).join("\n      ");
  return `<main>
    <section class="hero">
      <h1>${esc(copy.h1)}</h1>
      <p class="hero-sub">${esc(copy.lead)}</p>
    </section>
    <section id="tool" class="tool-wrap" data-tool="${tool}" data-locale="en" aria-label="${esc(copy.h1)}">
      <noscript><p class="banner">This page needs JavaScript to play sounds.</p></noscript>
    </section>
    <article class="content">
      ${sections}
      <p>Related: <a href="/">Practice singing a target note</a> · ${other}</p>
      <h2>${esc(copy.faqHeading ?? (page === "perfect-pitch" ? "Note-name questions" : "Interval questions"))}</h2>
      <div class="faq">
        ${copy.faq.map((item) => `<details><summary><h3 class="faq-q">${esc(item.q)}</h3></summary><p>${esc(item.a)}</p></details>`).join("\n        ")}
      </div>
      ${afterFaq}
    </article>
  </main>`;
}

function toolMain(page: ToolPageCopy["id"]): string {
  const copy = toolPage(page)!;
  const shell =
    page === "reverse-audio"
      ? reverseToolHtml()
      : page === "guess-word"
        ? wordToolHtml()
        : page === "pitch-detector"
          ? pitchDetectorHtml()
          : page === "pitch-shifter"
            ? pitchShifterHtml()
            : page === "vocal-range"
              ? vocalRangeHtml()
              : "";
  const noscript = `<noscript><p class="banner">This page needs JavaScript for the tool controls.</p></noscript>`;
  const sections = copy.sections
    .map((section) => {
      const steps = section.steps ? `<ol class="steps">${section.steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol>` : "";
      const paragraphs = section.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n      ");
      return `<h2>${esc(section.h2)}</h2>\n      ${paragraphs}\n      ${steps}`;
    })
    .join("\n      ");
  const related = copy.related.map((item) => `<a href="${esc(item.href)}">${esc(item.label)}</a>`).join(" · ");
  return `<main>
    <section class="hero">
      <h1>${esc(copy.h1)}</h1>
      <p class="hero-sub">${esc(copy.lead)}</p>
    </section>
    <section id="tool" class="tool-wrap" data-tool="${esc(copy.tool)}" data-locale="en" aria-label="${esc(copy.h1)}">
      ${shell}
      ${noscript}
    </section>
    <article class="content">
      ${sections}
      <p>Related: ${related}</p>
      <h2>${esc(copy.faqTitle)}</h2>
      <div class="faq">
        ${copy.faq.map((item) => `<details><summary><h3 class="faq-q">${esc(item.q)}</h3></summary><p>${esc(item.a)}</p></details>`).join("\n        ")}
      </div>
    </article>
  </main>`;
}

function simpleMain(locale: string, page: PageId, t: Strings): string {
  if (page === "about") {
    return `<main class="page"><h1>${esc(t.aboutTitle)}</h1><p>${esc(t.aboutBody)}</p><p><a href="${localePath(locale)}">${esc(t["tabs.practice"])} →</a></p></main>`;
  }
  if (page === "privacy" || page === "terms") {
    const operator = SITE.operatorName ?? t.operatorPending;
    const title = page === "privacy" ? t.privacyTitle : t.termsTitle;
    const raw = page === "privacy" ? t.privacyBody : t.termsBody;
    const contact = page === "privacy" ? `\n<p>${esc(fmt(t.privacyOperator, { operator }))}</p>` : "";
    const updated = page === "privacy" ? PRIVACY_LAST_UPDATED : TERMS_LAST_UPDATED;
    return `<main class="page legal"><h1>${esc(title)}</h1>\n${legalUpdatedHtml(updated)}\n${renderLegalBody(fmt(raw, { operator }))}${contact}</main>`;
  }
  const blocks = THIRD_PARTY.map(
    (p) =>
      `<section class="notice"><h2>${esc(p.name)} ${esc(p.version)} — ${esc(p.license)}</h2><p><a href="${esc(p.url)}" rel="noopener">${esc(p.url)}</a></p>${
        p.note ? `<p>${esc(p.note)}</p>` : ""
      }<pre>${esc(p.text)}</pre></section>`,
  ).join("\n");
  return `<main class="page"><h1>${esc(t.licensesTitle)}</h1><p>${esc(t.licensesIntro)}</p>${blocks}<p>${esc(t.licensesTones)}</p></main>`;
}

function pageScripts(page: PageId): string {
  const srcs = ["/src/menuMain.ts"];
  if (page === "home") srcs.push("/src/main.ts");
  else if (page === "perfect-pitch" || page === "intervals") srcs.push("/src/listeningMain.ts");
  else if (page === "reverse-audio") srcs.push("/src/reverseMain.ts");
  else if (page === "guess-word") srcs.push("/src/guessWordMain.ts");
  else if (page === "reverse-challenges") srcs.push("/src/challengesMain.ts");
  else if (page === "pitch-detector") srcs.push("/src/pitchDetectorMain.ts");
  else if (page === "pitch-shifter") srcs.push("/src/pitchShifterMain.ts");
  else if (page === "vocal-range") srcs.push("/src/vocalRangeMain.ts");
  return srcs.map((src) => `\n    <script type="module" src="${src}"></script>`).join("");
}

export function renderPage(locale: string, page: PageId): string {
  const t = getStrings(locale);
  const lang = getLocale(locale)?.hreflang ?? locale;
  const tool = toolCopy(page);
  const main = page === "home" ? homeMain(locale, t) : page === "perfect-pitch" || page === "intervals" ? listeningMain(page) : tool ? toolMain(tool.id) : simpleMain(locale, page, t);
  return `<!doctype html>
<!-- GENERATED by scripts/gen-pages.ts — do not edit by hand. -->
<html lang="${lang}">
  <head>
    ${headTags(locale, page)}
    <link rel="stylesheet" href="/src/styles/main.css" />${pageScripts(page)}
    ${clarityTrackingSnippet()}
    ${analyticsLoaderHtml()}
  </head>
  <body data-page="${page}" data-locale="${locale}">
  ${header(locale, page, t)}
  ${main}
  ${footer(locale, page, t)}
  </body>
</html>
`;
}
