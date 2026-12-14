# Diffs for hero-afterimage-identity-14-december.mjs: per moment, plain vs plain2 (the null control), plain vs post, plain vs lay.
# Reports: pixels differing, max channel difference, mean absolute difference (0-255). argv: the out dir.
import sys, os
import numpy as np
from PIL import Image
d = sys.argv[1]
tags = sorted({f.rsplit("-", 1)[0] for f in os.listdir(d) if f.endswith(".png")})
load = lambda n: np.asarray(Image.open(os.path.join(d, n + ".png")).convert("RGB")).astype(np.int16)
for t in tags:
    a = load(t + "-plain")
    for other in ("plain2", "post", "lay"):
        x = np.abs(load(t + "-" + other) - a)
        px = int((x.max(axis=2) > 0).sum())
        print(f"{t} plain vs {other:6s}: {px:7d} px differ, max {int(x.max()):3d}, mean {x.mean():.4f}")
