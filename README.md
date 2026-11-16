# SingMatch（Voice Tuner v1）

- 生成：剑主，2026-11-16（Asia/Shanghai），目录 `2026-11-16_152118_CST_singmatch-preview-v7/`（从已归档的 `2026-11-16_131838_CST_singmatch-preview-v6/` 复制而来，**v6 源目录未改**；v6 基于 v5，以此类推）。本版只做阁主已拍板的两项内容/显示更新，站点保持可索引。本次不部署、不写 DNS。
- 依据：`2026-11-14_201841_CST_voice-tuner-prd-v1/prd-v1.md`（652 行）、`阁主拍板-v1.md`、`总管结论.md`；交互参考 `2026-11-14_194958_CST_vrt-feature-ux/voice-tuner-interaction.md` 与 screenshots（只看行为）；文案 **copy v3** `2026-11-16_111103_CST_singmatch-copy-v3/`（en/ja/de/es.json 各 157 键，说明见 `i18n-copy/copy-v3-notes.md`、`changed-keys.csv`、`new-keys.csv`、`sources.md`；v2 说明见 v4 目录）。
- **边界**：本地预览仍只绑 127.0.0.1（不绑 0.0.0.0，不开隧道）。没有密钥、统计、广告、支付写入本目录。站点 origin 为 `https://singmatch.app`。本目录保持可索引（无 noindex meta、robots `Allow: /` + Sitemap）。本次不部署、不写 DNS、不改强制 HTTPS、不开域名自动续费。

## 仓库与 Pages 部署

本 Git 仓库是此后的唯一源码位置。不要再在本机按时间戳另开版本目录。上文和 §0 里的 `2026-11-16_…_singmatch-preview-vN/` 只说明导入前的工作副本，这些目录不放进本仓库。

Cloudflare Pages 项目 `singmatch-git` 已接上本 GitHub 仓库。`main` 是生产分支，生产站点是 `https://singmatch.app`。`main` 以外的每个分支都是预览分支，预览不替换生产域名。Direct Upload 项目 `singmatch` 保持不动。部署私钥留在协调人的电脑上；本仓库不存放、不使用它。本说明不改 DNS、强制 HTTPS 或域名自动续费。

| 项 | 约定 |
|---|---|
| Pages 项目 | `singmatch-git`（GitHub 源）。Direct Upload 项目 `singmatch` 保持不动 |
| 生产 | 分支 `main` → `https://singmatch.app` |
| 预览 | `main` 以外的全部分支 |
| 拉取请求 | 来自本仓库的推送会让 Pages 为该分支构建预览，并在该提交上留下检查。合并进 `main` 之前应等该检查成功 |
| 框架预设 | None |
| 构建命令 | `npm run build` |
| 构建输出目录 | `dist`（与 `wrangler.toml` 的 `pages_build_output_dir = "./dist"` 一致） |
| 根目录 | 仓库根（仪表盘里留空） |
| Node | Pages v3 默认 Node.js 22.23.4（npm 10.9.9）。不设 `NODE_VERSION` |
| 依赖安装 | 不设置 `SKIP_DEPENDENCY_INSTALL`。`package-lock.json` 留在仓库里 |
| 配置名 | `wrangler.toml` 的 `name` 为 `singmatch-git`。文件里没有 account id，也没有自动部署脚本 |

预览验证只靠一次真实的 GitHub 推送：从当前 `main` 拉出非 `main` 分支，只改这份说明，推送到 GitHub，由 Pages 自己开始预览构建。不要用 API 或仪表盘手动重试代替这次推送。要看的是该提交上的 Cloudflare Pages 检查、状态和预览 URL。本文不记载该检查是否已经成功；以拉取请求上实际出现的结果为准。这次验证分支的起点是生产提交 `6e7c7349f363059079a3303df2de38843238cd25`。验证用的拉取请求保持不合并。

`package-lock.json`、`public/og-image.png`、`licenses/` 与 `third_party_licenses/` 留在仓库里。`.gitignore` 忽略 `node_modules/`、`dist/`、`selftest/`、`*.log`、`.env*` 以及密钥文件（`keys/`、`*.pem`、`*.key`）。

站点保持可索引：页面没有 noindex meta，`public/robots.txt` 是 `Allow: /` 加 `Sitemap: https://singmatch.app/sitemap.xml`。Pages 对预览主机名默认加 `X-Robots-Tag: noindex`，那是预览响应头，不是本站文件。

## 0. 变更记录

### v7 — 2026-11-16 CST：两项已拍板的内容/显示更新（另开目录，不改 v6）
- **来源**：从 `2026-11-16_131838_CST_singmatch-preview-v6/` 复制到本目录。已归档的 v6 源目录未改动。
- **范围**：
  1. 德语字母模式黑键显示名改为 Cis 体系：`notes.letterSharpNames` = `Cis,Dis,Fis,Gis,Ais`，并更新 de 正文例句（`body.notation.p1` / `p2`）。en/ja/es 的 `letterSharpNames` 与正文未改。判定、检测、音高逻辑未改，只走既有 `notes.letterSharpNames` → `namesFromCsv` → `noteLabel` 显示路径。
  2. 隐私页 Operator 行改为 `Operator contact: support@singmatch.app`（四语 EN-ONLY 键值相同）。未编造运营主体法定名称（D10 名称仍未定）。条款及其他法务占位未改。
- **未改**：noindex / robots（保持可索引）、DNS、强制 HTTPS、域名自动续费、K1/K2、门控开关。本次不部署。
- 逐项字串对照见 `selftest/v7/changes.md`。验收日志在 `selftest/v7/`。

#### 验收结果（日志在 `selftest/v7/`）
| 项目 | 结果 |
|---|---|
| `npm test` | 9 个文件 102/102 通过（`01-npm-test.log`；比 v6 测试文件多 2 条 v7 文案断言） |
| `npm run build` + check-dist | 通过：8 页可索引（无 noindex meta）、robots `Allow: /` + `Sitemap: https://singmatch.app/sitemap.xml`、无 `X-Robots-Tag` noindex、门控文案不在 JS 包内、隐私页 Operator 行与 de Cis 名已检查（`02-build.log`） |
| smoke | 53 项 PASS、0 FAIL（`03-smoke.log`；临时端口 4176，因 4173 仍被 v6 预览占用，未结束该进程） |
| check_i18n | ALL CHECKS PASSED（`04-check-i18n.log`） |
| 首屏 fold（与 v6-launch `fold.json` 几何字段比对） | 几何 0 处漂移。1280×800 四语：按钮底 409.9，键盘底 603。390×844 按钮底 en 456 / ja 470 / de 456.5 / es 432.5。像素差仅 `narrow-390x844-de-fold.png`：948 像素（0.288%），bbox 在窄屏德语键盘可见顶部（Cis 标签替换 C#）；未改布局（`06-fold.log`、`fold/`、`fold-diff/`） |
| netcheck | 未跑：`scripts/netcheck.mjs` 写死端口 4173，该端口仍由 v6 预览占用。本次只改文案/显示，网络行为预期不变 |
| 本地预览 | `PORT=4174 npm run preview:serve` → http://127.0.0.1:4174/ （只绑 127.0.0.1；PID 与 curl 见 `07-curl.log`） |

### v6-launch — 2026-11-16 CST：阁主确认上线，v6 原地改（不开 v7）
- **来源**：阁主于 2026-11-16 约 14:01（Asia/Shanghai）在剑主自己的聊天里亲自确认上线（去掉 noindex、写 DNS、部署到 https://singmatch.app）。约 14:06 明确“没必要开 v7，直接在 v6 上面改”。本目录在原先 v6（占位域名已换成 singmatch.app、仍为私有预览）基础上原地更新；**未新建时间戳目录**，v5 及更早目录未改。上线前的 v6 校验和保存在 `selftest/v6-launch/SHA256SUMS-pre-launch.txt`。
- **范围**：去掉 noindex / nofollow（HTML meta、预览服务器与已删除的 `public/_headers` 中的 `X-Robots-Tag`），`robots.txt` 改为 `Allow: /` 并保留 Sitemap 行（`User-agent: *` 已覆盖 AI 爬虫，未另列黑名单），构建期从客户端 JS 包剔除 9 个已关闭门控键的文案值。首屏布局、判定（±30 cents）、门控开关（NET/K1 仍关，FREE 仍开，glance.testValue 仍可见）、文案措辞、引用外链、locale 结构、origin 均未改；无外部字体/CDN。德语黑键 Cis 拼写未改（仍待阁主拍板，copy-v2-notes §5）。未加 Contact / 运营主体 / 联系邮箱（D10 仍开放）。本次仍不部署、不写 DNS、不把密钥或 account_id 写入文件。
- **www → apex**：未添加 `public/_redirects`。Cloudflare Pages 的 `_redirects` 只支持路径、不支持域名级跳转（官方文档明确 Domain-level redirects 为不支持）。绑定自定义域时，apex（`singmatch.app`）做主域，www → apex 的 301 应在区域用 Bulk Redirect / Redirect Rule 设置，并给 www 一条已代理的 DNS 记录（见 Cloudflare “Redirecting www to domain apex”）。
- **门控文案剔除**：Vite 插件 `singmatch-strip-gated-copy`（仅 `apply: "build"`）在打包 `i18n-copy/{en,ja,de,es}.json` 时把关闭门控的 9 个键值换成空字符串。`i18n-copy/` 源 JSON 保持文胆批准原文不动。`scripts/check-dist.mjs` 断言这些原文值不出现在 `dist/assets/*.js`。
- **拟议部署**：`wrangler.toml` 仍是 Cloudflare Pages、发布 `./dist`、项目名 `singmatch`、无 account_id、无自动 deploy 脚本。注释已改为记录上线已授权，但本文件仍不得写入密钥或自动部署。

