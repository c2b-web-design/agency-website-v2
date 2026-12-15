# The diffs for `hero-logo-visible-15-december.mjs` (15 December 2026; D-101). Per sample: SILHOUETTE px (alone differs from
# empty by > TOL in any channel), VISIBLE px (inside the silhouette, full differs from none by > TOL), the fraction, and
# whether the silhouette touches the frame's edge. argv: out dir.
# NOT WATCHED: see the .mjs header.
import json, sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]
TOL = 3
d = json.load(open(f"{OUT}/rows.json"))
load = lambda n: np.asarray(Image.open(f"{OUT}/{n}.png").convert("RGB"), dtype=np.int16)
print("plan", d["plan"], "cut", round(d["cut"], 2))
first_whole = None
for r in d["rows"]:
    t = r["tag"]
    sil = (np.abs(load(f"{t}-alone") - load(f"{t}-empty")).max(axis=2) > TOL)
    vis = (np.abs(load(f"{t}-full") - load(f"{t}-none")).max(axis=2) > TOL) & sil
    n, v = int(sil.sum()), int(vis.sum())
    edge = bool(sil[0].any() or sil[-1].any() or sil[:, 0].any() or sil[:, -1].any())
    frac = v / n if n else float("nan")
    whole = n > 0 and frac >= 0.99 and not edge and r["corners"] == 8
    if whole and first_whole is None:
        first_whole = r["story"]
    print(f"STORY {r['story']:.2f}  deg {r['deg']:6.1f}  released {str(r['released']):5}  silhouette {n:7d}  visible {v:7d}  "
          f"({frac*100:5.1f}%)  edge {str(edge):5}  box corners in {r['corners']}/8  ndc {r['ndc']}  {'WHOLE' if whole else ''}")
print("first WHOLE (>= 99% visible, off the edges, box in frame):", first_whole,
      "" if first_whole is None else f"= landing {first_whole - d['plan']['landS']:+.2f} s, cut {first_whole - d['cut']:+.2f} s")
