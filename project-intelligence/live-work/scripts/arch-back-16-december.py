# THE BACK IMAGE (16 December 2026; D-101; structural note v2.2): the bay's interior on the BACK strip (R + 2.7 m), its FOOT ON

# THE FLOOR (row 841 = the bottom), the painted interior at x1.13 (its painted size from HOME: 23.52 / 20.82), one tile per

# bay = the bay's angle at 17.7 m = 6.372 m = 964 x 908 px (6 m tall, the front's 6.608 mm/px). Built in "content space"

# (the painting 1:1): the tile 853 x 803.5 px, source rows 37.5..841, source x + 18 (the interior x 104..713 centred).

# FILL outside the interior (the front image's cut-out, the INNER edge): (1) BEHIND THE PIERS, rows below the springing: one

# plain-wall strip 244 px wide cut from the painting's own courses (source x 240..484, rows aligned; courses every 54.5 px),

# its halves at the tile's two edges so neighbouring tiles join; per-row brightness matched to the painted interior's edge,

# dipping x0.8 midway between two bays' lamps; (2) ABOVE (outside the arch's circle): the painting MIRRORED across the circle

# (centre 409, 488; R 315.1), darkened with distance from it. Seams feathered.

import math, sys

from PIL import Image, ImageFilter

import numpy as np

SRC, FRONT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]

src = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)

fa = np.asarray(Image.open(FRONT).convert('RGBA'))[:, :, 3].astype(np.float32) / 255

H0, W0 = src.shape[:2]

interior = 1 - fa; interior[842:, :] = 0  # the painted floor band dropped: the wall's foot is row 841

K = 23.52 / 20.82
# ⛔ TAKE 7 (Carl, of take 6 in the scene beside the painting: *"Apart from where the floor meets arch, this is wgere rge major
# difference is"* — the vault inside the crown): the painting's interior implies an eye ~3.9 m high, so with its foot on the
# floor everything inside dropped ~0.35 m from HOME and the fill above the vault showed under the crown. The VERTICAL scale
# chosen so that from HOME (eye 0.88 m, the face 20.82 m, the back wall 23.52 m) the painted inner crown (4.857 m up the face)
# lands where painted, the foot (0.443 m painted) on the floor: KY = (0.88 + (4.857 − 0.88) × 23.52/20.82) / (4.857 − 0.443)
# = 1.2171 — the stones ×1.077 taller than wide. ⚰️ Take 6: KY = K (1.1297)
KY = 1.2171

CW, Y0, DX = 853, 842 - 908 / KY, 18   # Y0 ≈ 96: the source rows that fill the tile's height at KY

CH = int(round(842 - Y0))  # 746 rows: source ~96..841 (take 6: 804, from 37.5)

CX, CY, R = 409.0, 488.0, 315.1

def sample(img, xs, ys):

    xs = np.clip(xs, 0, W0 - 1.001); ys = np.clip(ys, 0, H0 - 1.001)

    x0 = np.floor(xs).astype(int); y0 = np.floor(ys).astype(int); fx = xs - x0; fy = ys - y0

    def g(a, b): return img[b, a]

    if img.ndim == 3: fx = fx[..., None]; fy = fy[..., None]

    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy

yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)

sx = xx - DX; sy = yy + Y0                      # source coordinates of each canvas pixel

content = sample(src, sx, sy); cmask = sample(interior, sx, sy)

cmask[(sx < 0) | (sx > W0 - 1)] = 0

lum = lambda a: a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11

# (1) the behind-the-pier strip: canvas columns 0..121 take strip columns 122..243, 731..852 take strip 0..121

SW = 244

col = np.where(xx < CW / 2, xx + (SW - 122), xx - (CW - 122))          # strip column

srow = np.where(sy >= 448, sy, 448 + np.mod(sy - 448, 109.0))  # above 448: the two clean upper courses repeated (take 5 used the grimy low ones)          # rows below 448 as painted, above: the courses repeated

strip = sample(src, 240 + np.clip(np.abs(col), 0, 344),  # before its start: reflected (take 11: clipped at 0 -> smears on the left)
                np.minimum(srow, 841))  # past the strip's 244 px: the plain wall runs on to x 584 (take 9-10: clipped at 243 -> one column repeated, smears where take 9 exposed it)

# per-row brightness of the painted interior's edges (source x 106..130 and 688..711, interior only)

edge_l = np.zeros(H0); 

for y in range(H0):

    m = np.concatenate([interior[y, 106:131], interior[y, 688:712]]) > 0.99

    v = np.concatenate([lum(src[y, 106:131]), lum(src[y, 688:712])])

    edge_l[y] = v[m].mean() if m.sum() > 5 else np.nan

edge_l[396:472] = np.nan  # the capitals' rows: the interior's edge there is a shadowed corner beside them (take 3's dark ledge) -> interpolated
ok = ~np.isnan(edge_l); edge_l = np.interp(np.arange(H0), np.arange(H0)[ok], edge_l[ok])

strip_row = np.array([lum(src[min(int(r), 841), 240:484]).mean() for r in range(H0)])

