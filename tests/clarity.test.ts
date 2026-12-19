/**
 * Official Microsoft Clarity snippet on every public page.
 * Privacy and terms wording stay as they are; a later change on this branch
 * updates that copy. SITE.analytics stays "none" (in-memory event buffer only);
 * recorded events are also reported to the installed Clarity tag, which the site keeps
 * in src/lib/analyticsSettings.ts (analyticsTags).
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { analyticsSettings } from "../src/lib/analyticsSettings.ts";
import { CLARITY_PROJECT_ID, SITE } from "../src/lib/config.ts";
import { outputFile, PAGES, pageLocales } from "../src/lib/i18n.ts";
import { clarityTrackingSnippet, renderPage } from "../src/lib/render.ts";
import { COPY } from "../src/strings/copy.ts";
import { track, trackedEvents } from "../src/lib/track.ts";

const root = path.resolve(__dirname, "..");
const SNIPPET = clarityTrackingSnippet();
const OTHER_ANALYTICS = /gtag|googletagmanager|google-analytics|adsbygoogle|plausible|umami/i;

describe("Microsoft Clarity", () => {
  it("uses project id zkq2w4lj43 and the official clarity.ms/tag loader", () => {
    expect(CLARITY_PROJECT_ID).toBe("zkq2w4lj43");
    expect(SITE.analytics).toBe("none");
    expect(SNIPPET).toBe(`<script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "zkq2w4lj43");
    </script>`);
    expect(SNIPPET.match(/https:\/\/www\.clarity\.ms\/tag\//g)).toHaveLength(1);
    expect(OTHER_ANALYTICS.test(SNIPPET)).toBe(false);
    expect(() => clarityTrackingSnippet("not an id")).toThrow(/lowercase alphanumeric/);
  });

  it("injects that snippet once, inside head, on every public page", () => {
    const covered = PAGES.flatMap((page) => pageLocales(page).map((locale) => outputFile(locale.code, page)));
    expect(covered.sort()).toEqual([
      "about/index.html",
      "de/index.html",
      "es/index.html",
      "guess-the-word/index.html",
      "index.html",
      "interval-ear-training/index.html",
      "ja/index.html",
      "licenses/index.html",
      "perfect-pitch-test/index.html",
      "pitch-detector/index.html",
      "pitch-shifter/index.html",
      "privacy/index.html",
      "reverse-audio/index.html",
      "reverse-challenges/index.html",
      "terms/index.html",
      "vocal-range-test/index.html",
    ]);
    for (const page of PAGES) {
      for (const locale of pageLocales(page)) {
        const html = renderPage(locale.code, page);
        const label = `${locale.code} ${page}`;
        const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
        expect(head.split(SNIPPET).length - 1, label).toBe(1);
        expect(html.split(SNIPPET).length - 1, label).toBe(1);
        expect(html.match(/clarity\.ms/g), label).toHaveLength(1);
        expect(OTHER_ANALYTICS.test(html), label).toBe(false);
        const disk = fs.readFileSync(path.join(root, outputFile(locale.code, page)), "utf8");
        expect(disk, label).toBe(html);
      }
    }
  });

  it("keeps the project id out of the privacy notice and out of Terms", () => {
    expect(COPY.en.privacyBody).toContain("This website uses Microsoft Clarity");
    expect(COPY.en.privacyBody).not.toContain("The pages generated from this repository do not include a third-party analytics product.");
    expect(COPY.en.privacyBody).not.toContain("A source setting named analytics has the value none.");
    expect(COPY.en.privacyBody).not.toContain("zkq2w4lj43");
    expect(COPY.en.privacyBody).not.toContain("clarity.ms");
    expect(COPY.en.termsBody).not.toContain("Microsoft Clarity");
    expect(COPY.en.termsBody).not.toContain("zkq2w4lj43");
    const privacy = renderPage("en", "privacy");
    const terms = renderPage("en", "terms");
    const privacyMain = privacy.slice(privacy.indexOf("<main"));
    const termsMain = terms.slice(terms.indexOf("<main"));
    expect(privacy.slice(privacy.indexOf("<head>"), privacy.indexOf("</head>"))).toContain("zkq2w4lj43");
    expect(privacyMain).not.toContain("zkq2w4lj43");
    expect(privacyMain).toContain("Microsoft Clarity, when installed, is a separate collection path");
    expect(termsMain).not.toContain("zkq2w4lj43");
    expect(termsMain).not.toContain("Microsoft Clarity");
    expect(termsMain).toContain('datetime="2026-11-22"');
    expect(privacyMain).toContain('datetime="2026-11-28"');
  });
});

describe("Event helper (src/lib/track.ts)", () => {
  const trackSource = fs.readFileSync(path.join(root, "src/lib/track.ts"), "utf8");
  const settingsSource = fs.readFileSync(path.join(root, "src/lib/analyticsSettings.ts"), "utf8");
  const EVENT_CALL = 'window.clarity?.("event", name)';
  const SET_CALL = 'window.clarity?.("set", "funnel_step", name)';

  it("holds the Clarity tag in the site's own analytics settings file", () => {
    expect(settingsSource).toContain("analyticsTags");
    expect(settingsSource).toContain("zkq2w4lj43");
    expect(analyticsSettings.analyticsTags).toContain(`clarity:${CLARITY_PROJECT_ID}`);
  });

  it("reads analyticsTags from that settings file", () => {
    expect(trackSource).toContain('from "./analyticsSettings.ts"');
    expect(trackSource).toContain("analyticsSettings.analyticsTags");
  });

  it("keeps the clarity calls literal, event before funnel_step", () => {
    expect(trackSource).toContain(EVENT_CALL);
    expect(trackSource).toContain(SET_CALL);
    expect(trackSource.indexOf(EVENT_CALL)).toBeLessThan(trackSource.indexOf(SET_CALL));
  });

  it("reports every recorded event to window.clarity: event, then funnel_step", () => {
    const calls: unknown[][] = [];
    vi.stubGlobal("window", {
      clarity: (...args: unknown[]) => {
        calls.push(args);
      },
    });
    try {
      const before = trackedEvents().length;
      track("task_start", { attempt_id: "attempt-1" });
      track("task_complete");
      expect(calls).toEqual([
        ["event", "task_start"],
        ["set", "funnel_step", "task_start"],
        ["event", "task_complete"],
        ["set", "funnel_step", "task_complete"],
      ]);
      expect(trackedEvents().length).toBe(before + 2);
      expect(trackedEvents().at(-1)?.name).toBe("task_complete");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("still records the event when no Clarity queue is installed", () => {
    expect(() => track("task_error", { reason: "too_large" })).not.toThrow();
    expect(trackedEvents().at(-1)?.name).toBe("task_error");
  });
});
