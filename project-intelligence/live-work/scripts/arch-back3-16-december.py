# THE BACK IMAGE's FILL, SECOND TAKE (16 December 2026, session 2; D-101). Replaces arch-back2's fill; the content (the painted
# interior inside the face's cut-out) and the canvas geometry are arch-back2's unchanged (TRUE proportions x1.1297, the foot on
# the floor, 911 x 888 out). THE FAULTS IT REMOVES: (a) the ghost arch outlines (the vault MIRRORED across its edge) and the
# striated band at the vault's edge; (b) the repeating vertical bands (the wall strip REFLECTED back and forth). NOTHING IS
# MIRRORED NOW. THE FILL = ALBEDO x LIGHT:
#   ALBEDO: real blocks cut from the painting's own wall (the tile's right half, x 400..592, between the joints found in each
#     course), each divided by the painting's smooth light where it was cut, laid at random in running bond course by course
#     (no joint within 14 px of the course below's), flipped half the time with its joint kept on the left.
#   (the blocks give brightness only: the colour at each pixel is the painting's colour at that brightness)
#   LIGHT: one lamp per bay fitted to the painting's wall (a point source h px from the wall: a + A(h^2/(h^2+r^2))^1.5 summed
#     over the bay and its neighbours) x the painting's own departure from that model, carried out past the content and eased
#     to 1 with distance; the tint follows the brightness as it does in the painting.
#   THE JOIN: in the courses beside the responds (tile rows >= 525) the content ends at its last joint (a hard cut on the joint,
#     the fill starts with a block there); above, the eroded cut-out blended as before.
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, binary_erosion, distance_transform_edt
from scipy.optimize import least_squares
TILE, FRONT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 7
rng = np.random.default_rng(SEED)
src = np.asarray(Image.open(TILE).convert('RGB')).astype(np.float32); H0, W0 = src.shape[:2]
inter = 1 - np.asarray(Image.open(FRONT).convert('RGBA'))[:, :, 3].astype(np.float32) / 255
K = 23.52 / 20.82
TW, TH = int(round(W0 * 17.7 / 15)), H0
CW, CH = int(round(TW / K)), int(round(TH / K))
Y0, DX = (H0 - 1) - (CH - 1), (CW - W0) / 2
DXi = int(round(DX))
CX = W0 / 2 - 0.5
lum = lambda a: a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
L = lum(src)
yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
sx, sy = xx - DX, yy + Y0
def sample(img, xs, ys):
    xs = np.clip(xs, 0, img.shape[1] - 1.001); ys = np.clip(ys, 0, img.shape[0] - 1.001)
    x0 = np.floor(xs).astype(int); y0 = np.floor(ys).astype(int); fx = xs - x0; fy = ys - y0
    if img.ndim == 3: fx = fx[..., None]; fy = fy[..., None]
    g = lambda a, b: img[b, a]
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
content = sample(src, sx, sy)
er = Image.fromarray((inter * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(19))
inter_e = np.asarray(er).astype(np.float32) / 255
cm = sample(inter_e, sx, sy); cm[(sx < 0) | (sx > W0 - 1)] = 0
cm = np.asarray(Image.fromarray((cm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
# --- the painting's smooth light (normalised over the interior) and the lamp model fitted to its wall
m = binary_erosion(inter > 0.5, iterations=12)
ty, tx = np.mgrid[0:H0, 0:W0]
Lc = gaussian_filter(L * m, 20) / np.maximum(gaussian_filter(m.astype(np.float32), 20), 1e-3)
def model(p, x, y):
    a, A, h, yl = p
    return a + sum(A * (h * h / (h * h + (x - CX - k * CW) ** 2 + (y - yl) ** 2)) ** 1.5 for k in (-2, -1, 0, 1, 2))
wallm = m & (ty > 560) | (m & (ty > 400) & (np.abs(tx - CX) < 120))
fit = least_squares(lambda p: model(p, tx[wallm][::7], ty[wallm][::7]) - Lc[wallm][::7], [40, 150, 200, 420],
                    bounds=([0, 0, 20, 200], [200, 400, 2000, 800])).x
print('lamp fit a A h yl', np.round(fit, 1))
# the tint as a function of brightness (per channel / luminance, binned over the interior)
bins = np.linspace(0, 255, 33); ch = np.zeros((32, 3)); idx = np.clip(np.digitize(L[m], bins) - 1, 0, 31)
for b in range(32):
    s = idx == b
    ch[b] = (src[m][s] / np.maximum(L[m][s, None], 1)).mean(0) if s.sum() > 50 else np.nan
ok = ~np.isnan(ch[:, 0]); mids = (bins[:-1] + bins[1:]) / 2
tint = lambda v: np.stack([np.interp(v, mids[ok], ch[ok, c]) for c in range(3)], -1)
# --- the light on the canvas: the model x the painting's departure from it, eased to 1 away from the content
Lm_c = model(fit, sx, sy)
Lc_c = sample(Lc, sx, sy)
inside = cm > 0.9
R = np.where(inside, Lc_c / np.maximum(Lm_c, 1), 0)
Rn = gaussian_filter(R * inside, 30, mode='wrap') / np.maximum(gaussian_filter(inside.astype(np.float32), 30, mode='wrap'), 1e-3)
dist = distance_transform_edt(~inside)
S = np.where(inside, R, 1 + (Rn - 1) * np.exp(-dist / 50.0))
Lfill = Lm_c * S
# --- the courses (tile rows) and their joints (column minima of the high-passed wall, x 400..592)
hp = L / np.maximum(gaussian_filter(L, 12), 1)
B = [344, 383, 419, 450, 486, 525, 562, 604, 637, 678, 718, 757, 793, 832, 887]
courses = []
for a, b in zip(B[:-1], B[1:]):
    p = hp[a + 4:b - 3, 400:598].mean(0)
    j = [400 + i for i in range(len(p)) if p[i] == p[max(0, i - 12):i + 13].min() and p[i] < 0.9]
    courses.append((a, b, [x for x in j if x < 592]))
# the block pool: [j-2, next-2) with its joint at the left; flipped: [j+2, next+2) mirrored (joint again at the left)
pool, base = [], []
for a, b, j in courses:
    ends = j + [592]
    for j1, j2 in zip(ends[:-1], ends[1:]):
        if j2 - j1 < 40: continue
        for flip in (False, True):
            x0, x1 = (j1 + 2, j2 + 2) if flip else (j1 - 2, j2 - 2)
            if x1 > 594: continue
            # pure wall only: under the painted wall's arch (a circle, centre (385.5, 552), radius 210: through the wall's top at
            # the axis, row 342, and its foot by the respond, (595, 535)), 6 px inside it
            cx_, cy_ = np.meshgrid(np.arange(x0, x1), np.arange(a, b))
            if ((cy_ < 552) & (np.hypot(cx_ - CX, cy_ - 552) > 204)).any(): continue
            blk = src[a:b, x0:x1] / np.maximum(Lc[a:b, x0:x1], 1)[..., None] / tint(Lc[a:b, x0:x1])
            if flip: blk = blk[:, ::-1]
            (base if a == 832 else pool).append((blk, float(Lc[a:b, x0:x1].mean())))
# each block's mean brought to its pool's median (+-4%): the painting's light is divided out only roughly, so blocks cut from
# its edges came out patchy
for pl_ in (pool, base):
    med = np.median([lum(q).mean() for q, _ in pl_])
    for i, (q, ls) in enumerate(pl_): pl_[i] = (q / lum(q).mean() * rng.uniform(0.96, 1.04), ls)
# THE PAINTING's TEXTURE FLATTENS AS IT BRIGHTENS (the local std of L / its smooth light over the wall, measured in 20-level bins
# of that light: 0.166 at 40 -> 0.014 at 220): a block cut in the dark and lit bright is rescaled to the contrast the painting
# has at its new light
r_ = L / np.maximum(Lc, 1); w_ = m & ((ty >= 552) | (np.hypot(tx - CX, ty - 552) < 200))
loc_ = np.sqrt(np.maximum(gaussian_filter(r_ * r_, 6) - gaussian_filter(r_, 6) ** 2, 0))
gl = [(lo + 10, float(loc_[w_ & (Lc >= lo) & (Lc < lo + 20)].mean())) for lo in range(40, 240, 20) if (w_ & (Lc >= lo) & (Lc < lo + 20)).sum() > 200]
gx, gy = np.array([q[0] for q in gl]), np.array([q[1] for q in gl])
tex = lambda v: np.interp(v, gx, gy)
print('blocks', len(pool), 'base blocks', len(base))
# fill courses in canvas rows: the tile's courses, and above them the same heights repeated upward
hs = [b - a for a, b in zip(B[:-1], B[1:])][:6]
top, extra = B[0], []
while top > Y0:
    h = hs[len(extra) % len(hs)]; extra.insert(0, (top - h, top, None)); top -= h
rows = extra + courses
alb = np.zeros((CH, CW, 3), np.float32); lsrc = np.ones((CH, CW), np.float32); keep_hard = np.zeros((CH, CW), np.float32); hard_rows = np.zeros(CH, bool)
prev_j = []
for a, b, j in rows:
    ya, yb = int(round(a - Y0)), int(round(b - Y0))
    ya_c, yb_c = max(ya, 0), min(yb, CH)
    if yb_c <= ya_c: continue
    h = yb - ya
    pl = base if a == 832 else pool
    # the course's start: beside the responds, the content's last joint; above, a random phase
    hard = j is not None and a >= 525 and len(j) > 0
    jR = max(j) if hard else None
    for tries in range(40):
        x = (jR - 2 + DX) if hard else rng.uniform(0, CW)
        start, joints, row = x, [], np.zeros((h, int(CW) + 400, 3), np.float32); lrow = np.ones((h, int(CW) + 400), np.float32)
        pos = 0
        while pos < CW:
            blk, ls = pl[rng.integers(len(pl))]
            bh = np.asarray(Image.fromarray(np.clip(blk / blk.max() * 255, 0, 255).astype(np.uint8)).resize((blk.shape[1], h), Image.BILINEAR)).astype(np.float32) / 255 * blk.max()
            w = bh.shape[1]
            row[:, pos:pos + w] = bh[:, :min(w, row.shape[1] - pos)]; lrow[:, pos:pos + w] = ls
            joints.append((start + pos) % CW); pos += w
        if all(min(abs(q - p), CW - abs(q - p)) > 14 for q in joints for p in prev_j): break
    prev_j = joints
    cols = (np.arange(CW) - int(round(start))) % CW
    alb[ya_c:yb_c] = row[ya_c - ya:yb_c - ya][:, cols]; lsrc[ya_c:yb_c] = lrow[ya_c - ya:yb_c - ya][:, cols]
    if hard:
        jL = 2 * CX - jR
        x0c, x1c = jL - 3 + DX, jR - 2 + DX
        keep_hard[ya_c:yb_c] = ((xx[ya_c:yb_c] >= x0c) & (xx[ya_c:yb_c] < x1c)).astype(np.float32)
        hard_rows[ya_c:yb_c] = True
al = lum(alb); k = np.clip(tex(Lfill) / tex(lsrc), 0.1, 1.5)
# the blocks give BRIGHTNESS only; the colour is the painting's colour at each pixel's own brightness (a block's own cast, e.g.
# a top edge clipped near the lamp, turned lilac when relit lower)
Lout = (1 + (al - 1) * k) * Lfill
fill = Lout[..., None] * tint(Lout)
keep = np.where(hard_rows[:, None], keep_hard, cm)
canvas = content * keep[..., None] + fill * (1 - keep[..., None])
tile = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)).resize((TW, TH), Image.LANCZOS)
tile.save(OUT, 'WEBP', quality=92, method=6)
three = Image.new('RGB', (TW * 3, TH))
for k in range(3): three.paste(tile, (TW * k, 0))
three.save(OUT.replace('.webp', '-three.png'))
print('back tile', tile.size)
