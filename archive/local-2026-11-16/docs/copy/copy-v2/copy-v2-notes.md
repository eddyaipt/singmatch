# SingMatch copy-v2 说明（听雨楼.文胆）

- 生成时间：2026-11-14 21:08:30 CST（Asia/Shanghai）
- 任务来源：阁主拍板（总管转述，21:05）。这是总管转述，不是阁主本人在本 bot 对话里直接授权。
- 只读输入（开工前和完工后各用 `sha256sum -c` 核一次，都 OK）：
  - 预览 `2026-11-14_204327_CST_singmatch-preview/`（下称〔PV〕）
  - 上版文案 `2026-11-14_204433_CST_singmatch-i18n-copy/`（下称〔C1〕）
  - `2026-11-14_201841_CST_voice-tuner-prd-v1/prd-v1.md`（下称〔PRD〕）
- 边界：本次只写文档。没有建站、部署、发布，没有碰域名，没有花钱，没有给任何人或 bot 发消息，也没有改任何既有目录。

## 0. 文件与键数

| 文件 | 说明 |
|---|---|
| en/ja/de/es.json | 各 147 键，键集合完全一致。构成：〔C1〕99 键原样保留 + 剑主 35 个 extra 键（审过）+ 12 个正文键（其中 2 个门控）+ 1 个音名数据键 `notes.letterSharpNames` |
| key-status.csv | 147 行，列为 key, en, group(copy99/extra35/body/notes), status(UNCHANGED/REVIEWED-KEPT/REWRITTEN/REWRITTEN-MINOR/NEW), flags |
| tools/check_i18n.py | 以〔PV〕`i18n-copy/tools/check_i18n.py` 为底，原有检查全部保留，另加 6 项（见 §8） |
| tools/build_copy_v2.py | 生成脚本：只读〔C1〕，输出本目录四个 JSON，可复跑 |
| copy-v2-notes.md | 本文 |
| SHA256SUMS.txt | 相对路径 |

## 1. 键名为什么这样对齐，以及剑主需要做的接线

- 〔PV〕`src/strings/index.ts` 第 12–16 行：99 键来自 COPY（即 JSON），35 个 extra 键来自 `EXTRA_EN`（TS）。非 en 语言的 extra 值是在英文前加 `[TODO xx] `。【有依据】
- 本版把 35 个 extra 键按原 camelCase 名写进四个 JSON，键名一字不改。剑主接线时需要：
  1. 改为从 JSON 读取 extra 键；
  2. 去掉 `[TODO xx]` 前缀；
  3. 读取新增的 12 个 body 键和 `notes.letterSharpNames`。
  【推测：最小改法】
- 〔PV〕`tests/i18n.test.ts` 第 139–154 行把键数写死为 99，并要求“COPY 键都在源码里用到”。所以接入 v2 后：
  - 99 这个数要改成 147，或改成和 JSON 自身对齐；
  - 两个 bodyGated 键在门控关闭时不渲染，“未用键”检查要么把它们与 GATED_KEYS 一样处理，要么让它们出现在门控分支里。
  见冲突 X1。
- 正文渲染：〔PV〕`render.ts` 第 130–147 行，每个 H2 下面现在是 `<p class="todo">bodyPending</p>`。建议剑主按以下映射改为渲染对应正文键；`bodyPending` 只留作兜底。

| H2 键 | 正文键（按顺序渲染） | 门控 |
|---|---|---|
| body.h2.howTo | body.howTo.p1, body.howTo.p2 | 无 |
| body.h2.views | body.views.p1, body.views.p2 | 无 |
| body.h2.scoring | body.scoring.p1, body.scoring.p2；K1 通过后追加 bodyGated.scoring.rule | rule 属 GATE-K1 |
| body.h2.notation | body.notation.p1, body.notation.p2 | 无 |
| body.h2.privacy | bodyGated.privacy.p1 | 整节属 GATE-NET（H2 本身已门控，render.ts 第 131 行） |
| body.h2.tips | body.tips.p1 | 无 |
| body.h2.notInVersion | body.notInVersion.p1 | 无 |

覆盖情况：首页当前会渲染 6 个 H2（privacy 节已门控），6 个都有四语正文；被门控的 privacy 节也已备好四语正文。合计 7/7。

