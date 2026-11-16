# Voice Tuner（对标 VRT /voice-tuner）— Product Requirements Document v1（供阁主审）

> Status: Draft v1 for 阁主 · 2026-11-14（Asia/Shanghai）· 听雨楼.文胆
> 任务来源：天机阁.总管 2026-11-14 20:14 CST 派活。范围口径为**阁主口径（总管转述，19:47/19:52）**：对标 https://vocalrangetest.org/ 的功能，对齐工具层面的设计与交互细节；v1 优先只对齐 `/voice-tuner`，其他工具以后做长尾扩展。此为总管转述，**不是阁主在本 Bot 聊天的直接授权**。
> 边界：只写 PRD。**不是立项、做站、上线、花钱、起/查/注册域名、对外发布的批准**；不派剑主；未联系任何 bot 或外部人员；未改任何既有目录或输入文件。
> 标签：【有依据】带文件简称＋行号或 URL；【推测】文胆判断或设计建议；【待核】缺证据、证据只到源码、或有冲突；【待拍板】需阁主决定。面向用户的 UI 文案、title、H1、meta、FAQ 为英文原创草案，其余中文。
> 对齐原则：**只对齐行为**（状态、阈值、视图、记法、题数、权限态），不复用 VRT 的布局、视觉、配色和文案。下文出现的 VRT 英文原句只作短引用，用来说明“这句不复用”，不进入我方文案。

### 文中简称（路径均在 `/workspace/tianjige-projects/audio-matrix/` 下）

| 简称 | 文件 | 校验 |
|---|---|---|
| 〔VTI〕 | `2026-11-14_194958_CST_vrt-feature-ux/voice-tuner-interaction.md` | 该包 `SHA256SUMS.txt` 36 项全部 OK；`SHA256SUMS-总管.txt` 1 项 OK（2026-11-14 20:15 CST 复核） |
| 〔ZG〕 | `2026-11-14_194958_CST_vrt-feature-ux/总管结论.md` | 同上 |
| 〔TF〕 | `2026-11-14_194958_CST_vrt-feature-ux/tingfeng-vrt-feature-ux.md` | 同上 |
| 〔FM〕 | `2026-11-14_194958_CST_vrt-feature-ux/feature-matrix.csv`（行号含表头） | 同上 |
| 〔NVT〕 | `2026-11-14_194958_CST_vrt-feature-ux/notes/voice-tuner.md` | 同上 |
| 〔SJS〕 | `2026-11-14_194958_CST_vrt-feature-ux/notes/voice-tuner-static-js.md` | 同上 |
| 〔JTC〕 | `2026-11-14_194958_CST_vrt-feature-ux/raw/js-tech-clues.md` | 同上 |
| 〔SS-xx〕 | `2026-11-14_194958_CST_vrt-feature-ux/screenshots/voice-tuner-xx-*.png`（22 张，文胆已逐张查看） | 同上 |
| 〔MR〕 | `2026-11-14_091059_CST_vrt-teardown-voice-tuner/tingfeng-vrt-voice-tuner.md`（SEO 与流量背景） | 该包 `SHA256SUMS.txt` 520 项全部 OK；`SHA256SUMS-总管.txt` OK |
| 〔MZG〕 | `2026-11-14_091059_CST_vrt-teardown-voice-tuner/总管结论.md` | 同上 |
| 〔IC〕 | `2026-11-14_091059_CST_vrt-teardown-voice-tuner/intent-clusters.csv` | 同上 |
| 〔PC〕 | `2026-11-14_091059_CST_vrt-teardown-voice-tuner/pages.csv` | 同上 |
| 〔分册〕 | `/workspace/tianjige-study/eddy-archive/天机阁资料-Eddy-2026-11-07/当前版-Eddy/01-六司分册/04-05-文胆-PRD文案.md` | — |
| 〔npm-pitchy〕 | https://registry.npmjs.org/pitchy/latest（文胆 2026-11-14 20:17 CST 只读取回：version 4.1.0，license 字段 `MIT`） | — |
| 〔GH-LIC〕 | https://raw.githubusercontent.com/ianprime0509/pitchy/main/LICENSE（同时取回：正文为 “Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted.” 的 0BSD 式文本，未写 MIT 字样） | — |

结构借用竖琴 PRD v1（`2026-11-13_144809_CST_harp-tuner-prd-v1/prd-v1.md`）的章节方式，只借结构，未改该文件。

---

## 目录
- 文档控制
- 0. 定位、范围与红灯
- 1. 目标与非目标
- 2. 页面信息架构（IA）
- 3. 首屏规格（1280×800 与手机）
- 4. 行为对照表：VRT 行为 → 我方行为 → 我方原创文案
- 5. Practice 逐状态需求与验收
- 6. Pitch Test 逐状态需求与验收
- 7. 移动端与响应式
- 8. 技术约束
- 9. SEO 页面要点（问句、title/H1/meta、FAQ、schema）
- 10. 埋点
- 11. P1/P2 后置项
- 12. 待核清单
- 13. 输入冲突（文胆不自行拣选）
- 14. 待阁主拍板
- 15. 品牌占位候选名
- 16. G1–G10 自检
- 附录 A：长尾工具路线（据〔FM〕）
- 附录 B：实际读取的文件

---

## 文档控制

| 项 | 内容 |
|---|---|
| 暂用名 | `{Brand}`（未定，见 §15、D1）。公开页不得出现暂用名 |
| 域名 | 未定，未查询，未注册（D2） |
| 经营主体 | Eddy；主体信息写法待定。EA 资产不继承 |
| 漏斗模式 | 纯浏览器端免费工具，免登录。无付费推理，因此不适用“Google 登录＋一次性额度”的付费推理规则【有依据：〔MR〕第 165 行转述阁主 11-13 口径“纯浏览器和本地 WASM/ONNX 都不算付费推理，可以免费、免注册”】 |
| 变现 | 首发是否挂广告、何时挂：**待拍板（D4）**。竖琴项目的“工具页不放广告”决定不自动沿用 |
| 交付 | 本文件＋同目录 `SHA256SUMS.txt`（相对路径） |
| 下一步 | 总管归档 → 阁主审。**本 PRD 标“可送阁主审”，不标“可交剑主开工”** |

---

## 0. 定位、范围与红灯

### 0.1 一句话定位（英文，草案）

> A free, in-browser singing pitch trainer: sing into your mic, see your note, frequency and cents live on a keyboard or a pitch line, then check yourself with a short hear-it-sing-it test. 【推测：文胆草案；能力句须以剑主实测为准】

### 0.2 v1 范围（阁主口径，总管转述 19:47/19:52）

- 只做一个工具：Voice Tuner，两个标签（Practice / Pitch Test）【有依据：〔ZG〕第 3、7 行】。
- 其余 VRT 工具只进附录 A 作为长尾路线，不进 v1【有依据：〔ZG〕第 3 行；〔TF〕第 3 行】。

### 0.3 项目级红灯（照实保留，本 PRD 不消除）

| # | 红灯 | 依据 |
|---|---|---|
| 🔴R1 | **voice tuner 头词：No-go。** muted.io 的头号词就是 voice tuner；Bing 美区 muted.io 第 1、VRT 第 8（Bing 不是 Google 排名） | 【有依据：〔MZG〕第 6 行；〔MR〕第 14、91、109 行】 |
| 🔴R2 | **供给极厚，差异化不成立。** C1“唱歌时看实时音准”簇标为“极厚”；每个簇都已有 3–20+ 个免费、免注册、浏览器端工具。本 PRD 按指令做功能对齐，对齐本身只带来同质，不带来差异 | 【有依据：〔MR〕第 19、124 行】；“对齐≠差异”为【推测】 |
| 🔴R3 | **无搜量与真实 SERP。** 没有 Google 前十、PAA、KWP、Trends | 【有依据：〔MZG〕第 20 行；〔MR〕第 169–172 行】 |
| 🔴R4 | **核心体验证据不完整。** 实时态只用合成正弦音验证；无有人声的 Pitch Curve 截图；无 iOS 真机；pitchy 与琴键采样许可未闭合 | 【有依据：〔ZG〕第 19 行；〔TF〕第 34–37 行】 |
| 🔴R5 | **变现未知。** VRT 的 RPM 与收入不估算；本项目没有掌柜测算 | 【有依据：〔MR〕第 89 行】；本项目无掌柜草案为【有依据：输入清单里没有】 |

