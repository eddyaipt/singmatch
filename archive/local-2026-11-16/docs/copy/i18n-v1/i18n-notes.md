# SingMatch 首批本地化文案（ja / de / es）— 说明

> 2026-11-14（Asia/Shanghai）· 听雨楼.文胆 · 供总管转剑主
> 依据：**阁主拍板（总管转述，20:40）**：品牌 SingMatch；首页即工具页（IA 方案 A）；SEO 主问句用混合；记分卡 P1；v1 做多语言。此为总管转述，不是阁主在本 Bot 聊天的直接授权。
> 边界：只写文案文件。不做站、不起/不查/不注册域名、不发布、不花钱、不派剑主、未改任何既有目录。
> 标签：【有依据】带文件/行号或 URL；【推测】文胆判断；【待核】缺证据或有冲突；【待拍板】需阁主决定。
> **全部译文未经母语者审校【待核】**。上线前 ja/de/es 各需一名母语审校。

## 0. 文件清单

| 文件 | 内容 |
|---|---|
| `en.json` | 英文基准（99 键），键名为本次定义的稳定键；字符串取自 prd-v1，改动见 §2 |
| `ja.json` / `de.json` / `es.json` | 三语文案，键集合与 en.json 完全一致（脚本校验） |
| `key-status.csv` | 每个键的英文原文与标记：GATE-NET / GATE-K1 / GATE-FREE / NOTATION / OCTAVE / NEW / CHANGED / FORMAT |
| `tools/check_i18n.py` | 校验脚本：键集合一致、占位符一致、禁用词（no ads 及各语等价说法）、标题字符数 |
| `raw/google-suggest-ja-de-es.json`、`raw/google-suggest-timestamp.txt` | 本次公开只读的 Google 补全原始结果（21 个种子词） |
| `SHA256SUMS.txt` | 本目录全部文件（相对路径） |

输入（只读）：`2026-11-14_201841_CST_voice-tuner-prd-v1/prd-v1.md`（开工前 `sha256sum -c` OK，SHA256 `7e314b13…a089f`）；`2026-11-14_091059_CST_vrt-teardown-voice-tuner/`（简称〔早包〕）；`2026-11-14_194958_CST_vrt-feature-ux/`（简称〔晚包〕）。

## 1. 键名约定与实现说明（给剑主）

- 扁平点分键（`meta.*`、`page.*`、`chip.*`、`tabs.*`、`gauge.*`、`mic.*`、`notation.*`、`notes.*`、`view.*`、`keyboard.*`、`line.*`、`silence.*`、`error.*`、`mobile.*`、`test.*`、`result.*`、`glance.*`、`body.h2.*`、`faq.*`、`faqGated.*`、`schema.*`）。键与 prd-v1 的对应：§4 对照表 B1–B26、§5 P-E1–P-E5、§6 T0–T6、§3.3 at-a-glance、§9.2–9.5。
- 占位符：`{note}`、`{hz}`、`{cents}`、`{n}`、`{k}`、`{current}`、`{total}`、`{date}`、`{scientific}`、`{label}`；四语占位符集合一致（脚本校验）。
- 数字：Hz 与 cents 一律用 `Intl.NumberFormat(locale)` 格式化（de、es-ES 用小数逗号；es-419 部分地区用小数点【待核】）。`gauge.centsZero` 是静态占位，已按各语写法给出。
- `notes.letterNames` / `notes.fixedDoNames`：逗号分隔的 7 个自然音名（C→B 顺序），由前端按音级索引拼出键面标签：`名称 + (#) + 八度号`。`notes.sharpSign` 统一 `#`。
- `keyboard.keyAria`：`{scientific}` 始终是科学音名（如 C4），`{label}` 是当前记法标签（prd-v1 B5）。
- `faqGated.*`：**默认不渲染、不进 JSON-LD**，满足 key-status.csv 所列条件后才上线（F1 需剑主网络面板实测无音频上传；F4 需真人复测判定）。prd-v1 的 F6（手机支持）因 iOS 待核，本次**不出文案**。
- 可进 FAQPage JSON-LD 的只有 `faq.*`（F2、F3、F5、F7、F8、F9），且 JSON-LD 文本必须与页面可见文本逐字一致（prd-v1 §9.4）。
- `chip.noUpload`、`body.h2.privacy`、`glance.inputValue` 同属 GATE-NET。
- 正文段落（各 H2 下的正文）prd-v1 只有要点没有成稿，本次只给 H2，不写正文，避免超出 PRD 事实范围。