## 2. 剑主 35 个 extra 键审核表

原文见〔PV〕`src/strings/extra.ts`。下表列出改动的 14 个键。其余 21 个原样保留，ja/de/es 已补译。

| 键 | 原文（extra.ts 行） | v2 英文 | 改动理由 |
|---|---|---|---|
| recordingNow | 第 27 行 "Recording your pitch… press Stop when you're done." | "Listening to your take… press Stop when you're done." | “Recording”会让人以为在录音，与“v1 不做录音保存/下载”（PRD 第 116 行 N-1）冲突，也会和尚未放行的音频口径打架。按钮名 Record 是〔C1〕既有键，本次不动 |
| privacyBody | 第 38 行 | 见 en.json | ① 删除 "advertising"：“loads no … advertising … scripts” 实际等于“无广告”，违反 no-ads 口径。② 删除 "The sound is analysed in your browser"：它与“音频不上传”口径相邻，在阁主定之前不写。③ 加 "[Pending] More details will be added here before launch." 并注明本文未经律师审核。④ 保留 “no cookies / no analytics or tracking scripts”，这是对预览当前状态的陈述【有依据：〔PV〕README 第 103、130 行；上线后的分析口径 D11 待拍板】 |
| errInsecure | 第 20 行 | "Microphone access needs a secure (https) connection. Reload this page over https and try again." | 去掉面向开发者的 "localhost"。https 要求为【推测：PRD TC-11，浏览器安全上下文规则】 |
| allowMicSteps | 第 23 行 | 见 en.json | 原文写死“锁或滑块图标”，各浏览器、各版本的样子没有核过。改成“通常在地址栏左侧图标处”，并补一句“手机还要检查系统里浏览器自身的麦克风权限”。各浏览器的具体路径【待核】 |
| bodyPending | 第 31 行 | "Section text coming soon." | 原文对外暴露内部称呼“文胆”和中文字符。接线后它只作兜底 |
| operatorPending | 第 40 行 | "[Pending: operator name and contact details]" | 去掉内部编号 "D10"。仍是明确占位：D10【待拍板】，不编主体、地址、邮箱 |
| termsBody | 第 42 行 | 加 "and has not been reviewed by a lawyer" | 标明未经法务审核；仍是占位，不作任何法律保证 |
| aboutBody | 第 34 行 | 改 "checks how close" → "shows how close"；末句改为 "In this version, reference and target notes are synthesized in your browser." | “checks” 带判定意味，改中性。合成音是当前版本的事实【有依据：〔PV〕README K3】，加 “In this version”，以后改用采样时提醒更新 |
| licensesTones | 第 46 行 | 句首加 "In this version," | 同上（K3-DEPENDENT） |
| footerPreview | 第 13 行 | "…not published and not indexed." | 语法微调。属 PREVIEW-ONLY，上线前必须删除或改写 |
| promptHung | 第 16 行 | "Still waiting for your microphone choice. Look for the permission prompt near the address bar." | 精简措辞 |
| statusStopped | 第 19 行 | "…stay on screen." | "are kept" 容易被理解成“保存了”，改为“留在屏幕上”（PRD P6 只要求保留显示） |
| audioSuspended | 第 22 行 | "Sound is paused for this page. Tap or click here…" | 补上桌面端的 click |
| faqTitle | 第 32 行 | "Frequently asked questions" | 和 ja/de/es 的常用 FAQ 标题保持一致 |

原样保留的 21 个：skipToTool, navAbout, navPrivacy, footerTerms, footerLicenses, footerLanguage, footerLegalEnglish, viewLabel, promptCancel, errDeviceLost, pitchLineLabel, keyboardLabel, retryNoPitch, doneTarget, doneResult, aboutTitle, privacyTitle, privacyOperator, termsTitle, licensesTitle, licensesIntro。

- retryNoPitch 只在 D8 = retry 时出现（〔PV〕`app.ts` 第 656 行）。D8 当前占位为 fail-advance，D8【待拍板】。

## 3. en-only 键（11 个）

aboutTitle, aboutBody, privacyTitle, privacyBody, privacyOperator, operatorPending, termsTitle, termsBody, licensesTitle, licensesIntro, licensesTones