#### 验收结果（日志在 `selftest/v6-launch/`）
| 项目 | 结果 |
|---|---|
| `npm test` | 9 个文件 99/99 通过（`01-npm-test.log`） |
| `npm run build` + check-dist | 通过：8 页可索引（无 noindex meta）、robots `Allow: /` + `Sitemap: https://singmatch.app/sitemap.xml`、无 `X-Robots-Tag` noindex、门控文案不在 JS 包内（`02-build.log`） |
| smoke | 53 项 PASS、0 FAIL（`03-smoke.log`） |
| check_i18n | ALL CHECKS PASSED（`04-check-i18n.log`） |
| 假麦克风 netcheck | 总请求 32，开麦/测验期间 0 请求，外部 0，非 GET/带 body 0，WebSocket 0，PASS（`05-netcheck.log`） |
| 首屏 fold（与 v5 `fold.json` 几何字段比对） | 0 处漂移。1280×800 四语：顶栏底 53，H1 63–92.8，按钮底 409.9，键盘底 603。390×844 按钮底 en 456 / ja 470 / de 456.5 / es 432.5，均在首屏内（`06-fold.log`、`fold/`） |
| 本地预览 | `npm run preview:serve` → http://127.0.0.1:4173/ （只绑 127.0.0.1；PID 见 `07-curl.log`） |

更细的改动清单见 `selftest/v6-launch/launch-changes.md`。上线前的 v6 校验和：`selftest/v6-launch/SHA256SUMS-pre-launch.txt`。

### v6 — 2026-11-16 13:18 CST：D2 确认，占位域名换成 https://singmatch.app（仍不上线）
- **来源**：v5 目录整目录复制到本目录后只改本目录。结束后在 v5 目录内复核 `sha256sum -c SHA256SUMS.txt`（全部 OK；`SHA256SUMS.txt` 本身 sha256 仍为 `ad3bce2efc4196681926c7e42431b00a8f3349ded7f88a539320c4d8c42a3db7`，mtime 2026-11-16 11:27:55 +0800）。
- **范围**：只替换站点 origin，并准备（但不执行）Cloudflare 部署配置。首屏布局、判定（±30 cents）、门控清单、Free、glance.testValue、文案措辞、引用外链均未改；无外部字体/CDN。全站仍 `noindex, nofollow`，`robots.txt` 仍 `Disallow: /`。没有部署、没有写 DNS、没有接密钥、没有开公开预览。

#### A. Origin
- 源点：`src/lib/config.ts` 的 `SITE.origin` 从 `https://singmatch-preview.invalid` 改为 `https://singmatch.app`。D2 不再标记 PENDING。注释写明：阁主 2026-11-16 确认域名为 singmatch.app（Cloudflare Registrar）；本预览仍不部署、不写 DNS、保留 noindex。
- `npm run gen` 重写 8 个 HTML、`public/sitemap.xml`、`public/llms.txt`。`public/robots.txt` 的 Sitemap 行改为 `https://singmatch.app/sitemap.xml`（该文件不是生成器输出，只改了这一行；`Disallow: /` 未动）。
- 测试与 `scripts/check-dist.mjs` 里写死的 Sitemap 断言改为 `https://singmatch.app`。`tests/i18n.test.ts` / 其余 SEO 断言本来就读 `SITE.origin`，会跟着源点走。
- 第三方引用（Britannica、Wikipedia、ISO、UNSW）未改。og-image.png 不含旧域名，未重做。
- 替换清单见 `selftest/v6/origin-replacement.md`。v4/v5 的 selftest 日志与 §0 里 v4 的 meta 摘录仍保留旧占位域名，作为历史记录，未改写。

#### B. 拟议的 Cloudflare 配置（未执行）
- 新增 `wrangler.toml`（Cloudflare Pages，`pages_build_output_dir = "./dist"`，项目名 `singmatch`，无 account_id、无令牌）和 `public/_headers`（构建时复制到 `dist/_headers`），对所有响应拟设 `X-Robots-Tag: noindex, nofollow`。
- 方案说明见 `selftest/v6/proposed-cloudflare-deploy.md`。未运行 wrangler deploy / pages deploy，未调用会改资源的 Cloudflare API，未写 DNS。

#### C. 验收结果（日志在 `selftest/v6/`）
| 项目 | 结果 |
|---|---|
| `npm test` | 9 个文件 99/99 通过（`01-npm-test.log`） |
| `npm run build` + check-dist | 通过：8 页 noindex、robots Disallow + Sitemap（`https://singmatch.app/sitemap.xml`）、所有 img 有 alt（`02-build.log`） |
| smoke | 51 项 PASS、0 FAIL；canonical 已是 `https://singmatch.app/…`（`03-smoke.log`） |
| check_i18n（copy-v3 目录脚本，含 v2 对照） | ALL CHECKS PASSED（`04-check-i18n.log`）；本目录副本也通过（`04b-…`） |
| 假麦克风 netcheck | 总请求 32（与 v5 相同），开麦/测验期间 0 请求，外部 0，非 GET/带 body 0，WebSocket 0，PASS（`05-netcheck.log`、`netcheck/netcheck-log.json`）；假麦克风 C4+20¢ 读数 “C4 · 264.7 Hz · +20¢” |
| 首屏（netcheck 测量，未另做视觉润色） | 1280×800：顶栏底 53，H1 63–92.8，Start listening 367.9–409.9，键盘 489–603，与 v5 相同。390×844 en：主按钮 414–456，同样在首屏内 |

### v5 — 2026-11-16 11:21 CST：接入文胆 copy v3（答案前置、列表化、引用与 Sources、本地化页脚日期）
- **来源**：v4 目录整目录复制到本目录后只改本目录。copy v3 来源目录先在其目录内跑 `sha256sum -c SHA256SUMS.txt`（25/25 OK）；`i18n-copy/` 里的 10 个文件与来源逐字节一致（`i18n-copy/SOURCE-SHA256.txt`）。v4 与 copy-v3 目录结束后在各自目录内复核 `sha256sum -c`。
- **范围**：交互逻辑、判定（±30 cents）、门控清单（9 个键）、首屏模块顺序都没改；Free 与 glance.testValue（within 30 cents）照常显示；noindex / X-Robots-Tag / robots `Disallow: /` + Sitemap 行不变；无外部字体/CDN。copy v3 的 new-keys.csv 中 10 个新键全部标“否”（不门控），门控键与 v2 逐字相同（check_i18n [v3] 检查）。

#### A. 补丁审查（`raw/suggested-render-v4.patch`，75 行，只改 `src/lib/render.ts`）
审查结论：补丁**没有**外部脚本/字体/fetch/预连接，没有改门控、判定或交互逻辑，没有 innerHTML（全部是构建期字符串拼接）；先 `esc()` 再替换 `{citeN}`，所以正文文本已转义。按以下方式手工合入（未直接 `patch`）：

| 补丁内容 | 处理 | 原因 |
|---|---|---|
| 页脚用 `footerLastUpdated`，`{date}` → `<time datetime>`，去掉非 en 的 `lang="en"` | **接受**（封装成 `footerUpdatedHtml()`；若键里缺 `{date}` 则在文字后补日期） | 本地化页脚是本次需求 |
| `NUMBERED_KEYS`（howTo/scoring/notation/allowMicSteps）+ 现有 `splitNumberedSteps` | **接受** | 与 howTo.p1 同法；拆分要求标记前是开头/空白/句读，`261.6`、`440`、`1.5` 不会被拆（新增测试） |
| `withCites()`：esc 后把 `{citeN}` 换成链接 | **修改**：href 只取 `cite.N.url` 且必须过 `safeCiteHref()`（`new URL` 解析、仅 `https:`、不许带账号密码/空白），否则**构建时报错**；未知 `{citeN}` 也报错，不再原样留在页面 | 题述要求只允许 https；补丁原版对非 https/javascript: 不设防，未知编号会把 `{cite9}` 原样输出 |
| 链接属性 `rel="noopener"` | **修改**为 `rel="noopener noreferrer" target="_blank"`，加 `class="cite"` | 题述要求新标签页；noreferrer 额外不带来源页 |
| `CITE_COUNT = 4` + 循环拼 `cite.${n}.*` | **修改**为字面量 `CITE_SOURCES`（4 对键），测试核对它与 en.json 的 cite.N 键完全一致 | 键在源码里有字面量引用，就算“已使用”，不必放进未使用白名单；新增来源会让测试直接失败 |
| Sources 区：说明区之后、`#allow-mic` 之前，`<h2 id="sources">` + `<ol class="sources">` | **接受**，每条加 `id="source-N"`；复用 `citeLink()` | 位置按 new-keys.csv 建议 |
| `allowMicBlock()`（单独的 allowMicSteps 拆分函数，不走 withCites） | **改写**：与正文共用 `numberedBlock()` | 去重；行为相同 |
| 拒绝的部分 | 无整块拒绝；上面两处“修改”是收紧安全 | — |

另：`.content ol.sources` / `a.cite` 加 3 行 CSS（沿用 steps 列表间距，长链接可换行），颜色沿用现有链接样式。llms.txt 的“On the home page”列表多一行 `Sources`（按新 H2 从 JSON 重建）；FAQPage JSON-LD 从新 JSON 生成，FAQ 里没有 `{citeN}`（测试确认 JSON-LD 不含占位符和 HTML）。

#### B. 其他改动
- Logo：`alt="SingMatch"`（v4 是 “SingMatch logo”）。
- `scripts/netcheck.mjs`：只加 `SELFTEST_OUT` 环境变量（输出目录），逻辑未改。
- 新增 `scripts/fold-shots.mjs`（四语 × 两尺寸冷载首屏测量 + 截图，可指向任一站点目录）、`scripts/fold-diff.py`（像素比对）、`scripts/density-v5.py`（静态 HTML 主词密度）。

