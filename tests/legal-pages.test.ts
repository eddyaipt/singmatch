/**
 * English legal pages: headings and paragraphs are escaped text, and the
 * retired placeholder / private-preview sentences cannot come back.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LEGAL_LAST_UPDATED, SITE } from "../src/lib/config.ts";
import { pageLocales } from "../src/lib/i18n.ts";
import { legalUpdatedHtml, renderLegalBody, renderPage } from "../src/lib/render.ts";
import { COPY } from "../src/strings/copy.ts";

const root = path.resolve(__dirname, "..");

export const BANNED_PUBLIC = [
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
] as const;

const TERMS_H2 = [
  "1. About these terms",
  "2. Using the tools",
  "3. Reasonable use",
  "4. Practice feedback, not professional advice",
  "5. Accuracy and limitations",
  "6. Intellectual property and third-party software",
  "7. Availability and responsibility",
  "8. Changes and contact",
];

const PRIVACY_H2 = [
  "1. Who is responsible",
  "2. Microphone access and audio",
  "3. Session state and browser settings",
  "4. Website requests, hosting and security",
  "5. Cookies, local storage and analytics",
  "6. External links and contacting us",
  "7. Your choices and requests",
  "8. Changes to this notice",
];

describe("legal page renderer", () => {
  it("escapes text and turns ## blocks into h2, with in-site paths as links", () => {
    const html = renderLegalBody("## Hi <script>\n\nSee /privacy/ & /licenses/.");
    expect(html).toBe(
      `<h2>Hi &lt;script&gt;</h2>\n<p>See <a href="/privacy/">/privacy/</a> &amp; <a href="/licenses/">/licenses/</a>.</p>`,
    );
    expect(html).not.toContain("<script>");
  });
  it("publication date is the 2026-11-22 release date", () => {
    expect(LEGAL_LAST_UPDATED).toBe("2026-11-22");
    expect(legalUpdatedHtml()).toBe('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
  });
});

describe("terms and privacy copy", () => {
  it("keeps gates, glance wording, and the support address on the contact line", () => {
    expect(SITE.renderGateNet).toBe(false);
    expect(SITE.renderGateK1).toBe(false);
    expect(SITE.renderGateFree).toBe(true);
    expect(SITE.operatorName).toBeNull();
    expect(COPY.en["glance.testValue"]).toBe("3 rounds by default, target notes from C4 to B4, in tune = within 30 cents");
    expect(COPY.en["glance.priceValue"]).toBe("Free");
  });
  it("uses one English legal text in all four locales and keeps /terms/ and /privacy/ untranslated", () => {
    expect(pageLocales("terms").map((l) => l.code)).toEqual(["en"]);
    expect(pageLocales("privacy").map((l) => l.code)).toEqual(["en"]);
    for (const loc of ["ja", "de", "es"]) {
      expect(COPY[loc].termsBody).toBe(COPY.en.termsBody);
      expect(COPY[loc].privacyBody).toBe(COPY.en.privacyBody);
      expect(COPY[loc].termsTitle).toBe("Terms of use");
      expect(COPY[loc].privacyTitle).toBe("Privacy");
      expect(COPY[loc].footerPreview).toBe("");
    }
  });
  it("renders section headings and the Match Stop versus End test distinction", () => {
    const terms = renderPage("en", "terms");
    const privacy = renderPage("en", "privacy");
    expect(terms).toContain('<main class="page legal">');
    expect(privacy).toContain('<main class="page legal">');
    expect(terms).toContain('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
    expect(privacy).toContain('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
    expect(terms).toContain("This website is individually operated under the name singmatch (the operator).");
    expect(privacy).toContain("This website is individually operated under the name singmatch (the operator).");
    for (const h of TERMS_H2) expect(terms).toContain(`<h2>${h}</h2>`);
    for (const h of PRIVACY_H2) expect(privacy).toContain(`<h2>${h}</h2>`);
    expect(terms).not.toContain("## ");
    expect(privacy).not.toContain("## ");
    expect(privacy).toContain("In the current client source, that Stop does not stop the microphone stream.");
    expect(privacy).toContain("End test does stop it");
    expect(privacy).toContain("Stop listening stops the microphone tracks");
    expect(privacy).toContain("window.__singmatchEvents");
    expect(privacy).toContain("support@singmatch.app");
    expect(terms).toContain("support@singmatch.app");
    expect(terms).toContain('<a href="/privacy/">/privacy/</a>');
    expect(terms).toContain('<a href="/licenses/">/licenses/</a>');
    expect(privacy).not.toContain("the operator of this website");
    expect(terms).not.toContain("the operator of this website");
    expect(privacy).toContain('<script type="module" src="/src/menuMain.ts"></script>');
    expect(terms).toContain('<script type="module" src="/src/menuMain.ts"></script>');
    expect(privacy).not.toContain('src="/src/main.ts"');
    expect(terms).not.toContain('src="/src/main.ts"');
    expect(privacy).not.toContain('src="/src/listeningMain.ts"');
    expect(terms).not.toContain('src="/src/reverseMain.ts"');
  });
  it("does not ship placeholder, private-preview, or lawyer-review sentences", () => {
    const blobs = [
      COPY.en.termsBody,
      COPY.en.privacyBody,
      COPY.en.footerPreview,
      renderPage("en", "terms"),
      renderPage("en", "privacy"),
      fs.readFileSync(path.join(root, "public/llms.txt"), "utf8"),
    ];
    for (const phrase of BANNED_PUBLIC) for (const blob of blobs) expect(blob).not.toContain(phrase);
    const generated = ["terms/index.html", "privacy/index.html"].map((p) => fs.readFileSync(path.join(root, p), "utf8"));
    for (const html of generated) {
      expect(html).toContain('<time datetime="2026-11-22">2026-11-22</time>');
      expect(html).toContain("individually operated under the name singmatch");
      for (const phrase of BANNED_PUBLIC) expect(html).not.toContain(phrase);
    }
    expect(generated[0]).toContain("<h2>1. About these terms</h2>");
    expect(generated[1]).toContain("does not stop the microphone stream");
  });
});
