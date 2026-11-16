# Proposed Cloudflare deploy (NOT executed)

This file is a plan only. Nothing in it was run.

v6 did **not**: deploy, run `wrangler pages deploy` / `wrangler deploy`, write DNS, call any mutating Cloudflare API, open a public tunnel, attach API tokens, or remove noindex / robots `Disallow: /`.

阁主 confirmed D2 on 2026-11-16: domain `singmatch.app`, Cloudflare Registrar, zone already active, DNS still empty. Launch (going live, clearing noindex, writing DNS) still requires 阁主's personal confirmation in 剑主's own chat. 总管传话 already authorized the origin swap and this config prep, not a deploy.

## Recommended product: Cloudflare Pages

This is a Vite + TypeScript multi-page static site. The build output is `dist/`. There is no server runtime, no Pages Function, and no Worker script today.

**Use Cloudflare Pages** (`pages_build_output_dir = "./dist"` in `wrangler.toml`):

- It is meant for static multi-page sites.
- `_headers` in the build output is a first-class way to send `X-Robots-Tag: noindex, nofollow` on every response, which this preview must keep until launch is confirmed.
- Custom domains for an apex already hosted as a Cloudflare zone are added in the Pages dashboard; Cloudflare then creates the CNAME records (do not add them first by hand, and do not add them now).
- HTTPS/SSL is automatic on Cloudflare once a custom domain is attached.
- Wrangler only publishes `dist/`. The build stays `npm run build` (Vite). Wrangler must not replace that build.

Config is in the repo root: `wrangler.toml`. Project name `singmatch` is not a secret. `account_id` is intentionally omitted (commented placeholder only). Do not commit an account id, API token, or wrangler login.

### Alternative: Workers static assets

Cloudflare also supports serving a directory from a Worker with no application code:

```toml
name = "singmatch"
compatibility_date = "2026-11-16"

[assets]
directory = "./dist"
```

Deploy command would later be `npx wrangler deploy` (not run). This is a reasonable fallback if Pages is retired or the project later needs a Worker, but Pages is the better fit today because `_headers` and custom-domain DNS on a Cloudflare zone are already documented for this use.

## Headers

`public/_headers` is copied by Vite into `dist/_headers`:

```
/*
  X-Robots-Tag: noindex, nofollow
```

Until 阁主 confirms launch in 剑主's own chat, every Cloudflare response must keep this header, and `robots.txt` must keep `Disallow: /`. The local preview server (`scripts/preview.mjs`) already sets the same `X-Robots-Tag` independently.

## Commands that would be used later (do not run now)

From the v6 directory, after 阁主 authorizes a deploy in 剑主's own chat. These still assume noindex stays on unless launch is also confirmed.

```bash
# 1. Build with Vite (required; wrangler does not build the site)
npm ci
npm run build

# 2. One-time: create the Pages project (no account_id in the repo;
#    wrangler uses a local login or an env token that must not be committed)
npx wrangler pages project create singmatch

# 3. Publish only dist/
npx wrangler pages deploy ./dist --project-name=singmatch
```

There is no `npm run deploy` script, on purpose, so a deploy cannot be triggered by habit.

If a later authorized deploy needs `account_id`, set it locally (Wrangler login or a non-committed env / user wrangler config). Do not add tokens or account ids to this tree.

Direct-upload like this is enough; wiring a git remote is a separate, later decision and was not done.

## Proposed DNS (do not apply)

Zone `singmatch.app` is already on Cloudflare and DNS is empty. After a Pages project exists, add custom domains **in the Pages dashboard** (or the equivalent wrangler/API call, only when authorized). For a zone already on Cloudflare, Cloudflare then creates the records. Manually adding a CNAME to `*.pages.dev` without first attaching the domain in Pages can fail with a 522.

Proposed records, once Pages has created them (names are illustrative; the target is the actual project hostname, e.g. `singmatch.pages.dev`):

| Type | Name | Target | Purpose |
|---|---|---|---|
| CNAME (proxied, apex CNAME flattening) | `@` (`singmatch.app`) | `singmatch.pages.dev` | Serve the apex, which is the canonical origin |
| CNAME (proxied) | `www` | `singmatch.pages.dev` (or the apex) | Cover `www.singmatch.app` |

Also propose a Redirect Rule (not a Page Rule if Redirect Rules are available): `https://www.singmatch.app/*` → `https://singmatch.app/$1` (301). Canonical, hreflang, og:url, sitemap, and JSON-LD all use the apex `https://singmatch.app`, not `www`.

HTTPS/SSL: automatic on Cloudflare once the custom domain is attached. No certificate upload is needed.

Do not write these records, do not attach the custom domain, and do not create the Pages project in this v6 delivery.

## What must still happen before launch

Even after a future authorized deploy of this private preview, the site must not be treated as launched until 阁主 confirms launch in 剑主's own chat. Then:

1. Remove `<meta name="robots" content="noindex, nofollow">` and the server/`_headers` `X-Robots-Tag`.
2. Change `robots.txt`: drop `Disallow: /` (and the private-preview comment), and decide which AI crawlers to allow (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, and others are currently blocked by the blanket disallow).
3. Confirm canonical / hreflang / og / sitemap / JSON-LD / llms.txt use `https://singmatch.app` over HTTPS (already true in v6 source).
4. Attach DNS as above and confirm HTTPS on both apex and `www`.
5. Contact page (D10 operator entity + contact email); still waiting.
6. Secrets: none are required for the static site today. Do not put tokens in the repo if any are added later.
7. Still-open product items from v5 (not part of this origin swap): primary-phrase density vs 3%, whether the question keyword should also appear in the first paragraph or FAQ, ja/de/es local-language sources, mobile en subtitle line count, build-time stripping of gated text, K1 real-voice tests, K2 real-device tests.

## Confirmation that none of this was executed

No `wrangler` binary was invoked. No Pages project was created. No deploy was uploaded. No DNS record was added or changed. No Cloudflare mutating API was called. The only Cloudflare work in v6 is this plan, `wrangler.toml`, and `public/_headers`.