#### C. 测试更新（v4 90 项 → v5 99 项，全部通过）
- 键数：不再写死 147。改为从 en.json 取，并与 `i18n-copy/key-status.csv`（同一交付里的独立清单）逐键核对，且不得少于 157。
- `cite.*`：**没有**放进 `INTENTIONALLY_UNUSED`（仍为空）——它们由 Sources 和正文链接渲染，`CITE_SOURCES` 有字面量引用，算“已使用”。
- 说明区测试：scoring.p1 / notation.p1 与 howTo.p1 同样按 `<ol class="steps">` 判断；含 `{citeN}` 的段落（scoring.p2、notation.p2）在测试里**独立构造**期望的链接 HTML 再比对；并断言页面没有残留 `{citeN}`。
- 页脚：不再写死英文，逐语言断言 `footerLastUpdated` 的转义文本 + `<time datetime="YYYY-MM-DD">`；非 en 页不再出现 “Last updated”。
- 新增：scoring/notation/allowMicSteps 四语列表（条数 3/2/3、文字无损、不再是整段 `<p>`）；小数与数字不误拆；CITE_SOURCES ↔ en.json；Sources 区结构与顺序；所有外链必须是 `class="cite"` + https + `rel="noopener noreferrer" target="_blank"`；不得有 preconnect/prefetch/preload/dns-prefetch，不得从外部加载 img/iframe/script 等，`<link>` 的绝对地址只允许 canonical/alternate；withCites 先转义、拒绝 http/javascript:/data:/相对/带账号的 URL 和未知编号；FAQ JSON-LD 不含占位符。
- 其余断言未放宽。

#### D. 验收结果（日志在 `selftest/v5/`）
| 项目 | 结果 |
|---|---|
| `npm test` | 9 个文件 99/99 通过（`01-npm-test.log`） |
| `npm run build` + check-dist | 通过：8 页 noindex、robots Disallow + Sitemap、所有 img 有 alt（`02-build.log`） |
| smoke | 51 项 PASS、0 FAIL（`03-smoke.log`） |
| check_i18n（copy-v3 目录里的新版脚本，含 v2 对照） | ALL CHECKS PASSED（`04-check-i18n.log`）；本目录副本也通过（`04b-…`） |
| 假麦克风 netcheck | 总请求 32（与 v4 相同），开麦/测验期间 0 请求，外部 0，非 GET/带 body 0，WebSocket 0，PASS（`05-netcheck.log`、`netcheck/netcheck-log.json`）；假麦克风 C4+20¢ 读数 “C4 · 264.7 Hz · +20¢” |
| SEO/GEO 复审（`seo-audit-v5/`） | 四语首页：H3 静态 6 / DOM 7，缺 alt 0，og/twitter 19，JSON-LD Organization+WebSite+WebApplication+FAQPage，无 sameAs，说明区列表 2→6、表格 1，页脚日期有，noindex 有；外部请求 0 |
| 首屏（`fold/fold.json` + 8 张 `*-fold.png`） | 1280×800 四语：顶栏底 53，H1 63–92.8（1 行）+ 副标题 1 行，Start listening 367.9–409.9，键盘 489–603，全部在首屏内。390×844：主按钮底 en 456 / ja 470 / de 456.5 / es 432.5（<844），全部在首屏内 |
| 与 v4 首屏像素比对（`fold-diff/summary.json`，v4 基线截图在 `v4-baseline-fold/`） | 布局无变化，差异全来自文案：1280 en 0.85%（副标题换新文、底部 H2 文字）、ja 0.31%（底部 H2）、de 0.008% / es 0.003%（底边 1 像素行）；390 de/es/ja 0 像素；390 en 44%：en 副标题从 2 行变 3 行，工具卡整体下移 23.5px，主按钮仍在首屏（456 < 844） |

#### E. 引用链接检查（只报告，不改 JSON；`08-citation-check.log`，2026-11-16 11:26 CST）
四语 `cite.N.url` 完全相同（check_i18n 也校验）：

| # | URL | https | curl HEAD / GET（跟随跳转，15s） | 备注 |
|---|---|---|---|---|
| 1 | https://www.britannica.com/art/equal-temperament | 是 | 403 / 403（浏览器 UA 也 403） | 站点拦截脚本；WebFetch 能打开，正文有 “each semitone is measured at 100 cents” |
| 2 | https://en.wikipedia.org/wiki/Scientific_pitch_notation | 是 | 200 / 200 | — |
| 3 | https://www.iso.org/standard/3601.html | 是 | 403 / 403 | 站点拦截脚本；WebFetch 能打开：“ISO 16:1975 … A … shall be 440 Hz”，2022 年复审确认仍现行 |
| 4 | https://newt.phys.unsw.edu.au/jw/notes.html | 是 | 200 / 200 | — |

无 404，无非 https。给文胆：ja/de/es 页面引用的都是英文页（含英文 Wikipedia），是否换本地语言来源由文胆/总管定。

#### F. 主词密度（静态 HTML，不跑 JS；`09-density.md`、`density.json`）
口径与 copy-v3 `tools/density.py` 相同：去掉 `<head>`/`<script>`/`<style>` 后的 body 可见文本（含 noscript）；en/de/es 按词（正则 `[\w#♭'’]+`，小写），多词短语密度 = 命中 × 词数 ÷ 总词数，另列“按 1 词计”；ja 按字符（Unicode 字母/数字类字符为分母），密度 = 命中 × 短语字数 ÷ 总字符。所用短语取自各语言现有 title/H1。

| 语言 | 短语 | 单位 | v4 总量 / 次数 / 密度 | v5 总量 / 次数 / 密度 | v5 按 1 词 | title | H1 | 首段 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| en | voice tuner | 词 | 826 / 1 / 0.24% | 1149 / 19 / 3.31% | 1.65% | 有 | 有 | 有 | >3% |
| en | what note am I singing | 词 | 826 / 1 / 0.61% | 1149 / 1 / 0.44% | 0.09% | 有 | 有 | 无 | — |
| ja | ボイスチューナー | 字符 | 1926 / 1 / 0.42% | 2786 / 11 / 3.16% | — | 有 | 无 | 有 | >3% |
| ja | 音程チェッカー | 字符 | 1926 / 1 / 0.36% | 2786 / 1 / 0.25% | — | 有 | 有 | 无 | — |
| de | Stimmgerät für Gesang | 词 | 799 / 1 / 0.38% | 1068 / 11 / 3.09% | 1.03% | 有 | 有 | 无 | >3% |
| de | Welchen Ton singe ich | 词 | 799 / 1 / 0.5% | 1068 / 1 / 0.37% | 0.09% | 有 | 有 | 无 | — |
| es | afinador de voz | 词 | 869 / 1 / 0.35% | 1184 / 12 / 3.04% | 1.01% | 有 | 有 | 无 | >3% |
| es | qué nota estoy cantando | 词 | 869 / 1 / 0.46% | 1184 / 1 / 0.34% | 0.08% | 有 | 有 | 无 | — |

结论：v5 数字与文胆 copy-v3 §7 的模拟值逐项一致（说明合入未改文案）。四语主短语按“短语词数加权”都略超 3%（3.04–3.31%），按 1 词计只有 1.0–1.65%，是文胆按 ~3% 目标有意做的；没有哪句读起来像堆砌，但是否压到 3% 以下需要总管/文胆定。每个短语都在 title 和/或 H1 中；问句短语（what note am I singing 等）全页只出现 1 次（H1），不在首段。


### v4 — 2026-11-16 11:02 CST：AITDK SEO 三项警告 + GEO 检查（不改功能）
- **来源**：`2026-11-14_213126_CST_singmatch-preview-v3/`，动手前整目录复制到本目录；结束后在 v3 目录内跑 `sha256sum -c SHA256SUMS.txt`，确认 v3 未改。
- **范围**：交互逻辑、判定（±30 cents）、文案 JSON、门控清单、首屏模块顺序都没改。9 个门控键仍不渲染；Free 与 glance.testValue 照常显示。noindex meta、`X-Robots-Tag`、`robots.txt` 的 `Disallow: /` 保留。无外部字体/CDN，无新增外部请求。不注册域名、不上线。

#### A. AITDK SEO 三项（修改前 = v3 dist / 修改后 = v4 dist；DOM = 无头 Chrome 执行 JS 后）
| 项目 | 页面 | 修改前 | 修改后 |
|---|---|---|---|
| H3 数（静态 HTML / DOM） | / /ja/ /de/ /es/ | 0 / 1（只有测验结果卡里的 `result.title`，JS 生成且隐藏） | 6 / 7（6 个 FAQ 问题 + 结果卡） |
| H3 数 | about / privacy / terms / licenses | 0 / 0 | 0 / 0（无合适小节，不编内容） |
| 标题层级 | 全部页面 | 无跳级 | 无跳级（DOM：h1 h2 h3 h2… h2 h3×6） |
| `<img>` 缺 alt（属性缺失 / alt 为空） | 全部 8 页 | 0 / 1（顶栏 logo `alt=""` + `aria-hidden`，AITDK 计为 1 张缺 alt） | 0 / 0 |
| 未标注的可见 svg / role=img | 全部 | 0 / 0（地球图标 `aria-hidden`；音高线 canvas 有 aria-label） | 0 / 0 |
| og/twitter 标签数 | 四语首页 | 0 | 19 |
| og/twitter 标签数 | about / 法务页 | 0 | 14（这些页没有 meta description，所以不写 og/twitter:description，不新写文案） |

