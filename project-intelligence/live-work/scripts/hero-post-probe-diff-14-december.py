# THE POST FOUNDATION's PICTURE, the diffs (14 December 2026, session 2; D-101). For each moment written by
# `hero-post-probe-stills-14-december.mjs`: the NULL CONTROL (plain vs plain2) first, then plain vs post — mean |d|
# (0-255, RGB), the share of pixels differing by > 2 and > 8, the worst pixel, the signed brightness shift. Writes
# `<name>-diff.png` (x8). THE OCCLUSION, where a mask was saved: mask pixels (any channel > 1/255) where drawing the text
# hidden changes NOTHING on screen (per-pixel max |d| <= 2) = text behind something; tried with the mask's rows as read
# and flipped (the read-back's row order is not asserted), the better match reported.
# NOT WATCHED: the eye (a number says where, Carl's eye says whether it matters).
import sys, glob, os, json
import numpy as np
from PIL import Image

out = sys.argv[1]
load = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(np.int16)

def compare(a, b, label):
    diff = np.abs(b - a)
    per = diff.max(axis=2)
    print(f"  {label}: mean|d| {diff.mean():.3f}  >2 {100 * (per > 2).mean():.3f}%  >8 {100 * (per > 8).mean():.3f}%  worst {per.max()}  signed {(b - a).mean():+.3f}")
    return diff

for f in sorted(glob.glob(os.path.join(out, "*-plain.png"))):
    name = os.path.basename(f)[: -len("-plain.png")]
    print(name)
    a = load(f)
    compare(a, load(os.path.join(out, name + "-plain2.png")), "NULL plain vs plain2")
    d = compare(a, load(os.path.join(out, name + "-post.png")), "plain vs post      ")
    Image.fromarray(np.clip(d * 8, 0, 255).astype(np.uint8)).save(os.path.join(out, name + "-diff.png"))
    mj = os.path.join(out, f"mask-{name}.json")
    if os.path.exists(mj):
        meta = json.load(open(mj))
        raw = np.fromfile(os.path.join(out, f"mask-{name}.bin"), dtype=np.float16)
        w, h = meta["w"], meta["h"]
        # ⚠ WebGPU's read-back pads each ROW to 256 bytes (8 bytes a half-float RGBA pixel: 1905 px read as rows of 1920;
        # the last row unpadded) - found 14 December when the mask came out stretched sideways
        stride = -(-w * 8 // 256) * 256 // 8
        full = np.zeros(stride * h * 4, np.float16)
        full[: raw.size] = raw
        m = full.reshape(h, stride, 4)[:, :w, :3].astype(np.float32).max(axis=2) > (1 / 255)
        vis = np.abs(load(os.path.join(out, f"notext-{name}.png")) - a).max(axis=2) > 2
        # the canvas is the drawing buffer's width from the LEFT edge (1905 of a 1920 screenshot on 14 December: the page's
        # 15 px scrollbar) - the screenshot cropped to it; stated, not assumed silently
        if vis.shape[0] == m.shape[0] and vis.shape[1] > m.shape[1]:
            print(f"  occlusion: screenshot {vis.shape[1]} px wide cropped to the canvas's {m.shape[1]} (from the left)")
            vis = vis[:, : m.shape[1]]
        if vis.shape != m.shape:
            print(f"  occlusion: sizes differ (screen {vis.shape}, mask {m.shape}) - not compared")
            continue
        best = None
        for flip in (False, True):
            mm = m[::-1] if flip else m
            hidden = mm & ~vis
            shown = mm & vis
            score = shown.sum()
            if best is None or score > best[0]:
                best = (score, flip, mm.sum(), hidden.sum())
        score, flip, total, hidden = best
        print(f"  occlusion: mask px {total}, of them visible on screen {score} ({100 * score / max(total, 1):.1f}%), HIDDEN {hidden} ({100 * hidden / max(total, 1):.2f}%)  rows {'flipped' if flip else 'as read'}")
        mm = m[::-1] if flip else m
        img = np.zeros((h, w, 3), np.uint8)
        img[mm & vis] = (80, 200, 255)
        img[mm & ~vis] = (255, 40, 40)
        Image.fromarray(img).save(os.path.join(out, f"occlusion-{name}.png"))
