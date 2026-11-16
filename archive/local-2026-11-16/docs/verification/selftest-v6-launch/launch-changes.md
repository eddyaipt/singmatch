# SingMatch v6 in-place launch edits (2026-11-16, Asia/Shanghai)

Edited **in place** in:

`/workspace/tianjige-projects/audio-matrix/2026-11-16_131838_CST_singmatch-preview-v6/`

No new timestamped project folder was created. No v7 folder exists. v5 and earlier under `audio-matrix/` were not modified.

阁主 confirmed launch in 剑主's own chat on 2026-11-16 ~14:01 (Asia/Shanghai): remove noindex, write DNS, and deploy to https://singmatch.app. At ~14:06 阁主 said not to open a v7 folder and to edit v6 directly. This pass only made the launch file edits and verified them locally. It did **not** deploy, write DNS, call Cloudflare mutating APIs, open a public tunnel, or add secrets / API tokens / account_id to any file.

Pre-launch v6 checksums were copied to `selftest/v6-launch/SHA256SUMS-pre-launch.txt` (265 entries, sha256 of that file `01fa1ad81e43279a2a420aff43ebaa7eaeb737ec295404bb205c67a2249887d1`) before any launch edit, and verified all-OK against the then-current tree.

## What changed

1. **Removed noindex / nofollow from launch artifacts**
   - `src/lib/render.ts`: dropped the `<meta name="robots" content="noindex, nofollow" />` tag (pages now omit a robots meta; default is index,follow). Updated the file header and the GENERATED HTML comment. `npm run gen` rewrote the 8 HTML pages.
   - Deleted `public/_headers` (it only existed to send `X-Robots-Tag: noindex, nofollow`). It is no longer in `dist/`.
   - `scripts/preview.mjs`: no longer sets `X-Robots-Tag`. Still binds `127.0.0.1` only. Log line is now `SingMatch preview: http://127.0.0.1:4173/  (127.0.0.1 only)`.
   - `vite.config.ts`: the old `privatePreview` plugin no longer injects `X-Robots-Tag` on the Vite dev/preview servers. Locale 301s (PRD §2.3) remain, plugin renamed `singmatch-locale-redirects`.

2. **robots.txt allows crawling, including AI crawlers**
   - Source of truth remains the static file `public/robots.txt` (`sitefiles.ts` does not generate it).
   - Now:

     ```
     User-agent: *
     Allow: /

     Sitemap: https://singmatch.app/sitemap.xml
     ```

   - Dropped the "Private preview — do not index" comment and `Disallow: /`. A single `User-agent: *` / `Allow: /` already allows GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, etc. No per-bot lists and no extra Disallow rules. `dist/robots.txt` matches after the rebuild.

3. **Guards and tests updated for indexable launch rules**
   - `scripts/check-dist.mjs`: fails if a built page has a noindex robots meta, if `robots.txt` has `Disallow: /`, or if `dist/_headers` (when present) sets `X-Robots-Tag` noindex. Passes when robots allows `/` and has `Sitemap: https://singmatch.app/sitemap.xml`. Also asserts closed-gate copy values are absent from `dist/assets/*.js`. Other checks kept (no ads wording, no tracking markers, img alt, og:site_name, no `/voice-tuner/`).
   - `scripts/smoke.mjs`: pages must not have a noindex meta or `X-Robots-Tag` noindex; robots.txt must 200, `Allow: /`, include the Sitemap line, and must not send noindex. Canonical / hreflang / locale / redirect checks kept.
   - `tests/i18n.test.ts` and `tests/seo-geo.test.ts`: now assert the absence of noindex and that robots allows `/`.
   - Historical selftest logs under `selftest/v4/`, `selftest/v5/`, and `selftest/v6/` were not rewritten. New logs are in `selftest/v6-launch/`.

4. **Build-time stripping of gated copy from the JS bundle**
   - Gate flags unchanged: `renderGateNet` and `renderGateK1` stay **false**; `renderGateFree` stays **true**; glance.testValue ("within 30 cents") and "Free" stay visible. Gated keys are still not rendered in HTML.
   - Gated keys (9): `chip.noUpload`, `body.h2.privacy`, `glance.inputValue`, `faqGated.f1.q`, `faqGated.f1.a`, `bodyGated.privacy.p1`, `faqGated.f4.q`, `faqGated.f4.a`, `bodyGated.scoring.rule`.
   - Method: Vite plugin `singmatch-strip-gated-copy` in `vite.config.ts`, `apply: "build"` + `enforce: "pre"`. During the client production build it rewrites the imported `i18n-copy/{en,ja,de,es}.json` modules, replacing closed-gate values with `""`. `vite-node` page generation and vitest are not in `apply: "build"`, so they still see the full approved copy. `i18n-copy/*.json` on disk is unchanged.
   - Evidence: check-dist passed; a post-build scan of `dist/assets/main-CqfJRDcY.js` found 0 of the 36 gated values (9 keys × 4 locales). Visible strings still in the bundle include en `glance.testValue`, `glance.priceValue` ("Free"), `page.h1`, and `mic.start`.