## 2. en.json 相对 prd-v1 的改动

| 键 | prd-v1 | en.json | 理由 |
|---|---|---|---|
| `meta.title` | V-A `Voice Tuner for Singing – Live Note & Pitch Test \| {Brand}` / V-B `What Note Am I Singing? Live Pitch Checker \| {Brand}` | `What Note Am I Singing? Voice Tuner for Singing \| SingMatch`（59 字符） | 阁主拍板“混合”：问句在前、voice tuner 词在后；品牌 SingMatch 放末尾 |
| `page.h1` | V-A / V-B 两版 | `What note am I singing? A live voice tuner with a pitch match test`（66 字符） | 同上；H1 不是品牌名（G6） |
| `page.sub` | 仅写“一行 Sub”，无成稿 | `See your note, Hz and cents in real time, then hear a note and sing it back to check yourself.` | 新增 |
| `glance.title` | `{Brand} at a glance…` | `SingMatch at a glance (updated {date})` | 品牌已定 |
| `glance.notInValue` | 末项“若 D3 不进 v1，加 scorecard sharing” | 已加 `scorecard sharing` | 记分卡 P1 已拍板 |
| `mic.requesting` | P1 只要求“忙碌态”，无文案 | `Waiting for mic permission…` | 新增 |
| `notes.*`、`keyboard.keyAria`、`schema.appName` | 无 | 新增 | 本地化记法需要 |
| `meta.description` | 不变 | 不变（158 字符） | — |
| `meta.title` 中的 “Free” | V-A/V-B 都无 | 仍不放进 title | “Free”只放 meta 与 at-a-glance，便于 D4 若有变时只改两处 |

其余英文字符串与 prd-v1 逐字一致。

## 3. 各语选词与依据（**全部无 KWP**：没有任何搜量数字）

本次公开只读查证：Google 补全 `suggestqueries.google.com/complete/search?client=firefox&hl={ja|de|es}&gl={jp|de|es}&q=…`，21 个种子词，2026-11-14 20:41 CST 取回，原始结果见 `raw/google-suggest-ja-de-es.json`。补全只证明“词存在、有人这样搜”，**不代表搜量大小**。

### 3.1 日语（ja）

- **主选词：音程チェッカー**（title 首位、H1）。**混合词：ボイスチューナー**（title 第二段、Sub）。
- 依据：
  - 【有依据】SimilarWeb 列出的 VRT 头部关键词中有“音程チェッカー”（〔早包〕`tingfeng-vrt-voice-tuner.md` 第 106 行；同文件第 73 行）。
  - 【有依据】早包补全 `raw/suggest/ja-onteichecker.json`（〔早包〕`query-log.md` 第 24 行）与本次补全一致：音程チェッカー ＋ ブラウザ / 無料 / 声 / 使い方 / 音階を表示 / pc / カラオケ / ドレミ。
  - 【有依据】本次补全：ボイスチューナー ＋ アプリ 無料 / サイト / アプリ；チューナー 声 ＋ 声の高さ / サイト / オンライン；声 音程 ＋ 測定 / 測定 サイト / 測定 ブラウザ；音程 チェック ＋ サイト / ブラウザ。
  - 【有依据】VRT 日语 voice-tuner 页主问句是“ボイスチューナー”（〔早包〕`pages.csv` 第 217 行）。我方 title 用“音程チェッカー”打头、“ボイスチューナー”为副，结构与文案都不同于 VRT（VRT title 为“ボイスチューナー｜無料オンライン — …”）。
  - 【推测】VRT 日语页用“音準”，这个词更像中文用法，日语常用“音程”。我方不用“音準”。
  - 【推测】“音感テスト”补全存在，但偏听辨（音感），与唱回测验不完全一致，暂不用作主词；测验名用“歌い返し音程テスト”。