> 说明：R1 与本次范围有张力（见 §13 X1）。阁主口径要求对齐 /voice-tuner 的**功能**；早上的结论否定的是 **voice tuner 头词作为 SEO 目标**。两者可以同时成立：功能可对齐，SEO 目标问句另行拍板（D6）。文胆不替阁主选。

---

## 1. 目标与非目标

### 1.1 v1 目标

| # | 目标 | 依据 |
|---|---|---|
| G-1 | 浏览器端实时显示歌唱音高：音名、Hz、cents，等待态与实时态切换 | 【有依据：〔ZG〕第 8 行；〔VTI〕第 14、50–52 行】 |
| G-2 | C2–C7 参考键盘：关麦点键发声；开麦后检测音在键上高亮，但不触发回放 | 【有依据：〔ZG〕第 8 行；〔VTI〕第 19、34–36、53 行】 |
| G-3 | 两种记法：科学音名、唱名（固定 do） | 【有依据：〔VTI〕第 25–26 行；〔SS-12〕】 |
| G-4 | 两个视图：Keyboard、Pitch line（10 秒窗口） | 【有依据：〔ZG〕第 8 行；〔VTI〕第 61–62 行】 |
| G-5 | Pitch Test（先听后唱）：默认 3 题，开始/停止/重置，播目标音，Record 唱回，±30 cents 判准，偏高/偏低，无有效音高提示 | 【有依据：〔ZG〕第 9 行；〔SJS〕第 95–96、127–132 行】 |
| G-6 | 权限拒绝态、麦克风不可用态、“需要麦克风权限”提示 | 【有依据：〔ZG〕第 10 行；〔VTI〕第 42–43、93 行；〔SJS〕第 197–205 行】 |
| G-7 | 窄屏键盘三行 | 【有依据：〔ZG〕第 11 行；〔VTI〕第 107 行】 |
| G-8 | 纯浏览器端、免登录、不上传、不导出人声 | 【有依据：〔ZG〕第 12 行】 |
| G-9 | 工具放首屏；1280×800 冷载可见主 CTA | 【有依据：〔分册〕第 51 行（4.2 主 CTA 进 fold）、G3】 |

### 1.2 非目标（v1 明确不做）

| # | 不做 | 依据 |
|---|---|---|
| N-1 | 录音下载、人声 MP3/WAV 导出、云端保存 | 【有依据：〔ZG〕第 12 行；VRT 本页也无此出口〔TF〕第 23 行】 |
| N-2 | 修音 / autotune | 【有依据：〔MR〕C4 簇 VRT“刻意不做”，第 128 行】；v1 不做为【推测】 |
| N-3 | 账号、登录、练习历史 | 【有依据：〔ZG〕第 12 行“免登录”】 |
| N-4 | 结果记分卡与 PNG 分享（除非 D3 拍板进 v1） | 【有依据：〔ZG〕第 15 行列为可后置】 |
| N-5 | 题目音集配置（v1 写死 C4–B4） | 【有依据：〔ZG〕第 16 行；〔SJS〕第 100 行】 |
| N-6 | 简谱记法、多语言 | 【有依据：〔ZG〕第 16 行】 |
| N-7 | Listen & Pick、Ladder 等其他测验模式 | 【有依据：〔VTI〕第 76 行；〔JTC〕第 85 行】 |
| N-8 | 侧栏 Related tools、Discover more、站内广告位设计 | 【有依据：〔TF〕第 30 行“对标产品功能时可后置”】 |
| N-9 | 乐器调音、节拍器、虚拟乐器等其他工具 | 【有依据：〔FM〕第 3–44 行均为“可后置”】 |
| N-10 | WebMIDI、模型推理（CREPE 等） | 【有依据：VRT 未用，〔JTC〕第 101–111 行】；v1 不用为【推测】 |

---

## 2. 页面信息架构（IA）

### 2.1 问题

VRT 的首页是音域测试，`/voice-tuner` 是独立工具页，各自对准不同问句【有依据：〔PC〕第 45 行（voice-tuner 主问句 “Free Online Voice Tuner”）；〔MR〕第 70 行】。我方 v1 只有一个工具。若同时做“品牌首页＋/voice-tuner”，两页会抢同一问句，且首页会变成空品牌页，违反〔分册〕第 55 行“禁止把首页当空品牌页”与 G6。

### 2.2 方案对比

| 方案 | 结构 | 优点 | 缺点 |
|---|---|---|---|
| **A（建议）** | `/` 就是 Voice Tuner 工具页；v1 不建 `/voice-tuner`；Pitch Test 是同页标签（URL 用 `?mode=test` 或 `#pitch-test` 记状态，canonical 指向 `/`） | 一个问句一个页；工具在首屏；无互抢 | 以后加多工具时，首页要么继续承担 voice tuner，要么迁移（需 301） |
| B | `/` 做工具导航页，工具在 `/voice-tuner/` | 便于以后矩阵化，像 VRT | v1 只有一个工具，首页无实质内容；两页抢问句；首屏不是工具 |
| C | `/` 和 `/voice-tuner/` 都放完整工具 | — | 重复内容，明确不建议 |

【推测】建议方案 A，与竖琴 PRD 的处理一致。若以后长尾工具上线后首页要改成导航页，再把工具迁到 `/voice-tuner/` 并 301（届时另写迁移方案）。

**待拍板 D5：** 采用 A 还是 B。

### 2.3 v1 URL 清单（方案 A）

| priority | slug | type | intent_question | 说明 |
|---|---|---|---|---|
| P0 | `/` | 工具页 | 见 §9.1（D6 决定主问句） | Practice＋Pitch Test 两标签、正文、FAQ |
| P0 | `/privacy/` | 法务 | — | 写明音频只在本机处理、埋点范围、经营主体（主体写法待定） |
| P0 | `/terms/` | 法务 | — | — |
| P1 | `/about/` | 品牌 | — | 品牌名只出现在这里、title 末尾和页脚 |
| — | `/voice-tuner/` | 不建 | — | 方案 A 下不建；若误建须 301 到 `/` |

Pitch Test 不单独建可索引页（避免与 `/` 抢 “pitch test / am I singing in tune” 类问句）【推测】。是否另建 Pitch Test 独立页，等 KWP 后再议（附录 A）。

---

## 3. 首屏规格

### 3.1 桌面 1280×800 冷载

自上而下（顺序是要求，视觉不抄 VRT）：

1. 顶栏：Logo（品牌占位）＋最多 2 个链接（About / Privacy）。不做 VRT 式三组下拉导航【推测】。
2. H1（问句，见 §9.2）＋一行 Sub。
3. 工具卡：标签切换（Practice / Pitch Test）→ 读数区 → 主按钮 → 记法选择＋视图切换 → 键盘（单行 C2–C7）。
4. 信任 chip ≤3：`Runs in your browser` · `No account needed` · `Your voice isn't uploaded`（第三枚须剑主实测网络面板无音频上传后才能上）【有依据：〔分册〕第 49 行 chip ≤3；G1】。

验收：
- AC-F1：1280×800 冷载，不滚动可见 H1、主按钮 `Start listening`、整排键盘（至少到 C7 键顶部标签区）【有依据：〔分册〕第 51 行；G3】。主按钮必须在 fold 内；键盘全貌如放不下，以主按钮在 fold 内为硬标准。
- AC-F2：H1 与 Sub 合计不超过 3 行，不把品牌故事放在工具前【有依据：〔分册〕第 32 行】。
- AC-F3：首屏无广告位（D4 未拍板前一律不放）【推测】。

### 3.2 手机（约 390–400 宽）

- 工具卡顶到 H1 下；主按钮在首屏内；键盘第一行（C2–G3）在首屏或接近首屏，后两行下滚可见【有依据：VRT 同样“初始一屏通常只看到第一行”，〔NVT〕第 215 行；〔SS-11〕】。
- AC-F4：390×844 视口冷载，主按钮可见。具体机型待剑主实测【待核】。

### 3.3 At-a-glance 规格条（工具卡下方）

`{Brand} at a glance (updated YYYY-MM-DD)`【有依据：格式出自〔分册〕第 52 行】

