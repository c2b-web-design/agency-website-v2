# THE FRONT IMAGE (16 December 2026; D-101; structural note v2.2 §8f): arch-bay.webp with the opening cut on its INNER edge
# (the painted soffit band and the piers' painted base returns stay on the face). The outline MEASURED on the painting:
# the arch a circle, centre (409, 488), radius 315.1 px (69/71 inward scans within 1.3 px); the shafts x 104 / 713; the
# capitals, the base moulding and the bases read row by row (left; the right mirrored about x 408.5, checked: 713, 692, 700).
# Drawn at 4x and reduced: a 1-px soft edge for alpha-to-coverage. Its alpha is ALSO the stone mask for the bay lights.
import math, sys
from PIL import Image, ImageDraw
SRC, OUT, OVER = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(SRC).convert('RGBA'); W, H = im.size
CX, CY, R = 409.0, 488.0, 315.1
LEFT = [(409, 104), (413.5, 104), (413.5, 125), (438.5, 125), (438.5, 117), (456, 116), (461, 110), (465, 104),
        (795.5, 104), (795.5, 107), (812.5, 107), (812.5, 117), (H, 117)]
def xl(y):
    for (y0, x0), (y1, x1) in zip(LEFT, LEFT[1:]):
        if y0 <= y <= y1: return x0 if y1 == y0 else x0 + (x1 - x0) * (y - y0) / (y1 - y0)
    return 104
# the outline polygon: the arch from the left springing over the crown to the right, down the right side, back up the left
ys = 409.0
a0 = math.atan2(CY - ys, CX - 104)  # the angle where the circle meets the left shaft
poly = []
N = 400
for i in range(N + 1):
    a = a0 + (math.pi - 2 * a0) * i / N
    poly.append((CX - R * math.cos(a), CY - R * math.sin(a)))
right = [(W - xl(y) - 0, y) for y in [p[0] for p in LEFT]]
right = [(817 - x, y) for (y, x) in LEFT]
poly += right
poly += [(x, y) for (y, x) in reversed(LEFT)]
S4 = 4
m = Image.new('L', (W * S4, H * S4), 0)
ImageDraw.Draw(m).polygon([(x * S4, y * S4) for x, y in poly], fill=255)
m = m.resize((W, H), Image.LANCZOS)
a = im.getchannel('A')
inv = Image.eval(m, lambda v: 255 - v)
from PIL import ImageChops
alpha = ImageChops.multiply(a, inv)
out = im.copy(); out.putalpha(alpha)
out.save(OUT, 'WEBP', lossless=True, quality=100)
# the check: the outline drawn over the painting
ov = im.convert('RGB'); d = ImageDraw.Draw(ov)
d.line(poly + [poly[0]], fill=(0, 255, 255), width=1)
ov.save(OVER)
print('crown (inner) y', round(CY - R, 1), '| springing y', ys, '| opening at the shafts', 104, 713, '| alpha 0 px:', sum(1 for v in alpha.getdata() if v == 0))
