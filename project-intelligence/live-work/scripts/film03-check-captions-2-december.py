"""FILM 03, Carl's captioned render (Film 3 Edit 2) checked against his picture-only render (Film 1 Edit 1.mov, the same cut) and the
layer that drew the captions (film3-captions-layer-edit1.mov). 2 December 2026; film 04's check without OpenCV (not installed here):
Carl did not move any V2 piece, so each caption is looked for where the layer put it.
For every caption: at its midpoint, how much the render differs from the picture INSIDE the caption's own glyphs (the layer's alpha)
and just OUTSIDE them (should be ~0: H.264 noise only); its strength part way through the fade in and out (as a share of the
midpoint's); the colour on the glyphs (white, or on 27-32 under Subtract the sketch's white minus yellow: blue). Between captions,
the render should equal the picture. Frame counts first.
   python film03-check-captions-2-december.py RENDER [PICTURE TAG]   (defaults: Film 1 Edit 1.mov, edit1; Edit 4: "Film 3 Edit 3.mp4" edit3)
NOT WATCHED: whether a caption covers something the viewer needs (that was checked on the placement sheets and is Carl's eye); the
picture itself between the checked frames (the same cut as Film 1 Edit 1, already checked clip by clip)."""
import json, os, subprocess, sys
import numpy as np
from scipy.ndimage import binary_dilation

D = os.path.expanduser('~/Videos/C2B Films/03 The hero')
R = os.path.join(D, sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1]
P = os.path.join(D, sys.argv[2] if len(sys.argv) > 3 else 'Film 1 Edit 1.mov')
TAG = sys.argv[3] if len(sys.argv) > 3 else 'edit1'
L = os.path.join(D, '07 Subtitles', f'film3-captions-layer-{TAG}.mov')
W, H = 1920, 1080
rows = json.load(open(os.path.join(D, '07 Subtitles', f'film3-captions-rows-{TAG}.json'), encoding='utf8'))


def frames(path):
    return subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames,width,height,r_frame_rate',
                           '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip()


def grab(path, f, fmt='rgb24', ch=3):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{(f + .5) / 30:.4f}', '-i', path, '-frames:v', '1', '-vf', f'format={fmt}',
                        '-f', 'rawvideo', '-'], capture_output=True)
    assert len(r.stdout) == W * H * ch, (path, f, len(r.stdout))
    return np.frombuffer(r.stdout, np.uint8).reshape(H, W, ch).astype(np.int16)


print('render ', frames(R))
print('picture', frames(P))
print('layer  ', frames(L))
faults, table = [], []
for i, r in enumerate(rows):
    mid = (r['a'] + r['b']) // 2
    glyph = grab(L, mid, 'rgba', 4)[..., 3] > 200
    ring = binary_dilation(glyph, iterations=12) & ~binary_dilation(glyph, iterations=4)
    d = {}
    for name, f in (('mid', mid), ('in', r['a'] + 15), ('out', r['b'] - 8)):
        a, b = grab(R, f), grab(P, f)
        diff = np.abs(a - b).sum(2)
        d[name] = float(diff[glyph].mean())
        if name == 'mid':
            d['ring'] = float(diff[ring].mean())
            d['rgb'] = a[glyph].mean(0).round(0).astype(int).tolist()
    d['in%'], d['out%'] = round(100 * d['in'] / d['mid']), round(100 * d['out'] / d['mid'])
    table.append((r['i'], r['clip'], round(d['mid']), round(d['ring'], 1), d['in%'], d['out%'], d['rgb']))
    if d['mid'] < 60:
        faults.append((r['i'], 'caption faint or missing', round(d['mid'])))
    if d['ring'] > 12:
        faults.append((r['i'], 'differs around the caption (moved, or something else changed)', round(d['ring'], 1)))
    rgb = d['rgb']
    if r['dark'] and not (rgb[2] > rgb[0] + 60 and rgb[2] > rgb[1] + 60):
        faults.append((r['i'], 'yellow caption not reading blue (Subtract?)', rgb))
    if not r['dark'] and min(rgb) < 200:
        faults.append((r['i'], 'white caption not white', rgb))
    if i + 1 < len(rows):
        g = (r['b'] + rows[i + 1]['a']) // 2
        gd = float(np.abs(grab(R, g) - grab(P, g)).sum(2).mean())
        if gd > 6:
            faults.append((r['i'], 'between captions the render differs from the picture', g, round(gd, 1)))
for t in table:
    print(*t)
mids = [t[2] for t in table]
print('glyph difference at midpoints: min', min(mids), 'median', int(np.median(mids)), '; fade in at 15 frames',
      min(t[4] for t in table), '-', max(t[4] for t in table), '%; fade out 8 frames before the end', min(t[5] for t in table), '-',
      max(t[5] for t in table), '%')
print('FAULTS', faults if faults else 'none')
