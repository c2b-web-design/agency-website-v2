# The OUTLINE score for `hero-outline-visible-15-december.mjs` (15 December 2026; D-101). Per sample: the logo's silhouette S
# (alone differs from empty by > TOL); its BOUNDARY band (S's edge, +-BAND px) and a RING just outside it (BAND..3*BAND px out,
# not in S); the gradient magnitude of `full`'s luminance. OUTLINE = mean gradient on the boundary band / mean in the ring,
# both restricted to CLOTH pixels (full differs from empty there: something is drawn; and the logo itself NOT visible there,
# full ~ none) — 1.0 = the boundary is no edgier than the cloth around it (no outline). Also: the logo's visible fraction, its
# box centre and size on screen (NDC: 0,0 the frame's centre; +-1 the edges). argv: out dir.
# NOT WATCHED: an edge the cloth has there anyway; legibility to the eye.
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = sys.argv[1]
TOL, BAND = 3, 4
d = json.load(open(f"{OUT}/rows.json"))
load = lambda n: np.asarray(Image.open(f"{OUT}/{n}.png").convert("RGB"), dtype=np.float32)
lum = lambda a: a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
print("plan", d["plan"])
for r in d["rows"]:
    t = r["tag"]
    alone, empty, full, none = (load(f"{t}-{k}") for k in ("alone", "empty", "full", "none"))
    S = np.abs(alone - empty).max(axis=2) > TOL
    if not S.any():
        print(f"STORY {r['story']:.2f}  deg {r['deg']:6.1f}  no silhouette"); continue
    logo_seen = (np.abs(full - none).max(axis=2) > TOL) & S
    cloth = (np.abs(full - empty).max(axis=2) > TOL) & ~logo_seen
    edge = S ^ ndimage.binary_erosion(S, iterations=1)
    band = ndimage.binary_dilation(edge, iterations=BAND) & cloth
    ring = ndimage.binary_dilation(S, iterations=3 * BAND) & ~ndimage.binary_dilation(S, iterations=BAND) & cloth
    g = lum(full)
    G = np.hypot(ndimage.sobel(g, 0), ndimage.sobel(g, 1))
    score = G[band].mean() / max(1e-6, G[ring].mean()) if band.sum() > 50 and ring.sum() > 50 else float("nan")
    n = int(S.sum())
    x0, x1, y0, y1 = r["ndc"]
    print(f"STORY {r['story']:.2f}  deg {r['deg']:6.1f}  OUTLINE {score:4.2f}  logo seen {logo_seen.sum() / n * 100:5.1f}%  "
          f"box centre ({(x0 + x1) / 2:+.2f}, {(y0 + y1) / 2:+.2f})  size {x1 - x0:.2f} x {y1 - y0:.2f}  corners in {r['corners']}/8  "
          f"band px {int(band.sum())}")