| 行 | 内容（英文草案） |
|---|---|
| Input | Your microphone, processed on your device |
| Shows | Note name, frequency (Hz) and cents, on a C2–C7 keyboard or a 10-second pitch line |
| Pitch test | 3 rounds by default, target notes from C4 to B4, in tune = within 30 cents |
| Not in this version | Recording download, auto-tune, accounts, saved history（若 D3 不进 v1，加 scorecard sharing） |
| Browsers tested | 【待剑主实测后填写；未测前此行不上线】 |
| Price | Free（变现见 D4；公开页**不写** “no ads”） |

---

## 4. 行为对照表：VRT 行为 → 我方行为 → 我方原创文案

规则：第二列的参数全部引用输入；输入没有的写【待核】。第三列是我方英文 UI 文案，全部重写；VRT 原文只在第一列短引用，用于标明“不复用”。

| # | VRT 行为（出处） | 我方行为 | 我方原创文案（英文） |
|---|---|---|---|
| B1 | 两个主标签，默认 Practice（〔VTI〕第 13 行） | 同：两标签，默认第一个 | Tabs: `Live practice` · `Match test`（PRD 内部仍称 Practice / Pitch Test，见 §13 X9） |
| B2 | 未开麦读数：占位音名 `—`、“Waiting for input”、“0.0 cents”，指针居中（〔VTI〕第 14 行；〔SS-01〕） | 同：占位音名、等待文案、0.0 cents、指针居中 | Note: `–` · Status: `Ready when you are` · Cents: `0.0 cents` |
| B3 | 主按钮开麦 / 开麦后变为停止（〔VTI〕第 15、44 行） | 同：单按钮两态 | `Start listening` / `Stop listening` |
| B4 | 记法下拉，英文只两项，默认科学音名（〔VTI〕第 16、25 行） | 同：两项，默认科学音名 | Label: `Note labels` · Options: `Letter + octave (A4)` · `Fixed do (do re mi)` |
| B5 | 唱名下白键 do2…do7、黑键 do#2 等；无障碍名仍为科学音名；提示句与曲线 Y 轴不随记法改（〔VTI〕第 26–27、63 行；〔SS-03〕〔SS-06〕） | 键面标签随记法切换；`aria-label` 始终含科学音名；读数区音名随记法切换（VRT 未开麦无法观察，见 §12 K9）；Pitch line Y 轴 v1 随记法切换（我方选择，与 VRT 不同，【推测】） | Key aria-label 例：`C4, do4` |
| B6 | 子视图 Piano / Pitch Curve（〔VTI〕第 17、61 行） | 同：两视图，切换不中断麦克风 | `Keyboard` · `Pitch line` |
| B7 | 键盘提示：可点 C2–C7 试听，开麦唱歌后检测音亮键（〔VTI〕第 18 行） | 同义提示，独立措辞 | `Tap any key from C2 to C7 to hear it. Turn on listening and sing — your note glows on the keyboard.` |
| B8 | 关麦点键：发声；约 220ms 按下动画；松开后金色高亮，数秒后消退；读数不更新（〔VTI〕第 34–36 行） | 同：发声、按下反馈、高亮后消退、读数不动；按下动画时长对齐约 220ms；高亮消退时长【待核】（输入只写“数秒”） | 无文案 |
| B9 | 开麦实时：大号音名＋Hz（0.1 位）＋cents；按钮下一行汇总读数；对应键高亮（〔VTI〕第 50–53 行；〔JTC〕第 29 行） | 同：大号音名、Hz 保留 1 位小数、cents；汇总行；对应键高亮。cents 显示格式见 §13 X4 | 汇总行格式：`C4 · 262.0 Hz · +2¢`（示例数值取自 VRT 合成音截图，仅示意） |
| B10 | 开麦检出后键盘下提示：高亮只显示检测音、不触发回放（〔VTI〕第 53 行；〔SS-05〕） | 同：开麦后显示此说明 | `Glowing keys show what you sang. They stay silent so the piano never covers your voice.` |
| B11 | 无音高时保持上一音（phase `held`）；文案键有 Waiting for sound / Holding last note（〔JTC〕第 30 行；〔SJS〕第 61–62 行；界面绑定【待核】） | 开麦后：从未检出→“正在听”；检出后失去音高→保持上一音并标“held”；长时间无声后加提示（时长【待核】） | Listening: `Listening… sing a steady note` · Held: `Last note held` · Silence hint: `Can't hear you yet. Move closer to the mic or sing a little louder.` |
| B12 | Pitch Curve：先骨架再出图；X 轴 0/3/6/10（10 秒窗）；Y 轴 G1–C#7；空态无曲线（〔VTI〕第 62 行；〔SS-15〕〔SS-06〕） | 同：骨架占位→图；10 秒滚动窗；Y 轴范围覆盖检测范围；空态显示占位说明（VRT 空态无文案，我方加一句） | Empty: `Start listening to draw your pitch line.` · Axis: `seconds` |
| B13 | 权限条由浏览器出；拒绝后工具卡顶深红横幅 “Permission denied”，按钮仍在，再点不重新弹窗（〔VTI〕第 42–43 行；〔SS-10〕） | 同：工具卡顶横幅，按钮保留；再点时直接显示横幅＋如何开启的说明（不再触发浏览器弹窗，因浏览器已记住） | `Microphone access is blocked. Allow it in your browser's site settings, then press Start listening again.` ＋ 链接 `How to allow the mic` |
| B14 | 源码另有不支持麦克风 / 不支持音频处理 / 无设备 / 启动失败四种错误（〔SJS〕第 197–200 行；界面只见 B13） | 四种都做，各有独立文案 | 见 §5 P-E1…P-E4 |
| B15 | Pitch Test 标题＋副标题＋模式说明条（〔VTI〕第 73–74 行） | 同结构：标题、一句说明、模式提示 | Title: `Pitch Match Test` · Sub: `Hear a note, sing it back, and see how close you landed.` · Hint: `Each round plays a target note first. Listen, then sing that same pitch.` |
| B16 | 题数输入默认 3，min=1，源码无 max（〔VTI〕第 75 行；〔SJS〕第 95–96 行） | 默认 3、最小 1；上限【待核/待拍板 D7】 | Label: `Rounds` |
| B17 | `Start Test` → `Stop Test`；`Reset`；`Play Target Note`；`Question N / M`（〔VTI〕第 83–84 行） | 同：开始↔结束、重置、重播目标音、进度 | `Start test` / `End test` · `Start over` · `Replay note` · `Round 1 of 3` |
| B18 | 听音中提示＋声谱动画（〔VTI〕第 84 行；〔SS-08〕） | 同：播放中状态＋动态可视化（视觉自定） | `Playing the target note…` |
| B19 | 唱回：提示＋大号目标音名＋Record（〔VTI〕第 91 行；〔SS-18〕） | 同：提示、大号目标音名（随记法）、录取按钮两态 | `Your turn — sing it` · `Record` / `Stop` |
| B20 | 判定：中位数频率、±2 八度对齐、cents 绝对值 ≤30 为准，否则偏高/偏低；空采样“无清晰音”；每题一次；1500ms 后下一题（〔SJS〕第 127–136 行；界面未见，【待核】） | 行为同；文案独立；空采样处理见 §13 X3 | In tune: `In tune` · Sharp: `Sharp by {n} cents` · Flat: `Flat by {n} cents` · No pitch: `No steady note picked up on that take.` |
| B21 | 麦克风被拒时测验仍可开始并播目标音；点 Record 约 1 秒后提示需要麦克风权限，不前进，无超时（〔VTI〕第 85、93 行；〔SS-19〕） | 同：先播后要权限；点 Record 后提示，不前进，无自动超时 | `Allow microphone access to record your answer.` |
| B22 | Reset 回初始表单；题数切走再回来恢复 3（〔VTI〕第 94 行） | Reset 回初始表单并保留用户刚设的题数（我方选择，【推测】；VRT 行为有不一致，见 §13 X6） | — |
| B23 | 出题避开上一题，错题加权 1+min(3,missCount)（〔SJS〕第 124 行） | 同 | — |
| B24 | 目标音：优先钢琴采样，预载超时 2500ms，失败回退正弦 900ms（〔SJS〕第 125 行；〔JTC〕第 65–67 行） | 同：采样优先、超时回退正弦；采样来源须有许可（K3） | — |
| B25 | 窄屏键盘三行 C2–G3 / A3–E5 / F5–C7（〔VTI〕第 107 行；〔SS-22〕） | 同 | — |
| B26 | 结果记分卡、等级、PNG 分享（〔VTI〕第 99 行，仅源码） | v1 只做最小结束态（§6 T-6）；完整记分卡见 D3 / P1 | 见 §6 |