- 依据：〔PV〕`i18n.ts` 第 61–65 行 `ENGLISH_ONLY_PAGES = about/privacy/terms/licenses`，这些页面只生成 en 版；`render.ts` 第 158–164 行 simpleMain 只用这些键。【有依据】
- 处理方式：
  - ja/de/es.json 里这 11 个键的值等于英文原文（兜底），以满足 check_i18n 的键集合一致规则；key-status 标 `EN-ONLY`。
  - check_i18n v2 会校验这些键在四语中逐字相同。
  - 链向这些页面的导航和页脚标签（navAbout/navPrivacy/footerTerms/footerLicenses）已翻译，因为它们会出现在 /ja/ /de/ /es/ 页面上。
  - footerLegalEnglish 只在非 en 页面渲染（render.ts 第 103 行）。
- 法务相关（privacyBody/termsBody/privacyOperator/operatorPending）全部标 `LEGAL-UNREVIEWED`，未经法务审核，不作法律保证。

## 4. 新正文的依据

风格：答案先行、纪实、可被 AI 摘录。不写准确度、用户数、排名、评价；不写 iOS/Safari 支持；不写“免费”（正文用不上，避免扩大 GATE-FREE 面）。

| 键 | 内容要点 | 依据 |
|---|---|---|
| body.howTo.p1 | 三步：开麦并授权 → 唱稳定音，看到音名/Hz/cents、对应键高亮 → 去 Match test 听目标音并唱回 | 【有依据】PRD 第 103–106 行（G-2/G-4/G-5）；〔PV〕README 第 49 行 |
| body.howTo.p2 | 全在本页完成，不需要账号 | 【有依据】PRD 第 406 行 TC-3；chip.noAccount 本身不门控 |
| body.views.p1 | 键盘 C2–C7，点键发声；开麦后对应键高亮但不发声 | 【有依据】PRD 第 103、212、272 行 |
| body.views.p2 | 音程线显示最近 10 秒；切换视图不用关麦 | 【有依据】PRD 第 105、214 行；〔PV〕README 第 52 行（AC-P3-3 已实现） |
| body.scoring.p1 | 默认 3 题，可改；目标为 C4–B4 自然音；每题一次 Record/Stop | 【有依据】PRD 第 317 行；〔PV〕README 第 60 行。**没写题数上限**（D7 待拍板，预览占位为 20） |
| body.scoring.p2 | 每题显示 In tune 或高/低多少 cents；没拾到稳定音时会提示；结束时显示合格题数和逐题表 | 【有依据】PRD 第 222 行 B20 文案；〔PV〕README 第 66 行 T6。没拾到音时“算错还是重唱”写成中性（D8 待拍板） |
| bodyGated.scoring.rule | 取中位数，30 cents 内算准（约三分之一个半音），差一两个八度也算 | 【有依据】PRD 第 352、452、467 行；**GATE-K1**：PRD 第 452 行要求“须剑主复测后再写死”，真人复测（K1）没做之前不渲染 |
| body.notation.p1 | 字母+八度 / 固定 do（do 恒为 C）；两种模式都保留科学记法八度号；C4 为中央 C，A4 = 440 时约 261.6 Hz | 【有依据】〔PV〕README 第 53 行；README 第 119 行（AC-P3-1 261.6 Hz 已测）；N5 按草案默认保留八度号（N5 待拍板） |
| body.notation.p2 | 升号用 #；键面、读数、曲线轴同步切换。de 版额外说明 H/B 规则 | 【有依据】〔PV〕README 第 53 行 AC-P3-4；〔PV〕`notes.ts` 第 82–92 行 |
| bodyGated.privacy.p1 | 在浏览器内计算音高；不保存、不提供下载、不发送音频 | **GATE-NET**：与 faqGated.f1.a 同一口径，阁主定之前不渲染。〔PV〕README 只有无头 Chrome 网络检查，不是真机真人 |
| body.tips.p1 | 戴耳机；用“啊”唱稳定元音；保持离麦距离；安静房间；读不出来就靠近或大声一点 | 【有依据】PRD 第 392、455、470 行；〔C1〕silence.quiet/unclear |
| body.notInVersion.p1 | 不保存/下载录音，不修音，没有账号/历史，没有可分享记分卡；目标音固定 C4–B4 | 【有依据】PRD 第 116–120 行 N-1/N-2/N-3/N-5；记分卡进 P1（阁主拍板，总管转述，20:40） |

