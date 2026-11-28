/**
 * Central configuration for SingMatch.
 * 阁主 confirmed launch on 2026-11-16 in 剑主's chat; these v6 files were then updated in place
 * (no v7 folder, per 阁主).
 *
 * Values tagged PRD come from prd-v1.md (2026-11-14). Values tagged PENDING are
 * conservative placeholders for decisions/parameters that are NOT closed yet.
 * Change them here only; README lists every PENDING value.
 */

/** PRD TC-6: tuning reference. */
export const A4_HZ = 440;

/** PRD TC-6 / P3: what counts as a valid pitch frame. */
export const DETECTION = {
  bufferSize: 4096, // PRD TC-6
  minHz: 50, // PRD TC-6
  maxHz: 2200, // PRD TC-6
  minRms: 0.004, // PRD TC-6
  minClarity: 0.9, // PRD TC-6
  visualFftSize: 2048, // PRD TC-8
  visualSmoothingPractice: 0.5, // PRD TC-8
  visualSmoothingTest: 0.4, // PRD TC-8
} as const;

/** PRD §6 fixed v1 test configuration. */
export const MATCH = {
  defaultRounds: 3, // PRD B16 / T0
  minRounds: 1, // PRD B16 / T0
  /**
   * PENDING D7 (题数上限). PRD gives no number ("例如 10 或 20，或不设").
   * Placeholder cap = 20 so absurd inputs cannot create endless tests.
   * Set to null to remove the cap (VRT behaviour).
   */
  maxRounds: 20 as number | null,
  inTuneCents: 30, // PRD T4
  octaveSearch: 2, // PRD T4: align within ±2 octaves
  feedbackMs: 1500, // PRD T4
  /** PRD §6: C4–B4 natural notes (MIDI). */
  targetMidis: [60, 62, 64, 65, 67, 69, 71],
  /**
   * PENDING D8 (no clear voice). PRD v1 default = "fail-advance"
   * (count as not in tune, advance after 1500 ms). "retry" = do not consume the round.
   */
  noPitchPolicy: "fail-advance" as "fail-advance" | "retry",
  /** PENDING K13: minimum take length. VRT has none, so 0 (no minimum). */
  minTakeMs: 0,
} as const;

/** Reference / target tones (PRD B24, TC-9, K3). */
export const TONES = {
  /** K3 not closed: no sample source is configured, so the sample path is skipped. */
  sampleBaseUrl: null as string | null,
  samplePreloadTimeoutMs: 2500, // PRD B24
  fallbackSineMs: 900, // PRD B24
  keyPreviewMs: 1200, // 剑主 choice for the synthesized key-preview voice
} as const;

/** UI timings. */
export const UI = {
  keyPressAnimMs: 220, // PRD B8 (≈220 ms)
  /** PENDING K11: key highlight fade. Input only says "a few seconds". */
  keyGlowFadeMs: 2500,
  /** PENDING K8: T_silence before the "can't hear you" hint. Not in PRD. */
  silenceHintMs: 4000,
  /** 剑主 choice: show a "still waiting for permission" note if getUserMedia hangs. */
  micPromptHungMs: 8000,
  /** PRD G-4: pitch line window in seconds. */
  pitchLineWindowS: 10,
  /** PENDING K10: width (CSS px) at or below which the keyboard uses 3 rows. */
  narrowKeyboardMaxPx: 720,
  /** 剑主 choice: skeleton shown the first time the pitch line opens (PRD B12). */
  pitchLineSkeletonMs: 300,
  /** Median filter length for the live reading (frames). 剑主 choice to steady the readout. */
  liveMedianFrames: 3,
} as const;

/** Site-level pending decisions. */
export const SITE = {
  brand: "SingMatch", // D1 decided 2026-11-14 20:40 (trademark/domain NOT checked)
  /**
   * D2 confirmed by 阁主 on 2026-11-16: singmatch.app, Cloudflare Registrar.
   * Launch was confirmed in 剑主's chat on 2026-11-16; this v6 tree was updated in place
   * (no v7 folder, per 阁主). Used to make hreflang/canonical/og/JSON-LD/sitemap/llms.txt absolute.
   */
  origin: "https://singmatch.app",
  /**
   * GATE-FREE copy (meta.description "Free…", glance.priceValue "Free"). The copy package
   * (i18n-notes C2) says the task scope allows it, so it renders; D4 may turn it off.
   * The JSON-LD Offer (price 0) stays off until D4.
   */
  renderGateFree: true,
  /** GATE-NET keys (chip.noUpload, body.h2.privacy, glance.inputValue, faqGated.f1.*): OFF — 阁主 decides. */
  renderGateNet: false,
  /** GATE-K1 keys (faqGated.f4.*): OFF until real-voice checks (K1). */
  renderGateK1: false,
  /**
   * Contact-line override. null keeps operatorPending (the support address).
   * The public operating name is written in the legal pages; it is not stored here.
   */
  operatorName: null as string | null,
  /**
   * PENDING D11. "none" means this client has no send path for events.
   * It does not remove the in-memory buffer in src/lib/track.ts.
   * Microsoft Clarity is a separate tag (CLARITY_PROJECT_ID); it is not this buffer.
   */
  analytics: "none" as const,
  /**
   * Optional override for the published content date (glance, footer, JSON-LD, sitemap).
   * null keeps the pin in render.ts (PUBLISHED_CONTENT_DATE). Not the build clock.
   */
  contentUpdated: null as string | null,
} as const;

/**
 * Publication date for /terms/ only.
 * Stays 2026-11-22. Separate from the privacy notice and from the site-wide content pin.
 */
export const TERMS_LAST_UPDATED = "2026-11-22";

/**
 * Publication date for /privacy/ only (the Clarity revision).
 * Also used as the privacy page's own footer content date. Terms stay on TERMS_LAST_UPDATED.
 */
export const PRIVACY_LAST_UPDATED = "2026-11-28";

/**
 * Microsoft Clarity project for https://singmatch.app.
 * The official manual tracking snippet in render.ts loads
 * https://www.clarity.ms/tag/ plus this id. Not a placeholder.
 */
export const CLARITY_PROJECT_ID = "zkq2w4lj43";