---

## 5. Practice 逐状态需求与验收

状态机（【推测】文胆整理；VRT 的 phase 为 idle / live / held，〔JTC〕第 30 行）：

```
P0 未请求 ──点 Start listening──▶ P1 请求中 ──允许──▶ P2 听音中(无音高) ⇄ P3 实时(有音高) ⇄ P4 保持上一音
                                    │拒绝/失败                         │长时间无声
                                    ▼                                  ▼
                              P-E 错误态                         P5 无声提示
P2/P3/P4/P5 ──点 Stop listening──▶ P6 已停止（曲线保留本次记录）
```

### P0 未请求麦克风（初始）

需求：
- 默认 Practice、Keyboard 视图、科学音名【有依据：〔VTI〕第 13、16–17 行】。
- 读数区显示占位音名、`Ready when you are`、`0.0 cents`，指针居中（B2）。
- 键盘 C2–C7，白键 36、黑键 25，无 E#/B#【有依据：白键 C2–C7 黑键 C#2–A#6，〔NVT〕第 35 行；〔SJS〕第 42 行“约 61 个 button”】。
- 点任意键发声（B8）。

验收：
- AC-P0-1：冷载后不请求麦克风权限（只在点击主按钮后请求）【推测】。
- AC-P0-2：点 C4 键，能听到参考音；键有按下反馈，松开后高亮并在【待核】秒内消退；读数区不变。
- AC-P0-3：键盘每个键有 `aria-label`，含科学音名。

### P1 请求中

需求：调用 `getUserMedia`（约束见 §8）。浏览器弹权限条，页内主按钮显示忙碌态。
验收：AC-P1-1：请求期间主按钮不可重复触发。

### P2 听音中（已允许，尚无音高）

需求：主按钮变 `Stop listening`；状态 `Listening… sing a steady note`；读数为占位；Pitch line 开始滚动但无曲线。
验收：AC-P2-1：允许后 1 秒内【待核：此为文胆建议值，非 VRT 参数】进入此态。

### P3 实时（有有效音高）

“有效音高”定义（对齐 VRT 参数）：频率在 50–2200 Hz；输入 RMS ≥ 0.004；pitchy clarity ≥ 0.9；A4=440；缓冲 4096【有依据：〔JTC〕第 23–28 行；〔TF〕第 136 行】。
需求：
- 大号音名（随记法）、Hz（1 位小数）、cents，汇总行（B9）。
- 对应键高亮，**不发声**（B10）；显示 B10 说明。
- Pitch line 视图下实时画线（10 秒窗）。
验收：
- AC-P3-1：输入 261.6 Hz 正弦，显示 C4、约 0 cents；输入 C4 +20 cents，cents 显示约 +20（具体容差待剑主定）【待核】。
- AC-P3-2：唱歌时对应键高亮，扬声器不发出琴声。
- AC-P3-3：切换 Keyboard ↔ Pitch line 不中断麦克风【有依据：VRT 正文称切换视图不丢会话，`raw/morning-reuse/pw-voice-tuner-text.txt`，属页面营销句；行为本身【待核】】。
- AC-P3-4：记法切换后，读数音名与键面标签同步切换。
- AC-P3-5：**真人人声**下曲线连续、无明显跳八度——VRT 无人声曲线证据，我方须剑主用真人测【待核 K1】。

### P4 保持上一音（音高消失）

需求：失去有效音高后保持最后一音，标 `Last note held`，键高亮转为弱化态【有依据：held 相位，〔JTC〕第 30 行】。
验收：AC-P4-1：停唱后读数不清零，有可见的“held”标识。

### P5 无声 / 无有效音高提示

需求：开麦后连续 T_silence 秒无有效音高（含：RMS 低于阈值的“无声”，以及有声但 clarity 不够的“无有效音高”），显示 `Can't hear you yet. Move closer to the mic or sing a little louder.`；若 RMS 够但 clarity 长期不足，改显示 `Hearing sound, but no clear pitch. Try a steady "ah" on one note.`【推测：VRT 无此提示，〔TF〕第 85 行“两轮都没有单独看到……无声文案”】。
- T_silence：**【待核】**（输入无此参数；由剑主用真人测后提议，阁主或总管确认）。
验收：AC-P5-1：静音输入 T_silence 后出现提示；一旦检出有效音高，提示消失。AC-P5-2：两种提示可区分（埋点 §10 分别计数）。

### P6 已停止

需求：主按钮回 `Start listening`；读数保留最后一音并标 held；Pitch line 保留本次记录可回看【有依据：源码文案键 hintStopped / statusStoppedWithData，〔SJS〕第 55–58 行；界面【待核】】。
验收：AC-P6-1：停止后浏览器麦克风指示灯熄灭（MediaStream track 已 stop）【推测】。

### P-E 错误态（工具卡顶横幅，按钮保留）

| 编号 | 触发 | 我方文案（英文） | 依据 |
|---|---|---|---|
| P-E1 | 用户拒绝 / 浏览器已记住拒绝 | `Microphone access is blocked. Allow it in your browser's site settings, then press Start listening again.` ＋ `How to allow the mic` | 横幅位置与“按钮仍在”对齐〔VTI〕第 43 行；〔SS-10〕〔SS-20〕 |
| P-E2 | 无 `getUserMedia` | `This browser can't use a microphone on this page. Try an up-to-date browser.` | 〔SJS〕第 197 行 |
| P-E3 | 无 AudioContext | `This browser can't process live audio, so pitch detection isn't available here.` | 〔SJS〕第 198 行 |
| P-E4 | 无音轨 / 无设备 | `No microphone found. Connect one or check your device settings.` | 〔SJS〕第 199 行 |
| P-E5 | 其他启动失败（被占用等） | `The microphone didn't start. Close other apps that may be using it and try again.` | 〔SJS〕第 200 行 |

验收：
- AC-PE-1：拒绝后横幅出现，主按钮仍可点；再点不报错、不卡死，横幅保留并显示开启说明。
- AC-PE-2：拒绝态下键盘仍可点击试听，记法、视图可切换。
- AC-PE-3：横幅切到 Pitch Test 再回来时**保持显示**（VRT 有时消失，〔NVT〕第 114 行；我方选择一致显示，【推测】）。
- AC-PE-4：P-E2…P-E5 用浏览器模拟（禁用设备、无权限 API 等）各触发一次【待剑主】。

---

## 6. Pitch Test 逐状态需求与验收

固定配置（v1）：模式只有“先听后唱”；音集 C4、D4、E4、F4、G4、A4、B4；默认 3 题，最小 1；每题一次判定；判准门槛 30 cents【有依据：〔SJS〕第 95–100、127–136 行；〔JTC〕第 77–81 行】。

```
T0 表单 ──Start test──▶ T1 播目标音 ──播完──▶ T2 等待唱回 ──Record──▶ T3 录取中 ──Stop──▶ T4 判定反馈(1500ms) ──▶ T1(下一题) … ──末题后/End test──▶ T6 结束态
                                              │无权限                                          
                                              ▼                                                
                                         T5 需要权限提示（停在 T2）
任意态 ──Start over──▶ T0
```

### T0 表单（初始）

需求：标题、说明、模式提示（B15）；`Rounds` 数字输入默认 3、最小 1、整数（输入 0 或小数时取 max(1, floor(x))）【有依据：〔SJS〕第 96 行】；`Start test`、`Start over`。上限【待拍板 D7】。
验收：AC-T0-1：输入 0 → 按 1 处理；输入 2.7 → 按 2 处理。AC-T0-2：未开麦、已拒绝麦克风时 `Start test` 仍可点【有依据：〔VTI〕第 85 行】。

### T1 播目标音

需求：按钮变 `End test`；显示 `Replay note`、`Round 1 of 3`、`Playing the target note…`＋动态可视化；抽题规则同 B23；目标音来源同 B24。
验收：AC-T1-1：连续两题不出同一音（音集 ≥2 时）【有依据：〔SJS〕第 124 行“尽量避开上一题”】。AC-T1-2：采样 2500ms 内未就绪时改播 900ms 正弦，不卡住【有依据：〔SJS〕第 125 行】。

### T2 等待唱回

