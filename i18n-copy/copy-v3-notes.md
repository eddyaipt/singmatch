# SingMatch copy v3 说明（听雨楼.文胆）

- 目录：`2026-11-16_111103_CST_singmatch-copy-v3/`（Asia/Shanghai，2026-11-16 11:11 建）。
- 任务来源：阁主交办，总管转述（11:02 主任务；11:06 更正密度口径；11:13 追加 footerLastUpdated 并要求与 v4 对齐）。这些都是总管转述，不是阁主在本 bot 对话里直接授权。
- 输入（只读，开工前和完工后都跑过 `sha256sum -c`）：
  - copy v2：`2026-11-14_210830_CST_singmatch-copy-v2/`
  - 预览 v4：`2026-11-16_110214_CST_singmatch-preview-v4/`（剑主 11:11 完成；作为键名和渲染结构的基准）
  - 预览 v3：`2026-11-14_213126_CST_singmatch-preview-v3/`（AITDK 审计的那一版，用作密度“改前”基线）
- 边界：
  - 只写文档，不改任何既有目录，不往用户本机拷文件，不发消息。
  - 模拟渲染全部在 `/tmp/v4sim`（v4 的副本）里完成。
- ja/de/es 三语仍然**未经母语审校**。

## 1. 文件与键数

| 文件 | 说明 |
|---|---|
| en/ja/de/es.json | 完整文件，各 **157** 键（v2 是 147），四语键集合一致 |
| changed-keys.csv | 33 行：23 个既有键改写，加 10 个新增键。列为 key / 改动类型 / 渲染方式 / 改动语言 / 说明 / en 新文 |
| new-keys.csv | 10 个新增键：key / 所属位置 / 渲染方式 / 是否 gated / 四语是否同值 |
| sources.md | 来源表：事实、URL、打开确认、访问时间（CST）、摘录、所用 key |
| key-status.csv | 157 行，沿用 v2 的 flags，status 标为 UNCHANGED / CHANGED-V3 / NEW |
| tools/check_i18n.py | v2 的全部检查保留，另加 [v3] 检查（见 §8） |
| tools/build_copy_v3.py、v3_content.py、v3_patch_v4align.py | 生成脚本：只读 v2，可复跑 |
| tools/density.py | 密度统计，读静态 HTML |
| tools/make_tables.py | 生成 changed-keys / new-keys / key-status |
| raw/ | 来源存档、密度数据 `density.json`、模拟渲染出的四语首页 HTML（`sim-v4-render/`）、给剑主的建议补丁 `suggested-render-v4.patch` |

## 2. 与 v4 对齐（沿用键名，顺应 v4 的实际结构）

v4 已经做好的结构（见 v4 `src/lib/render.ts` 的 `renderSection`）：

- FAQ 问题是 `<summary><h3 class="faq-q">`；
- `body.howTo.p1` 按文中自带的 “1. 2. 3.” 标记拆成引导句 `<p>` 加 `<ol class="steps">`（`splitNumberedSteps`）；
- `body.tips.p1` 按句号拆成 `<ul class="tips">`（`splitSentences`）；
- 视图一节用 `<table class="views-table">`：行标题为 `view.keyboard` / `view.line`，单元格为 `body.views.p1` / `body.views.p2`。

copy v3 的做法：

- **不另起一套列表键。** 第一版草稿曾按 stepN/itemN 拆出 23 个新键，11:13 收到对齐要求后全部撤回，改为把列表写回原键：
  - 需要编号列表的段落，在原键里带 “1. 2. 3.” 标记；
  - tips 写成 4 个完整句，正好拆成 4 条；
  - views.p1 只讲键盘，views.p2 只讲音程线，分别对应表格两行，每格开头先给答案。
- **合并回原键的内容：** 原来想放进 scoring.p3、notation.p3 的句子，分别并回 scoring.p2 和 notation.p2；notInVersion 写回单段。
- **新增键只有 10 个**，都是 v4 里不存在、必须新增的：
  - 来源：`body.h2.sources`，加 `cite.1-4.label/url`；
  - 页脚日期：`footerLastUpdated`。

## 3. 给剑主：渲染接线与测试更新

在 v4 副本里实测的建议补丁：`raw/suggested-render-v4.patch`（75 行，只改 `src/lib/render.ts`）。打补丁后 `tsc --noEmit` 通过，gen-pages 生成 8 页。

