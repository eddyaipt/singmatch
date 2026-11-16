# check_i18n.py — copy-v3 version (all copy-v2 checks kept; v3 additions marked [v3]).
# Previous header: copy-v2 version. Base: preview i18n-copy/tools/check_i18n.py (all original checks kept).
# Added: case-insensitive placeholders; wider banned list; EN-ONLY fallback equality; no [TODO; no Han
# characters in en/de/es; key-status.csv coverage; note-name array shapes incl. German H/B rule.
import json, re, unicodedata, os, csv
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
L = ["en", "ja", "de", "es"]; d = {l: json.load(open(f"{l}.json", encoding="utf-8")) for l in L}
base = set(d["en"]); errs = []
for l in L: print(l, len(d[l]), "keyset==en:", set(d[l]) == base)
if not all(set(d[l]) == base for l in L): errs.append("key sets differ")
ph = lambda s: sorted(re.findall(r"\{[A-Za-z0-9]+\}", s))  # [v3] digits allowed for {citeN}
bad = [(l, k) for l in L for k in base if ph(d[l][k]) != ph(d["en"][k])]
print("placeholder mismatches:", bad); errs += ["placeholder mismatch"] if bad else []
ban = ["no ads", "ad-free", "ad free", "広告なし", "広告ゼロ", "werbefrei", "ohne werbung", "keine werbung",
       "sin anuncios", "sin publicidad",
       # v2 additions: any advertising mention is treated as a no-ads risk in public copy
       "advertis", "広告", "werbung", "anuncio", "publicidad",
       # [v3] 30 cents is SingMatch's own design threshold: never call it a standard / perception limit
       "industry standard", "industry-standard", "業界標準", "industriestandard", "estándar de la industria", "estándar del sector",
       "hörschwelle", "人間の耳で", "human ear can", "audible threshold"]
hits = [(l, k, b) for l in L for k, v in d[l].items() for b in ban if b in v.lower()]
print("banned hits:", hits); errs += ["banned phrase"] if hits else []
t = [d[l]["meta.title"].endswith("| SingMatch") for l in L]; print("SingMatch brand in titles:", t)
if not all(t): errs.append("title brand")
todo = [(l, k) for l in L for k, v in d[l].items() if "[TODO" in v]; print("TODO markers:", todo)
errs += ["TODO marker"] if todo else []
han = [(l, k) for l in ["en", "de", "es"] for k, v in d[l].items() if any("\u4e00" <= c <= "\u9fff" for c in v)]
print("Han chars in en/de/es:", han); errs += ["Han in non-ja"] if han else []
if os.path.exists("key-status.csv"):
    rows = list(csv.DictReader(open("key-status.csv", encoding="utf-8")))
    ks = {r["key"] for r in rows}
    print("key-status rows:", len(rows), "covers all keys:", ks == base)
    if ks != base or len(rows) != len(base): errs.append("key-status coverage")
    enonly = [r["key"] for r in rows if "EN-ONLY" in r["flags"]]
    diff = [(l, k) for k in enonly for l in L if d[l][k] != d["en"][k]]
    print("EN-ONLY keys:", len(enonly), "fallback mismatches:", diff); errs += ["EN-ONLY mismatch"] if diff else []
    gated = [r["key"] for r in rows if "GATE-NET" in r["flags"] or "GATE-K1" in r["flags"]]
    print("gated (GATE-NET/GATE-K1) keys:", len(gated))
for l in L:
    a = d[l]["notes.letterNames"].split(","); b = d[l]["notes.fixedDoNames"].split(",")
    s = d[l].get("notes.letterSharpNames", "C#,D#,F#,G#,A#").split(",")
    ok = len(a) == 7 and len(b) == 7 and len(s) == 5
    if l == "de":
        # v7: 阁主 approved Cis system for German letter-mode black-key display names.
        ok = ok and a[6] == "H" and s == ["Cis", "Dis", "Fis", "Gis", "Ais"]
    else:
        ok = ok and s == ["C#", "D#", "F#", "G#", "A#"]
    print(l, "note arrays ok:", ok); errs += [f"note arrays {l}"] if not ok else []

