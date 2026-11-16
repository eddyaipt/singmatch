# SingMatch launch verification

Checked at 2026-11-16 15:01:15 Asia/Shanghai (CST, UTC+8).
Work dir: `/workspace/tianjige-projects/audio-matrix/2026-11-16_131838_CST_singmatch-preview-v6`
Method: Cloudflare connector (OpenAPI search + API execute) only. No browser. No secrets access. No code or dist changes. No purchases or new paid services.

Authenticated account: `31d5401b54abb4d88dbea9027b5ef18d` (same account as the Pages project and zone).

## Pre-mutation inspection

- Pages project `singmatch` already existed. Project id `65decd6a-46ec-4696-bc96-4d0de6fa699b`. Production deployment `ac2b91d7-6327-4377-8fa2-852a84898d55` status `success` (created 2026-11-16 14:54:20 CST, deploy ended 2026-11-16 14:54:22 CST).
- Project domains before this step: only `singmatch.pages.dev`. Custom domains list was empty.
- Zone `singmatch.app` id `cc0b3aa9ba44c01f535f763a8ea3a80e`, status `active`, type `full`, plan Free Website, same account. Nameservers: `hattie.ns.cloudflare.com`, `theo.ns.cloudflare.com`.
- DNS records: none.
- Zone rulesets: only Cloudflare managed rulesets. No `http_request_dynamic_redirect` entrypoint (GET returned 404, code 10003).

## Mutations performed

All times Asia/Shanghai (CST). No unrelated DNS records were present, so none were overwritten. Existing managed rulesets were not modified.

1. Attached custom domains to Pages project `singmatch` via `POST /accounts/{account_id}/pages/projects/singmatch/domains` with body `{ "name" }`.
   - `singmatch.app` — domain id `8e3897a1-e5d2-4ee3-ba88-2aa0546d9aa1`, created 2026-11-16 14:57:57 CST, certificate authority `google`.
   - `www.singmatch.app` — domain id `a4366250-9232-4d46-92a4-b943061156b8`, created 2026-11-16 14:57:58 CST, certificate authority `google`.
   - After attach, DNS was still empty and both domains reported `CNAME record not set`, so CNAMEs were not created automatically.

2. Created proxied CNAME records via `POST /zones/{zone_id}/dns_records` to `singmatch.pages.dev` only (ttl 1 / automatic).
   - Apex: id `8fe116d07a388bff18e82dcc91466503`, `CNAME singmatch.app -> singmatch.pages.dev`, proxied true, created 2026-11-16 14:58:12 CST.
   - WWW: id `d04903a951ff9ab029b0c550d226e310`, `CNAME www.singmatch.app -> singmatch.pages.dev`, proxied true, created 2026-11-16 14:58:13 CST.
   - After this, the zone still had only these two records.

3. Created a new zone Single Redirects ruleset (no prior entrypoint to preserve) via `POST /zones/{zone_id}/rulesets`.
   - Ruleset id `87f49b6be22d415c9ef4bd5abfac8eec`, name `Redirect rules ruleset`, kind `zone`, phase `http_request_dynamic_redirect`, version `1`, created 2026-11-16 14:58:25 CST.
   - Rule id `d1c398148b6f4bb895f780f428afc271`, ref `redirect_www_to_apex`, enabled.
   - Expression: `(http.request.full_uri wildcard r"http*://www.singmatch.app/*")`
   - Target: `wildcard_replace(http.request.full_uri, r"http*://www.singmatch.app/*", r"https://singmatch.app/${2}")`
   - Status 301, `preserve_query_string: true`.

4. `PATCH` retry validation was called once on both domains while they were still initializing. That briefly returned `status=error` / `Verification is in undefined status`. No further retries were issued. Apex later became `active` on its own.

## Live status after mutations

### Pages and deployment

- Project id: `65decd6a-46ec-4696-bc96-4d0de6fa699b`
- Canonical production deployment: `ac2b91d7-6327-4377-8fa2-852a84898d55` (`success`)
- Project domain list at 15:01 CST: `singmatch.pages.dev`, `singmatch.app` (www not yet listed because its Pages status is still pending)

### Custom domains

| Hostname | Domain id | Pages status | CNAME verification | HTTP certificate validation | CA |
| --- | --- | --- | --- | --- | --- |
| singmatch.app | 8e3897a1-e5d2-4ee3-ba88-2aa0546d9aa1 | active | active | active | google |
| www.singmatch.app | a4366250-9232-4d46-92a4-b943061156b8 | pending | active | pending (method http) | google |

Unresolved: `www.singmatch.app` remains in Pages `pending` HTTP certificate validation. HTTPS www already answers (301) using the zone Universal SSL wildcard certificate. A possible cause is that the new www-to-apex 301 can intercept Pages HTTP validation requests to www. The redirect was left in place because HTTPS www redirects were already working.

### Zone TLS / DNS

- Universal SSL pack `92e5f0d8-43e1-4b9f-a8c3-e1bd4cd004a5`: type `universal`, status `active`, CA Let's Encrypt, hosts `singmatch.app` and `*.singmatch.app`.
- Backup pack `51a8b850-4714-4b30-9c4b-365a13b39892`: status `backup_issued`, CA Google, same hosts.
- TLS handshake from this environment: TLSv1.3, peer certificate `CN=singmatch.app`, verification OK for both apex and www.
- Zone SSL mode: `full`. Universal SSL enabled. `always_use_https` is `off` (unchanged; not modified).
- DNS: only the two proxied CNAMEs above. No pending DNS records.