1. **`NUMBERED_KEYS`**：`body.howTo.p1`（v4 已支持）、`body.scoring.p1`、`body.notation.p1`、`allowMicSteps`。这些键在四语里都带连续的 1./2./3. 标记，check_i18n 已用 Python 版 splitNumberedSteps 校验条数为 3/3/2/3。没接上时会退回普通 `<p>`，文字照常可读。
2. **`withCites(text, t)`**：先 esc，再把 `{citeN}` 替换成 `<a href="cite.N.url" rel="noopener">cite.N.label</a>`。正文 `<p>`、列表 `<li>` 都走这一步。FAQ 里没有引用，所以 FAQPage JSON-LD 不受影响。
3. **Sources 区**：在说明区之后、`#allow-mic` 之前，加 `<h2 id="sources">body.h2.sources</h2>` 和 `<ol class="sources">`（4 条链接）。引用键是循环拼出来的，所以“每个键都被源码引用”这条测试需要给 `cite.*` 加字面量引用或白名单（见下）。
4. **页脚**：用 `footerLastUpdated` 替换 `LAST_UPDATED_LABEL_EN`，`{date}` 换成 `<time datetime="…">…</time>`，非 en 页去掉 `lang="en"`。
5. **作者**：v4 已用 Organization（SingMatch）做 WebSite / WebApplication 的 publisher 和 author，与“不编作者，统一用品牌”一致。copy v3 不新增任何作者署名键。

用 copy v3 JSON 加上述补丁跑 v4 的测试：**86 个通过，4 个失败**。4 个失败都是测试里写死的旧预期，需要剑主更新，不是文案问题：

| 测试 | 失败原因 | 建议改法 |
|---|---|---|
| i18n.test.ts「copy JSON (v2): same key count … (147)」 | 键数 147 → 157 | 改成 157（或与 en.json 自身对齐） |
| i18n.test.ts「every key is referenced by the source …」 | `cite.1-4.label/url` 是循环拼接的，没有字面量 | 在 copy.ts 或 render.ts 里加 `CITE_KEYS` 字面量数组，或放进 `INTENTIONALLY_UNUSED` |
| i18n.test.ts「6 visible H2 sections render their copy-v2 body keys」 | `body.scoring.p1` 现在渲染成引导句加 ol，不再是整段 `<p>` | 把 scoring.p1 / notation.p1 并入 v4 已有的 `asList` 例外（同 howTo.p1）；`<p>` 断言用 `withCites` 之后的文本 |
| seo-geo.test.ts「every page shows 'Last updated <date>'」 | 非 en 页现在显示本地译文 | 断言改为 `fmt(t.footerLastUpdated)` 的结果 |

另外 v4 的 `scripts/seo-audit.mjs` 和 `llms.txt` 生成都从 JSON 读，不受影响；llms.txt 的 H2 列表会多出 “Sources”。

## 4. 答案前置覆盖

| 位置 | key | 开头的直接回答（en） |
|---|---|---|
| 三步用法 H2 | body.howTo.p1 | "SingMatch is a voice tuner for singing that runs in your browser: …" |
| 视图 H2（表格） | body.views.p1 / p2 | "The keyboard is the voice tuner view for aiming at one note." / "The pitch line is the view for seeing how your voice moves over the last 10 seconds …" |
| 评分 H2 | body.scoring.p1 | "The match test is a listen-and-sing-back quiz …" |
| 记法 H2 | body.notation.p1 | "The voice tuner can name notes in two ways …" |
| 小贴士 H2（列表） | body.tips.p1 | 第 1 条就是最关键的建议："Use headphones with the voice tuner …" |
| 本版不含 H2 | body.notInVersion.p1 | "This version is a voice tuner plus a match test, nothing more." |
| 允许麦克风 H2 | allowMicSteps | "To use the voice tuner, allow the microphone for this page …" |
| FAQ f2 / f3 / f5 / f7 / f8 / f9 | faq.*.a | 都以直接回答开头，如 f2 "The key stays silent on purpose"、f3 "The keyboard is for hitting single target notes; the pitch line is for …"、f5 "No, you don't need perfect pitch"、f8 "Fixed do is a naming system …"。ja 的 f5 原本就是先答（「使えます。」），未改 |
| 门控 FAQ f1 / f4、隐私节、判定规则 | faqGated.* / bodyGated.* | 未改（仍然门控；原文本来就先答） |

## 5. 列表 / 表格 key 一览

| key | 渲染 | 状态 |
|---|---|---|
| body.howTo.p1 | 引导 p + ol.steps（3 条） | v4 已接 |
| body.tips.p1 | ul.tips（4 条，一句一条） | v4 已接 |
| body.views.p1 / p2 | table.views-table 两行（th：view.keyboard / view.line） | v4 已接 |
| body.scoring.p1 | 引导 p + ol.steps（3 条） | 需加入 NUMBERED_KEYS |
| body.notation.p1 | 引导 p + ol.steps（2 条） | 需加入 NUMBERED_KEYS |
| allowMicSteps | 引导 p + ol.steps（3 条） | 需改用 allowMicBlock |
| cite.1-4.* | Sources 区 ol.sources（4 条链接） | 新增 |
| glance.* | dl（v3/v4 已有） | 不变 |