需求：`Your turn — sing it`、大号目标音名（随记法）、`Record`；`Replay note` 可用；可视化转为静置态【有依据：〔VTI〕第 91–92 行】。
验收：AC-T2-1：等待不设自动超时【有依据：VRT 25 秒无超时，〔VTI〕第 93 行】。AC-T2-2：重播目标音时是否再显示“播放中”文案：我方显示（VRT 未稳定捕捉，〔VTI〕第 92 行）【推测】。

### T3 录取中

需求：点 `Record` 时请求/复用麦克风（约束 §8），按钮变 `Stop`；逐帧采集音高（不录音频文件，不用 MediaRecorder）【有依据：〔SJS〕第 126 行】。实时显示当前读数（可选，VRT 未见【推测】）。
- 最短录取时长：VRT 无此常量【有依据：〔SJS〕第 138 行】；我方是否设最短时长【待核】。
验收：AC-T3-1：录取期间网络面板无音频上传请求【待剑主实测】。

### T4 判定反馈

判定（对齐 VRT 源码，界面未见，【待核】按真人复测）：
1. 无有效音高采样 → `No steady note picked up on that take.`
2. 有采样 → 取频率中位数 → 在目标音 ±2 八度内取 cents 绝对值最小的对齐 → cents 四舍五入取整。
3. 绝对值 ≤ 30 → `In tune`；>30 且为正 → `Sharp by {n} cents`；否则 `Flat by {n} cents`【有依据：〔SJS〕第 127–131 行】。
4. 保持反馈 1500ms 后进入下一题【有依据：〔SJS〕第 132 行】。
- “无清晰音”是否算一次失败并前进：见 §13 X3 与 D8。v1 默认按 VRT（计为未唱准，1500ms 后前进），我方文案不写 “Try again” 以免与行为矛盾。

验收：
- AC-T4-1：目标 A4，输入 440 Hz → In tune；输入 A3（220 Hz）→ In tune（八度对齐）；输入 A4+35 cents → Sharp by 35 cents；输入 A4−31 cents → Flat by 31 cents。
- AC-T4-2：录取期间静音 → 显示无清晰音文案，按 D8 结论处理。
- AC-T4-3：真人男声、女声各 3 题复测判定合理【待核 K1】。

### T5 需要麦克风权限

需求：权限被拒或不可用时，点 `Record` 后 1 秒内在按钮下显示 `Allow microphone access to record your answer.`；不前进；`Record` 保留；附 `How to allow the mic` 链接【有依据：〔VTI〕第 93 行；〔SS-19〕】。
验收：AC-T5-1：拒绝态下流程停在 T2，不报 JS 错，`Start over` 可回 T0。

### T6 结束态（v1 最小版，D3 决定是否升级为完整记分卡）

触发：完成最后一题，或点 `End test`【有依据：〔SJS〕第 133 行】。
v1 最小版（【推测】文胆建议，待 D3）：
- `Test complete` · `{k} of {n} rounds in tune`
- 每题一行：目标音 → 结果（In tune / Sharp by n / Flat by n / No steady note）
- 按钮：`Same settings again`（同题数重测）、`Change settings`（回 T0）【有依据：VRT 有“同设置重测 / 新测试”两个出口，〔VTI〕第 99 行；文案为我方】
- 不做等级称号、PNG 分享、薄弱音统计（进 P1）。
验收：AC-T6-1：`End test` 在第 2 题时点击，结束态只统计已判定的题。AC-T6-2：结束态无任何上传或下载动作。

### Pitch Test 与 Practice 的麦克风关系

VRT 唱回时会重新 `getUserMedia` 并新建 AudioContext【有依据：〔SJS〕第 126 行】；两标签同时开麦时的行为未见【待核】。我方要求：同一时刻只保留一路麦克风；切到 Pitch Test 时自动停 Practice 的监听，切回后需用户再点 `Start listening`【推测】。

---

## 7. 移动端与响应式

| 项 | 需求 | 依据 |
|---|---|---|
| 键盘 | 窄屏三行：C2–G3、A3–E5、F5–C7；桌面（1280 与 1920）单行 | 【有依据：〔VTI〕第 107 行；〔NVT〕第 212–216 行；〔SS-22〕〔SS-23〕】 |
| 断点 | 何宽度切三行：**【待核】**（VRT 只在约 400 宽观察到；HTML 有 3 套键，〔SJS〕第 42 行） | — |
| 记法控件 | 窄屏标签在下拉上方 | 【有依据：〔VTI〕第 106 行】 |
| 题数输入 | 窄屏拉满宽 | 【有依据：〔VTI〕第 108 行；〔SS-21〕】 |
| 错误横幅 | 窄屏仍为工具卡顶整条 | 【有依据：〔VTI〕第 109 行；〔SS-20〕】 |
| 耳机提示 | 手机端在开麦后显示一次：`Using headphones helps — the phone speaker can leak into the mic.` | VRT FAQ 建议耳机，〔NVT〕第 305 行；〔TF〕第 118 行；文案为我方 |
| 触控 | 键最小可点宽度、长按是否连续发声：【待核】（输入无参数） | — |
| iOS Safari | 麦克风、AudioContext 解锁、低音检测、处理关闭是否生效：**全部【待核 K2】**；未测前公开页不写 “works on iPhone/iPad” | 【有依据：〔ZG〕第 19 行；〔分册〕G1】 |

验收：AC-M1：约 390–400 宽，三行键盘每个键可点且标签可读。AC-M2：Android Chrome、iOS Safari 真机各走一遍 P0→P3、T0→T6【待剑主】。

---

## 8. 技术约束

| # | 约束 | 依据 |
|---|---|---|
| TC-1 | **纯浏览器端**：音高检测、判定全部在前端完成；无服务端音频处理 | 【有依据：〔ZG〕第 12 行；VRT 实测无音频上传请求，〔MR〕第 66 行】 |
| TC-2 | **不上传音频、不落盘、不导出人声**；Record 只做音高取样，不用 MediaRecorder | 【有依据：〔ZG〕第 12 行；〔JTC〕第 49 行】 |
| TC-3 | **免登录**，无账号体系 | 【有依据：〔ZG〕第 12 行】 |
| TC-4 | 音高库 **pitchy**（McLeod/NSDF）。许可：npm 元数据为 MIT【有依据：〔npm-pitchy〕】，但仓库 `LICENSE` 正文为 0BSD 式文本【有依据：〔GH-LIC〕】；两者都宽松，但**以哪一份为准、署名写法，待剑主确认**。依赖 fft.js npm 为 MIT【有依据：〔JTC〕第 34 行】。避开 GPL 的 pitchfinder【有依据：〔MR〕第 163 行】 | 见左 |
| TC-5 | `getUserMedia` 首选 `{audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}}`；失败再退回 `{audio:true}`（VRT 同此）。退回时须用 `track.getSettings()` 记录实际是否关闭，并在埋点中区分 | 约束值【有依据：〔JTC〕第 43 行】；记录与埋点为【推测】 |
| TC-6 | 检测参数：缓冲 4096、50–2200 Hz、RMS 阈值 0.004、clarity 0.9、A4=440、Hz 显示 1 位小数 | 【有依据：〔JTC〕第 23–29 行】 |
| TC-7 | 音频节点：VRT 用已弃用的 ScriptProcessor(4096,1,1)；我方可用 AudioWorklet 或 ScriptProcessor，由剑主定，**只要求参数与行为一致** | 【有依据：〔JTC〕第 45、47 行】；选择权在剑主为【推测】 |
| TC-8 | AnalyserNode（若用于可视化）fftSize 2048；平滑 Practice 0.5 / 唱回 0.4 | 【有依据：〔JTC〕第 46 行】 |
| TC-9 | 参考音：钢琴采样优先，2500ms 未就绪回退 900ms 正弦。**不得使用 VRT 的 `/piano/*.mp3`**；我方采样来源须有可商用许可（K3），许可未闭合前用合成音上线 | 行为【有依据：〔SJS〕第 125 行】；不用 VRT 素材与许可要求为【推测】 |
| TC-10 | 不引入第三方会话录制脚本（如 Microsoft Clarity 一类）；统计方案见 §10 | 【推测】；VRT 页面是否加载 Clarity 本身【待核】〔NVT〕第 316 行 |
| TC-11 | 页面需在 HTTPS 下运行（浏览器要求安全上下文才能用麦克风） | 【推测：通用 Web 平台规则，剑主确认】 |
| TC-12 | 性能：首屏可交互时间、检测帧率目标 **【待剑主提议】**（输入无参数） | — |

