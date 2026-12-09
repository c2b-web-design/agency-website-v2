"""THE GUIDE FILM, TIMECODED (9 December 2026; Phase 5's method, D-101). Carl: "if we can record the whole scene as a guide
and i have the ability to pause it and get smpte accurate."

Burns TWO clocks into the 29 November whole-scene film (frame-stepped at HOME, 1560 frames, 30 fps; frame n = FILM n):
  FILM  - from the opening's first moment (frame 0 = 00:00:00:00)
  STORY - zero at the lean (`opening.done`, FILM 00:00:04:00 = frame 120); the pre-roll counts DOWN as -00:00:03:29 ... -00:00:00:01
SMPTE 30 fps non-drop. Writes a NEW file beside the original (refuses to overwrite); the original is only read.
Labels padded with no-break spaces (drawtext drops plain trailing spaces), every line 18 characters so they align.
The pre-roll's countdown: the first 120 frames reversed, timecoded from 00:00:00:01, reversed back.
Usage: python hero-guide-timecode-9-december.py <folder of film.mp4>
"""
import os
import subprocess
import sys
import tempfile

folder = sys.argv[1]
src = os.path.join(folder, "film.mp4")
out = os.path.join(folder, "film-timecoded.mp4")
if os.path.exists(out):
    sys.exit(f"REFUSED: {out} exists - nothing written")

LEAN = 120  # FILM 00:00:04:00, opening.done (events.md)
font = "fontfile='C\\:/Windows/Fonts/consolab.ttf'"
style = f"{font}:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=8:x=1896-tw-24"
graph = ";\n".join([
    "[0:v]split=2[a][b]",
    f"[a]trim=end_frame={LEAN},setpts=PTS-STARTPTS,reverse,"
    f"drawtext={style}:y=70:text='STORY -':timecode='00\\:00\\:00\\:01':timecode_rate=30,reverse[pre]",
    f"[b]trim=start_frame={LEAN},setpts=PTS-STARTPTS,"
    f"drawtext={style}:y=70:text='STORY  ':timecode='00\\:00\\:00\\:00':timecode_rate=30[post]",
    "[pre][post]concat=n=2:v=1:a=0[s]",
    f"[s]drawtext={style}:y=24:text='FILM   ':timecode='00\\:00\\:00\\:00':timecode_rate=30[out]",
])
with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8") as f:
    f.write(graph)
    script = f.name
cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", src, "-/filter_complex", script, "-map", "[out]",
       "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30", out]
subprocess.run(cmd, check=True)
os.unlink(script)
probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
                        "stream=nb_read_frames,r_frame_rate,width,height", "-of", "default=nw=1", out],
                       capture_output=True, text=True, check=True).stdout
print("written:", out)
print(probe.strip())