### HTTPS checks (2026-11-16 15:00:49–15:01:15 CST)

| URL | Result |
| --- | --- |
| https://singmatch.app/ | 200, no `x-robots-tag`, no `noindex` in body, canonical `https://singmatch.app/` |
| https://singmatch.app/ja/ | 200, canonical `https://singmatch.app/ja/` |
| https://singmatch.app/de/ | 200, canonical `https://singmatch.app/de/` |
| https://singmatch.app/es/ | 200, canonical `https://singmatch.app/es/` |
| https://singmatch.app/robots.txt | 200. Body: `User-agent: *` / `Allow: /` / `Sitemap: https://singmatch.app/sitemap.xml`. No `Disallow` of the site, no `noindex`. |
| https://singmatch.app/sitemap.xml | 200. All `<loc>` and hreflang alternates use canonical origin `https://singmatch.app` for `/`, `/ja/`, `/de/`, `/es/`. |
| https://www.singmatch.app/ | 301 `Location: https://singmatch.app/`, follow lands 200 |
| https://www.singmatch.app/ja/?utm=test | 301 `Location: https://singmatch.app/ja/?utm=test`, follow lands 200 (path and query preserved) |
| https://www.singmatch.app/privacy/?q=1 | 301 `Location: https://singmatch.app/privacy/?q=1`, follow lands 200 |
| https://www.singmatch.app/de/ | 301 `Location: https://singmatch.app/de/`, follow lands 200 |
| https://www.singmatch.app/es/ | 301 `Location: https://singmatch.app/es/`, follow lands 200 |
| https://singmatch.pages.dev/ and locale/legal routes | 200, no `x-robots-tag` / no `noindex` |
| https://ac2b91d7.singmatch.pages.dev/ | 200, `x-robots-tag: noindex` (expected on the unique deployment alias, not on production or apex) |

HTTP (`http://singmatch.app/` and `http://www.singmatch.app/...`) could not be verified from this environment: the local proxy returned `HTTP/1.1 500` with `Server: Pingora` and an empty body. The redirect rule itself matches `http*://www.singmatch.app/*`. Apex HTTP-to-HTTPS is not configured (`always_use_https` remains off).

## Static hash comparison vs v6 dist

All 15 files under `dist/` were fetched from pretty routes (directory `index.html` via trailing slash) and SHA-256-compared. Every file matched on all three origins: `https://singmatch.app`, `https://singmatch.pages.dev`, and `https://ac2b91d7.singmatch.pages.dev`.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| about/index.html | 242668d5bd7ca1d28552affb7311bd12d8a8855187e42a42b98b0a748bcb100a | 4295 |
| assets/main-BulTxcSV.css | ef8aa26f8e0ec3d36d9612d1a85d5863386e083c798a565b19498678caff28a0 | 15579 |
| assets/main-CqfJRDcY.js | 45679d07af4be88bfd28064b1d5b09e47e594693472482b52016b1775ce1b421 | 100974 |
| de/index.html | ca3a6c17021f368de5d2eed7c355daa25bbaf568805bdfa6c5d23fc8d6e3298e | 17567 |
| es/index.html | 6bc8e3806f8bc1abb01db93ba8e5728a0cb063a84aed9f4b76695469501dabd7 | 17137 |
| favicon.svg | a1171396ccb669551b6d56c1039d3d0115a4cff3cf0def2c50a84055fe92d808 | 227 |
| index.html | 675f6453e4b7688aeb718537933d4c62bfc966f0ae5ac176849bef3c17221c37 | 16582 |
| ja/index.html | 247929ed11d40aff07e5fb06480a0106b899ffd3a24e1a66217730782a762a5e | 19022 |
| licenses/index.html | fdbf5c5bd0205366fe6d5567355b570ccbd40f9b34718f0faf6da544a1cd1481 | 6906 |
| llms.txt | eb9d57916d4d5d093a6b4d8ced14581bd77b851eaa1fad52ec7edf280c1a40c8 | 1927 |
| og-image.png | 46da72976c9ee51bc5d6d23917e12d8f13676b925799ac04760939c2d2f65a50 | 74164 |
| privacy/index.html | 39d0e1c1ef99d09982113d39b50c2f77984c0547e94ad213e44c239b539bf557 | 4241 |
| robots.txt | fa78ce39b5b5f7ee21d4cd8e075d79d375f9b7022302ae52b9240a01db7cdb7f | 67 |
| sitemap.xml | cdf72f1729b30f5cfe9f0d09823d51da298c4ec561a3547464bf603dd2c23e50 | 2142 |
| terms/index.html | fbada7e5d741ef87502b3304a5e0b2fa8634f0ee3b5b4049a7ada27134e7e702 | 3979 |

## Remaining product issues (no legal copy invented)

- Terms of use is still an explicit placeholder. Live `/terms/` main text: “[Pending] The terms of use have not been written yet. This page is a placeholder in a private preview and has not been reviewed by a lawyer.”
- Contact / operator details are absent. There is no Contact page. About has no operator or contact information. Privacy includes the shipped placeholder “Operator: [Pending: operator name and contact details]” and a pending legal note that more details will be added and the text has not been reviewed by a lawyer.
- Real-device and voice/microphone tests were not run and remain pending.
- `www.singmatch.app` Pages custom-domain HTTP certificate validation is still pending, as noted above. Zone Universal SSL for the wildcard is active, and HTTPS www 301 works.
- `always_use_https` is off; HTTP apex to HTTPS was not configured and could not be tested from this environment.
