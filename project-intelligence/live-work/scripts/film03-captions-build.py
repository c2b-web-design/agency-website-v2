# Film 03's captions: split, timed and placed for one transparent layer on V2 (R-099's workflow; films 02 and 04's rules), 30 November
# 2026 (Carl: "proceed"; D-101). Built on film04-captions-build.py, with three differences:
#  1. THE CUT is the selects themselves (`08 Selects`, file order = cut order; `selects.json` holds each clip's frames): Carl has
#     not cut film 3 yet, so the captions are timed and placed on the selects, not on a render. If he trims, re-time from his render.
#  2. THE WORDS come from `07 Subtitles\subtitles-draft.md` (138 numbered lines); each line is split at its sentence breaks into
#     captions of at most MAX_WORDS words / MAX_CHARS characters (a sentence longer than that is split at a comma or colon near its
#     middle). Each clip carries the lines its entry in film03-selects-30-november.py names; where neighbouring clips share lines,
#     their captions are spread across those clips in order, by each clip's room (a caption never crosses a cut: Carl cuts V2 at
#     V1's cuts).
#  3. DARK (a yellow caption in the file, which Carl sets to Subtract) is decided by the picture: a caption whose box is bright
#     (90th percentile over BRIGHT_DARK) — the sketch, the pale references — rather than by a hand list.
# Sizes, fades, gaps, the centred X and the lowest Y are films 02 and 04's. Placing as film 04: every sixth frame while the caption
# shows, what differs from the frame's background marked, the caption's box tried up and down the frame, the emptiest height wins.
#   python film03-captions-build.py OUT     (OUT: a scratch folder for the placement sheets)
#   python film03-captions-build.py OUT --render RENDER --map MAP.json --tag edit1
#      2 December 2026 (Carl: "i edit out the white screen and crop what i have to. Then export it and the captions should fit the
#      image ... the placement of captions may vary"): TIMED AND PLACED ON CARL'S RENDER. MAP.json (film03-drp-cuts-2-december.py:
#      his cut list from the project file, checked against the render) gives each clip's start and length in the render; the
#      frames are read from the render, so his trims and crops count. Outputs carry the tag (film3-captions-TAG.ass, -rows-TAG.json,
#      live-work/film03-captions-draft-TAG.md); the 30 November files (on the selects) are left as they were.
# Writes film3-captions.ass and film3-captions-rows.json in 07 Subtitles, live-work/film03-captions-draft-30-november.md, OUT/place-*.png.
# NOT WATCHED: whether what is hidden matters (the number says how much is covered; the sheets are for looking).
import json, os, re, subprocess, sys
import numpy as np
from scipy.ndimage import binary_dilation  # OpenCV is not installed here (film 04 had it): its three calls done with SciPy, numpy and Pillow
from PIL import Image, ImageDraw, ImageFont

FILM = os.path.expanduser('~/Videos/C2B Films/03 The hero')
SEL = os.path.join(FILM, '08 Selects')
SUB = os.path.join(FILM, '07 Subtitles')
FONTFILE = os.path.join(SUB, 'fonts', 'OpenSans-Bold.ttf')
def opt(name):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None
RENDER, MAP, TAG = opt('--render'), opt('--map'), opt('--tag')
assert (RENDER is None) == (MAP is None) == (TAG is None), '--render, --map and --tag go together'
OUT = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] not in ('--render', '--map', '--tag')][0]
os.makedirs(OUT, exist_ok=True)
SIZE, DY = 80.6, -5
FADE_IN, FADE_OUT = 30, 15
NL = chr(92) + 'N'
FPS, W, H = 30, 1920, 1080
CLEAR, CLEAR_SHORT, SHORT_CLIP, GAP, MIN_LINE = 30, 15, 150, 15, 60
MAX_WORDS, MAX_CHARS = 12, 84
READ_CPS = 15
TIMING_ONLY = '--timing' in sys.argv
BRIGHT_DARK = 140  # the MEDIAN behind the caption over its frames (30 Nov: the 90th percentile marked white text on a dark page)
# where nothing stays empty (a scrolling page), the caption's height is set by hand: slug -> centre Y
FIXED_Y = {'the-home-page-scrolling': 985}
FONT = ImageFont.truetype(FONTFILE, 58)
LINE_H, GLYPH_H, PAD = 79, 54, 12
CHAT_SLUGS = ('the-details-the-y-tips', 'the-material-edge-lit', 'the-logo-the-lean-balanced', 'a-viscous-fluid', 'outstanding-phase-one',
              'code-approved', 'one-circle-backwards', 'collision-physics-approved')

