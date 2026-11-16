# Keyword density on static home-page HTML (no JS) — what AITDK read (v3 dist en = 823 words here vs AITDK ~810).
# before-A = preview-v3 dist (copy v2; the page AITDK audited)   before-B = preview-v4 dist (copy v2 in v4 structure)
# after    = raw/sim-v4-render/*.html: copy v3 JSON built with preview-v4 code + raw/suggested-render-v4.patch (in /tmp, not in any project dir)
import json, os, re, html, unicodedata, collections
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE); AM = os.path.dirname(OUT)
P3 = os.path.join(AM, "2026-11-14_213126_CST_singmatch-preview-v3", "dist"); P4 = os.path.join(AM, "2026-11-16_110214_CST_singmatch-preview-v4", "dist")
L = ["en", "ja", "de", "es"]
def text_of(path):
    s = open(path, encoding="utf-8").read()
    title = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1))
    s = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S); s = re.sub(r"<head>.*?</head>", "", s, flags=re.S)
    return html.unescape(re.sub(r"<[^>]+>", "\n", s)), title
W = re.compile(r"[\w#♭'’]+(?:-[\w#♭'’]+)*")
def words(s): return [w.lower() for w in W.findall(s)]
def jchars(s): return sum(1 for c in s if unicodedata.category(c)[0] in "LN")
TERM = {"en": "voice tuner", "ja": "ボイスチューナー", "de": "stimmgerät für gesang", "es": "afinador de voz"}
REF = {"en": ["pitch", "note"], "ja": ["音程", "音名"], "de": ["stimmgerät", "ton", "tonhöhe"], "es": ["nota", "afinador", "voz"]}
STOP = set("the a an and or of to in on is it you your for with as at by be this that are from not no if so can its".split()) | set("der die das und du dein deine ist in im zu mit für von den dem ein eine nicht es auf wie oder".split()) | set("el la los las de del y o en un una tu te que se con para por no es al lo su".split())
def stats(l, path):
    text, title = text_of(path)
    if l == "ja":
        n = jchars(text); c = text.count(TERM[l])
        return {"total": n, "unit": "字符(字母/数字类)", "term": c, "density": round(c * len(TERM[l]) / n * 100, 2), "in_title": TERM[l] in title,
                "ref": {k: [text.count(k), round(text.count(k) * len(k) / n * 100, 2)] for k in REF[l]}}
    ws = words(text); n = len(ws); j = " ".join(ws); tw = len(TERM[l].split())
    c = len(re.findall(r"(?<![\w'’])" + re.escape(TERM[l]) + r"(?![\w'’])", j)); cnt = collections.Counter(ws)
    return {"total": n, "unit": "words", "term": c, "density": round(c * tw / n * 100, 2), "density_phrase_as_1": round(c / n * 100, 2), "in_title": TERM[l] in title.lower(),
            "ref": {k: [cnt[k], round(cnt[k] / n * 100, 2)] for k in REF[l]},
            "top_content": [[w, k, round(k / n * 100, 2)] for w, k in cnt.most_common(60) if w not in STOP][:3],
            "top_any": [[w, k, round(k / n * 100, 2)] for w, k in cnt.most_common(2)]}
res = []
for l in L:
    f = "index.html" if l == "en" else f"{l}/index.html"
    r = {"locale": l, "term": TERM[l], "before_v3dist": stats(l, os.path.join(P3, f)), "before_v4dist": stats(l, os.path.join(P4, f)), "after": stats(l, os.path.join(OUT, "raw", "sim-v4-render", f"{l}.html"))}
    res.append(r); print(json.dumps(r, ensure_ascii=False))
json.dump(res, open(os.path.join(OUT, "raw", "density.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
