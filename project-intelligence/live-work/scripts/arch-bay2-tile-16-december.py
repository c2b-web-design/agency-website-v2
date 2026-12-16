# THE NEW BAY's SYMMETRIC TILE (16 December 2026; D-101). Carl: "put it in" — Gemini's redrawn bay
# (Downloads/Gemini_Generated_Image_39814a2bd22a1f51.jpeg, 704 x 1376; the arch's axis at x 318, not the image's centre; the
# stone rows 236..1123 = the cornice's top to the ground). The tile: the RIGHT half (axis -> x 704: the opening, the right
# respond and pier) and its MIRROR on the left — symmetric, so neighbouring bays join pier to pier: 772 x 888 px (6 m tall,
# 5.22 m wide, 0.87 : 1). argv: the Gemini image, the out png.
import sys
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
AXIS, TOP, GROUND, RIGHT = 318, 236, 1123, 704
im = Image.open(SRC).convert('RGB')
half = im.crop((AXIS, TOP, RIGHT, GROUND + 1))            # 386 x 888
tile = Image.new('RGB', (half.width * 2, half.height))
tile.paste(half.transpose(Image.FLIP_LEFT_RIGHT), (0, 0)); tile.paste(half, (half.width, 0))
tile.save(OUT)
print('tile', tile.size)
