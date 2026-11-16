# SingMatch unique-docs preservation package

Created: 2026-11-16 17:30 CST (Asia/Shanghai)
Phase: read-only inventory + preservation only. Originals were copied, not deleted.

This archive holds unique project text documentation and a small set of unique source files that are not in the latest local v7 tree (and/or were excluded from the GitHub source import). It is intended for a private remote repo. No credentials, session material, node_modules, dist builds, selftest screenshots, or selftest logs were included.

## What is inside

- `docs/prd/` — unique PRD and board/conclusion notes from the adjacent directory `2026-11-14_201841_CST_voice-tuner-prd-v1` (not SingMatch-named; cited as the source PRD by the i18n notes). That directory was NOT placed on the deletion list.
- `docs/copy/` — unique copy/i18n notes and a referenced patch that are not in v7 `i18n-copy/`.
- `docs/verification/` — launch verification, v7 SHA256SUMS, selftest change/density/meta notes, GSC findings/headers, and a newline conversion of the GitHub import file list.
- `docs/domain-research/` — domain-selection report only (raw HTML/JSON dumps left out).
- `unique-source/` — source files that exist outside latest v7 and would be lost if local copies were deleted. Kept because the inventory instruction was to keep and report when unsure.
- `MANIFEST.tsv` — archive_path, source_path, size_bytes, sha256, notes.

## Intentionally excluded

- All 7 preview trees' application source that is already in v7 (and v7 itself, which was the GitHub import source).
- node_modules, dist, package-lock-only trees, selftest screenshots, selftest logs, SEO audit JSON, fold JSON.
- Historical superseded i18n JSON / key-status CSV (later versions superseded them; v3 notes/sources already sit in v7 i18n-copy).
- Domain-research raw dumps (App Store/Play/RDAP/pricing HTML+JSON, ~2 MB).
- copy-v3 raw HTML curls (wikipedia, unsw, sim-v4-render HTML).
- `/workspace/singmatch-source-import.tar.gz`, pages-dist zips, v3 source tarball.
- `/tmp/singmatch-pages-deploy.js` (Pages upload script with embedded dist payload; uses runtime Cloudflare session auth; excluded as upload/credential-adjacent material).
- `/tmp/singmatch-live/` live-site mirrors and HTML snapshots.
- Empty GSC stderr files and `homepage.body.html` (full page snapshot; rebuildable / code-like).
- Mac paths, other audio-matrix projects, Cloudflare, SSH keys, vault, browser data, bot attachments.

## Do not delete yet

Originals remain in place. Delete only after the parent confirms this archive (or its contents) is preserved in the private remote repo.