- title：`音程チェッカー｜ボイスチューナーで歌声をチェック | SingMatch`（36 字符，全角换算约 30）。
- H1：`いま歌っている音がわかる音程チェッカー`（19 字符）。
- meta：81 字符（全角换算约 80）。meta 写“5オクターブの鍵盤”，避开八度编号（见 §4 K-OCT）。

### 3.2 德语（de）

- **主选词：Welchen Ton singe ich?**（问句，title 首位、H1）。**混合词：Stimmgerät für Gesang**。
- 依据：
  - 【有依据】本次补全：`welchen ton singe ich`（＋app）；`stimmgerät gesang`（＋app、online gesang）；`stimmgerät stimme`（＋online，但多数扩展是吉他/乌克丽丽，乐器意图混入）；`tonhöhe erkennen`（＋online、stimme、app kostenlos）。
  - 【有依据】`stimm tuner` 补全**没有任何扩展**（只返回自身）。VRT 德语页主问句是“Stimm-Tuner online kostenlos”（〔早包〕`pages.csv` 第 219 行）。【推测】“Stimm-Tuner”可能是生造/直译词，所以我方用“Stimmgerät für Gesang”。
  - 【有依据】`intonation test` 补全多为英语或乐器语境（guitar、english intonation），德语用户意图不清，暂不用作主词。
  - 【推测】测验名用“Nachsing-Test”（唱回测验），比“Intonationstest”更直白，也不同于 VRT 用词。
- 称呼：用 du（工具类网站常见；VRT 德语首页也用 du 式祈使句“Finde…”，〔早包〕`pages.csv` 第 207 行）。是否改 Sie：【待拍板 L1】（小项）。
- title：`Welchen Ton singe ich? Stimmgerät für Gesang | SingMatch`（56 字符）。
- H1：`Welchen Ton singe ich? Das Stimmgerät für Gesang zeigt es dir live`（66 字符）。
- meta：157 字符。

### 3.3 西班牙语（es）

- **主选词：¿Qué nota estoy cantando?**（问句，title 首位、H1）。**混合词：Afinador de voz (online)**。
- 依据：
  - 【有依据】本次补全：`afinador de voz` ＋ online / gratis / online gratis / para cantar / para cantar en vivo，也有 ia / autotune online（修音意图，需在 FAQ 或 Not in this version 里分流）；`que nota estoy cantando` ＋ online / saber… / app para saber…；`test de afinación` ＋ vocal；`detector de notas musicales` ＋ voz / online。
  - 【有依据】VRT 西语 voice-tuner 页主问句是“Afinador de voz online gratis”（〔早包〕`pages.csv` 第 225 行）。我方 title 用问句打头，“Afinador de voz online”为副，不复用 VRT 的 title 结构（“… – piano, curva y test de afinación”）。“test de afinación”是共用搜索词，我方只作测验名与 H1 的关键词，不是复制文案【推测】。
  - 【推测】“gratis”放 meta 与 at-a-glance，不放 title（同 en，便于 D4 调整）。
- 西语变体：本次按中性西语写，补全只取 gl=es（西班牙）。拉美（es-419）用词差异（如 móvil / celular、portátil / laptop）与小数点写法【待核】，是否分 es-ES / es-419：【待拍板 L2】。
- 称呼：tú。
- title：`¿Qué nota estoy cantando? Afinador de voz online | SingMatch`（60 字符）。
- H1：`¿Qué nota estoy cantando? Afinador de voz en vivo con test de afinación`（71 字符）。
- meta：144 字符。meta 只写“un teclado”，避开八度编号。

### 3.4 字符数汇总

