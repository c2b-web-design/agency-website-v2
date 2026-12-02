r"""Film 3's folder tidied (Carl, 2 December 2026: "tidy them up and organise them"; the layout put to him and approved: "yes to both").
The dated takes and loose clips at the top of `03 The hero` move into `12 Takes\NN <section>` by the scene's order; Carl's concept images
and the two generated images into `00 References`; the seven EMPTY template folders are removed (rmdir: refuses a folder with anything
in it). Names are kept, so each folder reads in date order. Then every path in the files that REBUILD the cut is rewritten (the
selects script, selects.json, selects.md, beat-list.md), and `moves.md` in the film folder lists every old path and its new one —
the dated records (decisions.md, review-log, live-work notes) keep their paths as history and point there.
   python film03-tidy-2-december.py          (dry run: prints every move)
   python film03-tidy-2-december.py --do
Not touched: 00, 01, 07, 08, 11, the edit's renders and project files, `Film 3 Edit 1\`. Same drive: a move is a rename."""
import os, re, sys

F3 = os.path.expanduser('~/Videos/C2B Films/03 The hero')
DO = '--do' in sys.argv
T = '12 Takes'
SECTIONS = [
    ('01 Opening and intro', r'text-dissolve|flow-opening|logo-fade|intro_2d-3d|home-scroll'),
    ('04 Phase 3 - code drops and cloth/The four passes (superseded 26 Nov)',
     r'_pass[1-4]|pass2-3-landing|gold-dry|floor-dries|cloth-arrival'),
    ('02 Phase 1 - the lean and the liquid', r'^2026-11-1[13]_|^phase 1 logo'),
    ('03 Phase 2 - rain, steam, floor', r'steam|temperature|^rain-|^2026-11-18_floor'),
    ('07 Camera', r'oblique-arc|orbit-|camera-bench'),
    ('04 Phase 3 - code drops and cloth', r'^2026-11-2[0-6]_(cloth|code-drops|phase3)'),
    ('05 Phase 4 - marble and plinth', r'marble|plinth'),
    ('06 The whole scene', r'whole-scene'),
]
REFS = {'Hero Section': '00 References/Hero Section',
        'Golden c2b Emblem in Illuminated Courtyard.png': '00 References/Golden c2b Emblem in Illuminated Courtyard.png',
        'Moonlit Stone Colonnade Reflections.png': '00 References/Moonlit Stone Colonnade Reflections.png'}
EMPTY = ['02 Plan and review', '03 Pass 1 - Mesh', '04 Pass 2 - Material', '05 Pass 3 - Light', '06 On the page', '09 Cut - 10 min',
         '10 Pick-ups']
KEEP = re.compile(r'^(0[01178] |11 |12 Takes$|Film [0-9] Edit|Copy of Film|beat-list\.md$|selects\.md$|moves\.md$)')

moves, unplaced = {}, []
for name in sorted(os.listdir(F3)):
    if name in REFS:
        moves[name] = REFS[name]
        continue
    if KEEP.match(name) or name in EMPTY:
        continue
    for sec, pat in SECTIONS:
        if re.search(pat, name):
            moves[name] = f'{T}/{sec}/{name}'
            break
    else:
        unplaced.append(name)

for old, new in moves.items():
    print(f'{old}  ->  {new}')
print(len(moves), 'to move; NOT PLACED (left where they are):', unplaced)
for e in EMPTY:
    p = os.path.join(F3, e)
    n = sum(len(f) for _, _, f in os.walk(p)) if os.path.isdir(p) else None
    print('empty folder', e, ':', 'missing' if n is None else f'{n} files')
    assert n in (0, None), f'{e} is not empty: left alone'
assert not any(os.path.exists(os.path.join(F3, n)) for n in set(moves.values())), 'a target already exists'
if not DO:
    sys.exit(0)

for old, new in moves.items():
    os.makedirs(os.path.dirname(os.path.join(F3, new)), exist_ok=True)
    os.rename(os.path.join(F3, old), os.path.join(F3, new))
for e in EMPTY:
    if os.path.isdir(os.path.join(F3, e)):
        os.rmdir(os.path.join(F3, e))

# the files that rebuild the cut: each moved name, where it stands as a whole name, gets its new folder in front
SCRIPTS = os.path.dirname(os.path.abspath(__file__))
FILES = [os.path.join(SCRIPTS, 'film03-selects-30-november.py'), os.path.join(F3, '08 Selects', 'selects.json'),
         os.path.join(F3, 'selects.md'), os.path.join(F3, 'beat-list.md')]
for path in FILES:
    s = open(path, encoding='utf8').read()
    before = s
    count = 0
    for old, new in sorted(moves.items(), key=lambda kv: -len(kv[0])):  # longest first: a name that is a prefix of another goes after it
        prefix = new[:-len(old)]

        def sub(m):
            sep = m.group(1)
            p = prefix.replace('/', '\\\\') if sep.endswith('\\') else prefix
            return sep + p + old
        s, n = re.subn(r'(^|[^\w.\-])' + re.escape(old) + r'(?![\w.\-])', sub, s)
        count += n
    if s != before:
        open(path, 'w', encoding='utf8', newline='').write(s)
    print('paths rewritten in', os.path.basename(path), ':', count)

lines = ['# Film 3: where the takes went (2 December 2026)', '',
         'Carl: *"tidy them up and organise them"*. Moved by `live-work/scripts/film03-tidy-2-december.py`; names unchanged. The dated',
         'records (decisions.md, review-log.md, live-work notes) keep the OLD paths as history: look a take up here.', '',
         '| Was (in `03 The hero`) | Now |', '|---|---|']
lines += [f'| `{o}` | `{n}` |' for o, n in moves.items()]
lines += ['', 'Removed, empty: ' + ', '.join(f'`{e}`' for e in EMPTY) + '.']
open(os.path.join(F3, 'moves.md'), 'w', encoding='utf8').write('\n'.join(lines) + '\n')
print('done')