1. **H3**：FAQ 每个问题改成 `<summary><h3 class="faq-q">…</h3></summary>`。CSS `.faq summary .faq-q { display:inline; font:inherit; margin:0; color:inherit }`，外观与 v3 一致（像素比对 FAQ 区块逐像素相同，只是整体下移）；展开/收起在四语实测可用（`selftest/v4/08-faq-disclosure.log`）。说明区 H2 下没有现成的子标题，glance 的 dt 是定义项不是小节标题，所以没改。
2. **图片 alt**：全站只有一张 `<img>`（顶栏 logo `/favicon.svg`）。改为内容型 `alt="SingMatch logo"`，去掉 `aria-hidden`。键盘、音分表、波形都不是 `<img>`（DOM/CSS/canvas）。注：链接可访问名会读成 “SingMatch logo SingMatch”，轻微重复；如要更干净可改成 `alt="SingMatch"`（读成 “SingMatch SingMatch”）或恢复装饰图（AITDK 会再报）。
3. **社交标签**：`src/lib/render.ts` 的 `socialTags()`。og:title / twitter:title = 该页现有 `<title>` 原文（**含 “| SingMatch” 后缀**）；og:description / twitter:description = 现有 meta description 原文。og:url = 占位域名 + 路径。og:locale：en_US / ja_JP / de_DE / es_ES（**es_ES 只是中性西语的替代值**，OG 没有中性西语代码），另三语写成 og:locale:alternate（英文专属页不写 alternate）。og:image = `https://singmatch-preview.invalid/og-image.png`（本地 `public/og-image.png`，1200×630 PNG，由 `scripts/gen-og-image.py` 用 Pillow + 本机 DejaVu Sans 生成，内容只有波形标志、SingMatch 字标和现有英文 H1，配色为 v3 暖纸/深蓝/青绿/琥珀）。页面不加载这张图，只是 meta，网络检查请求数与 v3 相同（61 → 61，外部 0）。

各语言 `<head>` 片段（构建产物原文，同 `selftest/v4/meta-snippets.txt`）：
```html
=== /
<title>What Note Am I Singing? Voice Tuner for Singing | SingMatch</title>
<meta name="description" content="See which note you're singing, how many cents off you are, and where it lands on a C2–C7 keyboard. Then try a 3-round pitch match test. Free, in your browser." />
<meta property="og:site_name" content="SingMatch" />
<meta property="og:type" content="website" />
<meta property="og:title" content="What Note Am I Singing? Voice Tuner for Singing | SingMatch" />
<meta property="og:description" content="See which note you're singing, how many cents off you are, and where it lands on a C2–C7 keyboard. Then try a 3-round pitch match test. Free, in your browser." />
<meta property="og:url" content="https://singmatch-preview.invalid/" />
<meta property="og:locale" content="en_US" />
<meta property="og:locale:alternate" content="ja_JP" />
<meta property="og:locale:alternate" content="de_DE" />
<meta property="og:locale:alternate" content="es_ES" />
<meta property="og:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="What Note Am I Singing? Voice Tuner for Singing | SingMatch" />
<meta name="twitter:description" content="See which note you're singing, how many cents off you are, and where it lands on a C2–C7 keyboard. Then try a 3-round pitch match test. Free, in your browser." />
<meta name="twitter:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta name="twitter:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
=== /ja/
<title>音程チェッカー｜ボイスチューナーで歌声をチェック | SingMatch</title>
<meta name="description" content="マイクに向かって歌うと、音名・周波数・セント単位のズレを5オクターブの鍵盤や音程ラインでリアルタイム表示。お手本を聴いて歌い返す3問のテストつき。ブラウザで無料。" />
<meta property="og:site_name" content="SingMatch" />
<meta property="og:type" content="website" />
<meta property="og:title" content="音程チェッカー｜ボイスチューナーで歌声をチェック | SingMatch" />
<meta property="og:description" content="マイクに向かって歌うと、音名・周波数・セント単位のズレを5オクターブの鍵盤や音程ラインでリアルタイム表示。お手本を聴いて歌い返す3問のテストつき。ブラウザで無料。" />
<meta property="og:url" content="https://singmatch-preview.invalid/ja/" />
<meta property="og:locale" content="ja_JP" />
<meta property="og:locale:alternate" content="en_US" />
<meta property="og:locale:alternate" content="de_DE" />
<meta property="og:locale:alternate" content="es_ES" />
<meta property="og:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="音程チェッカー｜ボイスチューナーで歌声をチェック | SingMatch" />
<meta name="twitter:description" content="マイクに向かって歌うと、音名・周波数・セント単位のズレを5オクターブの鍵盤や音程ラインでリアルタイム表示。お手本を聴いて歌い返す3問のテストつき。ブラウザで無料。" />
<meta name="twitter:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta name="twitter:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
=== /de/
<title>Welchen Ton singe ich? Stimmgerät für Gesang | SingMatch</title>
<meta name="description" content="Sing ins Mikrofon und sieh live Ton, Frequenz und Cent-Abweichung auf einer Klaviatur oder als Tonhöhenlinie. Mit kurzem Nachsing-Test. Kostenlos im Browser." />
<meta property="og:site_name" content="SingMatch" />
<meta property="og:type" content="website" />
<meta property="og:title" content="Welchen Ton singe ich? Stimmgerät für Gesang | SingMatch" />
<meta property="og:description" content="Sing ins Mikrofon und sieh live Ton, Frequenz und Cent-Abweichung auf einer Klaviatur oder als Tonhöhenlinie. Mit kurzem Nachsing-Test. Kostenlos im Browser." />
<meta property="og:url" content="https://singmatch-preview.invalid/de/" />
<meta property="og:locale" content="de_DE" />
<meta property="og:locale:alternate" content="en_US" />
<meta property="og:locale:alternate" content="ja_JP" />
<meta property="og:locale:alternate" content="es_ES" />
<meta property="og:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Welchen Ton singe ich? Stimmgerät für Gesang | SingMatch" />
<meta name="twitter:description" content="Sing ins Mikrofon und sieh live Ton, Frequenz und Cent-Abweichung auf einer Klaviatur oder als Tonhöhenlinie. Mit kurzem Nachsing-Test. Kostenlos im Browser." />
<meta name="twitter:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta name="twitter:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
=== /es/
<title>¿Qué nota estoy cantando? Afinador de voz online | SingMatch</title>
<meta name="description" content="Canta al micrófono y ve en vivo la nota, la frecuencia y los cents de desvío en un teclado o una línea de tono. Con un test de 3 rondas. Gratis." />
<meta property="og:site_name" content="SingMatch" />
<meta property="og:type" content="website" />
<meta property="og:title" content="¿Qué nota estoy cantando? Afinador de voz online | SingMatch" />
<meta property="og:description" content="Canta al micrófono y ve en vivo la nota, la frecuencia y los cents de desvío en un teclado o una línea de tono. Con un test de 3 rondas. Gratis." />
<meta property="og:url" content="https://singmatch-preview.invalid/es/" />
<meta property="og:locale" content="es_ES" />
<meta property="og:locale:alternate" content="en_US" />
<meta property="og:locale:alternate" content="ja_JP" />
<meta property="og:locale:alternate" content="de_DE" />
<meta property="og:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="¿Qué nota estoy cantando? Afinador de voz online | SingMatch" />
<meta name="twitter:description" content="Canta al micrófono y ve en vivo la nota, la frecuencia y los cents de desvío en un teclado o una línea de tono. Con un test de 3 rondas. Gratis." />
<meta name="twitter:image" content="https://singmatch-preview.invalid/og-image.png" />
<meta name="twitter:image:alt" content="SingMatch logo and wordmark — What note am I singing? A live voice tuner with a pitch match test" />
```

#### B. AITDK GEO 分项（修改前 v3 本地 58 分 D 级，分数以 AITDK 重测为准）
| 分项 | 修改前 | 修改后 |
|---|---|---|
| 1. sitemap.xml | 无（404） | `/sitemap.xml`：四语首页，各带 en/ja/de/es/x-default=/ 的 `xhtml:link` alternate，lastmod = 构建日期，占位域名。由 `src/lib/sitefiles.ts` 在 `npm run gen` 时写到 `public/`。XML 可解析 |
| 1b. robots.txt | 3 行：注释 / `User-agent: *` / `Disallow: /` | 原 3 行一字不改，空一行后加 `Sitemap: https://singmatch-preview.invalid/sitemap.xml` |
| 2. llms.txt | 无（404） | `/llms.txt`：`# SingMatch`、英文 meta description、H1、`footerPreview`、四语首页（各语 title + description）与 about/法务页列表、首页 H2 列表。只用现有文案；门控 H2 不出现 |
| 3. 结构化数据 | 首页：WebApplication + FAQPage；其他页无 | 每页：Organization（`@id …/#organization`，name SingMatch，url 占位域名 `/`，logo = 同域 `/favicon.svg`）+ WebSite（`@id …/#website`，publisher/author → Organization，inLanguage 四语，dateModified）；首页另有 WebApplication（加 `@id`、isPartOf → WebSite、publisher/author → Organization、dateModified）+ FAQPage（不变）。无 sameAs、无外部 URL，测试里 JSON.parse 通过 |
| 4. 可见更新日期 | 无 | 每页页脚 `Last updated <time datetime="YYYY-MM-DD">`。日期 = 构建日期（Asia/Shanghai，`buildDate()`，可用 `BUILD_DATE=YYYY-MM-DD` 固定）。glance 标题里的 “updated {date}” 也改用同一个日期（v3 写死 2026-11-14，现在 `SITE.contentUpdated = null` 表示用构建日期，填字符串可固定）|
| 5. About / Contact | 页脚有 About | About 仍在每页页脚（ja/de/es 指向英文 /about/）。**Contact 没加**，原因见下 |
| 6. 品牌一致性 | 所有 title 已以 “ | SingMatch” 结尾（首页来自 JSON，其他页由代码拼接） | 不需改，测试确认每页恰好一次、不重复；og:title/twitter:title 与 `<title>` 相同（含后缀）；每页加 `og:site_name=SingMatch` |
| 7. 列表 / 表格（说明区） | 0 个列表、0 个表格 | 2 个列表 + 1 个表格（四语）：`body.howTo.p1` 在渲染层按原有 “1. 2. 3.” 标记拆成引导句 `<p>` + `<ol class="steps">`（JSON 不变，`splitNumberedSteps()`，四语测试）；`body.tips.p1` 按句号无损拆成 `<ul class="tips">`（`splitSentences()`，拼回等于原文）；“键盘还是音高线”一节把 `body.views.p1/p2` 原文放进两行表格，行标题用现有 `view.keyboard` / `view.line`。字词一字不改。notation 两种模式写在同一句里，拆成表格需要改字，所以没做 |

