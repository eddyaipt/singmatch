#!/usr/bin/env python3
"""v5: primary-query density on STATIC built HTML (no JS) of each locale home, v4 dist vs v5 dist. Report only.
Method (same as copy-v3 tools/density.py so numbers are comparable):
- visible text = <body> after removing <head>, <script>, <style>; tags → newlines; HTML entities unescaped (noscript text included).
- en/de/es: words = regex [\\w#♭'’]+(-[\\w#♭'’]+)*, lowercased; phrase hits counted on the space-joined word stream;
  density = hits × words-in-phrase ÷ total words (phrase-as-1-word density also given).
- ja: no word segmentation → characters: total = Unicode letter/number chars (categories L*, N*); density = hits × phrase length ÷ total.
- presence: phrase found in <title>, <h1>, and first paragraph (p.hero-sub), case-insensitive.
Usage: python3 scripts/density-v5.py <v4_dist> <v5_dist> <out.json>"""
import json, re, sys, html, unicodedata
V4, V5, OUT = sys.argv[1:4]
PH = {"en": ["voice tuner", "what note am i singing"], "ja": ["ボイスチューナー", "音程チェッカー"],
      "de": ["stimmgerät für gesang", "welchen ton singe ich"], "es": ["afinador de voz", "qué nota estoy cantando"]}
W = re.compile(r"[\w#♭'’]+(?:-[\w#♭'’]+)*")
def page(d, l): return open(f"{d}/index.html" if l == "en" else f"{d}/{l}/index.html", encoding="utf-8").read()
def strip(s): return html.unescape(re.sub(r"<[^>]+>", " ", s))
def stats(l, s):
    title = strip(re.search(r"<title>(.*?)</title>", s, re.S).group(1)).lower()
    h1 = strip(re.search(r"<h1>(.*?)</h1>", s, re.S).group(1)).lower()
    p1 = strip(re.search(r'<p class="hero-sub">(.*?)</p>', s, re.S).group(1)).lower()
    b = re.sub(r"<head>.*?</head>|<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    text = html.unescape(re.sub(r"<[^>]+>", "\n", b))
    r = {}
    if l == "ja":
        n = sum(1 for c in text if unicodedata.category(c)[0] in "LN")
        for p in PH[l]:
            c = text.count(p)
            r[p] = {"total": n, "unit": "chars(L/N)", "hits": c, "density_pct": round(c * len(p) / n * 100, 2), "in_title": p in title, "in_h1": p in h1, "in_first_p": p in p1}
    else:
        ws = [w.lower() for w in W.findall(text)]; n = len(ws); j = " ".join(ws)
        for p in PH[l]:
            pw = " ".join(w.lower() for w in W.findall(p))
            c = len(re.findall(r"(?<![\w'’])" + re.escape(pw) + r"(?![\w'’])", j))
            r[p] = {"total": n, "unit": "words", "hits": c, "density_pct": round(c * len(pw.split()) / n * 100, 2), "density_as_1_pct": round(c / n * 100, 2),
                    "in_title": pw in " ".join(W.findall(title)), "in_h1": pw in " ".join(W.findall(h1)), "in_first_p": pw in " ".join(W.findall(p1))}
    return r
res = {l: {"v4": stats(l, page(V4, l)), "v5": stats(l, page(V5, l))} for l in PH}
json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("| locale | phrase | unit | v4 total / hits / density | v5 total / hits / density | v5 as-1-word | title | H1 | first p | flag |")
print("|---|---|---|---|---|---|---|---|---|---|")
for l, v in res.items():
    for p in PH[l]:
        a, b = v["v4"][p], v["v5"][p]
        flag = []
        if b["density_pct"] > 3: flag.append(">3%")
        if not (b["in_title"] or b["in_h1"] or b["in_first_p"]): flag.append("absent title/H1/p1")
        print(f"| {l} | {p} | {b['unit']} | {a['total']} / {a['hits']} / {a['density_pct']}% | {b['total']} / {b['hits']} / {b['density_pct']}% | {b.get('density_as_1_pct','—')}{'%' if 'density_as_1_pct' in b else ''} | {'Y' if b['in_title'] else 'N'} | {'Y' if b['in_h1'] else 'N'} | {'Y' if b['in_first_p'] else 'N'} | {' '.join(flag) or '—'} |")