---

## 9. SEO 页面要点

### 9.1 目标问句（只证明“词存在”，无搜量）

| 问句（Google 美区补全） | 簇 | 用在哪 | 依据 |
|---|---|---|---|
| voice tuner online free / voice tuner for singing | C1 | 方案 V-A 的 title/H1 | 【有依据：〔MR〕第 124 行；〔IC〕第 2 行】；头词 No-go（R1） |
| what note am i singing right now | C1 | 方案 V-B 的 title/H1；FAQ | 同上 |
| am i singing in tune test / vocal tune checker | C1 | Pitch Test 段落 H2、FAQ | 同上 |
| voice tuner do re mi | C1 | 记法段落、FAQ | 同上 |
| pitch matching game / tone deaf test | C3 | 只作 Pitch Test 段落的辅助措辞；不做独立页（v1） | 【有依据：〔MR〕第 127 行】 |

搜量全部 **Unknown（无 KWP）**【有依据：〔MR〕第 172 行】。主问句选 V-A 还是 V-B：**待拍板 D6**。【推测】文胆倾向 V-B 或 V-A/V-B 混合（title 用 V-B 问句、H2 覆盖 voice tuner），理由是 R1 已判头词 No-go；但这只是建议，问句选择权在阁主。

### 9.2 title / H1 / meta 草案（全部原创；品牌只放 title 末尾）

| 方案 | title（≤60 字符为目标） | H1 | meta description |
|---|---|---|---|
| V-A | `Voice Tuner for Singing – Live Note & Pitch Test \| {Brand}` | `Voice tuner for singers: see the note you sing, then test your pitch` | `See which note you're singing, how many cents off you are, and where it lands on a C2–C7 keyboard. Then try a 3-round pitch match test. Free, in your browser.` |
| V-B | `What Note Am I Singing? Live Pitch Checker \| {Brand}` | `What note am I singing? See it live, then test your pitch` | 同上 |

规则：
- H1 不是品牌名【有依据：〔分册〕G6，第 47 行】。
- “Free”只在 D4 确认免费使用后上线；**任何情况下不写 “no ads”**（变现未定）【推测】。
- “works on iPhone/iPad”“tested on …”等只在剑主实测后写【有依据：〔分册〕G1】。
- 不复用 VRT 的 title “Free Online Voice Tuner — Visual Piano Practice & Test” 和 H1 观点句（〔TF〕第 59–61 行），仅在此短引用以示区分。

### 9.3 正文结构（工具下方，英文，约 900–1200 词【推测】）

| H2（草案） | 要点 | 事实前提 |
|---|---|---|
| `How to use it in three steps` | 开始听 → 唱 → 看读数/键/线 | §5 |
| `Keyboard or pitch line: which view to use` | 单音目标用键盘，乐句走向用曲线 | §5 P3 |
| `How the pitch match test scores you` | 30 cents 门槛（约三分之一个半音）；唱高/低八度也算；每题一次 | §6 T4；须剑主复测后再写死 |
| `Fixed do or letter names` | 记法说明；固定 do（C=do） | §4 B4–B5 |
| `Your voice stays on your device` | 本地处理、不上传、不保存 | TC-1/2；须剑主网络实测 |
| `Tips for cleaner readings` | 耳机、离麦距离、稳定元音 | §7 |
| `Not in this version` | 录音下载、修音、账号、（记分卡分享） | §1.2；G7 |

### 9.4 FAQ 方向与草稿（英文，原创）

“进 JSON-LD”列：只有事实已核、且与页面可见文本逐字一致的条目才放进 FAQPage【有依据：任务要求；〔分册〕G1】。

| # | Q | A（草稿） | 进 JSON-LD 条件 |
|---|---|---|---|
| F1 | `Is my voice recorded or uploaded?` | `No. The pitch is worked out in your browser from the live mic signal. Nothing is saved, and no audio is sent to a server.` | 剑主网络面板实测无音频请求后 |
| F2 | `Why does a key light up but not play when I sing?` | `The glow only shows the note it heard from you. Keeping the key silent stops the piano from masking your own voice, so you can hear and fix drift yourself.` | 功能实现后即可 |
| F3 | `When should I use the keyboard view and when the pitch line?` | `Use the keyboard to hit single target notes. Switch to the pitch line to see how your voice moves through a phrase — slides into notes, wobble, or drifting at the end of a held vowel.` | 功能实现后即可 |
| F4 | `How does the pitch match test decide I'm in tune?` | `It takes the middle value of the pitch you sang during your take and compares it with the target. Within 30 cents counts as in tune. Singing the same note an octave or two higher or lower still counts.` | 剑主用真人复测判定后（K1） |
| F5 | `Do I need perfect pitch?` | `No. You always hear the target first, and the keyboard gives you a reference anytime. The tool is for matching and correcting, not naming notes from memory.` | 功能实现后即可 |
| F6 | `Can I use it on my phone?` | 草稿待定：只写实测过的浏览器与系统；未测前本题不上线 | K2 真机实测后 |
| F7 | `Why are headphones recommended?` | `On phones and laptops the speaker can leak into the mic. Headphones keep the target note out of the reading so the tool only hears you.` | 功能实现后即可 |
| F8 | `What does "fixed do" mean here?` | `Do is always C, re is D, and so on, in every key. Sharps are shown as do#, re# and so on.` | 功能实现后即可 |
| F9 | `Is it free? Do I need an account?` | `No account is needed to use it.`（“free”一句待 D4） | D4 后 |

### 9.5 Schema（JSON-LD）

- `WebApplication`（或 `SoftwareApplication`）：`name`、`url`、`description`（与 meta 一致）、`applicationCategory`（候选 `MultimediaApplication`，取值是否被 Google 认可【待核】）、`operatingSystem: "Any"`、`browserRequirements`（我方写法 `Needs a modern browser with JavaScript and a microphone.`，不复用 VRT 原句）、`offers`（price 0 仅在 D4 确认免费后）。
- `FAQPage`：只放 §9.4 中满足条件的条目，问答与页面可见文本逐字一致。
- 不写虚假 `datePublished`：VRT 写 2024-06-01，早于其域名注册日，是反例【有依据：〔MR〕第 71 行】。日期按真实上线日填。
- VRT 的 /voice-tuner 本身 JSON-LD 无 FAQPage（只有 Organization、WebSite、WebPage、WebApplication 等）【有依据：〔PC〕第 45 行】；“WebApplication 加 FAQPage”是早上包的建议【有依据：〔MR〕第 147 行】。
- Google 对 FAQ 富结果的展示范围有限制，FAQPage 主要用于结构化表达，不承诺富结果【待核：以 Google 现行文档为准】。

---

## 10. 埋点

原则：只发聚合事件，不发任何音频、频率序列或可识别个人的信息【推测，与 TC-2 一致】。统计工具（GA4、Cloudflare Web Analytics 或其他）与是否需要 Cookie 同意框：**待拍板 D11**。

| 事件 | 参数 | 用途 |
|---|---|---|
| `tool_view` | `tab`（practice/test）、`viewport`（desktop/mobile） | 分母 |
| `mic_request` | `source`（practice/test） | 漏斗 |
| `mic_result` | `result`（granted / denied / no_device / unsupported / no_audio_context / failed） | 权限通过率；错误分布（止损核心指标） |
| `mic_constraints` | `processing_off`（all / partial / none / unknown） | 核查 AGC/降噪/回声关闭在各浏览器是否生效（TC-5、K2） |
| `first_pitch` | `ms_since_grant`（分桶） | 开麦到首次检出；判断检测是否“好用” |
| `silence_hint_shown` | `kind`（quiet / unclear） | P5 触发频率 |
| `practice_end` | `duration_bucket`、`pitched_ratio_bucket` | 使用深度 |
| `key_preview` | `octave`（2–7） | 键盘使用（不记具体音也可） |
| `notation_change` | `to`（letter/fixed_do） | 记法偏好，决定简谱/多语言优先级 |
| `view_change` | `to`（keyboard/line） | 视图偏好 |
| `test_start` | `rounds` | 测验开始率 |
| `test_take` | `result`（in_tune/sharp/flat/no_pitch）、`abs_cents_bucket` | 判定分布；判准门槛是否合理 |
| `test_mic_required` | — | T5 触发次数 |
| `test_complete` | `rounds`、`in_tune_count`、`ended_early` | 完成率 |
| `test_restart` | `type`（same/change） | 复测意愿；记分卡（D3）优先级依据 |
| `faq_open` | `id` | FAQ 价值 |