# ---- the cut and each clip's lines
sel = json.load(open(os.path.join(SEL, 'selects.json'), encoding='utf8'))
clips, t = [], 0
if MAP:
    lines_of = {l['clip']: l['lines'] for l in sel}
    for m in json.load(open(MAP, encoding='utf8')):
        name = m['name'][:-4] if m['name'].endswith('.mov') else m['name']
        assert m['start'] == t, ('the map has a gap or overlap', m)
        # 2 Dec (edit 3): Carl cut a few frames out of the MIDDLE of 03C (8) and 03H (2): the same shot either side, a jump cut. The
        # two pieces are ONE clip for the captions (a caption may run across his jump cut; never across a real cut): as two clips,
        # each with its own clear margins, 03H's second piece got two captions of 1.7 and 1.6 s.
        if clips and clips[-1]['clip'] == name:
            clips[-1]['length'] += m['length']
            clips[-1]['pieces'] = clips[-1].get('pieces', 1) + 1
        else:
            clips.append(dict(clip=name, start=m['start'], length=m['length'], lines=lines_of[name]))
        t += m['length']
    print('one clip from pieces:', [(c['clip'][:3], c['pieces']) for c in clips if c.get('pieces')])
    dropped = [l['clip'][:3] for l in sel if l['clip'] not in {c['clip'] for c in clips}]
    print('on the render:', len(clips), 'clips,', t, 'frames; not in the cut:', dropped)
else:
    for l in sel:
        clips.append(dict(clip=l['clip'], start=t, length=l['frames'], lines=l['lines']))
        t += l['frames']
LAST = t

def parse(r):
    out = []
    for part in str(r).replace(' ', '').split(','):
        a, _, b = part.partition('-')
        out += list(range(int(a), int(b or a) + 1))
    return out

draft = open(os.path.join(SUB, 'subtitles-draft.md'), encoding='utf8').read()
TEXT = {int(m.group(1)): re.sub(r'\s*\*\(.*?\)\*', '', m.group(2)).strip() for m in re.finditer(r'^(\d+)\. (.*)$', draft, re.M)}
CLOSE = [i for i in TEXT if i >= 137]  # the close: on Carl's closing card, not over the selects

def split(text):
    if ' | ' in text:  # a FORCED break (2 December, draft lines 10 and 127): each part its own caption, over its own picture
        return [p.strip() for p in text.split(' | ')]
    sents = re.split(r'(?<=[.!?])\s+(?=["A-Z0-9])', text)
    caps, cur = [], ''
    for s in sents:
        cand = (cur + ' ' + s).strip()
        if cur and (len(cand.split()) > MAX_WORDS or len(cand) > MAX_CHARS):
            caps.append(cur)
            cand = s
        cur = cand
    caps.append(cur)
    out = []
    for c in caps:  # a single sentence still too long: at the comma or colon nearest its middle
        if len(c) > MAX_CHARS or len(c.split()) > MAX_WORDS + 2:
            cuts = [m.end() for m in re.finditer(r'[,:]\s', c)]
            cuts = [k for k in cuts if k >= 20 and len(c) - k >= 20]  # both halves a real phrase (30 Nov: "Later," stood alone)
            if cuts:
                k = min(cuts, key=lambda x: abs(x - len(c) / 2))
                out += [c[:k].strip(), c[k:].strip()]  # the sentence continues: no capital (30 Nov: "With objects" read wrong)
                continue
        out.append(c)
    return out

