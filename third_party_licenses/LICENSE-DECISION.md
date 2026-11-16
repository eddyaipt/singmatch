# K4 license decision — pitchy / fft.js (SingMatch preview)

Re-verified 2026-11-14 (Asia/Shanghai) against the npm tarballs actually installed by `npm install`
(package-lock pins them; checked by `tests/notices.test.ts` on every `npm test`):

| Package | Version | `package.json` license | Notice file in tarball | Kept notice |
|---|---|---|---|---|
| pitchy | 4.1.0 (exact pin) | `MIT` | `LICENSE` — MIT text, “Copyright 2018-2021 Ian Johnson” (sha256 3dd8c40c5b5a0ee4c79be3ecd0499e8fefebf002ebcff4170c419168278f97cd) | `pitchy-4.1.0-LICENSE.txt` (byte copy) |
| fft.js | 4.0.4 (pitchy dependency) | `MIT` | none; README “LICENSE” block | `fft.js-4.0.4-LICENSE-from-README.txt` |

Decision (reuses the Levertune decision of 2026-11-13, `2026-11-13_154217_CST_levertune-preview/licenses/LICENSE-DECISION.md`):

- Pin **pitchy@4.1.0** and keep the **MIT** text shipped with 4.1.0. The tarball LICENSE is identical
  (modulo trailing whitespace) to the Levertune copy taken from the `v4.1.0` git tag.
- The 0BSD-style text on pitchy's current default branch (PRD 〔GH-LIC〕) is **not** the license of 4.1.0
  and is not used. Re-check if pitchy is ever upgraded.
- MIT requires the copyright + permission notice in copies → shown on `/licenses/` (Third-party notices page),
  in `NOTICE`, and in this folder.
- No GPL/AGPL code: pitchfinder, aubio, essentia.js, CREPE, ml5 are not used (lockfile test).
  All 50 installed packages (incl. dev tooling) are MIT / ISC / Apache-2.0 / BSD-3-Clause;
  only pitchy + fft.js ship in the browser bundle.

K3 (reference/target tone samples): **not closed → no samples.** All tones are synthesized with Web Audio
(`src/audio/tone.ts`). No reference-site asset (e.g. `/piano/*.mp3`) is used or fetched.