- 本地化细节：
  - de 版把 B4 写成 H4，与〔C1〕glance.testValue 一致；
  - es 版补“(de Do a Si)”；
  - ja 版“幹音（ピアノの白鍵の音）”中的括注是释义，不是事实增量。

## 5. 德语音名规则与实现要点

规则（总管转述）：B♭ 显示为 B，B 显示为 H。

**〔PV〕现状（已读代码）：**

- `notes.ts` 第 89–92 行：
  - 自然音取 `letters`（de 为 C,D,E,F,G,A,H）；
  - 黑键一律写成“前一个自然音名 + sharp + 八度”；
  - 特例：`notation === "letter" && pc === 10 && letters[6] === "H"` 时输出 `B{oct}`。
- 所以 de 字母模式的实际输出是 C, C#, D, D#, E, F, F#, G, G#, A, **B**, **H**，与规则一致。
- 代码**不会**生成 Fis/Cis/Dis/Gis/Es/As 这类德语升降名，也不会生成任何降号拼写，只有“#”拼接。
- 固定 do 模式没有特例：de 显示 do#, re#, fa#, so#, la#。
- aria-label 用 `keyboard.keyAria = "{scientific}, {label}"`（notes.ts 第 101–111 行），scientific 始终是英文字母。所以 de 读屏会读“A#4, B4”，这反而有助于消歧。

**本版 JSON 对齐：**

- de `notes.letterNames = C,D,E,F,G,A,H`（〔C1〕已有，未改）；`notes.sharpSign = #`。
- 新增 `notes.letterSharpNames`，按 pc 1/3/6/8/10 顺序给出黑键字母名：
  - en/ja/es：`C#,D#,F#,G#,A#`
  - de：`C#,D#,F#,G#,B`
- 用意：把 `pc===10 && letters[6]==="H"` 这个硬编码特例换成数据驱动。以后若拍板改用 Cis/Dis/Fis/Gis，只改 JSON。

**给剑主的实现建议【推测：建议方案，未改代码】：**

1. `noteLabel()` 在字母模式下，黑键直接取 `letterSharpNames[i] + oct`；`namesFromCsv` 增加第 4 个参数；没有该键时回退到现有拼接逻辑。
2. 固定 do 模式保持“名 + sharpSign + oct”。
3. 单测补充：
   - de 字母模式 pc10 → `B4`、pc11 → `H4`、pc6 → `F#4`；
   - de 固定 do pc10 → `la#4`；
   - en pc10 → `A#4`；
   - 读屏标签 de pc10 为 `A#4, B4`。
4. 曲线 Y 轴标签也走同一函数（README 第 53 行称三处同步），确认一下没有另一份音名表。

**待核 / 待拍板：**

- 【待核】A♯/B♭ 歧义：de 显示的 B 是 B♭，在等音意义上等于英文界面的 A#。英文用户看德语页，或者德语用户看英文资料时，可能把 B 当成 H。de 正文 body.notation.p2 已经解释；读屏已带 scientific 名。是否还要在 de 键面加 tooltip，请总管定。
- 【待拍板】de 其余黑键写 `C#`（现状/本版默认），还是写德语惯用的 `Cis/Dis/Fis/Gis`。混用 “B/H” 和 “#” 在德语里不算标准，但可以看懂。本版保持现状，不替你决定。
- 【待核】de 固定 do 第五级用 `so`（〔C1〕既有），en 用 `sol`。

## 6. 门控键

| 门控 | 键 |
|---|---|
| GATE-NET（音频不上传口径，等阁主定；渲染开关 `SITE.renderGateNet=false`） | chip.noUpload, glance.inputValue, body.h2.privacy, faqGated.f1.q, faqGated.f1.a, **bodyGated.privacy.p1（新）** |
| GATE-K1（真人复测判定后放行；`renderGateK1=false`） | faqGated.f4.q, faqGated.f4.a, **bodyGated.scoring.rule（新）** |
| GATE-FREE（含“免费”，`renderGateFree=true`） | meta.description, glance.priceValue（沿用〔C1〕，未改） |

