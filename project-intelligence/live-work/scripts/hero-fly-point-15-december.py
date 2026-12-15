# The point flown through, from `hero-fly-point-15-december.mjs`'s mask (15 December 2026; D-101). Score per stroke cell:
# its distance to the stroke's edge (how deep inside) minus LAMBDA x its distance to the logo's box centre; the best cell's
# local XY is the point. Also writes the mask as a PNG with the point marked, to look at. argv: out dir.
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

OUT = sys.argv[1]
LAMBDA = 0.35
r = json.load(open(f"{OUT}/fly-point.json"))
W, H = r["W"], r["H"]
m = np.array(r["grid"], dtype=bool).reshape(H, W)
m = ndimage.binary_closing(m, iterations=2)  # seal hairline gaps between triangles
depth = ndimage.distance_transform_edt(m)
yy, xx = np.mgrid[0:H, 0:W]
dist_c = np.hypot(xx - W / 2, yy - H / 2)
score = np.where(m, depth - LAMBDA * dist_c, -1e9)
y, x = np.unravel_index(np.argmax(score), score.shape)
mn, mx = r["min"], r["max"]
lx = mn[0] + (x + 0.5) / W * (mx[0] - mn[0])
ly = mn[1] + (y + 0.5) / H * (mx[1] - mn[1])
print(f"point: cell ({x}, {y}) of {W} x {H}; stroke half-width {depth[y, x]:.1f} cells = {depth[y, x] / W * (mx[0] - mn[0]):.2f} local units;"
      f" {dist_c[y, x]:.1f} cells from the centre; LOCAL ({lx:.3f}, {ly:.3f}, {mx[2]:.3f})")
img = Image.fromarray((np.flipud(m) * 255).astype(np.uint8)).convert("RGB")
d = ImageDraw.Draw(img)
fy = H - 1 - y
d.ellipse([x - 4, fy - 4, x + 4, fy + 4], outline=(255, 0, 0), width=2)
d.line([W / 2 - 6, H / 2, W / 2 + 6, H / 2], fill=(0, 160, 255)); d.line([W / 2, H / 2 - 6, W / 2, H / 2 + 6], fill=(0, 160, 255))
img.save(f"{OUT}/fly-point.png")
