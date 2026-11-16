# Build copy v3 = copy v2 (read-only) + tools/v3_content.py. Writes en/ja/de/es.json + changes manifest.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from v3_content import CHANGES
V2 = os.path.join(os.path.dirname(OUT), "2026-11-14_210830_CST_singmatch-copy-v2")
L = ["en", "ja", "de", "es"]
v2 = {l: json.load(open(os.path.join(V2, f"{l}.json"), encoding="utf-8")) for l in L}
out = {l: dict(v2[l]) for l in L}
for k, vals in CHANGES.items():
    for l, v in zip(L, vals):
        if v is None:
            assert k in v2[l], (k, l); continue
        out[l][k] = v
for l in L:
    with open(os.path.join(OUT, f"{l}.json"), "w", encoding="utf-8") as f:
        json.dump(out[l], f, ensure_ascii=False, indent=2); f.write("\n")
new = [k for k in out["en"] if k not in v2["en"]]
chg = {l: [k for k in v2[l] if out[l][k] != v2[l][k]] for l in L}
print("keys v2", len(v2["en"]), "-> v3", len(out["en"]), "new", len(new))
print("changed existing per locale", {l: len(v) for l, v in chg.items()})
