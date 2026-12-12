# CARL's CODE COLONNADE AS THE BLOBS' MAP (12 December 2026; D-101). Carl: "look in downloads and try that one" —
# `Videos\C2B Films\03 The hero\00 References\Golden Code Colonnade and Reflection.png` (copied from Downloads; 1508 x 1043, his image-model take: gold code rain filling the sky over
# the colonnade, the emblem, the wet paving). Resized to 1536 wide (1536 x 1062), then cropped to the map's 2:1 (768 rows) at
# the offset that puts its colonnade where the site's map had its own: rows 157-924, MEASURED by matching the two maps'
# side-brightness profiles over the arch band (mean error 4.3/255). Seam (left vs right column): 7.6/255 mean (the old map
# 10.6). JPEG 92 (the code sky take's size, D-108). argv: out.jpg
import sys
from PIL import Image
SRC = r"C:/Users/Carl Buckley/Videos/C2B Films/03 The hero/00 References/Golden Code Colonnade and Reflection.png"  # copied from Downloads, 12 December
im = Image.open(SRC).convert("RGB")
W = 1536
im = im.resize((W, round(im.size[1] * W / im.size[0])), Image.LANCZOS)
im.crop((0, 157, W, 157 + 768)).save(sys.argv[1], quality=92)
print("written", sys.argv[1], im.size)
