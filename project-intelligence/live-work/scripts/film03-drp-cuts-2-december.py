"""FILM 03 (2 December 2026): Carl's cut list read from his Resolve project file (.drp, a zip; the timeline XML gives each clip's
Name, Start, Duration and In), then CHECKED against his render: each clip's frames in the render compared with the source frames the
list names, at a twelfth size, the middle of the frame. Writes OUT/map.json in film03-map-cuts' shape (clip, start, head, length).
   python film03-drp-cuts-2-december.py DRP RENDER OUT
The frame-walk (film03-map-cuts-2-december.py) lost its place at 03A on the first render (a zoom or transform changes the middle of
the frame); the project file does not depend on the picture. NOT WATCHED: what the effects are (crop, zoom, position) - a high error
says only that the picture differs from the source, and a clip whose error stays high is either transformed or misplaced: the output
prints each clip's error at its own position AND one frame either side, so a misplacement shows as a better neighbour."""
import json, os, re, subprocess, sys, zipfile
import numpy as np

DRP, RENDER, OUT = sys.argv[1:4]
D = os.path.expanduser('~/Videos/C2B Films/03 The hero/08 Selects')
TW, TH = 160, 90
Y0, Y1, X0, X1 = 14, 76, 8, 152

clips, x = [], ''
if DRP.endswith('.json'):  # a cut list already written (e.g. an earlier map with a clip put back by hand): checked the same way
    clips = [{k: c[k] for k in ('clip', 'name', 'start', 'length', 'head', 'fx')} for c in json.load(open(DRP, encoding='utf8'))]
else:
    z = zipfile.ZipFile(DRP)
    seq = [n for n in z.namelist() if n.startswith('SeqContainer/')]
    assert len(seq) == 1, seq
    x = z.read(seq[0]).decode('utf8', 'replace')
for c in re.findall(r'<Sm2TiVideoClip.*?</Sm2TiVideoClip>', x, re.S):
    g = lambda t: (re.search(f'<{t}>(.*?)</{t}>', c, re.S) or [None, None])[1]
    i = g('In')
    clips.append(dict(clip=g('Name')[:3], name=g('Name'), start=int(g('Start')) - 108000, length=int(g('Duration')),
                      head=int(i) if i else 0, fx=bool(g('EffectFiltersBA'))))
clips.sort(key=lambda c: c['start'])
pos = 0
for c in clips:
    assert c['start'] == pos, ('gap or overlap at', c)
    pos += c['length']


def read(path):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-map', '0:v:0', '-vf', f'scale={TW}:{TH}:flags=area', '-fps_mode', 'passthrough',
                          '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE, bufsize=10**8)
    b = p.stdout.read()
    p.wait()
    return np.frombuffer(b, np.uint8).reshape(-1, TH, TW)[:, Y0:Y1, X0:X1].astype(np.int16)


R = read(RENDER)
print('render', len(R), 'list ends at', pos, 'clips', len(clips), flush=True)
assert len(R) == pos, 'the render and the project file differ in length: a different version of the cut'
for c in clips:
    S = read(os.path.join(D, c['name']))
    # Resolve's timeline gave 04A, 04D, 05A ONE frame more than their sources hold (900/901, 690/691, 333/334; ffprobe counts every
    # frame): read as the last frame held. More than 2 over is an error.
    over = c['head'] + c['length'] - len(S)
    assert over <= 2, ('runs past its source', c)
    if over > 0:
        print('  ', c['clip'], 'runs', over, 'frame(s) past its source: the last frame held')
    idx = np.arange(0, c['length'], 5)
    err = lambda off: float(np.abs(R[c['start'] + idx] - S[np.clip(c['head'] + idx + off, 0, len(S) - 1)]).mean())
    e0, em, ep = err(0), err(-1), err(1)
    c['err'] = round(e0, 2)
    flag = '' if e0 <= min(em, ep) + .01 else '  <-- a neighbour matches better'
    print(c['clip'], 'at', c['start'], 'head', c['head'], 'len', c['length'], 'fx' if c['fx'] else '  ', 'err', round(e0, 2),
          '(-1:', round(em, 2), '+1:', round(ep, 2), ')' + flag, flush=True)
json.dump(clips, open(os.path.join(OUT, 'map.json'), 'w'), indent=0)
print('done')