# ---------------- [v3] citations, lists, gated keys unchanged vs copy v2 ----------------
cites = sorted({int(m) for k, v in d["en"].items() for m in re.findall(r"\{cite(\d+)\}", v)})
srcs = sorted({int(k.split(".")[1]) for k in base if re.fullmatch(r"cite\.\d+\.(label|url)", k)})
print("[v3] cite placeholders used:", cites, "source entries:", srcs)
if cites != srcs: errs.append("cite placeholders vs cite.N entries mismatch")
for n in srcs:
    for f in ("label", "url"):
        k = f"cite.{n}.{f}"
        if k not in base: errs.append(f"missing {k}"); continue
        if len({d[l][k] for l in L}) != 1: errs.append(f"{k} differs across locales")
    if not d["en"].get(f"cite.{n}.url", "").startswith("https://"): errs.append(f"cite.{n}.url not https")
if not (2 <= len(srcs) <= 4): errs.append("need 2-4 sources")
# Python port of preview-v4 render.ts splitNumberedSteps / splitSentences (list rendering from markers)
def split_steps(x):
    pos, frm = [], 0
    for n in range(1, 21):
        m = re.compile(r"(^|[\s。：:．])(%d\.\s*)" % n).search(x, frm)
        if not m: break
        at = m.start() + len(m.group(1)); pos.append((at, len(m.group(2)))); frm = at + len(m.group(2))
    if len(pos) < 2: return None
    steps = [x[p + ln:(pos[i + 1][0] if i + 1 < len(pos) else len(x))].strip() for i, (p, ln) in enumerate(pos)]
    return steps if all(steps) else None
def split_sent(x):
    parts = re.findall(r"[^.!?。！？]+(?:[.!?。！？]+[\"”»“」]?|$)\s*", x)
    return parts if "".join(parts) == x else [x]
NUMBERED = {"body.howTo.p1": 3, "body.scoring.p1": 3, "body.notation.p1": 2, "allowMicSteps": 3}
badn = [(l, k, None if split_steps(d[l][k]) is None else len(split_steps(d[l][k]))) for l in L for k, n in NUMBERED.items() if (split_steps(d[l][k]) or []).__len__() != n]
tips = {l: len(split_sent(d[l]["body.tips.p1"])) for l in L}
print("[v3] numbered-list keys (expected item counts)", NUMBERED, "mismatches:", badn, "| tips sentences per locale:", tips)
if badn or any(v != 4 for v in tips.values()): errs.append("list markers / tips sentences")
GATED = ["chip.noUpload", "body.h2.privacy", "glance.inputValue", "faqGated.f1.q", "faqGated.f1.a", "bodyGated.privacy.p1", "faqGated.f4.q", "faqGated.f4.a", "bodyGated.scoring.rule"]
v2dir = os.path.join("..", "2026-11-14_210830_CST_singmatch-copy-v2")
if os.path.isdir(v2dir):
    v2 = {l: json.load(open(os.path.join(v2dir, f"{l}.json"), encoding="utf-8")) for l in L}
    gch = [(l, k) for l in L for k in GATED if d[l].get(k) != v2[l].get(k)]
    fixed = [(l, k) for l in L for k in ("glance.testValue", "glance.priceValue", "meta.description") if d[l][k] != v2[l][k]]
    print("[v3] gated keys present:", all(k in base for k in GATED), "changed vs v2:", gch, "| Free/30-cent keys changed vs v2:", fixed)
    if gch or fixed or not all(k in base for k in GATED): errs.append("gated or Free/30-cent key changed")

def w(s): return sum(2 if unicodedata.east_asian_width(c) in "FW" else 1 for c in s)
for l in L:
    for k in ["meta.title", "meta.description", "page.h1"]:
        s = d[l][k]; print(l, k, "chars=%d" % len(s), "fullwidth-equiv=%.1f" % (w(s) / 2) if l == "ja" else "")
assert not errs, errs
print("ALL CHECKS PASSED")
