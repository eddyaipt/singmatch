import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  LOCALES,
  PAGES,
  alternates,
  canonical,
  localePath,
  outputFile,
  pageLocales,
  parsePath,
  redirectFor,
  shippedLocales,
} from "../src/lib/i18n.ts";
import { SITE } from "../src/lib/config.ts";
import { faqVisible, jsonLd, renderPage } from "../src/lib/render.ts";
import { COPY, COPY_KEYS, GATED_KEYS, GATES, INTENTIONALLY_UNUSED } from "../src/strings/copy.ts";
import { getStrings } from "../src/strings/index.ts";

const O = SITE.origin;

describe("locale registry", () => {
  it("13 reserved locales, 4 shipped (en/ja/de/es), en default at /", () => {
    expect(LOCALES.length).toBe(13);
    expect(new Set(LOCALES.map((l) => l.code)).size).toBe(13);
    expect(shippedLocales().map((l) => l.code)).toEqual(["en", "ja", "de", "es"]);
    expect(DEFAULT_LOCALE).toBe("en");
  });
  it("URL prefixes", () => {
    expect(localePath("en")).toBe("/");
    expect(localePath("ja")).toBe("/ja/");
    expect(localePath("de")).toBe("/de/");
    expect(localePath("es")).toBe("/es/");
    expect(localePath("en", "privacy")).toBe("/privacy/");
    expect(outputFile("ja", "home")).toBe("ja/index.html");
  });
});

describe("hreflang / canonical", () => {
  it("home: reciprocal en/ja/de/es + x-default → /", () => {
    const alts = alternates("home");
    expect(alts).toEqual([
      { hreflang: "en", href: `${O}/` },
      { hreflang: "ja", href: `${O}/ja/` },
      { hreflang: "de", href: `${O}/de/` },
      { hreflang: "es", href: `${O}/es/` },
      { hreflang: "x-default", href: `${O}/` },
    ]);
    // reciprocity: every locale's page renders the identical alternate set
    const sets = shippedLocales().map((l) => [...renderPage(l.code, "home").matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]}=${m[2]}`).join("|"));
    expect(new Set(sets).size).toBe(1);
    expect(sets[0].split("|").length).toBe(5);
  });
  it("self canonical on every page", () => {
    for (const p of PAGES)
      for (const l of pageLocales(p)) {
        const html = renderPage(l.code, p);
        expect(html).toContain(`<link rel="canonical" href="${canonical(l.code, p)}" />`);
        expect(canonical(l.code, p)).toBe(O + localePath(l.code, p));
      }
  });
  it("legal/about pages are English only (总管 L3) with en + x-default only", () => {
    for (const p of ["about", "privacy", "terms", "licenses"] as const) {
      expect(pageLocales(p).map((l) => l.code)).toEqual(["en"]);
      expect(alternates(p).map((a) => a.hreflang)).toEqual(["en", "x-default"]);
    }
    const ja = renderPage("ja", "home");
    expect(ja).toContain('href="/privacy/"');
    expect(ja).toContain('href="/terms/"');
    expect(ja).toContain('href="/licenses/"');
  });
  it("parsePath / redirects (no language auto-redirect; only /voice-tuner/ and /en/ 301s)", () => {
    expect(parsePath("/")).toEqual({ locale: "en", page: "home" });
    expect(parsePath("/ja/")).toEqual({ locale: "ja", page: "home" });
    expect(parsePath("/de")).toEqual({ locale: "de", page: "home" });
    expect(parsePath("/privacy/")).toEqual({ locale: "en", page: "privacy" });
    expect(parsePath("/ja/privacy/")).toBeNull();
    expect(parsePath("/fr/")).toBeNull(); // reserved, not shipped
    expect(redirectFor("/voice-tuner/")).toBe("/");
    expect(redirectFor("/voice-tuner")).toBe("/");
    expect(redirectFor("/es/voice-tuner/")).toBe("/es/");
    expect(redirectFor("/en/")).toBe("/");
    expect(redirectFor("/ja/")).toBeNull();
    expect(redirectFor("/")).toBeNull();
    expect(parsePath("/perfect-pitch-test/")).toEqual({ locale: "en", page: "perfect-pitch" });
    expect(parsePath("/interval-ear-training/")).toEqual({ locale: "en", page: "intervals" });
    expect(parsePath("/reverse-audio/")).toEqual({ locale: "en", page: "reverse-audio" });
    expect(parsePath("/guess-the-word/")).toEqual({ locale: "en", page: "guess-word" });
    expect(parsePath("/reverse-challenges/")).toEqual({ locale: "en", page: "reverse-challenges" });
    expect(parsePath("/pitch-detector/")).toEqual({ locale: "en", page: "pitch-detector" });
    expect(parsePath("/pitch-shifter/")).toEqual({ locale: "en", page: "pitch-shifter" });
    expect(parsePath("/ja/pitch-detector/")).toBeNull();
    expect(parsePath("/ja/pitch-shifter/")).toBeNull();
    expect(parsePath("/guess-the-song/")).toBeNull();
    expect(parsePath("/ja/perfect-pitch-test/")).toBeNull();
    expect(parsePath("/ja/reverse-audio/")).toBeNull();
    expect(parsePath("/absolute-pitch-test/")).toBeNull();
    expect(parsePath("/ear-training/")).toBeNull();
  });
  it("listening pages are English only, with en + x-default and no locale copies", () => {
    for (const p of ["perfect-pitch", "intervals"] as const) {
      expect(pageLocales(p).map((l) => l.code)).toEqual(["en"]);
      expect(alternates(p).map((a) => a.hreflang)).toEqual(["en", "x-default"]);
      expect(canonical("en", p)).toBe(`${O}${localePath("en", p)}`);
      const html = renderPage("en", p);
      expect(html).toContain(`<link rel="canonical" href="${O}${localePath("en", p)}" />`);
      expect(html).not.toContain(`hreflang="ja" href="${O}/ja/`);
      expect(html).toContain('href="/ja/" hreflang="ja"');
      expect(html).not.toContain("getUserMedia");
      expect(html).not.toContain("aggregateRating");
      expect(html).not.toContain('"offers"');
    }
    const ja = renderPage("ja", "home");
    expect(ja).toContain('href="/perfect-pitch-test/"');
    expect(ja).toContain("English only.");
    expect(ja).toContain('hreflang="ja"');
  });
});

