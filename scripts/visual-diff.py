#!/usr/bin/env python3
"""Pixel diff of selftest/seo-audit-before vs selftest/seo-audit-after screenshots (needs Pillow).
Writes selftest/visual-diff/summary.json and *-diff.png (changed pixels in red) for any non-identical pair."""
import json, os
from PIL import Image, ImageChops
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B, A = (os.path.join(ROOT, "selftest", f"seo-audit-{x}") for x in ("before", "after"))
OUT = os.path.join(ROOT, "selftest", "visual-diff"); os.makedirs(OUT, exist_ok=True)
res = {}
for name in sorted(f for f in os.listdir(B) if f.endswith(".png")):
    b, a = Image.open(os.path.join(B, name)).convert("RGB"), Image.open(os.path.join(A, name)).convert("RGB")
    r = {"before_size": b.size, "after_size": a.size}
    w, h = max(b.width, a.width), max(b.height, a.height)
    bb, aa = Image.new("RGB", (w, h), "white"), Image.new("RGB", (w, h), "white")
    bb.paste(b); aa.paste(a)
    diff = ImageChops.difference(bb, aa).convert("L").point(lambda v: 255 if v > 0 else 0)
    box = diff.getbbox()
    r["changed_pixels"] = sum(1 for v in diff.get_flattened_data() if hasattr(diff, "get_flattened_data") else diff.getdata() if v)
    r["changed_bbox"] = box
    if box:
        vis = aa.copy(); vis.paste((255, 0, 0), mask=diff); vis.save(os.path.join(OUT, name.replace(".png", "-diff.png")))
    res[name] = r
json.dump(res, open(os.path.join(OUT, "summary.json"), "w"), indent=1)
for k, v in res.items(): print(k, v["before_size"], "->", v["after_size"], "changed", v["changed_pixels"], v["changed_bbox"])
