# THE LENS PASS's PICTURE, the diffs (12 December 2026, session 2; D-101). For each `<name>-direct.png` / `<name>-pass.png`
# pair written by `hero-lens-pass-stills-12-december.mjs`: the mean absolute difference (0-255, RGB), the share of pixels
# differing by more than 2 and by more than 8, the worst pixel, and the mean brightness of each (pass minus direct: a
# colour/brightness shift shows as a signed mean). Writes `<name>-diff.png`: the difference amplified x8.
# NOT WATCHED: anything outside the pairs; the eye (a number says where, Carl's eye says whether it matters).
import sys, glob, os
import numpy as np
from PIL import Image

out = sys.argv[1]
for d in sorted(glob.glob(os.path.join(out, "*-direct.png"))):
    name = os.path.basename(d)[: -len("-direct.png")]
    pth = os.path.join(out, name + "-pass.png")
    if not os.path.exists(pth):
        print(name, "no pass image")
        continue
    a = np.asarray(Image.open(d).convert("RGB")).astype(np.int16)
    b = np.asarray(Image.open(pth).convert("RGB")).astype(np.int16)
    diff = np.abs(b - a)
    per = diff.max(axis=2)
    signed = (b - a).mean()
    print(f"{name}: mean|d| {diff.mean():.2f}  >2 {100 * (per > 2).mean():.2f}%  >8 {100 * (per > 8).mean():.2f}%  worst {per.max()}  "
          f"brightness direct {a.mean():.2f} pass {b.mean():.2f} (signed {signed:+.2f})")
    Image.fromarray(np.clip(diff * 8, 0, 255).astype(np.uint8)).save(os.path.join(out, name + "-diff.png"))