止损相关：v1 的止损指标建议看 **GSC 曝光/点击（上线后）、mic_result 通过率、first_pitch 成功率、test_complete 率**；具体阈值和观察周期**无掌柜草案，待掌柜/阁主**【有依据：本项目输入中无变现或止损草案】。不沿用竖琴项目的数值。

---

## 11. P1 / P2 后置项

| 优先级 | 项 | 说明 | 依据 |
|---|---|---|---|
| P1 | 完整记分卡 | in-tune 率、平均用时、薄弱音（前 3）、等级称号（我方重写，不用 VRT 的 6 档称号原文）、`Same settings again` / `Change settings`；若 D3 拍板进 v1 则升为 P0 | 【有依据：〔SJS〕第 142–179 行；界面未见，【待核】】 |
| P1 | PNG 分享 / 下载 | 本地 canvas 出图（VRT 为 1400×860）；Web Share API 可用则分享文件，否则下载；不含音频 | 【有依据：〔SJS〕第 183–186 行；〔JTC〕第 69 行】 |
| P1 | 音集配置 | 例如自然音阶以外的半音、男声/女声区间；VRT 写死 C4–B4 | 【有依据：〔ZG〕第 16 行；〔SJS〕第 84–100 行】 |
| P1 | 长尾工具（第一批） | Pitch Detector、Perfect Pitch Test（与本工具共用引擎或测验组件） | 【有依据：〔FM〕第 24、26 行】 |
| P2 | 简谱记法 | VRT 只在部分 locale 出现 | 【有依据：〔SJS〕第 75 行】 |
| P2 | 多语言 | 按各语言真实搜索词本地化，不机翻英文标题；VRT 13 种语言、日本为第二大市场 | 【有依据：〔MR〕第 73 行】 |
| P2 | 其他长尾工具 | 见附录 A | 〔FM〕 |
| P2 | 早上包的三个窄切口 | 选调（what key should I sing in）、说话音高、tone deaf test，仍是 soft-hold 观察级 | 【有依据：〔MZG〕第 7–11 行】 |

---

## 12. 待核清单

### 12.1 必列证据缺口（总管点名＋文胆补充）

| # | 待核项 | 影响 | 谁能补 | 依据 |
|---|---|---|---|---|
| K1 | **有人声输入的 Pitch Curve 截图／实时态真人验证**：VRT 实时态只用合成正弦音（G3–C5）验证，今夜未复核；有输入的曲线无截图（早上 pitch-curve 截图误标，实为 FAQ） | AC-P3-1/5、AC-T4-3、F4 | 剑主（我方实现后真人测）；或听风补拍 VRT | 【有依据：〔ZG〕第 19 行；〔TF〕第 34–35 行；〔VTI〕第 64 行】 |
| K2 | **iOS 真机**：Safari 麦克风授权、AudioContext 解锁、低音检测、echoCancellation/noiseSuppression/autoGainControl 关闭是否生效 | §7、TC-5、F6、at-a-glance “Browsers tested” | 剑主真机 | 【有依据：〔ZG〕第 19 行；〔TF〕第 37 行】 |
| K3 | **琴键采样音色许可**：VRT `/piano/*.mp3` 许可未知（我方不用）；我方采样来源与许可未选 | TC-9；目标音体验 | 剑主选型＋许可核对 | 【有依据：〔JTC〕第 65 行；〔TF〕第 139 行】 |
| K4 | **pitchy 许可写法**：npm 为 MIT，仓库 LICENSE 为 0BSD 式文本 | TC-4、第三方声明页 | 剑主 | 【有依据：〔npm-pitchy〕；〔GH-LIC〕】 |
| K5 | **KWP 搜量**：本项目所有问句无搜量 | D6、止损 | 阁主本机 / 听风 | 【有依据：〔MR〕第 172 行】 |
| K6 | **真实 Google 前十、PAA、Trends** | D6、R1/R2 评估 | 阁主本机 | 【有依据：〔MR〕第 170–171 行】 |
| K7 | 记分卡界面（VRT 两轮都没走到结果页） | D3、P1 | 听风补拍 | 【有依据：〔TF〕第 36 行】 |

### 12.2 参数类待核（输入里没有，不臆造数值）

| # | 参数 | 现状 |
|---|---|---|
| K8 | 开麦后无声提示时长 T_silence | VRT 未观察到无声提示（〔TF〕第 85 行） |
| K9 | 开麦后读数区音名是否随唱名切换（VRT） | VRT 未开麦无法观察（〔VTI〕第 27 行）；我方设计为随记法切换 |
| K10 | 三行键盘的切换断点 | 只在约 400 宽观察（〔NVT〕第 3 行） |
| K11 | 点键高亮消退时长 | 输入只写“数秒”（〔VTI〕第 35 行） |
| K12 | 题数上限 | 源码未见 max（〔SJS〕第 96 行）→ D7 |
| K13 | 唱回最短录取时长 | VRT 无此常量（〔SJS〕第 138 行） |
| K14 | cents 显示格式（小数位、正负号） | 见 X4 |
| K15 | `{audio:true}` 退回路径在各浏览器的触发频率 | 需埋点 `mic_constraints` 观察 |
| K16 | Pitch Test 目标音名是否随记法（VRT） | 截图时记法已回科学音名（〔NVT〕第 175 行） |
| K17 | 重播目标音是否再显示“播放中”文案（VRT） | 未稳定捕捉（〔VTI〕第 92 行） |
| K18 | 检测准确度验收容差（cents） | 输入无 → 剑主提议 |
| K19 | `applicationCategory` 取值、Google FAQ 富结果现行政策 | 以 Google 文档为准 |
| K20 | 品牌候选名的商标、域名、社交账号可用性 | **未查询**（按边界不查） |

---

## 13. 输入冲突（文胆不自行拣选）

| # | 冲突 | 两边出处 | PRD 处理 |
|---|---|---|---|
| X1 | **早上“voice tuner 头词 No-go”vs 晚上“v1 对齐 /voice-tuner”** | 〔MZG〕第 6 行、〔MR〕第 14 行 vs 〔ZG〕第 3 行（阁主口径，总管转述 19:52） | 功能照阁主口径对齐；SEO 主问句列为 D6；R1 红灯保留 |
| X2 | **pitchy 许可**：早上包写 MIT vs 仓库 LICENSE 为 0BSD 式文本 | 〔MZG〕第 15 行、〔MR〕第 162 行、〔npm-pitchy〕 vs 〔GH-LIC〕 | 两者都宽松；写法待剑主确认（K4） |
| X3 | **VRT 无清晰音文案说 “Try again”，但源码行为是记为失败并在 1500ms 后进下一题** | 〔VTI〕第 95 行、〔SJS〕第 127 行 | D8 拍板；v1 默认按 VRT 行为，我方文案不写 “try again” |
| X4 | **cents 显示格式**：表盘 “2.0 cents”（1 位小数、无号）vs 汇总行 “+2 cents”（整数、带号） | 〔TF〕第 81 行；〔SS-05〕 | 我方建议：表盘 1 位小数带号、汇总行整数带号【推测】；K14 |
| X5 | **开麦后键盘下的“高亮不回放”说明是否可见**：今夜笔记写“界面上未直接看到”vs 早上合成音截图可见 | 〔NVT〕第 278 行 vs 〔VTI〕第 53 行、〔SS-05〕 | 以早上截图为准（今夜未能进入开麦路径）；我方开麦后显示 |
| X6 | **VRT 题数恢复行为不一致**：Reset 后保留刚设值，切 Tab 回来恢复 3 | 〔VTI〕第 94 行 | 我方统一为保留用户设定（B22）【推测】 |
| X7 | **Related tools 第五项**：早上 Ear Training vs 今夜 Pitch Detector | 〔MR〕第 46 行 vs 〔NVT〕第 272 行 | 不影响 v1（侧栏为非目标 N-8）；以今夜为准 |
| X8 | **拒绝权限的界面文案 “Permission denied” 与源码错误字典 “Could not start the microphone…” 不同** | 〔VTI〕第 43 行 vs 〔SJS〕第 200 行 | 只对齐“横幅＋按钮保留”行为；我方文案独立（P-E1） |
| X9 | **标签名**：总管与〔ZG〕称 Practice / Pitch Test（也是 VRT 原 UI 词），任务要求 UI 文案全部重写 | 〔ZG〕第 7 行 vs 任务要求 1 | PRD 内部沿用 Practice / Pitch Test 作功能名；对外 UI 用 `Live practice` / `Match test`（见 §4 B1 修订说明），如阁主认为通用词可保留，改回即可 |