describe("rendered pages", () => {
  const all = PAGES.flatMap((p) => pageLocales(p).map((l) => ({ l: l.code, p, html: renderPage(l.code, p) })));
  it("16 pages, no robots noindex meta, correct <html lang>", () => {
    expect(all.length).toBe(16);
    for (const { l, html } of all) {
      expect(html).not.toMatch(/<meta\b[^>]*\bname=["']robots["'][^>]*noindex/i);
      expect(html).not.toContain("noindex, nofollow");
      expect(html).toContain(`<html lang="${l}">`);
    }
  });
  it("uses approved copy: title / H1 / description per locale", () => {
    for (const l of ["en", "ja", "de", "es"]) {
      const html = renderPage(l, "home");
      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      expect(html).toContain(`<title>${esc(COPY[l]["meta.title"])}</title>`);
      expect(html).toContain(`<h1>${esc(COPY[l]["page.h1"])}</h1>`);
      expect(html).toContain(`content="${esc(COPY[l]["meta.description"])}"`);
      expect(html).not.toMatch(/\[TODO [a-z]{2}\] .*<\/h1>/);
    }
  });
  it("gated keys are not rendered (GATE-NET / GATE-K1 off), incl. new bodyGated.*", () => {
    expect([...GATED_KEYS].sort()).toEqual(
      ["body.h2.privacy", "bodyGated.privacy.p1", "bodyGated.scoring.rule", "chip.noUpload", "faqGated.f1.a", "faqGated.f1.q", "faqGated.f4.a", "faqGated.f4.q", "glance.inputValue"].sort(),
    );
    const escq = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    for (const l of ["en", "ja", "de", "es"]) {
      const html = renderPage(l, "home");
      for (const k of GATED_KEYS) expect(html.includes(escq(COPY[l][k])), `${l} ${k}`).toBe(false);
    }
  });
  it("glance.testValue is NOT gated and renders in all 4 locales (阁主 21:15)", () => {
    expect(Object.keys(GATES)).not.toContain("glance.testValue");
    const escq = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    for (const l of ["en", "ja", "de", "es"]) expect(renderPage(l, "home")).toContain(`<dd>${escq(COPY[l]["glance.testValue"])}</dd>`);
  });
  it("'Free' wording stays displayed (GATE-FREE on)", () => {
    expect(SITE.renderGateFree).toBe(true);
    const escq = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    for (const l of ["en", "ja", "de", "es"]) expect(renderPage(l, "home")).toContain(`<dd>${escq(COPY[l]["glance.priceValue"])}</dd>`);
  });
  it("6 visible H2 sections render their copy-v3 body keys; no 'Body copy pending' / bodyPending text", () => {
    const escq = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const bodies = ["body.howTo.p1", "body.howTo.p2", "body.views.p1", "body.views.p2", "body.scoring.p1", "body.scoring.p2", "body.notation.p1", "body.notation.p2", "body.tips.p1", "body.notInVersion.p1"] as const;
    for (const l of ["en", "ja", "de", "es"]) {
      const html = renderPage(l, "home");
      // v4: views p1/p2 render as table cells, howTo.p1 as intro + <ol>, tips.p1 as <ul> — words unchanged
      // (character-level checks in tests/seo-geo.test.ts). v5 (copy v3): scoring.p1 / notation.p1 render like
      // howTo.p1 (intro + <ol>), and {citeN} in a <p> becomes a link built from cite.N.* (expected HTML built here,
      // independently of render.ts). All other body keys stay verbatim <p>.
      const t = COPY[l];
      const citeHtml = (v: string) =>
        escq(v).replace(/\{cite(\d)\}/g, (_m, n) => `<a class="cite" href="${escq(t[`cite.${n}.url` as keyof typeof t])}" rel="noopener noreferrer" target="_blank">${escq(t[`cite.${n}.label` as keyof typeof t])}</a>`);
      const asList: Record<string, (v: string) => string> = {
        "body.views.p1": (v) => `<td>${escq(v)}</td>`,
        "body.views.p2": (v) => `<td>${escq(v)}</td>`,
        "body.howTo.p1": () => '<ol class="steps">',
        "body.scoring.p1": () => '<ol class="steps">',
        "body.notation.p1": () => '<ol class="steps">',
        "body.tips.p1": () => '<ul class="tips">',
      };
      for (const k of bodies) expect(html, `${l} ${k}`).toContain(asList[k] ? asList[k](COPY[l][k]) : `<p>${citeHtml(COPY[l][k])}</p>`);
      expect(html).not.toMatch(/\{cite\d+\}/);
      expect(html).not.toContain('class="todo"');
      expect(html).not.toContain(escq(COPY[l].bodyPending));
      expect(html).not.toMatch(/Body copy pending/i);
    }
  });
  it("no 'no ads' style wording in any built page or copy", () => {
    const ban = /no ads|ad-free|ad free|広告なし|広告ゼロ|werbefrei|ohne werbung|keine werbung|sin anuncios|sin publicidad/i;
    for (const { html } of all) expect(ban.test(html)).toBe(false);
  });
  it("no ads or non-Clarity analytics tags", () => {
    for (const { html } of all) expect(/gtag|googletagmanager|google-analytics|adsbygoogle|plausible|umami/i.test(html)).toBe(false);
  });
  it("FAQPage JSON-LD = visible FAQ verbatim (F2,F3,F5,F7,F8,F9)", () => {
    for (const l of ["en", "ja", "de", "es"]) {
      const t = getStrings(l);
      const ld = jsonLd(l, t)[1] as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
      expect(ld.mainEntity.map((q) => q.name)).toEqual(faqVisible().map(([q]) => t[q]));
      expect(faqVisible().map(([q]) => q)).toEqual(["faq.f2.q", "faq.f3.q", "faq.f5.q", "faq.f7.q", "faq.f8.q", "faq.f9.q"]);
      const app = jsonLd(l, t)[0] as Record<string, unknown>;
      expect(app.offers).toBeUndefined(); // D4
    }
  });
});

describe("copy coverage", () => {
  const LOCS = ["en", "ja", "de", "es"];
  const enJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../i18n-copy/en.json"), "utf8"));
  it("copy JSON (v3): key count derived from en.json (157 in copy v3) and from key-status.csv; identical key sets in all 4 locales", () => {
    const n = Object.keys(enJson).length;
    // Independent count: key-status.csv from the same copy delivery lists every key once (header excluded).
    const csvKeys = fs
      .readFileSync(path.resolve(__dirname, "../i18n-copy/key-status.csv"), "utf8")
      .split(/\r?\n/)
      .slice(1)
      .filter((x) => x.trim())
      .map((x) => x.split(",")[0]);
    expect(csvKeys.length).toBe(n);
    expect([...csvKeys].sort()).toEqual(Object.keys(enJson).sort());
    expect(n).toBeGreaterThanOrEqual(157); // copy v3 baseline; never silently shrinks below it
    expect(COPY_KEYS.length).toBe(n);
    for (const l of LOCS) expect(Object.keys(COPY[l]).sort()).toEqual([...COPY_KEYS].sort());
  });
  it("no [TODO marker in any string of any locale; getStrings == JSON", () => {
    for (const l of LOCS) {
      const t = getStrings(l);
      for (const k of COPY_KEYS) {
        expect(t[k].includes("[TODO"), `${l} ${k}`).toBe(false);
        expect(t[k]).toBe(COPY[l][k]);
      }
    }
  });
  it("no hardcoded English drafts left in src (extra.ts removed; JSON wins)", () => {
    expect(fs.existsSync(path.resolve(__dirname, "../src/strings/extra.ts"))).toBe(false);
    const src = ["src/ui/app.ts", "src/lib/render.ts", "src/strings/index.ts"].map((f) => fs.readFileSync(path.resolve(__dirname, "..", f), "utf8")).join("\n");
    expect(src).not.toContain("[TODO");
    expect(src).not.toContain("Recording your pitch");
  });
  it("11 EN-ONLY legal/About keys are intentionally identical to English in ja/de/es", () => {
    const enOnly = ["aboutTitle", "aboutBody", "privacyTitle", "privacyBody", "privacyOperator", "operatorPending", "termsTitle", "termsBody", "licensesTitle", "licensesIntro", "licensesTones"] as const;
    for (const l of ["ja", "de", "es"]) for (const k of enOnly) expect(COPY[l][k]).toBe(COPY.en[k]);
  });
  it("privacy operator line keeps the existing contact string; no invented legal entity", () => {
    expect(COPY.en.privacyOperator).toBe("Operator contact: {operator}");
    expect(COPY.en.operatorPending).toBe("support@singmatch.app");
    expect(SITE.operatorName).toBeNull();
    const html = renderPage("en", "privacy");
    expect(html).toContain("Operator contact: support@singmatch.app");
    expect(html).not.toContain("[Pending: operator name and contact details]");
    expect(html).not.toContain("[Pending]");
    expect(html).not.toContain("has not been reviewed by a lawyer");
  });
  it("v7: German letter-mode body examples use Cis names; en/ja/es letterSharpNames stay C#", () => {
    expect(COPY.de["notes.letterSharpNames"]).toBe("Cis,Dis,Fis,Gis,Ais");
    for (const l of ["en", "ja", "es"]) expect(COPY[l]["notes.letterSharpNames"]).toBe("C#,D#,F#,G#,A#");
    expect(COPY.de["body.notation.p1"]).toContain("Cis4");
    expect(COPY.de["body.notation.p1"]).not.toContain("C#4");
    expect(COPY.de["body.notation.p2"]).toContain("Andere erhöhte Töne erscheinen als Cis, Dis, Fis, Gis und Ais, zum Beispiel Cis4; in der festen-Do-Anzeige als do#4.");
    expect(COPY.de["body.notation.p2"]).not.toContain("C#4");
    const deHome = renderPage("de", "home");
    expect(deHome).toContain("Cis4");
    expect(deHome).toContain("Cis, Dis, Fis, Gis und Ais");
    expect(deHome).not.toContain("C#4");
    expect(deHome).toContain("do#4");
    expect(renderPage("en", "home")).toContain("C#4");
  });
  it("every key is referenced by the source, or explicitly gated / intentionally unused", () => {
    const src = ["src/ui/app.ts", "src/lib/render.ts", "src/strings/copy.ts"].map((f) => fs.readFileSync(path.resolve(__dirname, "..", f), "utf8")).join("\n");
    const used = (k: string) => src.includes(`"${k}"`) || (/^\w+$/.test(k) && new RegExp(`\\bt\\.${k}\\b`).test(src));
    const unused = COPY_KEYS.filter((k) => !used(k) && !(k in GATES) && !INTENTIONALLY_UNUSED.includes(k));
    expect(unused).toEqual([]);
  });
});
