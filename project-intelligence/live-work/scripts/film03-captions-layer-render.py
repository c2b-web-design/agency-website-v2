# Film 03's transparent caption layer, from film3-captions.ass (film03-captions-build.py), 30 November 2026. ProRes 4444, 1920 x 1080,
# 30 fps. Method as films 02 and 04 (R-099): the captions drawn white on opaque black, and that picture IS the alpha, over a solid
# colour. Do not draw them straight onto a transparent frame (the ass filter's alpha=1): the fade is applied twice.
# One change from film 04: any number of DARK captions (yellow in the file, which Carl sets to Subtract): the colour plane is yellow
# during each one's frames (no two captions are on screen at once, so the colour can change between them).
#   python film03-captions-layer-render.py premultiplied|straight OUTPUT.mov [TAG FRAMES]
#   2 December 2026: TAG (e.g. edit1) reads film3-captions-TAG.ass / -rows-TAG.json, built on Carl's render; FRAMES is that render's
#   length, so the layer runs his whole cut. Without them: the 30 November files on the selects.
import json, os, subprocess, sys

SUB = os.path.expanduser('~/Videos/C2B Films/03 The hero/07 Subtitles')
mode, out = sys.argv[1], sys.argv[2]
TAG, FRAMES = (sys.argv[3], int(sys.argv[4])) if len(sys.argv) > 4 else (None, None)
SUFFIX = f'-{TAG}' if TAG else ''
assert mode in ('straight', 'premultiplied')
rows = json.load(open(os.path.join(SUB, f'film3-captions-rows{SUFFIX}.json'), encoding='utf8'))
sel = json.load(open(os.path.expanduser('~/Videos/C2B Films/03 The hero/08 Selects/selects.json'), encoding='utf8'))
frames = FRAMES or sum(l['frames'] for l in sel)  # the layer runs the whole cut
assert max(r['b'] for r in rows) <= frames, 'a caption runs past the end'
SIZE = f's=1920x1080:r=30:d={frames / 30:.6f}'
dark = [r for r in rows if r['dark']]
colour = f"color=c=white:{SIZE},format=rgba"
if dark:
    when = '+'.join(f"between(n,{r['a']},{r['b'] - 1})" for r in dark)
    colour += f",drawbox=x=0:y=0:w=iw:h=ih:color=yellow:t=fill:enable='{when}'"
graph = (
    f"color=c=black:{SIZE},format=gbrp,ass=film3-captions{SUFFIX}.ass:fontsdir=fonts,extractplanes=g[m];"
    f"{colour},format=gbrap[c];"
    f"[c][m]alphamerge" + (',premultiply=inplace=1' if mode == 'premultiplied' else '') +
    ",scale=out_color_matrix=bt709:out_range=tv,format=yuva444p10le[v]"
)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-filter_complex', graph, '-map', '[v]', '-an', '-frames:v', str(frames),
                '-c:v', 'prores_ks', '-profile:v', '4444', '-alpha_bits', '8', '-vendor', 'apl0',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', out], cwd=SUB, check=True)
print(f'{out}: {frames} frames, {len(rows)} captions, {len(dark)} yellow')