## 6. 引用（详见 sources.md）

1. Britannica「equal temperament」：1 cent = 半音的 1/100 → body.scoring.p2
2. Wikipedia「Scientific pitch notation」：中央 C = C4 → body.notation.p2
3. ISO 16:1975（iso.org）：A = 440 Hz 标准调律频率 → body.notation.p2
4. UNSW Music Acoustics：f = 2^(n/12) × 440 Hz；德语区 H/B 写法 → body.notation.p2

四条都实际打开确认过，均标【有依据】。ISO 和 Britannica 对 curl 返回 403（站点拦截），用 WebFetch 打开成功。30 cents 没有引用，文案写明这是 SingMatch 自定的设计阈值。

## 7. 关键词密度（主词约 3%；pitch / note 不设目标）

- **口径**：
  - 读首页静态 HTML 的 body 文本（不跑 JS，不含 `<head>`），即 AITDK 读到的内容。v3 dist 的 en 页按此统计为 823 词，AITDK 给的是约 810 词；pitch 13 次、note 12 次，与 AITDK 一致。
  - 多词主词按“次数 × 词数 ÷ 总词数”计算（常见短语密度公式），同时列出按 1 个词计的值作参考。
  - 日语没有空格分词，改按字符计：主词字符数 × 次数 ÷ 正文字母/数字类字符数。AITDK 对日语怎么算未知，见待核 Q3。
- **主词**：
  - en：voice tuner
  - ja：ボイスチューナー
  - de：Stimmgerät für Gesang（与 title / H1 一致，搜索补全有 “stimmgerät gesang”）
  - es：afinador de voz
- **“改后”是怎么得出的**：copy v3 的 JSON 放进 v4 副本，打上 §3 的补丁后实际生成的 HTML（`raw/sim-v4-render/`）。

| 语言 | 主词 | 统计单位 | v3 dist（AITDK 审计页）总量 / 主词次数 / 密度 | v4 dist（v4 结构 + copy v2）总量 / 次数 / 密度 | copy v3（v4 结构 + 建议补丁）总量 / 次数 / 密度 | 参考：主词按 1 个词计的密度（改后） |
|---|---|---|---|---|---|---|
| en | voice tuner | words | 823 / 1 / 0.24% | 826 / 1 / 0.24% | **1149 / 19 / 3.31%** | 1.65% |
| ja | ボイスチューナー | 字符(字母/数字类) | 1903 / 1 / 0.42% | 1926 / 1 / 0.42% | **2786 / 11 / 3.16%** | — |
| de | stimmgerät für gesang | words | 797 / 1 / 0.38% | 799 / 1 / 0.38% | **1068 / 11 / 3.09%** | 1.03% |
| es | afinador de voz | words | 865 / 1 / 0.35% | 869 / 1 / 0.35% | **1184 / 12 / 3.04%** | 1.01% |

| 语言 | 参考词 | 改前（v3 dist）次数 / 密度 | 改后 次数 / 密度 |
|---|---|---|---|
| en | pitch | 13 / 1.58% | 18 / 1.57% |
| en | note | 12 / 1.46% | 22 / 1.91% |
| ja | 音程 | 12 / 1.26% | 16 / 1.15% |
| ja | 音名 | 7 / 0.74% | 10 / 0.72% |
| de | stimmgerät | 1 / 0.13% | 11 / 1.03% |
| de | ton | 11 / 1.38% | 13 / 1.22% |
| de | tonhöhe | 2 / 0.25% | 2 / 0.19% |
| es | nota | 15 / 1.73% | 19 / 1.6% |
| es | afinador | 1 / 0.12% | 12 / 1.01% |
| es | voz | 5 / 0.58% | 16 / 1.35% |

| 语言 | 改后最高频实词（排除停用词） | 改后最高频词（含停用词） |
|---|---|---|
| en | voice 23次 2.0%, note 22次 1.91%, tuner 19次 1.65% | the 81次 7.05%, a 33次 2.87% |
| de | mikrofon 15次 1.4%, ton 13次 1.22%, singmatch 11次 1.03% | und 26次 2.43%, die 24次 2.25% |
| es | nota 19次 1.6%, voz 16次 1.35%, micrófono 16次 1.35% | de 64次 5.41%, el 46次 3.89% |