# the gain: the painted edge's brightness at THIS height over the strip's brightness at the row it was COPIED from (take 4:
# matched against its own height while copied from the darker low courses -> a dark block behind each pier)
# ⛔ TAKE 13 (Carl, of take 12: "the dark brick is the shape of the column"): the fill was ~25% darker than the painted wall
# beside it on one side (measured 60 vs 80-89) — the strip's SOURCE columns carry the painting's own light (dark by the left
# pilaster, bright under the lamp) and take 12 matched brightness per ROW only. Now: (a) the strip FLATTENED across its width
# (each source column divided by its own mean); (b) the target shaded ACROSS the fill from the right-hand painted edge's
# brightness (this bay) to the left-hand one's (the next bay), per row, the two edges read just inside the eroded outline;
# (c) a mild dip midway between the two bays' lamps (x0.92). The lamps hang behind the face: no pier shadow on the back wall
def edge_profile(x0, x1):
    e = np.zeros(H0)
    for y in range(H0):
        m = interior[y, x0:x1] > 0.99
        v = lum(src[y, x0:x1])
        e[y] = v[m].mean() if m.sum() > 5 else np.nan
    e[396:472] = np.nan
    ok = ~np.isnan(e)
    e = np.interp(np.arange(H0), np.arange(H0)[ok], e[ok])
    return np.convolve(np.pad(e, 15, mode='edge'), np.ones(31) / 31, mode='valid')
eL, eR = edge_profile(115, 141), edge_profile(677, 703)
colprof = lum(src[448:776, 230:585]).mean(0)
colprof = np.convolve(np.pad(colprof, 15, mode='edge'), np.ones(31) / 31, mode='valid')
flat = colprof.mean() / np.maximum(colprof, 1)                   # per source column (x 230..584)
strip = strip * flat[np.clip(np.round(np.abs(col) + 10).astype(int), 0, len(flat) - 1)][..., None]
strip_s = np.convolve(np.pad(strip_row, 15, mode='edge'), np.ones(31) / 31, mode='valid') * 1.0
# along the fill: 0 at this bay's right painted edge (canvas x 731), 1 at the next bay's left one (x 122 of the next tile)
s_al = np.where(xx >= CW / 2, (xx - 731) / 244.0, (xx + (CW - 731)) / 244.0)
s_al = np.clip(s_al, 0, 1)
yrow = np.clip(sy, 409, 841)
tR = sample(eR[:, None].repeat(2, 1), np.zeros_like(sy), yrow); tL = sample(eL[:, None].repeat(2, 1), np.zeros_like(sy), yrow)
tgt = tR * (1 - s_al) + tL * s_al
have = sample((strip_s * 1.0)[:, None].repeat(2, 1), np.zeros_like(sy), np.minimum(srow, 841))
gain = tgt / np.maximum(have, 1)
dip = 1 - 0.08 * np.sin(np.pi * s_al)
sidefill = strip * (gain * dip)[..., None]

# (2) above: the painting mirrored across the circle, darkened with distance — ONLY inside the arch's span and only where the

# mirrored point lands on painted interior (take 1 reached the capitals and the face: a dark ledge, black spikes)

dx, dy = sx - CX, sy - CY; rho = np.maximum(np.hypot(dx, dy), 1e-3)

rm = np.maximum(2 * R - rho, 0)

mx, my = CX + dx / rho * rm, CY + dy / rho * rm
# ⛔ TAKE 8 (Carl, of take 7 behind a capital: "here especially" — a stepped, notched wall edge and a broken vault): the
# mirrored point kept IN THE VAULT, above the springing (y ≤ 395), so it never lands on the
# capitals (take 7's notches: there it fell back to wall courses in block shapes)
my = np.minimum(my, 395.0)  # (take 9 also clamped x to the shafts: one column sampled over and over — horizontal smears; removed)

# premultiplied by the interior: the face (ring, capitals) can never contribute (take 3-4's dark block between the bays)
den = sample(interior, mx, my)
mirror = (sample(src * interior[..., None], mx, my) / np.maximum(den, 1e-3)[..., None]) * np.clip(np.exp(-(rho - R) / 140.0), 0.3, 1)[..., None]

valid = np.clip((den - 0.5) / 0.4, 0, 1)
valid = np.asarray(Image.fromarray((valid * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
# take 3: the mirror wherever it lands on painted interior (take 1's vaulted look), the darkened strip only where it would
# reach the face; the strip darkened with height above the springing (x0.45 at the top)
hdark = np.where(sy >= 409, 1.0, 0.45 + 0.55 * np.clip((sy - Y0) / (409 - Y0), 0, 1))
stripfill = sidefill * hdark[..., None]
upper = mirror * valid[..., None] + stripfill * (1 - valid[..., None])
# SYMMETRIC about the tile's centre above the springing: the right half the left half mirrored, so a tile's last column equals
# its first and neighbouring tiles meet (the strip below the springing joins them by construction)
half = CW // 2
upper[:, CW - half:] = upper[:, :half][:, ::-1]
w_low = np.clip((sy - 389) / 40.0, 0, 1)[..., None]     # 0 above 389 (the vault), 1 below 429 (the wall): one smooth hand-over (take 7: 24 rows)
fill = upper * (1 - w_low) + sidefill * w_low
# the painted interior over the fill, its edge feathered 3 px (outward only: the painted pixels never change)

# ⛔ TAKE 9: the painted interior pulled in 9 px from the face's outline (take 8: the shadowed corners beside the capitals kept the
# capitals' stepped outline as ghost stubs on the back wall, and a dark sliver along the vault's edge); the fill takes over there
cm0 = Image.fromarray((np.clip(cmask, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(19))
cmask = np.asarray(cm0).astype(np.float32) / 255
cm = Image.fromarray((np.clip(cmask, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
cm = np.asarray(cm).astype(np.float32) / 255  # take 9: feathered both ways (the painted pixels at the eroded edge blend into the fill)
canvas = content * cm[..., None] + fill * (1 - cm[..., None])

img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))

tile = img.resize((964, 908), Image.LANCZOS)

tile.save(OUT, 'WEBP', quality=92, method=6)

strip3 = Image.new('RGB', (964 * 3, 908)); [strip3.paste(tile, (i * 964, 0)) for i in range(3)]

strip3.resize((964 * 3 // 2, 454)).save(OUT.replace('.webp', '-3tiles.png'))

print('tile', tile.size, '| content scale', round(K, 4))

