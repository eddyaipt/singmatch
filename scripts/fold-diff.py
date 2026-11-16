#!/usr/bin/env python3
"""v5: pixel diff of first-screen screenshots, v4 baseline vs v5 (needs Pillow).
Usage: python3 scripts/fold-diff.py <before_dir> <after_dir> <out_dir>. Writes summary.json and *-diff.png (changed pixels red)."""
import json, os, sys
from PIL import Image, ImageChops
B, A, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
res = {}
for name in sorted(f for f in os.listdir(B) if f.endswith(".png")):
    b, a = Image.open(os.path.join(B, name)).convert("RGB"), Image.open(os.path.join(A, name)).convert("RGB")
    w, h = max(b.width, a.width), max(b.height, a.height)
    bb, aa = Image.new("RGB", (w, h), "white"), Image.new("RGB", (w, h), "white")
    bb.paste(b); aa.paste(a)
    diff = ImageChops.difference(bb, aa).convert("L").point(lambda v: 255 if v > 0 else 0)
    box = diff.getbbox()
    changed = diff.histogram()[255]
    r = {"size": [w, h], "changed_pixels": changed, "changed_pct": round(100 * changed / (w * h), 3), "changed_bbox": box}
    if box:
        red = aa.copy(); red.paste((220, 0, 0), mask=diff); red.save(os.path.join(OUT, name.replace(".png", "-diff.png")))
    res[name] = r
    print(name, json.dumps(r))
json.dump(res, open(os.path.join(OUT, "summary.json"), "w"), indent=1)