| 语言 | title 字符数 | H1 字符数 | meta 字符数 | 备注 |
|---|---|---|---|---|
| en | 59 | 66 | 158 | — |
| ja | 36（全角换算约 30） | 19 | 81（全角换算约 80） | 全角换算 = 东亚宽字符计 1、半角计 0.5 |
| de | 56 | 66 | 157 | — |
| es | 60 | 71 | 144 | — |

【推测】以上长度按常见展示宽度（拉丁文 title 约 60 字符、meta 约 155–160；日文 title 约 30 全角、meta 约 80–120 全角）控制；实际截断以 Google 展示为准。

## 4. 音名记法（写入实现建议；不确定处待核，决定权在阁主）

| # | 语言 | 习惯与风险 | 建议（【推测】） | 状态 |
|---|---|---|---|---|
| N1 | de | 德语音名用 **H** 表示英语 B，**B** 表示英语 B♭；升号常写 Cis、Dis、Fis、Gis、Ais。键盘只显示升号键时，A#4 在德语里常读作 B4，容易和英语 B4 混淆 | `notes.letterNames` 已给 `C,D,E,F,G,A,H`（at-a-glance 的 C4–B4 写成 C4–H4）；黑键仍用 `#`（不换 Cis 写法，省宽度）。备选：保留国际 B 并在提示里说明 | 【待拍板 N1】 |
| N2 | de | 德国学校常用的 Solmisation 多为首调（Tonika-Do），固定 do 不是主流 | 德语默认记法用字母；Do Re Mi 选项保留并标“feste Do”；唱名音节 `do,re,mi,fa,so,la,ti`（德语常写 so）【待核】 | 【待拍板 N2】 |
| N3 | ja | 日本日常用ドレミ（固定ド）的场景多；补全有“音程チェッカー ドレミ”“音程チェッカー 音階を表示” | 日语默认记法是否改为ドレミ；音节 `ド,レ,ミ,ファ,ソ,ラ,シ` | 补全证据【有依据：`raw/google-suggest-ja-de-es.json` “ja\|音程チェッカー”】；默认值【待拍板 N3】 |
| N4 | es | 西语用固定 do，第七音是 **Si**（不是 Ti），首字母常大写（Do Re Mi Fa Sol La Si） | `notes.fixedDoNames` 已给 `Do,Re,Mi,Fa,Sol,La,Si`；西语默认记法是否改为 Do Re Mi | 【待拍板 N4】 |
| K-OCT | ja / es | **八度编号习惯不同**：日本雅马哈体系常把中央 C 记为 C3；西班牙、法国体系常把中央 Do 记为 Do3；我方统一用科学记法（中央 C = C4） | 全站统一科学记法，并在记法选择旁加一行提示“中央 C = C4”（文案未写，待拍板后补）；或在 Do Re Mi 模式下隐藏八度号 | 习惯本身【待核：未在本轮查证来源】；处理方式【待拍板 N5】 |

注意：prd-v1 的默认记法是科学音名（B4、§5 P0）。若 N2–N4 改为按语言设默认，属于对 prd-v1 的行为改动，需阁主拍板后由总管通知剑主。

## 5. URL 与 hreflang 建议（【推测】，均为建议）

- 子目录：`/`（en，x-default）、`/ja/`、`/de/`、`/es/`。每个都是完整工具页（IA 方案 A 延伸到各语言）。
- 每页 `<link rel="canonical">` 指向自身；四语互相 `<link rel="alternate" hreflang="en|ja|de|es">`，外加 `hreflang="x-default"` → `/`。
- 尾斜杠全站统一一种写法（canonical、hreflang、sitemap 一致）。VRT 的反例是 en canonical 不带斜杠、zh/ja 的 hreflang 带斜杠【有依据：〔早包〕`tingfeng-vrt-voice-tuner.md` 第 72 行】。
- `<html lang="ja|de|es">`；JSON-LD 的 `inLanguage` 按语言填；FAQPage 用本语言的可见文本。
- 不按 IP 或 Accept-Language 自动跳转；最多给一个可关闭的语言提示条。
- 若分 es-ES / es-419（L2），再加 `hreflang="es-ES"` / `"es-419"`；未分时只用 `es`。
- 法务页（privacy、terms）是否本地化：【待拍板 L3】；未本地化时，各语言页的页脚链到英文版。

