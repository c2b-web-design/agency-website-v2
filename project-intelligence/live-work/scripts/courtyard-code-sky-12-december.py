# THE CODE IN THE COURTYARD's SKY (12 December 2026; D-101). Carl, of the blobs' black (the night sky they mirror): "if we add
# and object in the sky, that would become distorted getting rid of most of the black" ... "Thats what i was thinking off - in
# code" ... (the code rain's glyphs) "Most fitting as thats fits into the story with our logo discombobulating" ... "keep them
# so they come out as the colour of the blobs arches and courtyard floor. The blobs must be seen as they are now, only with a
# little less black spaces. Also, accross the night sky, the columns and size can be played with given the medium".
#
# FROM the ORIGINAL (`Videos\C2B Films\03 The hero\00 References\Golden c2b Emblem in Illuminated Courtyard.png`, 1536 x 1024)
# cropped EXACTLY as the site's map was (rows 128-895: MEASURED by matching, mean error 2.1/255 = the JPEG), then the code
# painted into the SKY ONLY (rows above SKY_END, the roofline ~ row 210 of the crop), every other pixel the original's. The
# glyphs: the code rain's own (`components/code-rain-atlas.ts`: half-width katakana + 0-9 MIRRORED, c 2 b unmirrored, MS
# Gothic), in the ARCHES' LIGHT (sampled: ~(251, 208, 94)), as columns of varied size and length, each fading from its head;
# widened by 1/cos(elevation) (capped) so the sphere does not squash them; wrapped at the left/right edge (the map's seam).
# Painted ADDITIVELY over the sky (the dark between them stays the sky). A fixed seed: the same sky every run. Values are takes.
# argv: out.jpg [quality] — the SITE file at 92: 426 KB (the original map 415 KB; 95 was 805 KB, D-108)
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC = r"C:/Users/Carl Buckley/Videos/C2B Films/03 The hero/00 References/Golden c2b Emblem in Illuminated Courtyard.png"
OUT = sys.argv[1]
QUALITY = int(sys.argv[2]) if len(sys.argv) > 2 else 90
CROP_TOP, H, W = 128, 768, 1536
SKY_END = 205          # the last sky row (the roofline starts ~210)
TOP_FADE = 40          # glyphs fade out above this row (the pole: stretched past use)
COLUMNS = 64
SIZE = (13, 34)        # glyph height range (px of the map)
LENGTH = (3, 10)       # glyphs per column
LIGHT = np.array([251, 208, 94], float) / 255  # the arches' light
GAIN = (0.35, 0.8)     # a column's head brightness × the arches' light
GLOW = 0.45            # the soft halo's share (a lit glyph, not a stuck-on one)
random.seed(1212)

src = Image.open(SRC).convert("RGB").crop((0, CROP_TOP, W, CROP_TOP + H))
base = np.asarray(src).astype(float) / 255
font_path = r"C:/Windows/Fonts/msgothic.ttc"
kana = [chr(c) for c in range(0xFF66, 0xFF9D + 1)]
mirrored = kana + list("0123456789")
own = list("c2b")

def glyph_mask(ch, size, widen):
    font = ImageFont.truetype(font_path, size)
    box = font.getbbox(ch)
    w, h = max(1, box[2] - box[0] + 2), max(1, box[3] - box[1] + 2)
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).text((-box[0] + 1, -box[1] + 1), ch, fill=255, font=font)
    if ch in mirrored:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if widen != 1:
        im = im.resize((max(1, round(w * widen)), h), Image.LANCZOS)
    return np.asarray(im).astype(float) / 255

light = np.zeros((H, W))
for _ in range(COLUMNS):
    x = random.uniform(0, W)
    size = random.randint(*SIZE)
    n = random.randint(*LENGTH)
    head_y = random.uniform(TOP_FADE + size * n * 0.6, SKY_END - size * 0.6)
    gain = random.uniform(*GAIN)
    for k in range(n):
        y = head_y - k * size * 1.05
        if y < 0:
            break
        elev = 90 - (y / H) * 180
        widen = min(2.6, 1 / max(0.2, math.cos(math.radians(elev))))
        ch = random.choice(mirrored if random.random() < 0.92 else own)
        m = glyph_mask(ch, size, widen)
        a = gain * (1 - k / n) ** 1.3
        a *= min(1, max(0, (y - 8) / TOP_FADE))  # fading toward the pole
        gh, gw = m.shape
        y0 = int(round(y - gh / 2))
        for xs in (x, x - W, x + W):  # the seam: drawn wrapped
            x0 = int(round(xs - gw / 2))
            ys, ye = max(0, y0), min(SKY_END + 1, y0 + gh)
            xs0, xe = max(0, x0), min(W, x0 + gw)
            if ys >= ye or xs0 >= xe:
                continue
            light[ys:ye, xs0:xe] = np.maximum(light[ys:ye, xs0:xe], a * m[ys - y0:ye - y0, xs0 - x0:xe - x0])

# the halo blurred WRAPPED (the map's left and right edges are one place)
PAD = 32
wrapped = np.concatenate([light[:, -PAD:], light, light[:, :PAD]], axis=1)
halo = np.asarray(Image.fromarray((wrapped * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float)[:, PAD:-PAD] / 255
add = np.clip(light + GLOW * halo, 0, 1)
add[SKY_END + 1:] = 0  # nothing below the sky
out = np.clip(base + add[..., None] * LIGHT[None, None, :], 0, 1)
Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(OUT, quality=QUALITY, subsampling=0 if QUALITY >= 95 else 2)
changed = np.abs(out - base).max(axis=2) > 0
rows = np.where(changed.any(axis=1))[0]
print(f"written {OUT}; changed rows {rows.min()}-{rows.max()} (sky ends {SKY_END}); "
      f"seam: col 0 vs col {W-1} mean diff {np.abs(out[:, 0] - out[:, -1]).mean() * 255:.2f}/255 (source {np.abs(base[:, 0] - base[:, -1]).mean() * 255:.2f})")
