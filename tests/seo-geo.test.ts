/**
 * v4: AITDK SEO (H3, image alt, social tags) + GEO (sitemap, llms.txt, JSON-LD, title suffix,
 * og:site_name, robots, last-updated, lists/tables) checks on the generated HTML and site files.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PAGES, pageLocales, shippedLocales } from "../src/lib/i18n.ts";
import { SITE } from "../src/lib/config.ts";
import {
  buildDate,
  contentDate,
  PUBLISHED_CONTENT_DATE,
  jsonLd,
  listeningJsonLd,
  renderPage,
  siteJsonLd,
  splitNumberedSteps,
  splitSentences,
  safeCiteHref,
  withCites,
  CITE_SOURCES,
  LIST_KEYS,
  NUMBERED_KEYS,
} from "../src/lib/render.ts";
import { llmsTxt, sitemapXml } from "../src/lib/sitefiles.ts";
import { COPY, GATED_KEYS } from "../src/strings/copy.ts";

const O = SITE.origin;
const LOCS = ["en", "ja", "de", "es"];
const OG = { en: "en_US", ja: "ja_JP", de: "de_DE", es: "es_ES" } as Record<string, string>;
const escq = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const home = (l: string) => renderPage(l, "home");
const all = PAGES.flatMap((p) => pageLocales(p).map((l) => ({ l: l.code, p, html: renderPage(l.code, p) })));
const meta = (html: string, key: string) => [...html.matchAll(new RegExp(`<meta (?:property|name)="${key.replace(/:/g, ":")}" content="([^"]*)"`, "g"))].map((m) => m[1]);
const ldBlocks = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const root = path.resolve(__dirname, "..");

describe("H3 (AITDK H3 Check)", () => {
  it("each locale home has more than one <h3> in the static HTML (FAQ questions inside <summary>)", () => {
    for (const l of LOCS) {
      const h3 = home(l).match(/<h3\b/g) ?? [];
      expect(h3.length, l).toBeGreaterThan(1);
      expect(home(l)).toMatch(/<summary><h3 class="faq-q">[^<]+<\/h3><\/summary>/);
    }
  });
  it("heading order has no skipped level (h1 → h2 → h3) in static HTML", () => {
    for (const { l, p, html } of all) {
      const lv = [...html.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
      expect(lv[0], `${l} ${p}`).toBe(1);
      for (let i = 1; i < lv.length; i++) expect(lv[i] <= lv[i - 1] + 1, `${l} ${p} ${lv.join("")}`).toBe(true);
    }
  });
});

describe("image alt (AITDK Image Alt Text Check)", () => {
  it("no <img> without a non-empty alt on any page; logo alt = 'SingMatch' (v5)", () => {
    for (const { l, p, html } of all) {
      const imgs = html.match(/<img\b[^>]*>/g) ?? [];
      for (const i of imgs) expect(/\balt="[^"]+"/.test(i), `${l} ${p} ${i}`).toBe(true);
      expect(html).toContain('class="brand-mark" src="/favicon.svg" width="28" height="28" alt="SingMatch" />');
    }
  });
  it("four locale homes share ico, svg, and 192 png icon links", () => {
    const links = [
      '<link rel="icon" href="/favicon.ico" sizes="48x48 192x192" />',
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
      '<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192" />',
    ];
    for (const l of LOCS) {
      const html = home(l);
      for (const link of links) expect(html, `${l} ${link}`).toContain(link);
    }
  });
});

describe("social meta (AITDK Social Media Meta Tags Check)", () => {
  it("each locale home: og:* + twitter:* reuse the existing <title> and meta description verbatim", () => {
    for (const l of LOCS) {
      const h = home(l);
      const title = escq(COPY[l]["meta.title"]);
      const desc = escq(COPY[l]["meta.description"]);
      expect(h).toContain(`<title>${title}</title>`);
      expect(meta(h, "og:title")).toEqual([title]);
      expect(meta(h, "twitter:title")).toEqual([title]);
      expect(meta(h, "og:description")).toEqual([desc]);
      expect(meta(h, "twitter:description")).toEqual([desc]);
      expect(meta(h, "og:type")).toEqual(["website"]);
      expect(meta(h, "og:url")).toEqual([`${O}${l === "en" ? "/" : `/${l}/`}`]);
      expect(meta(h, "og:locale")).toEqual([OG[l]]);
      expect(meta(h, "og:locale:alternate").sort()).toEqual(LOCS.filter((x) => x !== l).map((x) => OG[x]).sort());
      expect(meta(h, "og:image")).toEqual([`${O}/og-image.png`]);
      expect(meta(h, "og:image:width")).toEqual(["1200"]);
      expect(meta(h, "og:image:height")).toEqual(["630"]);
      expect(meta(h, "og:image:alt")[0]).toMatch(/^SingMatch logo and wordmark/);
      expect(meta(h, "twitter:card")).toEqual(["summary_large_image"]);
      expect(meta(h, "twitter:image")).toEqual([`${O}/og-image.png`]);
    }
  });
  it("og:site_name = SingMatch on every page; og/twitter title = <title> on every page", () => {
    for (const { l, p, html } of all) {
      expect(meta(html, "og:site_name"), `${l} ${p}`).toEqual(["SingMatch"]);
      const title = html.match(/<title>([^<]*)<\/title>/)![1];
      expect(meta(html, "og:title")).toEqual([title]);
      expect(meta(html, "twitter:title")).toEqual([title]);
    }
  });
  it("og image is a self-hosted 1200×630 PNG", () => {
    const b = fs.readFileSync(path.join(root, "public/og-image.png"));
    expect(b.subarray(1, 4).toString()).toBe("PNG");
    expect(b.readUInt32BE(16)).toBe(1200);
    expect(b.readUInt32BE(20)).toBe(630);
  });
});

describe("brand title suffix", () => {
  it("every <title> except the growth en home ends with ' | SingMatch' exactly once", () => {
    for (const { l, p, html } of all) {
      const title = html.match(/<title>([^<]*)<\/title>/)![1];
      // strat-2026-12-13-fb181e70: the en home title is the decided growth string, without the suffix.
      if (l === "en" && p === "home") {
        expect(title).toBe("SingMatch — Sing in Tune: Pitch Matching Test Online");
        continue;
      }
      expect(title.endsWith(" | SingMatch"), `${l} ${p} ${title}`).toBe(true);
      expect(title.split("| SingMatch").length - 1).toBe(1);
    }
  });
});

describe("en home growth head (strat-2026-12-13-fb181e70)", () => {
  const TITLE = "SingMatch — Sing in Tune: Pitch Matching Test Online";
  const DESC =
    "Sing any note and see how close you land. A free online pitch matching test with instant feedback, plus ear training and pitch tests.";
  it("the en home copy carries exactly the growth title and description", () => {
    expect(COPY.en["meta.title"]).toBe(TITLE);
    expect(COPY.en["meta.description"]).toBe(DESC);
  });
  it("the built en home head renders the growth title and description verbatim; og/twitter reuse them", () => {
    const h = home("en");
    expect(h).toContain(`<title>${TITLE}</title>`);
    expect(h).toContain(`<meta name="description" content="${DESC}" />`);
    expect(meta(h, "og:title")).toEqual([TITLE]);
    expect(meta(h, "twitter:title")).toEqual([TITLE]);
    expect(meta(h, "og:description")).toEqual([DESC]);
    expect(meta(h, "twitter:description")).toEqual([DESC]);
  });
  it("no other locale's home title or description took the growth strings", () => {
    for (const l of ["ja", "de", "es"]) {
      expect(COPY[l]["meta.title"], l).not.toBe(TITLE);
      expect(COPY[l]["meta.title"], l).toMatch(/\| SingMatch$/);
      expect(COPY[l]["meta.description"], l).not.toBe(DESC);
    }
  });
});

describe("JSON-LD", () => {
  it("home: WebApplication + FAQPage + WebSite + Organization, all parse; no sameAs; publisher/author → Organization @id; dateModified", () => {
    for (const l of LOCS) {
      const ld = ldBlocks(home(l));
      expect(ld.map((o) => o["@type"]).sort()).toEqual(["FAQPage", "Organization", "WebApplication", "WebSite"]);
      expect(JSON.stringify(ld)).not.toContain("sameAs");
      const org = ld.find((o) => o["@type"] === "Organization");
      expect(org).toMatchObject({ name: "SingMatch", url: `${O}/`, "@id": `${O}/#organization` });
      for (const t of ["WebApplication", "WebSite"]) {
        const o = ld.find((x) => x["@type"] === t);
        expect(o.publisher).toEqual({ "@id": org["@id"] });
        expect(o.author).toEqual({ "@id": org["@id"] });
        expect(o.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      // only local / placeholder-origin URLs inside JSON-LD (besides schema.org context)
      const urls = JSON.stringify(ld).match(/https?:\/\/[^"]+/g) ?? [];
      for (const u of urls) expect(u.startsWith(O) || u === "https://schema.org", u).toBe(true);
    }
  });
  it("legal/about pages carry WebSite + Organization only", () => {
    for (const p of ["about", "privacy", "terms", "licenses"] as const) {
      expect(ldBlocks(renderPage("en", p)).map((o) => o["@type"])).toEqual(["Organization", "WebSite"]);
    }
    expect(siteJsonLd().length).toBe(2);
    expect(jsonLd("en", COPY.en as never).length).toBe(2);
  });
  it("build date is YYYY-MM-DD in Asia/Shanghai and BUILD_DATE overrides it", () => {
    expect(buildDate(new Date("2026-11-15T17:30:00Z"))).toBe("2026-11-16"); // 01:30 CST next day
    process.env.BUILD_DATE = "2030-01-02";
    expect(buildDate()).toBe("2030-01-02");
    delete process.env.BUILD_DATE;
  });
  it("published content dates stay 2026-11-22 and ignore the build clock", () => {
    expect(PUBLISHED_CONTENT_DATE).toBe("2026-11-22");
    expect(SITE.contentUpdated).toBeNull();
    const prev = process.env.BUILD_DATE;
    process.env.BUILD_DATE = "2030-01-02";
    try {
      expect(buildDate()).toBe("2030-01-02");
      const pinned = ["home", "about", "terms", "licenses", "perfect-pitch", "intervals"] as const;
      const fresh = ["reverse-audio", "guess-word", "reverse-challenges"] as const;
      const pitch = ["pitch-detector", "pitch-shifter"] as const;
      for (const page of pinned) expect(contentDate(page)).toBe("2026-11-22");
      expect(contentDate("privacy")).toBe("2026-11-28");
      for (const page of fresh) expect(contentDate(page)).toBe("2026-11-26");
      for (const page of pitch) expect(contentDate(page)).toBe("2026-11-30");
      const stamped = [
        ...["en", "ja", "de", "es"].map((l) => renderPage(l, "home")),
        renderPage("en", "privacy"),
        renderPage("en", "terms"),
        renderPage("en", "about"),
        renderPage("en", "licenses"),
        renderPage("en", "perfect-pitch"),
        renderPage("en", "intervals"),
      ];
      for (const html of stamped) {
        if (html.includes('data-page="privacy"')) {
          expect(html).toContain('datetime="2026-11-28"');
          expect(html).toContain('"dateModified":"2026-11-22"');
          expect(html).not.toContain('datetime="2026-11-22"');
        } else {
          expect(html).toContain('datetime="2026-11-22"');
          expect(html).not.toContain("2026-11-28");
        }
        expect(html).not.toContain("2026-11-26");
        expect(html).not.toContain("2026-11-16");
        expect(html).not.toContain("2030-01-02");
      }
      for (const page of fresh) {
        const html = renderPage("en", page);
        expect(html).toContain('datetime="2026-11-26"');
        expect(html).not.toContain("2030-01-02");
      }
      for (const page of pitch) {
        const html = renderPage("en", page);
        expect(html).toContain('datetime="2026-11-30"');
        expect(html).not.toContain("2030-01-02");
      }
      const privacy = renderPage("en", "privacy");
      const terms = renderPage("en", "terms");
      expect(privacy).toContain('Last updated: <time datetime="2026-11-28">2026-11-28</time>');
      expect(privacy).not.toContain('Last updated: <time datetime="2026-11-22">2026-11-22</time>');
      expect(terms).toContain('Last updated: <time datetime="2026-11-22">2026-11-22</time>');
      expect(terms).not.toContain("2026-11-28");
      expect(privacy).toContain("that Stop does not stop the microphone stream");
      expect(terms).toContain("listen-and-sing-back match test");
      const mods = [...sitemapXml().matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
      expect(mods.length).toBe(12);
      expect(mods.slice(0, 6)).toEqual(["2026-11-22", "2026-11-22", "2026-11-22", "2026-11-22", "2026-11-22", "2026-11-22"]);
      expect(mods.slice(6, 9)).toEqual(["2026-11-26", "2026-11-26", "2026-11-26"]);
      expect(mods.slice(9, 11)).toEqual(["2026-11-30", "2026-11-30"]);
      expect(mods.slice(11)).toEqual(["2026-12-19"]);
    } finally {
      if (prev === undefined) delete process.env.BUILD_DATE;
      else process.env.BUILD_DATE = prev;
    }
  });
});

describe("footer", () => {
  it("every page shows the localized footerLastUpdated with <time datetime> and links About (no Contact link while D10 is open)", () => {
    for (const { l, p, html } of all) {
      const d = contentDate(p);
      expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const footer = html.slice(html.indexOf('<footer class="site-footer">'));
      const label = COPY[l].footerLastUpdated;
      expect(label, l).toContain("{date}");
      const expected = escq(label).replace("{date}", `<time datetime="${d}">${d}</time>`);
      expect(footer, `${l} ${p}`).toContain(`<p class="footer-updated">${expected}</p>`);
      expect(footer).not.toContain("{date}");
      if (l !== "en") expect(footer, `${l} ${p}`).not.toContain("Last updated");
      expect(footer).toContain('href="/about/"');
      expect(/contact/i.test(footer)).toBe(false);
    }
  });
});

describe("lists and tables (words unchanged)", () => {
  it("splitNumberedSteps splits body.howTo.p1 on its own 1./2./3. markers in all 4 locales; text preserved", () => {
    for (const l of LOCS) {
      const src = COPY[l][LIST_KEYS.steps];
      const sp = splitNumberedSteps(src)!;
      expect(sp, l).not.toBeNull();
      expect(sp.steps.length).toBe(3);
      // removing only the markers and whitespace, the characters are identical
      const strip = (s: string) => s.replace(/\s+/g, "");
      expect(strip(sp.intro + sp.steps.map((x, i) => `${i + 1}.${x}`).join(""))).toBe(strip(src));
      const h = home(l);
      expect(h).toContain(`<p>${escq(sp.intro)}</p>`);
      expect(h).toContain(`<ol class="steps">${sp.steps.map((x) => `<li>${escq(x)}</li>`).join("")}</ol>`);
    }
    expect(splitNumberedSteps("C4 is about 261.6 Hz.")).toBeNull();
    expect(splitNumberedSteps("No markers here.")).toBeNull();
  });
  it("tips render as <ul>, sentence split is lossless in all locales", () => {
    for (const l of LOCS) {
      const src = COPY[l][LIST_KEYS.tips];
      const ss = splitSentences(src);
      expect(ss.join("")).toBe(src);
      expect(ss.length).toBeGreaterThan(1);
      expect(home(l)).toContain(`<ul class="tips">${ss.map((x) => `<li>${escq(x.trim())}</li>`).join("")}</ul>`);
    }
  });
  it("views table: existing view labels as row headers, existing paragraphs verbatim as cells", () => {
    for (const l of LOCS) {
      const t = COPY[l];
      expect(home(l)).toContain(
        `<table class="views-table"><tbody><tr><th scope="row">${escq(t["view.keyboard"])}</th><td>${escq(t["body.views.p1"])}</td></tr><tr><th scope="row">${escq(t["view.line"])}</th><td>${escq(t["body.views.p2"])}</td></tr></tbody></table>`,
      );
    }
  });
  it("gated keys still do not render", () => {
    for (const l of LOCS) for (const k of GATED_KEYS) expect(home(l), `${l} ${k}`).not.toContain(escq(COPY[l][k]));
  });
  it("v5: scoring.p1 / notation.p1 / allowMicSteps render as intro <p> + <ol class=steps> in all 4 locales (like howTo.p1); text preserved", () => {
    expect([...NUMBERED_KEYS]).toEqual(["body.howTo.p1", "body.scoring.p1", "body.notation.p1", "allowMicSteps"]);
    const expectedCount: Record<string, number> = { "body.scoring.p1": 3, "body.notation.p1": 2, allowMicSteps: 3 };
    for (const l of LOCS) {
      for (const [k, n] of Object.entries(expectedCount)) {
        const src = COPY[l][k as keyof (typeof COPY)["en"]];
        const sp = splitNumberedSteps(src)!;
        expect(sp, `${l} ${k}`).not.toBeNull();
        expect(sp.steps.length, `${l} ${k}`).toBe(n);
        expect(sp.intro.length, `${l} ${k}`).toBeGreaterThan(0);
        const strip = (s: string) => s.replace(/\s+/g, "");
        expect(strip(sp.intro + sp.steps.map((x, i) => `${i + 1}.${x}`).join("")), `${l} ${k}`).toBe(strip(src));
        const h = home(l);
        expect(h, `${l} ${k}`).toContain(`<p>${escq(sp.intro)}</p>`);
        expect(h, `${l} ${k}`).toContain(`<ol class="steps">${sp.steps.map((x) => `<li>${escq(x)}</li>`).join("")}</ol>`);
        expect(h, `${l} ${k}`).not.toContain(`<p>${escq(src)}</p>`);
      }
      // allowMicSteps list sits right under the #allow-mic H2
      expect(home(l)).toMatch(/<h2 id="allow-mic">[^<]+<\/h2>\s*<p>[^<]+<\/p>\s*<ol class="steps">/);
    }
  });
  it("v5: decimals and plain numbers are never mis-split (261.6, 440, 3 rounds, C4 to B4.)", () => {
    expect(splitNumberedSteps("C4 is about 261.6 Hz and A4 is 440 Hz.")).toBeNull();
    expect(splitNumberedSteps("It has 3 rounds. Targets run from C4 to B4.")).toBeNull();
    const sp = splitNumberedSteps("Intro with 261.6 Hz and 440 Hz. 1. One at 1.5 s. 2. Two.")!;
    expect(sp.intro).toBe("Intro with 261.6 Hz and 440 Hz.");
    expect(sp.steps).toEqual(["One at 1.5 s.", "Two."]);
  });
});

describe("v5 citations (copy v3 {citeN} + Sources)", () => {
  const citeNums = Object.keys(COPY.en)
    .map((k) => /^cite\.(\d+)\.label$/.exec(k)?.[1])
    .filter(Boolean)
    .map(Number)
    .sort((a, b) => a - b);
  it("CITE_SOURCES matches the cite.N.label/url keys in en.json exactly (a new source fails loudly)", () => {
    expect(citeNums.length).toBeGreaterThan(0);
    expect(CITE_SOURCES.map(([a, b]) => `${a}|${b}`)).toEqual(citeNums.map((n) => `cite.${n}.label|cite.${n}.url`));
  });
  it("every {citeN} in the copy has a cite.N entry; the label/url are identical across locales and https", () => {
    for (const l of LOCS) {
      for (const v of Object.values(COPY[l])) for (const m of v.matchAll(/\{cite(\d+)\}/g)) expect(citeNums, `${l} ${m[0]}`).toContain(Number(m[1]));
      for (const n of citeNums) {
        const k = `cite.${n}.url` as keyof (typeof COPY)["en"];
        expect(COPY[l][k]).toBe(COPY.en[k]);
        expect(COPY[l][k].startsWith("https://")).toBe(true);
      }
    }
  });
  it("Sources section: H2 #sources + <ol class=sources> with every source as an escaped https link, new tab, noopener noreferrer", () => {
    for (const l of LOCS) {
      const t = COPY[l];
      const items = citeNums
        .map((n) => {
          const url = t[`cite.${n}.url` as keyof typeof t];
          const label = t[`cite.${n}.label` as keyof typeof t];
          return `<li id="source-${n}"><a class="cite" href="${escq(url)}" rel="noopener noreferrer" target="_blank">${escq(label)}</a></li>`;
        })
        .join("");
      const h = home(l);
      expect(h).toContain(`<h2 id="sources">${escq(t["body.h2.sources"])}</h2>\n      <ol class="sources">${items}</ol>`);
      // order: explainer sections → Sources → allow-mic → FAQ
      expect(h.indexOf('id="sources"')).toBeLessThan(h.indexOf('id="allow-mic"'));
      expect(h.indexOf(escq(t["body.h2.notInVersion"]))).toBeLessThan(h.indexOf('id="sources"'));
    }
  });
  it("every external <a> on the home pages is a citation link with target=_blank + rel noopener noreferrer, https only", () => {
    for (const l of LOCS) {
      const ext = [...home(l).matchAll(/<a\b[^>]*href="(https?:)?\/\/[^"]*"[^>]*>/g)].map((m) => m[0]);
      expect(ext.length).toBeGreaterThan(citeNums.length - 1);
      for (const a of ext) {
        expect(a, `${l} ${a}`).toMatch(/^<a class="cite" href="https:\/\/[^"]+" rel="noopener noreferrer" target="_blank">$/);
      }
    }
  });
  it("no automatic requests to cited sites: no preconnect/prefetch/preload/dns-prefetch, no <img>/<iframe>/<script src> or favicon from them", () => {
    const hosts = citeNums.map((n) => new URL(COPY.en[`cite.${n}.url` as keyof (typeof COPY)["en"]]).host);
    for (const { l, p, html } of all) {
      expect(html, `${l} ${p}`).not.toMatch(/rel="(preconnect|prefetch|preload|dns-prefetch|prerender|modulepreload)"/);
      expect(html).not.toMatch(/<(img|iframe|script|source|video|audio|embed|object)\b[^>]*(src|href|data)="https?:\/\//);
      // <link> with an absolute URL is only allowed for canonical / hreflang alternates (never fetched by browsers)
      for (const m of html.matchAll(/<link\b[^>]*href="https?:\/\/[^"]*"[^>]*>/g)) expect(m[0], `${l} ${p}`).toMatch(/^<link rel="(canonical|alternate)" /);
      for (const h of hosts) {
        const tags = [...html.matchAll(/<[^>]+>/g)].map((m) => m[0]).filter((x) => x.includes(h));
        for (const tag of tags) expect(tag.startsWith('<a class="cite" '), `${l} ${p} ${tag}`).toBe(true);
      }
    }
  });
  it("withCites escapes text first, rejects non-https / unknown sources at build time", () => {
    const t = { ...COPY.en, "cite.1.label": 'A <b>"x"</b> & y' } as never;
    expect(withCites("<i>{cite1}</i>", t)).toBe(
      `&lt;i&gt;<a class="cite" href="${escq(COPY.en["cite.1.url"])}" rel="noopener noreferrer" target="_blank">A &lt;b&gt;&quot;x&quot;&lt;/b&gt; &amp; y</a>&lt;/i&gt;`,
    );
    expect(() => withCites("{cite99}", COPY.en as never)).toThrow();
    for (const bad of ["http://example.com/", "javascript:alert(1)", "data:text/html,x", "//example.com/", "/local", "https://user:pw@example.com/"]) {
      expect(() => safeCiteHref(bad), bad).toThrow();
      expect(() => withCites("{cite1}", { ...COPY.en, "cite.1.url": bad } as never), bad).toThrow();
    }
    expect(safeCiteHref("https://en.wikipedia.org/wiki/Scientific_pitch_notation")).toBe("https://en.wikipedia.org/wiki/Scientific_pitch_notation");
  });
  it("FAQPage JSON-LD carries no {citeN} placeholders or HTML", () => {
    for (const l of LOCS) {
      const s = JSON.stringify(jsonLd(l, COPY[l] as never));
      expect(s).not.toMatch(/\{cite\d+\}/);
      expect(s).not.toContain("<a ");
    }
  });
});

describe("sitemap.xml / llms.txt / robots.txt", () => {
  it("sitemap: 4 locale homes, plus two English listening pages and no locale copies", () => {
    const x = sitemapXml();
    const locs = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([
      `${O}/`,
      `${O}/ja/`,
      `${O}/de/`,
      `${O}/es/`,
      `${O}/perfect-pitch-test/`,
      `${O}/interval-ear-training/`,
      `${O}/reverse-audio/`,
      `${O}/guess-the-word/`,
      `${O}/reverse-challenges/`,
      `${O}/pitch-detector/`,
      `${O}/pitch-shifter/`,
      `${O}/vocal-range-test/`,
    ]);
    expect(x).not.toContain("/guess-the-song/");
    const urls = x.split("<url>").slice(1);
    for (const u of urls.slice(0, 4)) {
      const alts = [...u.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]}=${m[2]}`);
      expect(alts).toEqual([`en=${O}/`, `ja=${O}/ja/`, `de=${O}/de/`, `es=${O}/es/`, `x-default=${O}/`]);
    }
    for (const u of urls.slice(4)) {
      const alts = [...u.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]}=${m[2]}`);
      expect(alts.map((a) => a.split("=")[0])).toEqual(["en", "x-default"]);
      expect(u).not.toContain("/ja/");
    }
    expect(x).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(x).not.toContain("/absolute-pitch-test/");
    expect(x).not.toContain("/ear-training/");
    const notes = listeningJsonLd("perfect-pitch");
    expect(JSON.stringify(notes)).not.toContain("aggregateRating");
    expect(JSON.stringify(notes)).not.toContain("offers");
  });
  it("generated public/sitemap.xml and public/llms.txt match the generators", () => {
    const sitemap = fs.readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
    const lastmod = sitemap.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
    expect(lastmod).toBeTruthy();
    const prev = process.env.BUILD_DATE;
    process.env.BUILD_DATE = lastmod;
    try {
      expect(sitemap).toBe(sitemapXml());
      expect(fs.readFileSync(path.join(root, "public/llms.txt"), "utf8")).toBe(llmsTxt());
    } finally {
      if (prev === undefined) delete process.env.BUILD_DATE;
      else process.env.BUILD_DATE = prev;
    }
  });
  it("llms.txt reuses existing copy only (description, H1, titles, H2s)", () => {
    const t = llmsTxt();
    expect(t.startsWith("# SingMatch\n")).toBe(true);
    expect(t).toContain(`> ${COPY.en["meta.description"]}`);
    for (const l of shippedLocales()) expect(t).toContain(COPY[l.code]["meta.title"]);
    expect(t).toContain(COPY.en["body.h2.howTo"]);
    expect(t).toContain(`- ${COPY.en["body.h2.sources"]}\n`);
    expect(t).not.toMatch(/\{cite\d+\}/);
    expect(t).not.toContain(COPY.en["body.h2.privacy"]); // gated H2 stays out
  });
  it("robots.txt allows crawling and lists the sitemap", () => {
    const r = fs.readFileSync(path.join(root, "public/robots.txt"), "utf8");
    expect(r).toMatch(/^User-agent: \*$/m);
    expect(r).toMatch(/^Allow: \/$/m);
    expect(r).toMatch(/^Sitemap: https:\/\/singmatch\.app\/sitemap\.xml$/m);
    expect(r).not.toMatch(/Disallow:\s*\//i);
    expect(r.split("\n").filter((x) => /^(User-agent|Disallow|Allow):/i.test(x))).toEqual(["User-agent: *", "Allow: /"]);
  });
  it("pages omit noindex robots meta", () => {
    for (const { html } of all) {
      expect(html).not.toMatch(/<meta\b[^>]*\bname=["']robots["'][^>]*noindex/i);
      expect(html).not.toContain("noindex, nofollow");
    }
  });
  it("footerPreview sentences are absent from copy, pages and llms.txt", () => {
    const banned = [
      "Private preview — not published and not indexed.",
      "Private preview — not published, not indexed.",
      "Vista previa privada: no publicada ni indexada.",
      "非公開プレビュー：公開されておらず、検索エンジンにも登録されていません。",
      "Private Vorschau – nicht veröffentlicht und nicht indexiert.",
      "Private Vorschau - nicht veröffentlicht und nicht indexiert.",
    ];
    for (const loc of ["en", "ja", "de", "es"]) expect(COPY[loc].footerPreview).toBe("");
    for (const phrase of banned) {
      for (const { html } of all) expect(html).not.toContain(phrase);
      expect(llmsTxt()).not.toContain(phrase);
    }
  });
});
