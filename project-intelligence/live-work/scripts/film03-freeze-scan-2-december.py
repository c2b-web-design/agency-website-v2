"""FILM 03: stretches of a render where the picture stops moving, for Carl to judge (2 December 2026; Carl found a still start on 01E
and a frozen smoke on 01G by eye). The render read once at a twelfth size; for each clip (the project file's map) every frame's
change from the one before. Reported: runs of 30+ frames (1 s) where the change stays under STILL, inside clips whose source MOVES
(stills and the chat captures are skipped: they are meant to be still), with their timeline timecode.
   python film03-freeze-scan-2-december.py RENDER MAP.json
NOT WATCHED: whether a still stretch is a fault. The scene holds still by design (the lean's 2 s of calm, a logo waiting, a held
end), and a slow example (the smoke) moves by less than a still one changes by noise. This lists; Carl's eye judges."""
import json, os, subprocess, sys
import numpy as np

RENDER, MAP = sys.argv[1], sys.argv[2]
SEL = os.path.expanduser('~/Videos/C2B Films/03 The hero/08 Selects/selects.json')
STILL, MIN_RUN = 0.03, 30
src = {l['clip']: l['source'] for l in json.load(open(SEL, encoding='utf8'))}
clips = json.load(open(MAP, encoding='utf8'))
b = subprocess.run(['ffmpeg', '-v', 'error', '-i', RENDER, '-map', '0:v:0', '-vf', 'scale=160:90:flags=area', '-f', 'rawvideo',
                    '-pix_fmt', 'gray', '-'], capture_output=True).stdout
R = np.frombuffer(b, np.uint8).reshape(-1, 90, 160)
# in chunks: the whole render's differences at once needed ~0.9 GB beside a caption build
d = np.concatenate([np.abs(np.diff(R[k:k + 2001].astype(np.int16), axis=0)).mean(axis=(1, 2)) for k in range(0, len(R) - 1, 2000)])
tc = lambda f: f'01:{f // 1800:02d}:{f // 30 % 60:02d}:{f % 30:02d}'
print('render', len(R), 'frames; map ends', clips[-1]['start'] + clips[-1]['length'])
found = 0
for c in clips:
    name = c['name'][:-4]
    s = src[name]
    if s.lower().endswith('.png') or 'discussion_screen' in s:
        continue
    a, e = c['start'], c['start'] + c['length'] - 1  # changes inside the clip (not across its cuts)
    seg = d[a:e]
    i = 0
    while i < len(seg):
        if seg[i] < STILL:
            j = i
            while j < len(seg) and seg[j] < STILL:
                j += 1
            if j - i >= MIN_RUN:
                found += 1
                where = 'its start' if i == 0 else ('its end' if j >= len(seg) - 1 else 'mid-clip')
                print(f"{c['clip']} {name[4:44]:<40} {tc(a + i)} - {tc(a + j)}  {(j - i) / 30:4.1f} s still ({where})")
            i = j
        else:
            i += 1
print(found, 'still stretches of 1 s or more in moving clips')