- **Contact 为什么没加**：现有门控是“文案键”级的（`renderGate*` 决定某个键是否渲染），没有“页面”级门控；Contact 也没有任何文案键，运营主体（D10）和联系邮箱都未定。要加就得新做页面门控，再写占位内容——开关一打开就会是 TODO 或假联系方式。按“不能干净门控就不加”的口径，本版不加；页脚没有 Contact 链接，也没有死链。D10 和邮箱定了、文胆给出文案键后再加。
- **需要文胆翻译的键**：`Last updated`（建议键名 `footerLastUpdated`）。目前 ja/de/es 页面也显示英文并标 `lang="en"`；没写进 JSON（check_i18n 要求四语键集合一致，而我们不写 ja/de/es 文案）。文胆交键后改 `render.ts` 的 `LAST_UPDATED_LABEL_EN` 一处即可。
- **以后接文胆的“答案前置”改写**：所有页面文字都从 `i18n-copy/*.json` 读；sitemap/llms.txt 也在构建时从 JSON 生成。只要沿用现有键名，换 JSON 后 `npm run build` 即可，无需改代码。若 `body.howTo.p1` 不再带 “1. 2. 3.” 标记或 tips 只剩一句，会自动退回普通 `<p>`。若新增键（如引用来源），需要在 `BODY_SECTIONS` 加一行。

#### C. 上线前放开清单（这次故意不动）
- [ ] robots.txt：`Disallow: /` 拦截所有爬虫，含 AI 搜索、助手和训练爬虫（GPTBot、OAI-SearchBot、ClaudeBot、PerplexityBot、Google-Extended 等）——上线时按阁主决定逐个放开。
- [ ] 全站 `<meta name="robots" content="noindex, nofollow">` 与服务器 `X-Robots-Tag` —— 域名、登录、支付都上线后才去掉（v2 SOP 顺序）。
- [ ] HTTP：本地只有 `http://127.0.0.1`；上线要 HTTPS。
- [x] canonical / hreflang / og:url / sitemap / JSON-LD / llms.txt 的站点 origin 已在 v6 换成 `https://singmatch.app`（D2 已由阁主于 2026-11-16 确认）。本预览仍不部署、不写 DNS。上线前还需阁主在剑主自己的聊天里亲自确认后再去掉 noindex、放开 robots，并配置 DNS/HTTPS。
- [ ] Contact 页（D10 运营主体 + 联系邮箱）、`footerLastUpdated` 翻译、文胆的答案前置改写与真实引用。

#### D. SSR 结论（只报告，未改架构）
构建产物 `dist/*/index.html` 在执行 JS 之前已包含：H1、副标题、chips、at-a-glance 规格条、全部说明区 H2 与正文（含 v4 的 ol/ul/表格）、“How to allow the mic” 段、FAQ 的 H2、6 个问题（H3）与答案、页脚、JSON-LD 和全部 meta。只由 JS 生成的是 `#tool` 里的工具卡：标签页、音名读数与音分表、Start listening 按钮、提示、记谱/视图控件、键盘、音高线 canvas、测验面板（含测验 H2 “Match test” 与结果 H3）。没有 JS 时 `#tool` 只显示 noscript 提示。结论：内容与标题已预渲染（静态多页 HTML），对爬虫可见；工具本身需要 JS 和麦克风，按设计不预渲染。AITDK 的 “Server Side Rendering Check” 开关打开后，预期能看到 H1 和正文。

#### E. v4 验收（2026-11-16，Asia/Shanghai，日志在 `selftest/v4/`）
- `npm test`：9 个文件 90 项全过（v3 70 项 + 新增 `tests/seo-geo.test.ts` 20 项：H3>1 且无跳级、img 无缺 alt、四语 og/twitter 全套与原文一致、og:site_name、title 后缀恰好一次、og 图 1200×630、JSON-LD 四种类型、无 sameAs、publisher/author @id、dateModified、构建日期时区、页脚 Last updated + About + 无 Contact、步骤拆分四语 + 不误拆 “261.6”、tips 无损拆分、views 表格、门控键不渲染、sitemap 条目与 hreflang、llms.txt、robots 原规则不变 + Sitemap 行、noindex）。`tests/i18n.test.ts` 的正文断言改为接受表格单元格和列表形式。
- `npm run build` + `check-dist`：通过（另检查 robots 原规则 + Sitemap 行、sitemap.xml / llms.txt / og-image.png 存在、所有 img 有非空 alt、每页 og:site_name）。
- `check_i18n.py`：ALL CHECKS PASSED（JSON 未改）。
- `npm run smoke`：SMOKE OK。
- 假麦克风网络检查 `scripts/netcheck.mjs`：开麦练习与 1 轮测验期间 0 请求、外部 0、非 GET/带 body 0、WebSocket 0，pass。
- `scripts/seo-audit.mjs before|after`：上表数字；两次各 61 个请求，外部 0。
- **首屏**：`selftest/fold-1280x800.json` / `fold-390x844.json` 与 v3 **完全相同**：1280×800 顶栏 0–53，H1 63–92.8（1 行）+ 副标题 1 行，Start listening 367.9–409.9，键盘 489–603，均在 fold 内；390×844 Start listening 390.5–432.5（视口 844），三行键盘 C2–G3 / A3–E5 / F5–C7。
- **像素比对**（`scripts/visual-diff.py`，`selftest/visual-diff/`）：390×844 四语首屏 0 像素差；1280×800 四语首屏只有 57–59 个像素差，位置 y≈676–685，是 glance 日期 “2026-11-14” → “2026-11-16” 的末位数字（日期改为构建日期）。整页截图从日期处往下变化：说明区新增的 ol/ul/表格、页脚多一行 Last updated，页面变高（1280 宽 +114~162px，390 宽 +235~259px）；FAQ 区块逐像素相同，只是下移。顶栏 logo 外观不变。

### v3 — 2026-11-14 21:31 CST：视觉润色（不改功能）
- **来源**：`2026-11-14_211432_CST_singmatch-preview-v2/`，动手前已整目录复制到本目录。结束后复核 v2 的 `SHA256SUMS.txt`，确认 v2 未被改动。
- **范围**：只改视觉与顶栏交互模式。判定规则（±30 cents）、检测循环、文案、门控清单、首屏模块顺序均未改。不注册域名、不上线、保持 noindex。建构时剔除门控文本、德语黑键 Cis 仍后置，本次未做。
- **视觉改动清单**：
  1. **配色**：沿用暖纸 `#f7f3ea` + 深蓝墨 `#16324f` + 青绿 `#2f7a78` / 琥珀 `#ffb86b`，不另起一套，不抄 VRT。
  2. **工具卡为视觉中心**：读数区加大留白，音名用系统等宽字体放大并居中；Hz / cents / 状态文字缩小、颜色退后。
  3. **音分指针表**：原 10px 细条改为带刻度（±50，主刻度在 0 / ±30 / ±50）和可见 ±30 cents 青绿准区的指针表。唱准指针青绿，偏高/偏低琥珀。指针用 CSS `transform` + 90ms 过渡跟随，检测循环与平滑未改。
  4. **键盘**：白键/黑键加一点厚度和阴影。当前音高亮改为顶部色条 + 描边，不再整块灌色。音高线空态改为居中虚线胶囊说明，画布有底、C4 参考线更清楚，走线加粗并带端点。窄屏三行键盘（≤720px，C2–G3 / A3–E5 / F5–C7）保留，只加大行距和键标字号。
  5. **测验页**：目标音做成等宽展示块；进度点标出当前/唱准/偏离/无音；对/错反馈为青绿或琥珀结果条。波形高度从 56px 提到 120px，条形居中。Rounds 与按钮排成一条对齐工具栏（窄屏仍按 PRD 纵向、输入拉满宽）。听音中/录音中在状态文案旁加很轻的呼吸圆点，没有检测装饰动画。
  6. **顶栏标志与字体**：小色块换成已有波形 favicon（`<img src="/favicon.svg">`）。UI 用系统无衬线栈（不再写 Inter，无 Google Fonts / CDN / 外挂字体）。音名用 `ui-monospace` + tabular nums。
  7. **规格条**：工具卡下的 chips 与 at-a-glance 收成更轻的规格条（分隔线 + 小字），不再像文档表格。HTML 仍是 `ul.chips` + `dl/dt/dd`，文案和门控不变。Free 与 glance.testValue（within 30 cents）照常显示；隐私卖点继续不渲染。
  8. **语言切换上移到顶栏**：圆角胶囊，左侧内联地球 SVG，右侧当前语言名（English / 日本語 / Deutsch / Español）。点击展开四语链接，同路径换 locale（`/`、`/ja/`、`/de/`、`/es/`；法务/About 等英文专属页切到该语言首页）。无浏览器语言自动跳转，无外部图标请求。页脚不再放语言列表（`footerLanguage` 用作胶囊的 aria-label）。
  9. **顶栏 sticky**：`position: sticky`（仍占文档流，冷载不必额外垫高）。背景为暖纸，带底边。Skip-to-tool 在聚焦时 `position: fixed; z-index: 40`，不会被顶栏挡住。`html { scroll-padding-top }` 给锚点预留顶栏高度（实测 53px）。
