# THE FRONT IMAGE FROM THE NEW BAY (16 December 2026; D-101; Carl: "put it in"). The symmetric tile
# (`arch-bay2-tile-16-december.py`, 772 x 888) with each opening cut on its INNER edge (structural note v2.2 §8f): the
# responds (the engaged columns the inner arch springs from) and the arch's soffit stay on the face. MEASURED on the tile:
# the bright vault's edge a CIRCLE, centre (385.5, 526), radius 248.1 px (74/74 inward scans within 2.2 px), the crown y 278;
# the responds' inner faces x 600 / 171 (mirrored), their capitals projecting to x 586 / 185 over rows 536..590. Drawn at 4x
# and reduced (a soft edge for alpha-to-coverage). Its alpha is also the bay lights' stone mask. argv: tile, out webp, overlay.
import math, sys
from PIL import Image, ImageDraw, ImageChops
SRC, OUT, OVER = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(SRC).convert('RGB'); W, H = im.size
# ⛔ TAKE 2: the INNER edge is where the smooth, bright VAULT WEB meets the arch's textured, lit SOFFIT — a soft edge the
# brightness scans could not hold (take 1's circle, centre (385.5, 526) r 248.1, followed the soffit's OUTER edge against the
# dark ring: the whole soffit would have gone to the back wall). Read off the tile at 2x by eye (±5 px), joined by a
# Catmull-Rom curve: the crown (385.5, 286) → the respond's capital (595, 547); the capital projecting to x 587.5 (rows
# 547..592), the respond's inner face x 600 below. The left side mirrored.
CX = 385.5
EDGE = [(385.5, 286.0), (440.0, 302.0), (490.0, 328.0), (530.0, 370.0), (560.0, 420.0), (580.0, 470.0), (592.0, 520.0), (595.0, 547.0)]
CAPR, CAP1, JR = 587.5, 592.0, 600.0
def catmull(pts, n=24):
    P = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    return out + [pts[-1]]
right = catmull(EDGE) + [(CAPR, 547.0), (CAPR, CAP1), (JR, CAP1), (JR, H + 1)]
left = [(2 * CX - x, y) for x, y in reversed(right)]
poly = right + left
S = 4
m = Image.new('L', (W * S, H * S), 0)
ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in poly], fill=255)
m = m.resize((W, H), Image.LANCZOS)
alpha = Image.eval(m, lambda v: 255 - v)
out = im.convert('RGBA'); out.putalpha(alpha)
out.save(OUT, 'WEBP', quality=92, alpha_quality=100, method=6, exact=True)
ov = im.copy(); ImageDraw.Draw(ov).line(poly + [poly[0]], fill=(0, 255, 255), width=1); ov.save(OVER)
print('front', out.size, '| crown y', EDGE[0][1], '| the capital at y', EDGE[-1][1])