- 四语主词都落在 2.5%–3.5%：en 3.31%、ja 3.16%、de 3.09%、es 3.04%。分布在 H1、hero 副标题（en）、H2、各节开头的答案句、FAQ 和允许麦克风说明里。
- 11:06 更正后，pitch 不再加词：草稿中加进去的 "pitch match test" 两处已回退为 "match test"。改后 pitch 为 1.57%（改前 1.58%）。note 是列表化和正文增多后自然变多，没有刻意加。
- 单个实词都不超过 4%：en 最高 voice 2.0%，de 最高 Mikrofon 1.4%，es 最高 nota 1.6%。
- 停用词超过 4%：en 的 "the" 为 7.05%（改前 6.2%），es 的 "de" 为 5.41%（改前 4.74%），改前就已超过。见待核 Q2。
- 为把 ja/es 压回区间，以下位置删掉了主词，保持原样：
  - ja：notation H2、f2 问与答、howTo.p2、f9、views.p1；
  - es：views / notation H2、f2 问与答、howTo.p2、f5。

## 8. check_i18n.py（copy-v3 版）

v2 的全部检查保留：键集合一致、占位符、禁用词、title 品牌、TODO、en/de/es 不含汉字、key-status 覆盖、EN-ONLY 四语一致、音名数组、长度报告。新增：

1. 占位符正则允许数字：`\{[A-Za-z0-9]+\}`，以覆盖 `{citeN}`。`footerLastUpdated` 的 `{date}` 四语一致。
2. 禁用词扩充：industry standard / 業界標準 / Industriestandard / estándar de la industria / estándar del sector / Hörschwelle / human ear can / audible threshold / 人間の耳で，防止把 30 cents 写成标准或人耳阈值。
3. 引用：正文里用到的 `{citeN}` 与 `cite.N.*` 条目一一对应；label 和 url 四语同值；url 必须是 https；来源数在 2–4 之间。
4. 列表：用 Python 移植的 v4 拆分逻辑，校验 4 个编号键的条数（3/3/2/3）、tips 四语都是 4 句。
5. 门控与口径：9 个门控键，以及 glance.testValue / glance.priceValue / meta.description，与 v2 逐字相同。

结果：ALL CHECKS PASSED。

## 9. 门控与口径

- 9 个门控键（GATE-NET：chip.noUpload、glance.inputValue、body.h2.privacy、faqGated.f1.q/a、bodyGated.privacy.p1；GATE-K1：faqGated.f4.q/a、bodyGated.scoring.rule）四语文本未改，仍然门控。
- Free 口径（meta.description、glance.priceValue）不变。正文没有新增 “free”。
- 30 cents：glance.testValue 不变，仍不门控。body.scoring.p2 写 “a threshold SingMatch chose for this test”。判定细节（中位数、八度折叠）仍只在门控键 bodyGated.scoring.rule 里。
- 没有写 no ads 及任何等价说法。没有写准确度、用户数、排名，也没有写 iOS 支持。

## 10. 待核

- **Q1**：来源 2 是 Wikipedia，等级低于 Britannica 和 ISO。如果总管认为它不算“权威百科”，可以删掉 `cite.2.*`，并去掉 body.notation.p2 里的 `({cite2})`（要四语一起改）。那样“中央 C = C4”这句就没有引用，但仍有来源 4 的公式可推出 C4 ≈ 261.6 Hz。
- **Q2**：AITDK 的“单词不超 4%”是否排除停用词。如果不排除，en 的 "the" 和 es 的 "de" 改前就已超标，要降下来只能大改句式，本版未处理。
- **Q3**：AITDK 怎么计算日语和德语复合词的密度未知。本版日语按字符、德语按 “Stimmgerät für Gesang” 三词短语计算。如果改按单词 “Stimmgerät” 计，德语为 1.03%。
- **Q4**：Sources 区的位置（说明区之后、allow-mic 之前）和链接样式由剑主定；链接带 `rel="noopener"`，没加 nofollow。
- **Q5**：三语未经母语审校；德语 "das mittlere C C4 heißt" 句式略生硬，建议母语审校时一并看。

## 11. 冲突

- **X1**：v4 的 `LAST_UPDATED_LABEL_EN` 和测试写死了英文 "Last updated"。本版给出 `footerLastUpdated` 后，测试需要按 §3 更新。
- **X2**：v4 的 i18n 测试仍写着 “copy v2 / 147 键”，接入后要改成 157。

## 12. 保留红灯

- 🔴 R2：差异化不成立。本版只修 GEO 内容结构，不制造卖点。
- 法务文本未经律师审核；运营主体 D10 仍是占位；footerPreview 上线前必须删除。
- 品牌的商标和域名未查（K20）。
- 是否上线、外发、花钱，须阁主在本 bot 对话里亲自确认。