def need(text):
    # a caption's least time: MIN_LINE frames, or its characters at READ_CPS a second (films 02 and 04 ran ~13 c/s)
    return max(MIN_LINE, len(text) / READ_CPS * FPS)

for c in clips:
    c['lineset'] = set(parse(c['lines']))
# blocks: runs of neighbouring clips sharing a line
blocks, cur = [], [clips[0]]
for c in clips[1:]:
    if c['lineset'] & set().union(*(x['lineset'] for x in cur)):
        cur.append(c)
    else:
        blocks.append(cur)
        cur = [c]
blocks.append(cur)
assigned = {c['clip']: [] for c in clips}
seen_lines = set()
for b in blocks:
    lines = sorted(set().union(*(c['lineset'] for c in b)) - seen_lines)
    seen_lines |= set(lines)
    caps = [(ln, s) for ln in lines for s in split(TEXT[ln])]
    room = [max(1, c['length'] - 2 * (CLEAR_SHORT if c['length'] <= SHORT_CLIP else CLEAR)) for c in b]
    # IN-ORDER FILL (replaces a proportional spread and a repair pass that ping-ponged when a whole block was short): each clip
    # takes the next captions while they fit at READ_CPS (and the gaps); a caption never goes into a clip whose lines all come
    # AFTER it, nor into one that ends before its own line starts; the block's last clip takes what is left (reported as over)
    i = 0
    for k, c in enumerate(b):
        used, last = 0, k == len(b) - 1
        while i < len(caps):
            ln, txt = caps[i]
            later = [x for x in b[k + 1:] if ln in x['lineset']]
            if not last and ln > max(c['lineset']):
                break  # its line belongs further on
            req = need(txt) + (GAP if used else 0)
            if not last and used + req > room[k] and used > 0:
                break
            if not last and used + req > room[k] and later:
                break  # does not fit even alone, and a later clip carries its line
            assigned[c['clip']].append((ln, txt))
            used += req
            i += 1
missing = [i for i in TEXT if i not in seen_lines and i not in CLOSE]
assert not missing, f'lines in no clip: {missing}'  # a clip Carl drops takes its lines with it: this stops the build, for Carl to rule

# ---- timing (film 04's)
def share(texts, span):
    total = sum(map(len, texts))
    d = [span * len(x) / total for x in texts]
    short = [i for i, x in enumerate(d) if x < MIN_LINE]
    if short and len(short) < len(d):
        rest = [i for i in range(len(d)) if i not in short]
        spare = span - MIN_LINE * len(short)
        rc = sum(len(texts[i]) for i in rest)
        for i in short:
            d[i] = MIN_LINE
        for i in rest:
            d[i] = spare * len(texts[i]) / rc
    out = [int(x) for x in d]
    out[-1] += span - sum(out)
    return out

rows = []
for c in clips:
    texts = [s for _, s in assigned[c['clip']]]
    if not texts:
        continue
    clear = CLEAR_SHORT if c['length'] <= SHORT_CLIP else CLEAR
    span = c['length'] - 2 * clear - GAP * (len(texts) - 1)
    tt = c['start'] + clear
    for (ln, s), d in zip(assigned[c['clip']], share(texts, span)):
        rows.append(dict(i=len(rows) + 1, clip=c['clip'][:3], name=c['clip'], line=ln, a=tt, b=tt + d, text=s))
        tt += d + GAP

over = [r for r in rows if r['b'] - r['a'] < MIN_LINE]
fast = sorted(((len(r['text']) / ((r['b'] - r['a']) / FPS), r['i'], r['clip']) for r in rows if r['b'] > r['a']), reverse=True)
print(len(rows), 'captions; under', MIN_LINE, 'frames:', [(r['i'], r['clip'], r['b'] - r['a']) for r in over], '; fastest c/s', [(round(a, 1), i, c) for a, i, c in fast[:6]], '; over 17 c/s', sum(a > 17 for a, _, _ in fast))
assert all(r['b'] > r['a'] for r in rows), 'a caption with no time'
if TIMING_ONLY:
    for r in rows:
        print(f"{r['i']:3d} {r['clip']} {r['line']:3d} {(r['b'] - r['a']) / FPS:5.1f}s  {r['text']}")
    sys.exit(0)

