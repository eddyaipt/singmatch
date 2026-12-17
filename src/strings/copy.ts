/**
 * Approved copy from 文胆: copy v3 (2026-11-16_111103_CST_singmatch-copy-v3, 157 keys per locale,
 * identical key sets; v2 had 147). Read-only copies live in /i18n-copy; en.json is the key baseline. Do not edit here.
 * The 35 former 剑主 "extra" keys now come from the JSON too (no hardcoded English, no [TODO] prefixes).
 * 11 legal/About keys are intentionally English in ja/de/es (EN-ONLY, copy-v2-notes §3 / copy-v3-notes).
 */
import en from "../../i18n-copy/en.json";
import ja from "../../i18n-copy/ja.json";
import de from "../../i18n-copy/de.json";
import es from "../../i18n-copy/es.json";
import { SITE } from "../lib/config.ts";

/**
 * strat-2026-12-13-fb181e70: growth copy decided for the en home <head>. These two values
 * override the copy-package baseline in place — on the same module object every importer
 * of i18n-copy/en.json shares — until the next copy package ships them. Only the en home
 * is affected: ja/de/es and every other key keep their approved values, and the JSON
 * files in i18n-copy/ stay exactly as delivered.
 */
const GROWTH_EN_META_TITLE = "SingMatch — Sing in Tune: Pitch Matching Test Online";
const GROWTH_EN_META_DESCRIPTION =
  "Sing any note and see how close you land. A free online pitch matching test with instant feedback, plus ear training and pitch tests.";

const enGrowth = en as unknown as Record<string, string>;
enGrowth["meta.title"] = GROWTH_EN_META_TITLE;
enGrowth["meta.description"] = GROWTH_EN_META_DESCRIPTION;

export type CopyKey = keyof typeof en;
export const COPY: Record<string, Record<CopyKey, string>> = { en, ja, de, es };
export const COPY_KEYS = Object.keys(en) as CopyKey[];

export type GateFlag = "renderGateNet" | "renderGateK1";

/**
 * Gate registry: key → SITE flag that must be true for the key to render.
 * GATE-NET  (audio-not-uploaded claims, 阁主 decides):  renderGateNet = false
 * GATE-K1   (scoring rule, after real-voice checks K1): renderGateK1 = false
 * glance.testValue ("within 30 cents") is NOT gated: public design threshold, always rendered (阁主 21:15, via 总管).
 * GATE-FREE ("Free" wording) is a separate SITE.renderGateFree flag and stays ON (阁主 21:07).
 * Closed-gate values are stripped from the client JS bundle at Vite build time (i18n-copy JSON is left intact).
 */
export const GATES: Record<string, GateFlag> = {
  "chip.noUpload": "renderGateNet",
  "body.h2.privacy": "renderGateNet",
  "glance.inputValue": "renderGateNet",
  "faqGated.f1.q": "renderGateNet",
  "faqGated.f1.a": "renderGateNet",
  "bodyGated.privacy.p1": "renderGateNet",
  "faqGated.f4.q": "renderGateK1",
  "faqGated.f4.a": "renderGateK1",
  "bodyGated.scoring.rule": "renderGateK1",
};

export function gateOpen(key: string): boolean {
  const flag = GATES[key];
  return flag ? Boolean(SITE[flag]) : true;
}

/** Keys that are NOT rendered with the current flags (default: GATE-NET + GATE-K1 = 9 keys). */
export const GATED_KEYS: CopyKey[] = (Object.keys(GATES) as CopyKey[]).filter((k) => !gateOpen(k));

/**
 * Keys present in the JSON but intentionally not referenced by the home/legal renderers or app.
 * v5: cite.N.label / cite.N.url are NOT here — they are rendered (Sources list + inline {citeN} links).
 */
/** footerPreview stays so locale key sets match. The public sentence is removed; the value is empty and not rendered. */
export const INTENTIONALLY_UNUSED: CopyKey[] = ["footerPreview"];