---

## 14. 待阁主拍板

| # | 事项 | 选项 / 文胆建议 | 依据 |
|---|---|---|---|
| D1 | 品牌 | §15 候选（只是名字，未做商标/域名查询）或阁主另定 | 〔ZG〕第 22 行 |
| D2 | 域名 | 未查、未起、未注册；拍板后另行查询 | 〔ZG〕第 22 行 |
| D3 | 记分卡（＋PNG 分享）是否进 v1 | A：v1 只做最小结束态（§6 T6），记分卡 P1（文胆建议，因无界面证据 K7）；B：完整记分卡进 v1 | 〔ZG〕第 15 行 |
| D4 | 变现时机 | 首发无广告 / 首发即挂 AdSense（VRT 打法，〔MR〕第 107 行）/ 达到流量门槛后再挂。门槛无掌柜草案。公开页不写 “no ads” | 〔ZG〕第 22 行 |
| D5 | IA | A：`/` 即工具页（文胆建议）；B：`/` 导航＋`/voice-tuner/` | §2 |
| D6 | SEO 主问句 | V-A voice tuner（头词 No-go，R1）/ V-B what note am I singing / 混合；建议先看 K5、K6 | §9.1 |
| D7 | 题数上限 | 例如 10 或 20，或不设；文胆不定数值 | K12 |
| D8 | 无清晰音的处理 | A：按 VRT，计失败并前进（v1 默认）；B：不消耗本题，提示重唱 | X3 |
| D9 | 多语言 | v1 只英文（文胆建议）；多语言进 P2，按本地真实选词 | 〔ZG〕第 16 行；〔MR〕第 73 行 |
| D10 | 经营主体在法务页的写法 | 主体为 Eddy；具体写法待定 | 文档控制 |
| D11 | 统计工具与 Cookie 同意 | GA4（需同意框的地区要处理）/ 无 Cookie 统计；可交总管与剑主建议后拍板 | §10 |

---

## 15. 品牌占位候选名（只提名字；**未做商标、域名、社交账号查询，不代表可用**）

| 候选 | 含义 | 风险 |
|---|---|---|
| **Pitchlane** | 音高走在“线”上，呼应 Pitch line 视图 | 不含 voice / sing，需靠 H1 补 |
| **SingMatch** | 唱回匹配，呼应 Match test | 名字可能已被占用（未查） |
| **KeyGlow** | 唱准时键会亮 | 偏视觉，不直接说明人声 |
| **TrueSing** | 唱准 | 通用词组合，辨识度一般 |

品牌名只用于 title 末尾、页脚和 `/about/`，不做 H1【有依据：〔分册〕G6】。

---

## 16. G1–G10 自检（v1 PRD 阶段）

| # | 闸门 | 结论 | 说明 |
|---|---|---|---|
| G1 | 不编事实 | **过（文档级）** | 每条带标签；无搜量、排名、测试结果；VRT 参数均注出处；输入没有的参数写【待核】 |
| G2 | 数字一致 | **过（草案内）** | 默认 3 题、C4–B4、30 cents、C2–C7、10 秒窗在 §3.3、§4、§6、§9 一致；“Free”与价格待 D4 |
| G3 | 工具首屏 | **未到验收** | 规格已写（§3）；须在预览上验 1280×800 与手机首屏 |
| G4 | 样本可预览 | **不适用** | 无样本页 |
| G5 | 示例真实 | **未到验收** | 不放假截图、假读数；§4 B9 的示例数值标明“仅示意” |
| G6 | 问句标题 | **过（草案）** | H1 为问句或能力句，不是品牌名；方案 A 下 `/voice-tuner/` 不建，避免互抢；主问句待 D6 |
| G7 | Non-goals 可见 | **过（草案）** | at-a-glance 有 “Not in this version”；正文有对应 H2 |
| G8 | 对比诚实 | **过** | 公开页不做对比；VRT 只在内部文档出现 |
| G9 | 站外同源 | **不适用** | 无站外稿 |
| G10 | 内部不外泄 | **过** | 公开稿草案不含门槛、成本、竞品流量数字 |

**分册 G1–G10 无红灯。项目级红灯照实保留（§0.3）：**
- 🔴R1 voice tuner 头词 No-go（与范围的张力见 X1、D6）。
- 🔴R2 供给极厚，差异化不成立；功能对齐只带来同质。
- 🔴R3 无 KWP、无 Google 前十、无 PAA、无 Trends。
- 🔴R4 实时态只有合成音证据；无人声曲线、无 iOS 真机；pitchy 与琴键采样许可未闭合。
- 🔴R5 变现与止损无掌柜草案，RPM 未知。

**结论：本 PRD 可送阁主审。不标“可交剑主开工”。**

---

## 附录 A：长尾工具路线（据〔FM〕；“相关度”是听风判断的功能关系，不是需求或搜量判断【有依据：`2026-11-14_194958_CST_vrt-feature-ux/README.md` 第 23 行】）

| 档 | 工具（〔FM〕行号） | 与 v1 的关系 |
|---|---|---|
| 高（优先） | pitch-detector（26）、perfect-pitch-test（24） | 共用音高引擎、表盘与 Pitch line；或共用唱回与记分卡组件 |
| 中高 | rate-my-voice（27） | 同为歌手向、需麦克风；结果是评分不是唱回 |
| 歌手漏斗入口 | home 音域测试（3） | 同站入口页，非本工具扩展；对应 C2 簇（极厚，EMD 混战，〔MR〕第 125 行） |
| 中 | ear-training（11）、interval-ear-training（16）、online-piano（21）、scale-practice（28）、transpose-music（29） | 耳训、参考音、音阶、移调等配套 |
| 中低 | chord-progression-ear-training（6）、chromatic-tuner（8）、online-tuner（22）、circle-of-fifths（37）、notes-on-piano（39） | 技术可复用或乐理配套，任务不同 |
| 低 | 各乐器调音器（4、5、10、12、13、15、17、18、25、30、31）、节拍器与模板（9、20、41、42）、虚拟乐器（19、23、32–36）、曲谱/和弦模板（38、40、43、44）、got-rhythm（14）、chord-progression-generator（7） | 任务不同或关系弱 |

建议顺序（【推测】，均需 KWP 与阁主确认后再立项）：pitch-detector → perfect-pitch-test →（视 D9）多语言 → 其他。

## 附录 B：实际读取的文件

`2026-11-14_194958_CST_vrt-feature-ux/`（SHA256SUMS.txt 36 项 OK；SHA256SUMS-总管.txt OK）：README.md、总管结论.md、voice-tuner-interaction.md、tingfeng-vrt-feature-ux.md、feature-matrix.csv、sources.md、query-log.md、notes/voice-tuner.md、notes/voice-tuner-static-js.md、raw/js-tech-clues.md、raw/long-tail-inventory.csv（表头与首行）、raw/js-options-extracted.json（键名）、raw/page-manifest.json（前段）、raw/morning-reuse/pw-voice-tuner-text.txt 与 pw-pitch-test-text.txt；screenshots/ 下 22 张 PNG 全部查看。

`2026-11-14_091059_CST_vrt-teardown-voice-tuner/`（SHA256SUMS.txt 520 项 OK；SHA256SUMS-总管.txt OK）：总管结论.md、README.md、sources.md、query-log.md、tingfeng-vrt-voice-tuner.md、intent-clusters.csv、pages-language-pattern.csv、pages.csv（voice-tuner 相关行）、raw/ldjson-voice-tuner.json、raw/github-licenses.txt。未查看该包截图（本 PRD 以晚上包截图为准）。

方法参考：〔分册〕；竖琴 PRD v1（只借结构）。公开只读：〔npm-pitchy〕、〔GH-LIC〕、https://registry.npmjs.org/fft.js/latest（4.0.4，MIT），2026-11-14 20:17 CST。