- **折页验收**（无头 Chrome 156，deviceScaleFactor=1，日志与 JSON 在 `selftest/`）：
  - 1280×800 冷载：顶栏 0–53px；H1 63–92.8px（1 行）；副标题 94.8–118.3px（1 行），H1+副标题共 **2 行**；主按钮 367.9–409.9px；键盘 489–603px。三项均在首屏内且都在顶栏下方。截图：`selftest/desktop-1280x800-en-initial.png`，尺寸：`selftest/fold-1280x800.json`。
  - 滚动后顶栏仍贴在 `top: 0`（`stuck: true`，scrollY=1400）。截图：`selftest/desktop-1280x800-en-scrolled-sticky.png`。
  - 390×844 冷载：顶栏底 53px；主按钮 390.5–432.5px，在 844px 首屏内；窄屏键盘三行 C2–G3 / A3–E5 / F5–C7。截图：`selftest/narrow-390x844-en-initial.png`，尺寸：`selftest/fold-390x844.json`。
- **单测未改**：没有为视觉放宽或删除既有断言。

### v2 — 2026-11-14 21:14 CST：接入文胆 copy v2
- **来源**：`2026-11-14_210830_CST_singmatch-copy-v2/`，接入前 `sha256sum -c` 8/8 OK。`i18n-copy/` 现为 v2 副本（四语 JSON、key-status.csv、copy-v2-notes.md、tools/check_i18n.py），`i18n-copy/SOURCE-SHA256.txt` 与源目录的哈希一致。
- **147 键全部从 JSON 读取**：删除 `src/strings/extra.ts`（剑主 35 个英文草稿）和 `[TODO xx]` 前缀逻辑。文胆改写过的 14 个键以 JSON 为准（如 recordingNow → “Listening to your take…”、privacyBody、errInsecure、allowMicSteps、bodyPending 等）。构建产物的 /ja/ /de/ /es/ 里不再有 `[TODO`。
- **EN-ONLY 11 键**（aboutTitle/aboutBody/privacyTitle/privacyBody/privacyOperator/operatorPending/termsTitle/termsBody/licensesTitle/licensesIntro/licensesTones）在 ja/de/es 里与英文逐字相同，这是有意的（法务和 About 页只出英文）。单测会断言这一点，不算缺译。
- **正文**：7 个 H2 改为渲染正文键（`src/lib/render.ts` 的 `BODY_SECTIONS`，映射见 copy-v2-notes §1）。首页可见 6 节（howTo、views、scoring、notation、tips、notInVersion）都有正文；`[Body copy pending]` 不再出现，`bodyPending` 只在某节没有可见正文时兜底，目前不会触发。
- **门控**：改成统一的门控表 `GATES`（`src/strings/copy.ts`，key → SITE 开关）。新增 `bodyGated.privacy.p1`（GATE-NET）和 `bodyGated.scoring.rule`（GATE-K1），均不渲染。
- **glance.testValue（“within 30 cents”）不门控、不设开关**：阁主 21:15 拍板（经总管转达），它是公开的设计阈值，四语照常显示。单测断言它不在 `GATES` 里，并且四语 HTML 都渲染了它。
- **德语音名改为数据驱动**：`noteLabel()` 的字母模式黑键直接取 `notes.letterSharpNames`（de = `C#,D#,F#,G#,B`；en/ja/es = `C#,D#,F#,G#,A#`），删掉了 `pc===10 && letters[6]==="H"` 这个硬编码特例。显示效果不变：de 一个八度为 C C# D D# E F F# G G# A **B H**；固定 do 仍为“名 + # + 八度”（如 la#4）。新增单测：de 整行、读屏 `A#4, B4`，以及四语 × 两种记法 × MIDI 36–96 与旧规则逐一相同。
- **单测**：`tests/i18n.test.ts` 不再写死 99，改为以 en.json 为准（147），并断言四语键集合完全一致；同时检查任何语言都没有 `[TODO`、EN-ONLY 键逐字相同、每个键要么被源码引用（`"key"` 或 `t.key`），要么在 `GATES` 或 `INTENTIONALLY_UNUSED` 里（后者当前为空）。
- **不变**：noindex（meta + X-Robots-Tag + robots Disallow）、只绑 127.0.0.1、自指 canonical、四语 hreflang + x-default=/、没有语言自动跳转、法务页只出英文、AGC/NS/EC 关闭、任何语言都不写 no ads、Free 字样照常显示（GATE-FREE 开）。

## 1. 运行

在本仓库根目录执行。不要把源码再复制进带时间戳的本地版本目录。

```bash
npm ci               # 按 package-lock.json 安装；不提交 node_modules
npm test             # vitest
npm run build        # 产出 dist/（不提交）
npm run dev          # http://127.0.0.1:5173/   （先生成页面，再起 vite；只绑 127.0.0.1）
npm run preview      # 构建 dist 后用 scripts/preview.mjs 起 http://127.0.0.1:4173/
npm run smoke        # 需先 build：起本地服务 → HTTP 冒烟 → 关服务
node scripts/netcheck.mjs   # 可选，需本机已装 Chrome：无头 + 假麦克风，抓全部网络请求并截图到 selftest/
python3 i18n-copy/tools/check_i18n.py   # 文胆的 i18n 校验脚本（copy-v3 版，作用于本项目的 JSON 副本）
node scripts/fold-shots.mjs [站点目录] [输出目录]   # v5：四语 × 1280x800/390x844 首屏测量 + 截图（端口 4175/9335）
python3 scripts/density-v5.py <v4 dist> <v5 dist> <out.json>   # v5：静态 HTML 主词密度
```

麦克风只在安全上下文可用。`127.0.0.1` 符合要求；不要绑 `0.0.0.0`，也不要做公网映射。

## 2. 目录

| 路径 | 内容 |
|---|---|
| `src/lib/` | 纯逻辑，均有单测：`config.ts`（全部参数和占位）、`notes.ts`（频率/音名/格式化）、`keyboard.ts`（三行切分）、`judge.ts`（判定）、`matchTest.ts`（Match test 状态机）、`practice.ts`（Live practice 状态机）、`i18n.ts`（URL/hreflang/canonical）、`render.ts`（构建期 HTML、v4 社交标签/JSON-LD/列表表格）、`sitefiles.ts`（v4：sitemap.xml、llms.txt）、`notices.ts`、`track.ts`（只存内存的埋点占位） |
| `src/audio/` | `mic.ts`（getUserMedia 和错误分类）、`detect.ts`（pitchy + RMS）、`tone.ts`（Web Audio 合成音） |
| `src/ui/` | `app.ts`（工具 UI）、`keyboard.ts`、`pitchLine.ts`、`dom.ts` |
| `src/strings/` | `copy.ts` 读取 `i18n-copy/*.json`（v5：157 键）并定义门控表 `GATES`；`index.ts` 提供 `getStrings` |
| `i18n-copy/` | 文胆文案的只读副本、`key-status.csv`、`tools/check_i18n.py`、`SOURCE-SHA256.txt`（与源目录逐一核对一致） |
| `scripts/` | `gen-pages.ts`（生成各语言 HTML 入口）、`preview.mjs`（127.0.0.1 静态服务）、`check-dist.mjs`、`smoke.mjs`、`netcheck.mjs`；v4 新增 `seo-audit.mjs`（静态 + DOM 审计与截图）、`visual-diff.py`（截图像素比对）、`gen-og-image.py`（生成 og 图） |
| `index.html`、`ja/`、`de/`、`es/`、`about/`、`privacy/`、`terms/`、`licenses/`、`pages.json` | `npm run gen` 生成的入口，不要手改 |
| `public/` | `favicon.svg`、`robots.txt`、v4：`og-image.png`（1200×630）、`sitemap.xml` 和 `llms.txt`（后两者由 `npm run gen` 生成） |
| `dist/` | `npm run build` 的输出（8 页 + sitemap.xml、llms.txt、og-image.png）。已在 `.gitignore`，不提交 |
| `tests/` | 9 个测试文件（v4 新增 `seo-geo.test.ts`） |
| `selftest/` | 导入前工作副本里的自测日志、截图、`netcheck-log.json`（见上文）。本仓库 `.gitignore` 忽略 `selftest/` 与 `*.log`，不提交这些日志 |
| `NOTICE`、`third_party_licenses/` | 第三方声明和 K4 结论 |

## 3. 已实现（按 PRD 编号）

**页面与 IA**
- D5 方案 A：`/` 就是工具页。不建 `/voice-tuner/`，访问时 301 到所在语言首页（含 `/de/voice-tuner/` → `/de/`）。§2.3 的 `/privacy/`、`/terms/` 和 P1 的 `/about/` 都有，另加第三方声明页 `/licenses/`（TC-4）。
- §3.1 首屏顺序：顶栏（品牌标志 + 语言胶囊 + About/Privacy，sticky）→ H1 + Sub → 工具卡 → 信任 chip（2 枚，第 3 枚 GATE-NET 关闭）。v3 AC-F1 实测（1280×800，无头 Chrome，含 53px 顶栏）：主按钮 367.9–409.9px，键盘 489–603px，都在首屏内且都在顶栏下方。AC-F2：H1 + Sub 共 2 行。AC-F3：首屏没有广告位。390×844 主按钮底边 432.5px，在首屏内。
- §3.3 at-a-glance：Shows / Pitch test / Not in this version / Price 四行。Input 行属 GATE-NET，没有渲染；“Browsers tested”行按 PRD 要求实测前不上。
- §9 title/H1/meta/FAQ 用文胆 JSON 的混合问句版（D6）。FAQPage JSON-LD 与页面可见 FAQ 逐字一致（F2/F3/F5/F7/F8/F9）。F1/F4 在 `faqGated`，关闭。F6 没有文案，不上。WebApplication 不带 `offers`（D4 未定），也不写 `datePublished`。

