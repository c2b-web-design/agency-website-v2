r"""Film 03, edit 1 (2 December 2026): three captions PLACED BY HAND after film03-captions-build.py --tag edit1, looked at at true size
over three frames of their time on screen (start, middle, end): the search's place crossed what the shot is about.
   69 (02I)  across the statue's head and wings  -> two lines at the top, cy 112
   120 (04E) clipped the top of the 2 as it rises -> cy 128
   121 (04E) the same, on its first frame         -> cy 128
Rewrites 07 Subtitles\film3-captions-rows-edit1.json and film3-captions-edit1.ass (the .ass writer as in the build).
⚠ A REBUILD OVERWRITES THESE: run this again after film03-captions-build.py --tag edit1.
   python film03-captions-hand-2-december.py [TAG=edit1]   (edit3: the captions built on Film 3 Edit 3)"""
import json, os, sys

SUB = os.path.expanduser('~/Videos/C2B Films/03 The hero/07 Subtitles')
FPS, DY, FADE_IN, FADE_OUT, SIZE = 30, -5, 30, 15, 80.6
NL = chr(92) + 'N'
# keyed by the caption's TEXT (2 Dec: the numbers shift when captions are added; edit 3 added four)
HAND = {"We took the pattern, not the lamp. It isn't a picture.": (112, ['We took the pattern, not the lamp.', "It isn't a picture."]),
        'As the metal cools, red turns to platinum blue.': (128, None),
        "The water runs off across the face, and cools it faster where it's wet.": (128, None)}
TAG = sys.argv[1] if len(sys.argv) > 1 else 'edit1'

p = os.path.join(SUB, f'film3-captions-rows-{TAG}.json')
rows = json.load(open(p, encoding='utf8'))
for r in rows:
    if r['text'] in HAND:
        cy, lines = HAND.pop(r['text'])
        assert (' '.join(lines) if lines else r['text']).split() == r['text'].split(), ('wording changed', r['i'])
        print(r['i'], r['clip'], 'cy', r['cy'], '->', cy, lines or '')
        r['cy'], r['hand'] = cy, True
        if lines:
            r['lines'] = lines
assert not HAND, ('hand placements whose caption was not found', list(HAND))
json.dump(rows, open(p, 'w', encoding='utf8'), indent=0)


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
with open(os.path.join(SUB, f'film3-captions-{TAG}.ass'), 'w', encoding='utf8', newline='\n') as f:
    f.write('\n'.join(head) + '\n')
    for r in rows:
        tags = chr(92) + 'an5' + chr(92) + f"pos({r['cx']},{r['cy'] + DY})" + fad
        if r['dark']:
            tags += chr(92) + 'c&H00FFFF&'
        f.write(f"Dialogue: 0,{stamp(r['a'])},{stamp(r['b'])},Caption,c{r['i']:03d}-{r['clip']},0,0,0,,{{{tags}}}{NL.join(r['lines'])}\n")
print('rewritten:', len(rows), 'captions')
