/**
 * English legal pages: headings and paragraphs are escaped text, and the
 * retired placeholder / private-preview sentences cannot come back.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PRIVACY_LAST_UPDATED, SITE, TERMS_LAST_UPDATED } from "../src/lib/config.ts";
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
    const html = renderLegalBody("## Hi <script>\n\nSee /privacy/ & /licenses/.\n\n- `<b>` and /terms/\n- See [Docs](https://learn.microsoft.com/en-us/clarity/faq).");
    expect(html).toBe(
      `<h2>Hi &lt;script&gt;</h2>\n<p>See <a href="/privacy/">/privacy/</a> &amp; <a href="/licenses/">/licenses/</a>.</p>\n<ul><li><code>&lt;b&gt;</code> and <a href="/terms/">/terms/</a></li><li>See <a href="https://learn.microsoft.com/en-us/clarity/faq" rel="noopener noreferrer" target="_blank">Docs</a>.</li></ul>`,
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("`");
    expect(renderLegalBody("Keep [x](javascript:alert(1)) as text.")).not.toContain("href=\"javascript:");
    expect(() => renderLegalBody("Bad [x](https://user:pw@example.com/).")).toThrow(/plain https/);
  });
  it("splits the legal dates: Terms stay 2026-11-22 and Privacy is 2026-11-28", () => {
    expect(TERMS_LAST_UPDATED).toBe("2026-11-22");
    expect(PRIVACY_LAST_UPDATED).toBe("2026-11-28");
    expect(legalUpdatedHtml(TERMS_LAST_UPDATED)).toBe('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
    expect(legalUpdatedHtml(PRIVACY_LAST_UPDATED)).toBe('<p>Last updated: <time datetime="2026-11-28">2026-11-28</time>.</p>');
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
    expect(terms).not.toContain("2026-11-28");
    expect(privacy).toContain('<p>Last updated: <time datetime="2026-11-28">2026-11-28</time>.</p>');
    expect(privacy).not.toContain('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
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
      expect(html).toContain("individually operated under the name singmatch");
      for (const phrase of BANNED_PUBLIC) expect(html).not.toContain(phrase);
    }
    expect(generated[0]).toContain('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
    expect(generated[0]).not.toContain("2026-11-28");
    expect(generated[0]).toContain("<h2>1. About these terms</h2>");
    expect(generated[0]).not.toContain("Microsoft Clarity");
    expect(generated[1]).toContain('<p>Last updated: <time datetime="2026-11-28">2026-11-28</time>.</p>');
    expect(generated[1]).not.toContain('<p>Last updated: <time datetime="2026-11-22">2026-11-22</time>.</p>');
    expect(generated[1]).toContain("does not stop the microphone stream");
  });
  it("publishes the Clarity privacy revision and leaves Terms text alone", () => {
    expect(COPY.en.privacyTitle).toBe("Privacy");
    expect(COPY.en.privacyOperator).toBe("Operator contact: {operator}");
    expect(COPY.en.operatorPending).toBe("support@singmatch.app");
    expect(COPY.en.termsTitle).toBe("Terms of use");
    const privacy = COPY.en.privacyBody;
    expect(privacy).toContain("This website uses Microsoft Clarity, a third-party user-behavior analytics service provided by Microsoft");
    expect(privacy).toContain("That in-page buffer is part of this website's own client code. It is not Microsoft Clarity.");
    expect(privacy).toContain("This notice does not state whether that buffer is later connected to Clarity or remains only in memory.");
    expect(privacy).toContain("This notice does not confirm the masking mode actually configured for this website's Clarity project.");
    expect(privacy).toContain("it does not state cookie lifetimes, which that documentation does not specify.");
    expect(privacy).toContain("This notice does not name a storage country.");
    expect(privacy).toContain("This notice does not describe advertising partnerships, Microsoft Advertising");
    expect(privacy).toContain("This notice does not state that this website sets custom Clarity events.");
    expect(privacy).toContain("They have not been independently measured for this website.");
    expect(privacy).toContain("This website's own consent banner, if any");
    expect(privacy).toContain("They are not described here as already available.");
    expect(privacy).not.toContain("A source setting named analytics has the value none.");
    expect(privacy).not.toContain("The pages generated from this repository do not include a third-party analytics product.");
    expect(privacy).not.toContain("The generated files do not include a Set-Cookie header.");
    expect(privacy).not.toContain("zkq2w4lj43");
    expect(privacy).not.toContain("clarity.ms");
    expect(privacy).not.toContain("By using our site");
    expect(privacy.match(/\{operator\}/g)).toHaveLength(2);
    expect(COPY.en.termsBody).toContain("See the Privacy notice at /privacy/ for information about data handling.");
    expect(COPY.en.termsBody).not.toContain("Microsoft Clarity");
    expect(COPY.en.termsBody).not.toContain("third-party tools that may run");
    const page = renderPage("en", "privacy");
    const main = page.slice(page.indexOf("<main"));
    expect(main).toContain("contact support@singmatch.app");
    expect(main).toContain("<code>_clck</code>");
    expect(main).toContain("unique to that site is attributed to the same user ID.");
    expect(main).toContain('href="https://www.microsoft.com/privacy/privacystatement"');
    expect(main).toContain('href="https://optout.aboutads.info/"');
    expect(main).toContain("Your data is stored in the Microsoft Azure cloud service.");
    expect(main).toContain("Clarity doesn't sell data.");
    expect(main).toContain("deleting the entire Clarity project");
    expect(main).toContain("Operator contact: support@singmatch.app");
    expect(main).not.toContain("zkq2w4lj43");
    expect(main).not.toContain("](https://");
    expect(main).not.toContain("REVIEW WRAPPER");
    expect(main).not.toContain("{operator}");
  });
});
