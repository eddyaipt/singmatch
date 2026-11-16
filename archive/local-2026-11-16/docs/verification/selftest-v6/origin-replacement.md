# v6 origin replacement inventory

Old origin: `https://singmatch-preview.invalid`  
New origin: `https://singmatch.app`  
Path joining is unchanged: origin has no trailing slash; paths start with `/` (e.g. `https://singmatch.app/ja/`, `https://singmatch.app/og-image.png`).

Source of truth: `src/lib/config.ts` (`SITE.origin`). HTML, sitemap, llms.txt, og/twitter, hreflang, canonical, and JSON-LD were regenerated with `npm run gen` / `npm run build`. Generated HTML was not hand-edited.

This preview still does not deploy, does not write DNS, and keeps noindex / robots `Disallow: /`.

## Live files changed (origin or related comments/asserts)

### Source / config / checks (hand-edited, then used to regenerate)

| File | Change |
|---|---|
| `src/lib/config.ts` | `SITE.origin` `https://singmatch-preview.invalid` → `https://singmatch.app`. D2 comment no longer PENDING; records 阁主 confirmation on 2026-11-16 (singmatch.app, Cloudflare Registrar) and that this preview still does not deploy, does not write DNS, and keeps noindex. |
| `src/lib/sitefiles.ts` | Comment only: placeholder origin wording → confirmed `SITE.origin = https://singmatch.app`. |
| `public/robots.txt` | `Sitemap: https://singmatch-preview.invalid/sitemap.xml` → `Sitemap: https://singmatch.app/sitemap.xml`. The `User-agent: *` / `Disallow: /` lines are unchanged. |
| `scripts/check-dist.mjs` | Sitemap assertion now requires `https://singmatch.app/sitemap.xml`. |
| `tests/seo-geo.test.ts` | Same Sitemap assertion update. Other origin checks already used `SITE.origin`. |
| `README.md` | Header, §0 v6 changelog, pre-launch checklist D2 item, and §6 D2 row updated to the confirmed origin. Historical v4 excerpts that quote the old origin were left as a v4 record (see below). |

### Generated pages and site files (`npm run gen`)

| File | Old | New |
|---|---|---|
| `index.html` | `https://singmatch-preview.invalid` in canonical, hreflang, og:url, og:image, twitter:image, JSON-LD | `https://singmatch.app` (same paths: `/`, `/ja/`, `/de/`, `/es/`, `/og-image.png`, `/favicon.svg`, `/#organization`, `/#website`, `/#app`) |
| `ja/index.html` | same pattern with `/ja/` | `https://singmatch.app/ja/…` |
| `de/index.html` | same pattern with `/de/` | `https://singmatch.app/de/…` |
| `es/index.html` | same pattern with `/es/` | `https://singmatch.app/es/…` |
| `about/index.html` | `https://singmatch-preview.invalid/about/` and site-level `@id`s | `https://singmatch.app/about/` and `https://singmatch.app/…` |
| `privacy/index.html` | `/privacy/` | `https://singmatch.app/privacy/` |
| `terms/index.html` | `/terms/` | `https://singmatch.app/terms/` |
| `licenses/index.html` | `/licenses/` | `https://singmatch.app/licenses/` |
| `public/sitemap.xml` | loc + xhtml:link hrefs on the placeholder origin | `https://singmatch.app/`, `/ja/`, `/de/`, `/es/` |
| `public/llms.txt` | page URLs on the placeholder origin | `https://singmatch.app/…` |

Citation links (Britannica, Wikipedia, ISO, UNSW) and `https://schema.org` are unchanged.

### Build output (`npm run build` → `dist/`)

| File | Change |
|---|---|
| `dist/index.html`, `dist/ja/index.html`, `dist/de/index.html`, `dist/es/index.html`, `dist/about/index.html`, `dist/privacy/index.html`, `dist/terms/index.html`, `dist/licenses/index.html` | Regenerated; all site-origin URLs are `https://singmatch.app`. |
| `dist/sitemap.xml`, `dist/llms.txt`, `dist/robots.txt` | Copied from `public/` after the origin update. |
| `dist/assets/main-DGLv4OEe.js` (removed) → `dist/assets/main-CUATkBtj.js` (added) | Content hash changed because the bundled `SITE.origin` changed. CSS hash (`main-BulTxcSV.css`) unchanged. |
| `dist/_headers` | New; copied from `public/_headers`. |

`dist/` has **zero** leftover `singmatch-preview.invalid`.

### New config files (no old origin to replace)

| File | Role |
|---|---|
| `wrangler.toml` | Proposed Cloudflare Pages config. Publishes `./dist`. No account_id, no tokens. Comments say do not deploy from this preview. |
| `public/_headers` | `X-Robots-Tag: noindex, nofollow` on `/*`, for a later Cloudflare Pages deploy. Copied to `dist/_headers` by Vite. |

## Live leftover check

Grep of the v6 tree, excluding `node_modules/` and historical `selftest/` logs:

- Live source, generated pages, `public/`, `dist/`, and tests: **zero** leftover `singmatch-preview.invalid`.
- `README.md` still mentions the old origin in (1) the v6 changelog, as the previous value that was replaced, and (2) the historical v4 meta excerpts and robots row in §0 (a record of what v4 emitted). Those are not live site files.
- The npm package name `singmatch-preview` in `package.json`, the Vite plugin name `singmatch-private-preview`, and older version folder names in docs were left unchanged. They are not the site origin.

## Historical leftovers (not rewritten)

These were copied from earlier versions and still mention `singmatch-preview.invalid`. They are selftest history (or historical README excerpts). They were not edited.

| File | Hits | Note |
|---|---|---|
| `selftest/03-smoke.log` | 8 | Root-level v3/earlier smoke log copied forward |
| `selftest/v4/03-smoke.log` | 8 | v4 smoke; canonicals used the placeholder |
| `selftest/v4/meta-snippets.txt` | 12 | v4 `<head>` excerpts |
| `selftest/v5/03-smoke.log` | 8 | v5 smoke |
| `selftest/seo-audit-after/audit.json` | 27 | v4 SEO audit dump |
| `selftest/seo-audit-v5/audit.json` | 27 | v5 SEO audit dump |
| `README.md` §0 v4 examples | 14 | v4 og/twitter snippets + robots Sitemap row (plus one v6 changelog mention of the old value) |

## Counts

- Live files whose origin (or origin assertion/comment) was updated: 26 existing files (5 hand-edited source/docs/checks + 10 generated at repo root/`public/` + 11 regenerated under `dist/`, excluding the hashed JS rename).
- New files related to this change (before SHA256SUMS and this inventory's later siblings): `wrangler.toml`, `public/_headers`, `dist/_headers`, `dist/assets/main-CUATkBtj.js`, plus `selftest/v6/` logs and this inventory.
- Removed: `dist/assets/main-DGLv4OEe.js`.
- Live leftover `singmatch-preview.invalid` in source / pages / `public/` / `dist/` / tests: **0**.