**Live practice（§5、B1–B14）**
- P0：默认 Live practice + Keyboard + 科学音名；读数为 `–` / Ready / `0.0 cents`，指针居中。冷载不请求麦克风（AC-P0-1）。C2–C7 共 61 键（白 36、黑 25）。点键发合成音，约 220ms 按下反馈，随后高亮渐隐（K11 占位 2500ms），读数不变。每个键的 aria-label 都含科学音名（AC-P0-3）。
- P1：请求中按钮禁用并显示 `Waiting for mic permission…`（AC-P1-1）。**提示挂起**：8 秒还没答复时，提示去看地址栏旁的权限条，并给“取消”。
- P2/P3/P4：显示 Listening；有有效音高时显示大号音名、Hz（1 位小数）、cents 和汇总行，对应键高亮但不发声（B10），并显示 micHint。有效音高按 TC-6：50–2200 Hz、RMS ≥ 0.004、clarity ≥ 0.9、窗长 4096、A4 = 440。失去音高后保留上一音，标 `Last note held`，键高亮转弱（AC-P4-1）。显示读数用最近 3 帧中位数平滑（剑主选择）。
- P5：从最后一个有效音高起满 T_silence（K8 占位 4000ms）后提示。安静帧占多时显示 quiet 文案，响度够但音高不清的帧占多时显示 unclear 文案；一检出有效音高就消失。
- P6：停止后 track.stop()（AC-P6-1），保留上一音和 Pitch line 记录。
- Pitch line（B12）：首次打开先出短骨架，再画 10 秒窗；Y 轴约 G1–C#7，覆盖检测范围；X 轴 0–10 秒；空态有文案。Y 轴标签随记法切换（PRD B5 的我方选择）。切换视图不中断麦克风（AC-P3-3）。
- 记法：科学音名 / 固定 do 两项，读数、键面、曲线 Y 轴同步切换（AC-P3-4）。
- 错误横幅（P-E，工具卡顶，按钮保留，切 Tab 仍保留，AC-PE-3）：P-E1 拒绝（带 How to allow the mic 锚点）、P-E2 无 getUserMedia、P-E3 无 AudioContext、P-E4 无设备、P-E5 启动失败或被占用。剑主另加三种：**非安全上下文**、**设备中途断开**（track ended）、**AudioContext 被挂起**（显示“点此恢复声音”的条）。拒绝后键盘、记法、视图照常可用（AC-PE-2）。
- TC-5：先用 `{echoCancellation:false, noiseSuppression:false, autoGainControl:false}`，失败（拒绝除外）再退回 `{audio:true}`，用 `track.getSettings()` 记录 processing_off（all/partial/none/unknown）。无头实测为 `all`。
- §7 移动端：开麦后显示一次耳机提示（触屏或窄屏）；窄屏（≤720px，K10 占位）键盘三行 C2–G3 / A3–E5 / F5–C7（B25，无头 390px 实测一致）；记法标签在下拉上方；Rounds 输入拉满宽；横幅仍在卡顶。
- 同一时刻只有一路麦克风：切到 Match test 会停掉 Practice 的监听。

**Match test（§6、B15–B23）**
- T0：标题、说明、模式提示；Rounds 默认 3、最小 1、取 max(1, floor(x))（AC-T0-1）；上限按 D7 占位。麦克风被拒时 Start test 仍可点（AC-T0-2）。
- T1：按钮变 End test；显示 Replay note、`Round i of n`、`Playing the target note…`，播放时有频谱条动画。不连续出同一音（AC-T1-1），错题加权 1 + min(3, missCount)。目标音走“采样优先，2500ms 超时回退 900ms 正弦”这条路；K3 未闭合，采样源为空，直接播正弦（AC-T1-2 行为保留）。
- T2：`Your turn — sing it`、大号目标音名（随记法）、Record。重播时再次显示“播放中”（AC-T2-2）。无自动超时（AC-T2-1）。
- T3：Record 变 Stop，逐帧只收有效音高的频率，不录音频，不用 MediaRecorder；录取时显示实时读数（可选项）。不设最短时长（K13）。
- T4：中位数，在 ±2 八度内对齐，四舍五入；|c| ≤ 30 为 In tune，否则 Sharp/Flat by n；无采样为 No steady note；反馈停 1500ms 后进下一题。
- T5：麦克风被拒或不可用时点 Record，立即显示 `Allow microphone access…` 和链接，停在本题，Record 保留，Start over 可回 T0；卡顶横幅同时显示（无头实测）。
- T6 最小结束态（D3 = P1，没有记分卡、等级、PNG）：`Test complete`、`k of n rounds in tune`（只计已判定题，AC-T6-1）、逐题表（目标 → 结果）、Same settings again / Change settings。
- Start over 回 T0，保留用户设的题数（B22）。

**其他**
- §10 埋点：事件名和参数按 PRD 都在代码里，但 `track()` **只写进内存数组**（`window.__singmatchEvents()` 可查看），不发网络、不用 cookie 或存储（D11 未定）。
- TC-10：没有任何第三方脚本。

## 4. 未实现（明确不做或后置）

- D3/P1：完整记分卡、等级称号、PNG 分享、薄弱音统计。
- N-1/N-2/N-3：录音下载、修音、账号和历史。
- N-5/N-7：音集配置、Listen & Pick 等其他模式。
- N-8：Related tools 侧栏、Discover more、广告位。
- P2：简谱、其余 9 种语言的页面。
- K3：钢琴采样（全部用合成音）。
- 正文段落：v2 起使用文胆的正文键（见 §0）；`bodyGated.*` 两段门控中。

## 5. i18n

- **结构**：英文在根目录 `/`（兼 x-default），另有 `/ja/`、`/de/`、`/es/`，每个都是完整工具页。每页 canonical 指向自身；四语首页互标 hreflang（en/ja/de/es + x-default → `/`），smoke 和单测都验证了互标一致。**没有按语言自动跳转**（带 `Accept-Language: ja` 访问 `/` 仍是 200）。只有 `/en/…` → 无前缀和 `/voice-tuner/` 两条 301。
- **预留 13 种语言**（`src/lib/i18n.ts` 的 `LOCALES`）：en、ja、de、es（已上），zh、ko、fr、it、pt、tr、pl、ru、id（预留，`shipped:false`，不生成页面、不出 hreflang，访问返回 404）。这 13 种照参考站实际的 13 种语言（早包 `pages-language-pattern.csv`）。PRD 没有列出我方的 13 种，**待确认**。
- **文案**：`i18n-copy/` 是文胆 JSON 的副本，sha256 与源目录一致。v2 的 147 个键全部接上，单测确认**没有未用键**（门控键除外）。H2 之外不机翻任何公开文案。英文以 en.json 为准；它在 PRD 基础上做的改动（title/H1 混合问句、Sub、mic.requesting 等）见文胆 i18n-notes §2。
- **默认值**（总管注记）：各语言默认科学音名，本地记法作为切换项（ja ドレミ，es Do…Si，de do re mi fa so la ti）；德语字母音名用 H，并把 B♭/A# 显示为 `B`；Do Re Mi 模式保留八度号（ド4、Do4）；德语用 du（来自文案）；西语只做一个中性 `es`；数字用 `Intl.NumberFormat(locale)`（de/es 小数逗号）。
- **法务页只有英文**：`/about/`、`/privacy/`、`/terms/`、`/licenses/` 只有英文版，hreflang 只有 en + x-default；ja/de/es 页脚链接到英文版，并加一句“法务页暂只有英文”。About 不是法务页，但 JSON 里没有它的文案，所以也只做英文（**偏离点**，见 §9）。
- **GATE**（门控表 `GATES`，`src/strings/copy.ts`）：GATE-NET = `chip.noUpload`、`body.h2.privacy`、`glance.inputValue`、`faqGated.f1.q/a`、`bodyGated.privacy.p1`；GATE-K1 = `faqGated.f4.q/a`、`bodyGated.scoring.rule`。共 9 键，**默认不渲染**（`SITE.renderGateNet/renderGateK1 = false`）。上线改动起，构建时还会把这些已关闭键的文案值从客户端 JS 包里去掉（`i18n-copy/` 源文件不动）。`glance.testValue` **不在门控表里，也没有开关**，四语照常显示（阁主 21:15）。单测确认四语 HTML 里都没有这些文本；check-dist 确认 JS 包里也没有。是否打开由阁主定。GATE-FREE（`meta.description` 的 “Free”、`glance.priceValue`）按文胆 C2 照常渲染，`SITE.renderGateFree` 可以一键关掉；JSON-LD 的 Offer 仍关闭，等 D4。
- **原剑主 35 个 extra 键**：v2 起全部由文胆 JSON 提供（14 个改写，21 个原样保留并补译），不再有 `[TODO xx]`。
- `check_i18n.py`（文胆脚本，作用于本项目副本）：`ALL CHECKS PASSED`（四语键集一致、占位符一致、禁用词 0、标题都以 `| SingMatch` 结尾）。另外 `check-dist.mjs` 和单测会扫构建后的 8 个 HTML，确认没有 “no ads” 类词（含 ja/de/es 等价说法）。

## 6. 待决项与占位（都在 `src/lib/config.ts`）

