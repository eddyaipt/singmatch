# copy v3 来源表

- 四种语言共用同一组 URL 和标签（`cite.N.url` / `cite.N.label` 四语同值，check_i18n 会校验）。
- 正文里的 `{citeN}` 由代码替换成链接：链接文字用 `cite.N.label`，地址用 `cite.N.url`。
- 访问时间均为 2026-11-16，Asia/Shanghai 时间。
- 原始存档：
  - `raw/webfetch-excerpts.md`（ISO、Britannica 的 WebFetch 摘录）；
  - `raw/unsw-notes_curl_*.html`、`raw/wikipedia-spn_curl_*.html`（curl 原页面）；
  - `raw/recheck-curl.txt`（11:12 复查的 HTTP 状态）。

| # | 支撑的事实 | 来源与 URL | 打开确认 | 支撑原文摘录 | 用在哪些 key | 标注 |
|---|---|---|---|---|---|---|
| 1 | 1 cent = 平均律半音的 1/100（1 cent = 1/1,200 octave）；平均律每个半音的频率比是 2 的 12 次方根 | Encyclopaedia Britannica, "equal temperament" — https://www.britannica.com/art/equal-temperament | WebFetch 11:06 打开成功，返回正文；box 上 curl 两次（11:04、11:12）均为 403，属站点拦截抓取。同文另见 Britannica Scholars 版 https://kids.britannica.com/scholars/article/equal-temperament/32836（WebFetch 打开成功，署名 "The Editors of Encyclopaedia Britannica"） | "In equal temperament, each semitone is measured at 100 cents (1 cent = 1/1,200 octave); … each semitone step increases in frequency by a factor of the 12th root of 2, or about 1.059." | body.scoring.p2 `{cite1}` | 【有依据】 |
| 2 | 科学音名记法中，中央 C 记作 C4（C4 ≈ 261.6256 Hz） | Wikipedia, "Scientific pitch notation" — https://en.wikipedia.org/wiki/Scientific_pitch_notation | curl 200（11:05:29；11:12:14 复查仍为 200），页面原文已存档 | "With scientific pitch notation, middle C is always C4"；页内频率表 C 列第 4 八度为 "261.6256" | body.notation.p2 `{cite2}` | 【有依据】（社区百科，等级低于 Britannica，见待核 Q1） |
| 3 | 标准调律频率：五线谱高音谱表中的 A 为 440 Hz（ISO 16，2022 年复审确认，现行有效） | ISO, "ISO 16:1975 Acoustics — Standard tuning frequency (Standard musical pitch)" — https://www.iso.org/standard/3601.html | WebFetch 11:05 打开成功；curl 为 403（站点拦截） | "Specifies the frequency for the note A in the treble stave and shall be 440 Hz."；"This publication was last reviewed and confirmed in 2022. Therefore this version remains current." | body.notation.p2 `{cite3}` | 【有依据】；“treble stave 的 A = A4”是乐理通识，ISO 页面原文没写 “A4” 字样，文案只写 “standard tuning frequency for A” |
| 4 | 十二平均律频率公式 f = 2^(n/12) × 440 Hz；德语区用 H 表示 B、用 B 表示 B♭ | UNSW Music Acoustics (J. Wolfe), "Note names, MIDI numbers and frequencies" — https://newt.phys.unsw.edu.au/jw/notes.html | curl 200（11:04:58；11:12:12 复查仍为 200），页面原文已存档 | "For a note that lies n semitones higher (or −n semitones lower), the frequency is then fn = 2^(n/12)*440 Hz."；"in German speaking countries, H is used instead of B, and B is used for Bb." | body.notation.p2 `{cite4}` ×2 | 【有依据】 |

## 推算与边界

- **“C4 ≈ 261.6 Hz”**：Wikipedia 频率表有直接对应值；用来源 4 的公式也能推出（n = −9，440 × 2^(−9/12) ≈ 261.63）。两条都支持。
- **“30 cents 略小于三分之一个半音”**：由来源 1 的“1 半音 = 100 cents”算出（30/100 = 0.3 < 1/3）。
- **30 cents 本身没有引用。** 文案明确写成 SingMatch 为这个测试自定的阈值（"a threshold SingMatch chose for this test"），不写成“行业标准”或“人耳可辨阈值”。check_i18n 已把相关说法列为禁用词。
- **曾考虑、没有采用的来源：**
  - Michigan Tech（pages.mtu.edu/~suits/notefreqs.html）：现已 404，只剩 web.archive 存档，不用。
  - Britannica 的 cent 词条（/art/cent-music）：404。
- **各语言的本地化说法没有写入文案**，例如日本 Yamaha 体系以 C3 为中央 C、西班牙语八度编号习惯等，因为没有可靠来源可以确认。日语、德语、西语文案只用科学音名记法，并标明“中央 C = C4”。