5. **Comments / docs**
   - `src/lib/config.ts`, `src/lib/sitefiles.ts`, `wrangler.toml`, `package.json` description, `NOTICE`, `README.md`, and related comments no longer describe this tree as a private preview that keeps noindex. They record that 阁主 confirmed launch on 2026-11-16 in 剑主's chat and that v6 was updated in place (no v7). Historical changelog sections for v6-origin, v5, v4, v3 are left as history.

6. **www → apex: skipped `_redirects`**
   - Cloudflare Pages `_redirects` is path-only and explicitly does **not** support domain-level redirects (Cloudflare Pages redirects docs, feature table: "Domain-level redirects" unsupported).
   - No `public/_redirects` was added, to avoid a broken or host-blind rule.
   - When attaching custom domains, make apex `singmatch.app` primary and set a www → `https://singmatch.app` 301 in the zone (Bulk Redirect or Redirect Rule, preserve path and query), with a proxied DNS record for `www`. Official guide: "Redirecting www to domain apex".

7. **wrangler.toml**
   - Still Cloudflare Pages, `pages_build_output_dir = "./dist"`, `name = "singmatch"`. No `account_id`, no tokens, no `npm run deploy`. Comments updated: launch is authorized, but this file still must not contain secrets or an automatic deploy script.

## Not changed (as required)

- First-screen layout, keyword copy/intent, locales (`/` `/ja/` `/de/` `/es/`, no auto-redirect, legal pages English-only), origin `https://singmatch.app`, citation https-only guard, analytics (none), 127.0.0.1-only preview bind, no external fonts/CDN.
- German black-key spelling (C# vs Cis) left as-is; still waiting for 阁主's decision (copy-v2-notes §5).
- Contact / operator name / contact email not added (D10 still open).
- `i18n-copy/` JSON left intact (approved copy).
- No deploy, no DNS writes.

## Verification

| Check | Result |
|---|---|
| `npm test` | 9 files, 99/99 passed (`01-npm-test.log`) |
| `python3 i18n-copy/tools/check_i18n.py` | ALL CHECKS PASSED (`04-check-i18n.log`) |
| `npm run build` + updated check-dist | OK (`02-build.log`) |
| `npm run smoke` | 53 PASS, 0 FAIL, SMOKE OK (`03-smoke.log`) |
| `SELFTEST_OUT=selftest/v6-launch/netcheck node scripts/netcheck.mjs` | 32 total requests, 0 during practice/test, 0 external, 0 non-GET/body, 0 WebSocket, PASS (`05-netcheck.log`) |
| Fold vs v5 `selftest/v5/fold/fold.json` | 0 geometry field drifts; FOLD PASS, 0 external (`06-fold.log`, `fold/`) |
| `dist/` noindex / `Disallow: /` / `X-Robots-Tag` noindex | None. No `dist/_headers`. (The word "indexed" still appears only inside the approved `footerPreview` sentence, not as a robots directive.) |

## Local preview (restarted after the launch build)

- cwd: `/workspace/tianjige-projects/audio-matrix/2026-11-16_131838_CST_singmatch-preview-v6/`
- command: `npm run preview:serve`
- bind: `127.0.0.1` only, port **4173**
- PIDs: npm `674529`, sh `674541`, node `scripts/preview.mjs` `674542`
- curl (see `07-curl.log`): `/`, `/ja/`, `/de/`, `/es/` all 200; no `X-Robots-Tag`; HTML has no noindex robots meta; `/robots.txt` 200 with `Allow: /` and `Sitemap: https://singmatch.app/sitemap.xml`.

The previous private-preview process on 4173 (node 647287 / npm 647275) was stopped before smoke/netcheck and this restart.

## Still pending

- **footerPreview / termsBody (approved copy, not edited):** every locale still ships `footerPreview` ("Private preview — not published and not indexed." and ja/de/es equivalents) in the footer and in `llms.txt`. `termsBody` still says the terms page "is a placeholder in a private preview". `i18n-copy/key-status.csv` already marks `footerPreview` as `PREVIEW-ONLY: 上线前须删除或改写`. These JSON values were left intact; no replacement copy was invented.
- **German black-key spelling (Cis vs C#):** still waiting for 阁主 (copy-v2-notes §5).
- **D10 / Contact:** operator name and contact email still open; no Contact page or footer link added.
- **K1 / K2:** real-voice testing and real-device testing still pending.
- **Deploy / DNS / HTTPS:** not done in this pass. 剑主 should review, then attach `singmatch.app` (apex primary), set the www→apex 301 in the zone, and publish `dist/` with Wrangler/Pages. No account_id or token is in the tree.
- Earlier open copy/SEO questions (primary-phrase density, question-keyword placement, ja/de/es local-language sources) were not part of this edit and remain untouched.

## SHA256SUMS

- Pre-launch snapshot: `selftest/v6-launch/SHA256SUMS-pre-launch.txt`
- New checksums (this launch tree, relative paths, `node_modules` excluded) overwrite `SHA256SUMS.txt` in the v6 root, as 阁主 asked to edit v6 in place. Verify from inside the v6 folder: `sha256sum -c SHA256SUMS.txt`.
