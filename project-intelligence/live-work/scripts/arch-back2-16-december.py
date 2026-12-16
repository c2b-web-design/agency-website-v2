# THE BACK IMAGE FROM THE NEW BAY (16 December 2026; D-101). The tile's interior (inside the front image's cut-out, pulled in
# 9 px) at TRUE proportions x1.1297 (its painted size from HOME), its FOOT ON THE FLOOR (the tile's bottom row = the ground);
# one tile per bay = the bay's angle at 17.7 m: 772 x 1.18 = 911 px wide, 888 tall. FILL: behind the piers a plain-wall strip
# (tile x 230..539, reflected past its ends), flattened across its width, shaded from this bay's right painted edge to the next
# bay's left per row (x0.92 midway); above the capitals (row 547) the four clean courses 562..718 repeated; the vault between
# bays the painting MIRRORED across the vault's edge (interior pixels only, kept above row 540), symmetric about the tile's
# centre, darkened with distance; a 40-row hand-over vault -> wall. Lessons of the old bay's takes 1-13 built in.
import math, sys
import numpy as np
from PIL import Image, ImageFilter
TILE, FRONT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
src = np.asarray(Image.open(TILE).convert('RGB')).astype(np.float32); H0, W0 = src.shape[:2]
inter = 1 - np.asarray(Image.open(FRONT).convert('RGBA'))[:, :, 3].astype(np.float32) / 255
K = 23.52 / 20.82
TW, TH = int(round(W0 * 17.7 / 15)), H0                      # 911 x 888
CW, CH = int(round(TW / K)), int(round(TH / K))               # content space
Y0, DX = (H0 - 1) - (CH - 1), (CW - W0) / 2
SPRING, CX = 547.0, W0 / 2 - 0.5
lum = lambda a: a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
def sample(img, xs, ys):
    xs = np.clip(xs, 0, img.shape[1] - 1.001); ys = np.clip(ys, 0, img.shape[0] - 1.001)
    x0 = np.floor(xs).astype(int); y0 = np.floor(ys).astype(int); fx = xs - x0; fy = ys - y0
    if img.ndim == 3: fx = fx[..., None]; fy = fy[..., None]
    g = lambda a, b: img[b, a]
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
sx, sy = xx - DX, yy + Y0
content = sample(src, sx, sy)
er = Image.fromarray((inter * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(19))
inter_e = np.asarray(er).astype(np.float32) / 255
cm = sample(inter_e, sx, sy); cm[(sx < 0) | (sx > W0 - 1)] = 0
cm = np.asarray(Image.fromarray((cm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
# (1) the wall strip behind the piers
IL, IR = CX - (600 - CX) + DX, 600 + DX                      # the interior's edges in canvas x (the responds' inner faces)
FW = CW - (IR - IL)                                          # the fill's width across the join
s_al = np.clip(np.where(xx >= IR, (xx - IR) / FW, (xx + CW - IR) / FW), 0, 1)
col = s_al * FW                                              # 0..FW along the fill
P0, P1 = 230.0, 539.0
span = P1 - P0
colx = P0 + np.abs(((col / span) % 2) - 1) * -span + span    # reflected back and forth inside P0..P1
srow = np.where(sy >= SPRING, sy, 562 + np.mod(sy - 562, 156.0))
strip = sample(src, colx, np.minimum(srow, H0 - 1))
cp = lum(src[562:860, int(P0):int(P1) + 1]).mean(0); cp = np.convolve(np.pad(cp, 15, mode='edge'), np.ones(31) / 31, mode='valid')
strip = strip * (cp.mean() / np.maximum(cp, 1))[np.clip(np.round(colx - P0).astype(int), 0, len(cp) - 1)][..., None]
def edge(x0, x1):
    e = np.array([lum(src[y, x0:x1])[inter_e[y, x0:x1] > 0.99].mean() if (inter_e[y, x0:x1] > 0.99).sum() > 5 else np.nan for y in range(H0)])
    ok = ~np.isnan(e); e = np.interp(np.arange(H0), np.arange(H0)[ok], e[ok])
    return np.convolve(np.pad(e, 15, mode='edge'), np.ones(31) / 31, mode='valid')
eL, eR = edge(181, 206), edge(566, 591)
rowm = np.convolve(np.pad(lum(src[:, int(P0):int(P1) + 1]).mean(1), 15, mode='edge'), np.ones(31) / 31, mode='valid')
yr = np.clip(sy, SPRING, H0 - 1)
tgt = sample(eR[:, None].repeat(2, 1), np.zeros_like(sy), yr) * (1 - s_al) + sample(eL[:, None].repeat(2, 1), np.zeros_like(sy), yr) * s_al
have = sample(rowm[:, None].repeat(2, 1), np.zeros_like(sy), np.minimum(srow, H0 - 1))
wall = strip * (tgt / np.maximum(have, 1) * (1 - 0.08 * np.sin(np.pi * s_al)))[..., None]
hdark = np.where(sy >= SPRING, 1.0, 0.45 + 0.55 * np.clip((sy - Y0) / (SPRING - Y0), 0, 1))
wall = wall * hdark[..., None]
# (2) the vault between bays: mirrored across the vault's edge (radially from the axis at the capitals' height)
oy = SPRING
ang = np.arctan2(oy - sy, sx - CX)
bnd = np.zeros(361)
for k in range(361):
    a = math.radians(k / 2); r = 1.0
    while r < 600:
        x, y = CX + r * math.cos(a), oy - r * math.sin(a)
        if not (0 <= x < W0 and 0 <= y < H0) or inter[int(y), int(x)] < 0.5: break
        r += 1
    bnd[k] = r
rb = np.interp(np.clip(np.degrees(ang), 0, 180) * 2, np.arange(361), bnd)
rho = np.hypot(sx - CX, oy - sy); rm = np.maximum(2 * rb - rho, 0)
mx, my = CX + np.cos(ang) * rm, np.minimum(oy - np.sin(ang) * rm, 540.0)
den = sample(inter_e, mx, my)
mir = sample(src * inter_e[..., None], mx, my) / np.maximum(den, 1e-3)[..., None] * np.clip(np.exp(-(rho - rb) / 140.0), 0.3, 1)[..., None]
valid = np.asarray(Image.fromarray((np.clip((den - 0.5) / 0.4, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
upper = mir * valid[..., None] + wall * (1 - valid[..., None])
half = CW // 2; upper[:, CW - half:] = upper[:, :half][:, ::-1]
w_low = np.clip((sy - (SPRING - 20)) / 40.0, 0, 1)[..., None]
fill = upper * (1 - w_low) + wall * w_low
canvas = content * cm[..., None] + fill * (1 - cm[..., None])
tile = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)).resize((TW, TH), Image.LANCZOS)
tile.save(OUT, 'WEBP', quality=92, method=6)
two = Image.new('RGB', (TW * 2, TH)); two.paste(tile, (0, 0)); two.paste(tile, (TW, 0)); two.resize((TW, TH // 2)).save(OUT.replace('.webp', '-two.png'))
print('back tile', tile.size)