# ---- placing (film 04's)
def frames_of(c, step=6):
    """Every sixth frame over one clip, keyed from the clip's first frame: the select itself, or Carl's render over the clip's span."""
    n = W * H
    if RENDER:
        # By TIMESTAMP, not by -ss/-t: a seek to the clip's start with a duration read 456 of 03B's 463 frames (2 Dec). Seek 2 s early
        # (fast), keep the file's own timestamps (-copyts; the render starts at 0, CFR 30), and select the clip's frames by their
        # frame number round(t*30): exact whatever the seek lands on.
        s0, s1 = c['start'], c['start'] + c['length']
        sel_expr = f'between(round(t*{FPS})\\,{s0}\\,{s1 - 1})*not(mod(round(t*{FPS})-{s0}\\,{step}))'
        src = ['-ss', f'{max(0, s0 / FPS - 2):.4f}', '-copyts', '-i', RENDER]
        vf = f'select={sel_expr}'
        tail = ['-frames:v', str((c['length'] + step - 1) // step)]
    else:
        src = ['-i', os.path.join(SEL, c['clip'] + '.mov')]
        vf = f'select=not(mod(n\\,{step}))'
        tail = []
    p = subprocess.Popen(['ffmpeg', '-v', 'error'] + src + ['-map', '0:v:0', '-vf', vf] + tail + [
                          '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE, bufsize=10**8)
    out, i = {}, 0
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        out[i] = np.frombuffer(b, np.uint8).reshape(H, W)
        i += step
    p.wait()
    return out

def maps(fr, a, b):
    keys = [k for k in fr if a <= k < b] or [min(fr, key=lambda k: abs(k - a))]
    mean, anyf, top = np.zeros((H, W), np.float32), np.zeros((H, W), bool), np.zeros((H, W), np.uint8)
    for k in keys:
        g = fr[k]
        bg = int(np.median(g[::8, ::8]))
        m = binary_dilation(np.abs(g.astype(np.int16) - bg) > 14, structure=np.ones((7, 7), bool))
        mean += m
        anyf |= m
        top = np.maximum(top, g)
    return mean / len(keys), anyf, top

def integral(a):
    return np.pad(a.astype(np.float64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))

def boxed(ii, x0, y0, x1, y1):
    return ii[y1, x1] - ii[y0, x1] - ii[y1, x0] + ii[y0, x0]

def balance(words, n):
    best = None
    def go(start, left, acc):
        nonlocal best
        if left == 1:
            ls = acc + [' '.join(words[start:])]
            w = max(FONT.getlength(x) for x in ls)
            if best is None or w < best[0]:
                best = (w, ls)
            return
        for i in range(start + 1, len(words) - left + 2):
            go(i, left - 1, acc + [' '.join(words[start:i])])
    go(0, n, [])
    return best[1]

def text_box(lines):
    return int(max(FONT.getlength(x) for x in lines)) + 2 * PAD, GLYPH_H + LINE_H * (len(lines) - 1) + 2 * PAD

def wraps(text, chat):
    words, opts = text.split(), []
    for n in ((1, 2) if chat else (1, 2, 3)):
        if n <= len(words):
            ls = balance(words, n)
            if max(FONT.getlength(x) for x in ls) <= 1500:
                opts.append(ls)
    return opts

# 2 December (Carl's render, his zooms on the phase 2 clips): where rain, steam or a moving light passes through every part of the frame,
# the any-frame map marks it ALL covered and the emptiest place left was over the logo (or the statue). On these clips what is there
# in MOST frames counts, and what only passes through counts little: a caption over passing rain hides a few drops, over the logo it
# hides the logo. Other clips keep films 02/04's half-and-half.
PASSING = {'02I', '04C', '04E', '04F', '04G'}
W_MEAN = 0.5

def search(iis, group_lines, bottom):
    bw = max(text_box(l)[0] for l in group_lines)
    bh = max(text_box(l)[1] for l in group_lines)
    best = None
    for cy in range(40 + bh // 2, bottom - bh // 2 + 1, 10):
        cx = W // 2  # Carl, 2 November: "Text should be centred"
        x0, y0, x1, y1 = cx - bw // 2, cy - bh // 2, cx - bw // 2 + bw, cy - bh // 2 + bh
        area = bw * bh
        worst = max(W_MEAN * boxed(m, x0, y0, x1, y1) / area + (1 - W_MEAN) * boxed(a, x0, y0, x1, y1) / area for m, a in iis)
        score = worst + .015 * (bottom - y1) / 1000
        if best is None or score < best[0]:
            best = (score, worst, cx, cy)
    return best

placed = []
for c in clips:
    group = [r for r in rows if r['name'] == c['clip']]
    if not group:
        continue
    chat = any(sl in c['clip'] for sl in CHAT_SLUGS)
    W_MEAN = 0.9 if (RENDER and c['clip'][:3] in PASSING) else 0.5
    fr = frames_of(c)
    if RENDER:  # the render's span must give the clip's whole length (a short read means a seek or length fault)
        assert max(fr) >= c['length'] - 6, (c['clip'], max(fr), c['length'])
    s = c['start']
    bottom = 1038 if chat else 1058
    ms = [maps(fr, r['a'] - s, r['b'] - s) for r in group]
    iis = [(integral(m), integral(a)) for m, a, _ in ms]
    shared = None
    for n in ((2, 1) if chat else (2, 3, 1)):
        ls = [balance(r['text'].split(), min(n, len(r['text'].split()))) for r in group]
        if max(text_box(l)[0] for l in ls) > 1540:
            continue
        b = search(iis, ls, bottom)
        if shared is None or b[0] < shared[0][0] - .004:
            shared = (b, ls)
    solo = []
    for r, ii in zip(group, iis):
        best = None
        for ls in wraps(r['text'], chat):
            b = search([ii], [ls], bottom)
            if best is None or b[0] < best[0][0] - .004:
                best = (b, ls)
        solo.append(best)
    use_solo = len(group) > 1 and (shared is None or (shared[0][1] > .03 and sum(x[0][1] for x in solo) / len(solo) < shared[0][1] * .75))
    for k, r in enumerate(group):
        (score, worst, cx, cy), ls = (solo[k] if use_solo else (shared[0], shared[1][k]))
        m, a, top = ms[k]
        bw, bh = text_box(ls)
        box = top[cy - bh // 2:cy - bh // 2 + bh, cx - bw // 2:cx - bw // 2 + bw]
        keys = [q for q in fr if r['a'] - s <= q < r['b'] - s] or [min(fr, key=lambda q: abs(q - (r['a'] - s)))]
        fixed = next((y for sl, y in FIXED_Y.items() if sl in c['clip']), None)
        if fixed is not None:
            cy = fixed
        y0, x0 = max(0, cy - bh // 2), max(0, cx - bw // 2)
        bright = int(np.median(np.stack([fr[q][y0:y0 + bh, x0:x0 + bw] for q in keys])))
        placed.append({**r, 'cx': cx, 'cy': cy, 'lines': ls, 'cover': round(float(worst), 3), 'bright': bright, 'solo': bool(use_solo),
                       'dark': bright > BRIGHT_DARK, 'chat': chat, 'thumb': np.asarray(Image.fromarray(fr[keys[len(keys) // 2]]).resize((640, 360), Image.BOX))})
    print(c['clip'][:3], len(group), 'solo' if use_solo else 'shared', [(p['cover'], p['cy']) for p in placed if p['name'] == c['clip']], flush=True)

# ---- sheets, rows, draft, .ass
small = ImageFont.truetype(FONTFILE, 19)
for k in range(0, len(placed), 20):
    part = placed[k:k + 20]
    im = Image.new('RGB', (640 * 4, 360 * ((len(part) + 3) // 4)), (40, 40, 40))
    dr = ImageDraw.Draw(im)
    for j, p in enumerate(part):
        x, y = 640 * (j % 4), 360 * (j // 4)
        im.paste(Image.fromarray(p['thumb']).convert('RGB'), (x, y))
        n = len(p['lines'])
        for q, tx in enumerate(p['lines']):
            ty = (p['cy'] + (q - (n - 1) / 2) * LINE_H) / 3 + y
            dr.text((x + p['cx'] / 3, ty), tx, font=small, fill=(0, 0, 200) if p['dark'] else (255, 255, 0), anchor='mm')
        dr.rectangle((x, y, x + 170, y + 16), fill=(0, 0, 0))
        dr.text((x + 3, y + 2), f"{p['i']} {p['clip']} c{p['cover']:.2f} b{p['bright']}", fill=(0, 255, 255))
    im.save(f'{OUT}/place-{k // 20 + 1:02d}.png')

clean = [{k: v for k, v in p.items() if k != 'thumb'} for p in placed]
SUFFIX = f'-{TAG}' if TAG else ''
json.dump(clean, open(os.path.join(SUB, f'film3-captions-rows{SUFFIX}.json'), 'w', encoding='utf8'), indent=0)
cps = sorted(((len(p['text']) / ((p['b'] - p['a']) / FPS), p['i'], p['clip']) for p in clean), reverse=True)
print(len(clean), 'captions over', LAST, 'frames; shortest', round(min(p['b'] - p['a'] for p in clean) / FPS, 2), 's; fastest',
      [(round(a, 1), b, n) for a, b, n in cps[:6]], '; over 17 c/s', sum(a > 17 for a, _, _ in cps))
print('cover over .05:', [(p['i'], p['clip'], p['cover']) for p in clean if p['cover'] > .05])
print('dark (yellow, Subtract):', [(p['i'], p['clip'], p['bright']) for p in clean if p['dark']])
md = ['# Film 03: captions, for Carl', '', f'{len(clean)} captions across {len(clips)} clips, {LAST} frames ({LAST / FPS / 60:.1f} min), timed and placed on ' + (f"Carl's render `{os.path.basename(RENDER)}`" if RENDER else 'the selects (`08 Selects`, in cut order)') + '. "At" is where the caption starts in the cut; Y is its centre (X is always 960). Line = its line in `07 Subtitles/subtitles-draft.md`. The close (lines 137 and 138) goes on the closing card.', '',
      '| No | Clip | At | Y | Line | Caption |', '|---|---|---|---|---|---|']
md += [f"| {p['i']} | `{p['clip']}` | {p['a'] // 1800}:{p['a'] // 30 % 60:02d} | {p['cy']}{' (yellow)' if p['dark'] else ''} | {p['line']} | {p['text']} |" for p in clean]
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', f'film03-captions-draft-{TAG or "30-november"}.md'), 'w', encoding='utf8').write('\n'.join(md) + '\n')

def stamp(frame):
    cs = int(frame * 100 / FPS)
    return f'{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}'

STYLE_FORMAT = ('Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, '
                'StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding')
head = ['[Script Info]', 'Title: Film 03 captions', 'ScriptType: v4.00+', 'PlayResX: 1920', 'PlayResY: 1080', 'WrapStyle: 2',
        'ScaledBorderAndShadow: yes', 'YCbCr Matrix: None', '', '[V4+ Styles]', 'Format: ' + STYLE_FORMAT,
        f'Style: Caption,Open Sans,{SIZE:g},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1', '',
        '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
fad = chr(92) + f'fad({FADE_IN * 1000 // FPS},{FADE_OUT * 1000 // FPS})'
with open(os.path.join(SUB, f'film3-captions{SUFFIX}.ass'), 'w', encoding='utf8', newline='\n') as f:
    f.write('\n'.join(head) + '\n')
    for p in clean:
        tags = chr(92) + 'an5' + chr(92) + f"pos({p['cx']},{p['cy'] + DY})" + fad
        if p['dark']:
            tags += chr(92) + 'c&H00FFFF&'
        f.write(f"Dialogue: 0,{stamp(p['a'])},{stamp(p['b'])},Caption,c{p['i']:03d}-{p['clip']},0,0,0,,{{{tags}}}{NL.join(p['lines'])}\n")
print('done; frames', LAST)
