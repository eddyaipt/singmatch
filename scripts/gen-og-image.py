#!/usr/bin/env python3
"""
Generate public/og-image.png (1200x630) for SingMatch — locally, no network.
Brand elements only: the waveform mark from public/favicon.svg (navy tile + amber wave), the
"SingMatch" wordmark and the existing English H1 (i18n-copy/en.json "page.h1"). Palette = v3 skin
(paper #f7f3ea, card #fffdf8, ink #16324f, ink-soft #4a6076, line #e3dccd, teal #2f7a78, amber #ffb86b).
Font: DejaVu Sans (Bitstream Vera / DejaVu free license), already on the build machine; rasterized
into the PNG, so the site loads no font. Run: python3 scripts/gen-og-image.py  (needs Pillow).
"""
import json, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, S = 1200, 630, 2  # draw at 2x, downsample for anti-aliasing
PAPER, CARD, INK, INK_SOFT, LINE, TEAL, AMBER = "#f7f3ea", "#fffdf8", "#16324f", "#4a6076", "#e3dccd", "#2f7a78", "#ffb86b"
FONT_DIR = "/usr/share/fonts/truetype/dejavu"
bold = lambda px: ImageFont.truetype(os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf"), px * S)
reg = lambda px: ImageFont.truetype(os.path.join(FONT_DIR, "DejaVuSans.ttf"), px * S)
h1 = json.load(open(os.path.join(ROOT, "i18n-copy", "en.json"), encoding="utf-8"))["page.h1"]

img = Image.new("RGB", (W * S, H * S), PAPER)
d = ImageDraw.Draw(img)
d.rounded_rectangle([56 * S, 56 * S, (W - 56) * S, (H - 56) * S], radius=28 * S, fill=CARD, outline=LINE, width=2 * S)

# waveform mark (favicon.svg: 32x32 tile rx 8, path M5 20 c4-9 7-9 11 0 s7 9 11 0, stroke 3)
mx, my, ms = 116, 132, 176
k = ms / 32
d.rounded_rectangle([mx * S, my * S, (mx + ms) * S, (my + ms) * S], radius=int(8 * k * S), fill=INK)
def bez(p0, p1, p2, p3, n=400):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e for a, b, c, e in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n + 1))]
pts = bez((5, 20), (9, 11), (12, 11), (16, 20)) + bez((16, 20), (20, 29), (23, 29), (27, 20))[1:]
pts = [((mx + x * k) * S, (my + y * k) * S) for x, y in pts]
sw = 3 * k * S
for x, y in pts:  # stamp round brushes along the densely sampled curve (smooth stroke, round caps)
    d.ellipse([x - sw / 2, y - sw / 2, x + sw / 2, y + sw / 2], fill=AMBER)

# wordmark
d.text(((mx + ms + 44) * S, (my + ms / 2) * S), "SingMatch", font=bold(108), fill=INK, anchor="lm")

# existing English H1, wrapped
f = reg(42)
words, lines, cur = h1.split(), [], ""
for w in words:
    test = (cur + " " + w).strip()
    if d.textlength(test, font=f) <= (W - 2 * 116) * S:
        cur = test
    else:
        lines.append(cur); cur = w
lines.append(cur)
y = 382
for ln in lines:
    d.text((116 * S, y * S), ln, font=f, fill=INK_SOFT)
    y += 58

# accent: teal in-tune band with amber pointer (echoes the cents meter)
by = H - 104
d.rounded_rectangle([116 * S, by * S, (W - 116) * S, (by + 10) * S], radius=5 * S, fill=LINE)
cx = W / 2
d.rounded_rectangle([(cx - 150) * S, by * S, (cx + 150) * S, (by + 10) * S], radius=5 * S, fill=TEAL)
d.polygon([((cx + 40 - 12) * S, (by - 20) * S), ((cx + 40 + 12) * S, (by - 20) * S), ((cx + 40) * S, (by - 2) * S)], fill=INK)

out = os.path.join(ROOT, "public", "og-image.png")
img.resize((W, H), Image.LANCZOS).save(out, "PNG", optimize=True)
print("wrote", out, Image.open(out).size)