| 项 | 当前行为 | 说明 |
|---|---|---|
| D2 域名 | `SITE.origin = https://singmatch.app`（已确认） | 阁主 2026-11-16 确认：singmatch.app，Cloudflare Registrar，zone 已 active。上线已在剑主聊天里亲自确认；noindex 已去掉、robots 已放开。DNS 与部署仍待剑主验收后执行 |
| D4 变现 | 无广告位、无支付；GATE-FREE 文案照文胆渲染（可关）；JSON-LD 无 Offer | 公开页任何语言都不写 no ads |
| D7 题数上限 | `MATCH.maxRounds = 20`（占位，输入框带 max） | 设为 `null` 即不设上限（同 VRT）。PRD 只举了 10 或 20 的例子 |
| D8 无清晰音 | `MATCH.noPitchPolicy = "fail-advance"`（PRD v1 默认：计未唱准，1500ms 后前进） | 改成 `"retry"` 则不消耗本题、提示重唱（两种都有单测） |
| D10 经营主体 | Privacy 页显示 `Operator: [pending — decision D10]` | `SITE.operatorName` |
| D11 统计与 Cookie | 不接任何统计，不设 cookie，不弹同意框；事件只存内存 | `SITE.analytics = "none"` |
| K8 T_silence | 4000ms 占位 | 需真人测后定 |
| K10 三行断点 | ≤720px 占位 | VRT 只在约 400px 观察到 |
| K11 点键高亮消退 | 2500ms 占位 | 输入只写“数秒” |
| K13 最短录取 | 0（不设，同 VRT） | — |
| 提示挂起阈值 | 8000ms（剑主选择） | — |

## 7. 许可（K4）与音色（K3）

- **K4**：在 node_modules 里重新核对了 npm tarball：`pitchy@4.1.0` 的 package.json 写 `MIT`，自带 `LICENSE` 是 MIT 正文（Copyright 2018-2021 Ian Johnson），与竖琴预览从 v4.1.0 tag 取的文本一致。沿用竖琴预览的结论：锁定 4.1.0，保留 4.1.0 自带的 MIT 声明；master 分支的 0BSD 式文本不是 4.1.0 的许可。fft.js 4.0.4 为 MIT（文本来自其 README）。声明见 `/licenses/` 页、`NOTICE`、`third_party_licenses/`，`tests/notices.test.ts` 每次都逐字比对 tarball 文本。没有用 GPL/AGPL 库（pitchfinder、aubio、essentia.js、CREPE、ml5 均不在 lockfile）。50 个已安装包都是 MIT/ISC/Apache-2.0/BSD-3-Clause，打进浏览器包的只有 pitchy 和 fft.js。
- **K3**：没有任何采样。点键用加性合成音（约 1.2 秒衰减），目标音用 900ms 正弦，走 PRD 的“回退”路径；`TONES.sampleBaseUrl = null`，所以采样加载那步直接跳过，不发任何请求。没有用 VRT 的 `/piano/*.mp3` 或任何 VRT 素材。

## 8. 自测记录（v3：2026-11-14 21:38 CST，日志在 `selftest/`；v4 的验收见 §0 v4-E 与 `selftest/v4/`）

| 命令 | 结果 |
|---|---|
| `npm test`（`01-npm-test.log`） | 8 个文件、**70/70 通过**（与 v2 相同，未删改断言）：音高与频率换算、四语音名、判定、Match / Practice 状态机、i18n、许可、静态审计 |
| `npm run build`（`02-build.log`） | `tsc --noEmit` 通过；vite 产出 8 页；`check-dist OK: 8 pages noindex, robots Disallow: /` |
| `node scripts/smoke.mjs`（`03-smoke.log`） | **51 项 PASS，SMOKE OK**：8 页 200、`X-Robots-Tag: noindex, nofollow`、meta robots、自指 canonical、四语首页 hreflang `en,ja,de,es,x-default`、`<html lang>`、robots.txt、4 条 301、无语言自动跳转、预留和不存在的路径 404、JS 包 200 |
| `python3 i18n-copy/tools/check_i18n.py`（`04-check-i18n.log`） | ALL CHECKS PASSED（四语 147 键） |
| dist grep | HTML 中 `[TODO`、`Body copy pending`、`class="todo"` 均 0 处；9 个门控键文本在四语首页 0 处；`glance.testValue`、`glance.priceValue`（Free）四语均出现；广告类词 0；构建产物中无 Google Fonts / CDN / 分析脚本 URL。JS 包仍内嵌整份 JSON（含门控文案，作为数据，不渲染），与 v2 相同 |
| `node scripts/netcheck.mjs`（`05-netcheck.log`、`netcheck-log.json`、`fold-*.json`） | 见下，**pass** |
| 结束后 4173/5173 | 无监听 |

**网络实测（音频不上传）**
- 方法：与 v2 相同。本机 Google Chrome 156 无头 + CDP `Network.requestWillBeSent` / `webSocketCreated`。假麦克风 `--use-fake-device-for-media-stream --use-file-for-fake-audio-capture`（C4+20 cents 正弦，约 264.66Hz）。允许轮加 `--use-fake-ui-for-media-stream`，拒绝轮另起 Chrome 加 `--deny-permission-prompts`。流程：打开 `/` → 折页测量与 sticky 滚动截图 → Start listening 5 秒 → 切 Pitch line → Stop → Match test 1 题（播音 → Record 2.5 秒 → Stop → 结果）→ 拒绝态下 Practice 和 Record。
- 结果：共 32 个请求，**全部是 GET 127.0.0.1:4173 的静态文件**（HTML/JS/CSS/favicon.svg）。外部请求 0，POST 或带 body 的请求 0，WebSocket 0。**开麦练习和测验期间，应用发出的请求为 0**（期间若有浏览器自取 favicon，已按脚本排除，且不是应用请求）。无字体、CDN 或分析请求。
- 功能读数：Practice 显示 `C4 · 264.7 Hz · +20.0 cents`，C4 键高亮（顶部色条 + 描边，非整块灌色），`mic_constraints = all`。测验目标随随机抽取（本次 A4，判定 `Sharp by 320 cents`：C4+20 按八度对齐到 C5+20，对 A4 为 +320，正确）。结束态 `0 of 1 rounds in tune`。拒绝态：横幅出现，按钮仍可点；T5 提示出现，停在本题，横幅保留。语言胶囊在 en 首页显示 English，四个链接为 `/`、`/ja/`、`/de/`、`/es/`。
- 补充：`tests/static-audit.test.ts` 静态扫描 `src/`，去掉注释后没有 XHR、WebSocket、sendBeacon、EventSource、MediaRecorder、storage、cookie、Image 信标或 RTCPeerConnection；`fetch(` 只在已停用的 K3 采样加载器里。
- **局限**：这是无头 Chrome + 合成音，**不是真机，也不是真人声**。GATE-NET 仍关闭。
- 截图：`selftest/desktop-1280x800-{en,ja,de,es}-initial.png`、`desktop-1280x800-en-{practice-live,pitch-line,test-playing,test-done,denied,scrolled-sticky}.png`、`narrow-390x844-en-{initial,keyboard-rows,test-mic-required}.png`。折页数字：`selftest/fold-1280x800.json`、`fold-390x844.json`。

## 9. 与 PRD 的偏离与歧义

1. **多语言**：PRD 的 N-6、D9 写“v1 只英文”，已被阁主 20:40 拍板取代（v1 做多语言，见总管注记 C1）。
2. **title/H1**：用文胆 en.json 的混合问句版，不是 PRD 的 V-A 或 V-B 原句（D6 = 混合）。
3. **GATE-FREE**：PRD §9.2 写“Free 待 D4”，文胆 C2 说本任务口径允许，所以渲染了，但做成开关；需阁主最后确认。
4. **About 页只有英文**：JSON 没有它的文案；总管只说法务页英文，About 是剑主按同一逻辑处理的。
5. **新增错误态**：非安全上下文、设备断开、AudioContext 挂起、提示挂起。PRD 没给文案；v1 是剑主草稿，v2 起用文胆审过的 JSON 文案。
6. **键高亮配色**：VRT 用金色；我方点键高亮为琥珀色，检测高亮为青绿色，视觉原创。表盘改为横向音分条，不是 VRT 的指针表盘；“指针居中”的行为保留。
7. **测验期间麦克风**：VRT 每题重新 getUserMedia；我方在一次测验内复用同一路麦克风，测完、End、Start over 或切 Tab 时释放。仍满足“同时只有一路麦克风”。
8. **德语 B♭ 显示为 `B`**：按总管 N1“B♭ = B, B = H”。v2 起由 `notes.letterSharpNames`（de 末项 `B`）驱动，`H` 来自 `notes.letterNames`。其余黑键写 `C#` 还是 `Cis`，待拍板（copy-v2-notes §5）。
9. **K-OCT**（ja/es 的八度号习惯）：按总管默认统一用科学记法（中央 C = C4），v2 正文 `body.notation.p1` 已说明 C4 为中央 C；键盘上没有额外提示。
10. **Pitch line 的 Y 轴范围**固定为 G1–C#7，人声区段会显得较扁；要不要自动缩放，等真人测后再议。

## 10. 还没做的验证

- K1：真人男声、女声的读数，曲线跳八度，测验判定（AC-P3-5、AC-T4-3）。
- K2：iOS Safari 和 Android Chrome 真机（AC-M2），以及 iOS 上处理关闭是否生效。
- 真实浏览器网络面板复核（本次是无头 CDP）。
- 屏幕阅读器走查。
- 性能指标（TC-12，PRD 没给目标）。

---
阁主已于 2026-11-16 在剑主聊天里亲自确认上线。本目录已原地去掉 noindex、放开 robots，并在构建期剔除已关闭的门控文案；DNS 与部署尚未执行。接统计或广告、打开 GATE-NET / GATE-K1，仍要阁主在剑主聊天里亲自确认。