## 6. 公开文案口径自查

- 只说：免费（GATE-FREE）、免注册、音频不上传（GATE-NET）。
- 禁用词校验通过：无 “no ads” 及 广告なし / werbefrei / ohne Werbung / keine Werbung / sin anuncios / sin publicidad。
- 没有准确度、用户数、排名、测试结果；不写“支持 iPhone”。
- 品牌 SingMatch 不翻译，只放 title 末尾、at-a-glance 标题和 schema。
- 没有复用 VRT 各语言页的 title、H1、FAQ 原文（对照〔早包〕`pages.csv` 第 205、207、213、217、219、225 行）；只有通用搜索词重合（ボイスチューナー、afinador de voz、test de afinación）。

## 7. 待核

| # | 待核项 |
|---|---|
| T1 | **三语全部未经母语者审校** |
| T2 | 无 KWP：ja / de / es 所有选词都没有搜量；本地 Google 前十、PAA 也没看 |
| T3 | 八度编号习惯（K-OCT）的来源本轮没查证 |
| T4 | 德语唱名音节（so / sol、ti / si）与“feste Do”的说法 |
| T5 | es-419 用词与数字格式 |
| T6 | 德语补全“stimmgerät stimme”多数扩展属乐器意图，意图纯度待核 |
| T7 | GATE-NET、GATE-K1、iOS（F6 未出文案）沿用 prd-v1 K1、K2 |

## 8. 待拍板

| # | 事项 |
|---|---|
| N1 | 德语用 H 还是国际 B |
| N2 / N3 / N4 | 各语言默认记法（de 字母 / ja ドレミ? / es Do Re Mi?）——是对 prd-v1 默认值的改动 |
| N5 | 八度编号的处理（统一科学记法＋提示，或 Do Re Mi 模式下隐藏八度号） |
| L1 | 德语称呼 du / Sie |
| L2 | 西语是否分 es-ES / es-419 |
| L3 | 法务页是否本地化 |
| D4（沿用） | 变现时机；同时决定“免费”字样（GATE-FREE）是否保留 |

## 9. 冲突

| # | 冲突 | 处理 |
|---|---|---|
| C1 | prd-v1 把多语言列为非目标 N-6、P2，并建议 D9“v1 只英文”；阁主拍板（总管转述，20:40）为 v1 做多语言 | 按拍板做；prd-v1 未改，N-6、§11、D9 的写法已过时，需总管归档时注明 |
| C2 | prd-v1 §9.2 写“Free 只在 D4 确认免费使用后上线”；本次任务口径允许公开说免费，而 D4（变现时机）还没拍板 | 只放在 `meta.description` 与 `glance.priceValue` 两处，标 GATE-FREE；title 不放 |
| C3 | prd-v1 的默认记法是科学音名；ja、es 的本地习惯可能更适合默认 Do Re Mi | 不替阁主改，列 N3、N4 |
| C4 | VRT 德语页用“Stimm-Tuner”，本次补全显示这个词没有扩展 | 选“Stimmgerät für Gesang”＋问句；依据见 §3.2 |

## 10. 项目红灯（照实保留，沿用 prd-v1 §0.3）

- 🔴R1 voice tuner 头词 No-go（英文）；各语言对应头词的竞争情况未查【待核】。
- 🔴R2 供给极厚，差异化不成立；本地化不改变这一点。
- 🔴R3 无 KWP、无 Google 前十、无 PAA、无 Trends，三种新语言同样没有。
- 🔴R4 实时态只有合成音证据；无人声曲线；无 iOS 真机；pitchy 与琴键采样许可未闭合。
- 🔴R5 变现与止损无掌柜草案。新增：多语言会增加维护量，止损评估要把它算进去【推测】。

本文件可送总管转剑主做私有预览；**上线前须母语审校、GATE 条件满足，并经阁主在本 Bot 聊天确认上线**。