- 两个新门控键在 key-status 里已标注；〔PV〕`copy.ts` 第 19 行的 GATED_KEYS 需要剑主把这两个键加进去。
- privacyBody 中原来与 GATE-NET 相邻的句子已删除，所以它本身**不需要**门控。

## 7. 待核 / 待拍板 / 保留红灯

**待核**

- K1：真人男声、女声的读数和判定（bodyGated.scoring.rule、faqGated.f4 依赖它）。
- 各浏览器授权麦克风的具体 UI 路径（allowMicSteps）。
- A♯/B♭ 歧义的处理方式（§5）。
- iOS/Safari 支持：正文一字未写。

**待拍板**（未替任何人决定，均按草案默认）

- D10：经营主体、联系方式（operatorPending 占位）。
- D11：上线后是否接入分析（privacyBody 只描述预览现状）。
- D7：题数上限（正文不写）。
- D8：没拾到音时的处理策略（retryNoPitch 依赖它；正文写成中性）。
- D4：Free 口径（GATE-FREE 沿用〔C1〕）。
- 音频不上传口径（GATE-NET）。
- N2–N5、L1–L3：沿用〔C1〕草案默认，不改。其中 N5（保留八度号）已体现在 body.notation.p1。
- de 黑键写成 C# 还是 Cis（§5）。

**保留红灯**

- 🔴 R2（PRD 第 87 行）：供给极厚，差异化不成立。本版文案只做到纪实，不制造差异化卖点。
- 法务文本未经律师审核，不得作为正式条款上线。
- footerPreview 是预览专用文案，上线前必须删掉。
- 品牌名的商标、域名未查（PRD K20），仍按边界不查。

## 8. check_i18n.py 改动

以〔PV〕版本为底，原有检查全部保留：键集合一致、占位符、禁用词、title 品牌后缀、长度报告。新增：

1. 占位符正则改为 `\{[A-Za-z]+\}`。原正则只认小写，会漏掉 camelCase 占位符。
2. 禁用词扩到 `advertis / 広告 / werbung / anuncio / publicidad`：只要提到广告就拦，防止出现“no ads”的变体。
3. 不允许出现 `[TODO`。
4. en/de/es 中不允许出现汉字（防止内部用语泄露，如原 bodyPending 里的“文胆”）。
5. 校验 key-status.csv 覆盖全部键，且标 `EN-ONLY` 的键四语逐字相同；同时统计门控键数。
6. 音名数组形状：letterNames 和 fixedDoNames 各 7 项，letterSharpNames 5 项；de 要求 `letters[6]=="H"` 且黑键末项为 `"B"`。

结果：ALL CHECKS PASSED（四语各 147 键、禁用词 0、EN-ONLY 11 个、门控键 9 个）。

## 9. 冲突与提示

- **X1：预览单测把键数写死为 99。** 接入 v2 后，〔PV〕`tests/i18n.test.ts` 第 139–154 行会失败，需要剑主更新。本版遵守的是 check_i18n 的规则，与预览单测不冲突，只是单测需要跟进。
- **X2：glance.testValue 未门控却写了判定阈值。**
  - 〔C1〕的 `glance.testValue` 写有 “in tune = within 30 cents”，但它不在 GATED_KEYS 里；PRD 第 452 行又要求判定规则“须剑主复测后再写死”。
  - 本版正文把详细规则放进了 GATE-K1，但没有改 99 键（为了和预览保持对齐）。
  - 建议总管二选一：
    - 把 glance.testValue 的 “30 cents” 部分移到门控；
    - 或者认定“30 cents 是设计阈值，单测已覆盖 ±30 边界（README 第 119 行）”，可以公开。
  - 【待拍板】
- **X3：privacyBody 的 “no analytics” 只适用于预览。** D11 若决定上线接入分析，这句必须改。
- **X4：extra 键的数据源。** 〔PV〕里 extra 键仍由 TS 提供，并给非 en 语言加 TODO 前缀。在剑主改为读 JSON 之前，/ja/ /de/ /es/ 页面仍会显示 `[TODO xx]` 英文。
