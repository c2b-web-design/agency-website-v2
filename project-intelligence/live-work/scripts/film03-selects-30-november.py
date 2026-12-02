# FILM 3: THE SELECTS, IN CUT ORDER (30 November 2026; Carl: "yes, proceed" — check the ranges, cut the selects; D-101).
# Film 3 is the making of the FINAL scene: the discussion, the intro, phases 1-4; no misses, pivots or fixes; 30 min at most.
# Each clip: its source (a capture, a bench take, a still, or the CLEAN whole-scene film of 30 November), in/out, and the
# subtitle lines it carries (`07 Subtitles\subtitles-draft.md`). Written to `08 Selects\` as DNxHR HQ, 1920 x 1080, a
# CONSTANT 30 fps, no audio (films 01, 02, 04's format); a source of another size is fitted inside the frame, never cropped
# (black bars: Carl's-window captures are 1896 x 946). File name order = cut order, so Resolve's "Create New Timeline Using
# Selected Clips" builds the cut. Chat clips are framed from the OCR's anchors (`11 Log\ocr`, a sample every 15 s): the
# words appeared in the 15 s before the anchor, so a clip runs from ~18 s before to a few seconds after.
# Usage: python film03-selects-30-november.py [--dry]   (--dry prints the list and the total; nothing written)
import subprocess, sys, os, json
F3 = "C:/Users/Carl Buckley/Videos/C2B Films/03 The hero"
OUT = F3 + "/08 Selects"
DRY = "--dry" in sys.argv
# --only 01: rebuild only the clips whose (lettered) name starts with it; the rest are probed as they stand
ONLY = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None

def cap(day):
    base = f"{F3}/01 Discussion/{day}_discussion_screen"
    return base + ".remux.mkv" if os.path.exists(base + ".remux.mkv") else base + ".mkv"
SCENE = F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_clean/film.mp4"
INTRO = F3 + "/12 Takes/01 Opening and intro/2026-11-30_intro_2d-3d_home/film.mp4"
# THE SCENE AT HALF SPEED (frame-stepped at 1/60 s: true slow motion; film s = 2 x scene s): where a moment of the final scene
# is too quick for its captions (the jump flies 0.7 s, the plinth rises in 5)
HALF = F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_half-speed/film.mp4"
REF = F3 + "/00 References/"
def t(s):
    p = [float(x) for x in str(s).split(":")]
    return sum(v * m for v, m in zip(reversed(p), [1, 60, 3600]))

# (name, kind, source, in, out-or-duration, lines, what)
#   kind "v": a video from `in` to `out` (seconds or h:mm:ss); "s": a still held `out` seconds
CUT = [
 # 01 THE DISCUSSION
 ("01A_websites-are-built-like-a-printed-page", "s", F3 + "/12 Takes/01 Opening and intro/2026-11-30_text-dissolve_take3/home.png", 0, 10, "1", "the home page as it is now: flat HTML"),
 ("01B_the-home-page-scrolling", "v", F3 + "/12 Takes/01 Opening and intro/2026-11-30_home-scroll/film.mp4", 0, 20, "2", "the home page as it is now, scrolling: a page of information (Carl, 30 Nov: \"give them more picture\")"),
 ("01B2_a-3d-world-drawn-live", "v", cap("2026-11-14"), "0:42:08", "0:42:52", "3-5", "the bench running live: the lean, the jump, the blobs, the re-forming, a camera move, the rain (its controls showing)"),
 ("01B3_our-hero-is-a-scene", "v", SCENE, 9.0, 29.0, "6", "the scene as it is now: the blobs, the re-forming, the fall"),
 # 2 Dec (Carl: "theres a stall at the start of 01E"): the recording's first 23 frames (0.77 s) are the example starting up, all but
 # still; in moved 23 frames, out with it, so the clip keeps its 600 frames and Carl's cut and the captions do not move.
 ("01C_the-references-marching-cubes", "v", REF + "marchingcubes-wallx-8-november.mp4", 23 / 30, 23 / 30 + 20, "7-9", "the marching cubes example"),
 ("01D_the-references-rain", "v", REF + "rain-sliders-8-november.mp4", 0, 6, "10", "the rain example"),
 # 2 Dec (Carl: "image freezes here ... go to the website and film it again"): the 8 Nov recording slowed to a near-stop for ~2 s
 # (the example's orbit advances a fixed step per RENDERED frame, and the page rendered slowly while Playwright's recorder ran);
 # filmed again frame-stepped (film03-vdb-smoke-2-december.mjs): even motion, every frame. Same 5 s, same length.
 ("01E_the-references-smoke", "v", REF + "vdb-smoke-2-december.mp4", 0, 5, "10", "the volumetric smoke example"),
 ("01F_the-references-cloth", "v", REF + "cloth-8-november.mp4", 0, 6, "10", "the cloth example"),
 ("01G_the-references-projector-floor", "v", REF + "projector-floor-8-november.mp4", 0, 12, "10-11", "the projector example"),
 ("01H_the-concept-the-lean-sketch", "s", "C:/Users/Carl Buckley/agency-website-v2/project-intelligence/live-work/hero-concept-8-november/sketch-1-the-lean.png", 0, 28, "12-16", "our founder sketch: the lean"),
 ("01I_the-details-the-y-tips-on-the-floor", "v", cap("2026-11-09"), "0:04:22", "0:04:52", "17-20", "the details session: both y tips on the floor"),
 # 02 THE INTRO
 ("02A_first-the-words-the-dissolve", "v", F3 + "/12 Takes/01 Opening and intro/2026-11-30_text-dissolve_take3/film.mp4", 0, 7.7, "21", "the home page dissolving into the opening as it is now"),
 ("02B_the-material-edge-lit-ice-blue", "v", cap("2026-11-09"), "1:13:08", "1:13:38", "22-25", "the brief: ice blue, ever so subtle"),
 ("02C_home-square-on-the-words-baked-in", "v", cap("2026-11-11"), "1:46:12", "1:46:37", "26-28", "'This looks right to me'"),
 ("02D_the-courtyard-to-reflect", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-11_courtyard-env_blobs.mp4", 0, 30, "29-31", "the courtyard map in the scene"),
 ("02E_the-opening-as-it-plays-now", "v", INTRO, 0, 11, "32-37", "the intro: 2D, the 3D growing out of it, the subtext, the logo"),
 ("02E2_the-opening-close", "c", HALF, 0, 26, "34-38", "the intro again, closer and at HALF SPEED: a 2x crop of the left half"),
 ("02F_the-logo-the-lean-balanced", "v", cap("2026-11-09"), "0:28:57", "0:29:20", "39-42", "the lean: 'the balance looks good'"),
 ("02G_the-logo-fades-in-red-hot", "v", F3 + "/12 Takes/01 Opening and intro/2026-11-16_logo-fade_take2_solid-layer.mp4", 0, 14.6, "42-44", "the logo's fade, the family red, the studio light"),
 ("02H_the-floor-the-projector-pattern", "v", REF + "projector-floor-8-november.mp4", 20, 49, "45-46", "the projector example pattern"),
 ("02I_the-floor-a-glow-from-the-lean", "s", F3 + "/12 Takes/03 Phase 2 - rain, steam, floor/2026-11-18_floor-circle_step1_home-t1.0.png", 0, 16, "47-48", "the heat circle under the lean"),
 ("02J_the-floor-the-webs", "s", F3 + "/12 Takes/03 Phase 2 - rain, steam, floor/2026-11-18_floor-webs_take2_home-t1.0.png", 0, 16, "49-50", "the webs"),
 # 03 PHASE 1
 ("03A_the-jump", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-13_logo-arrival_take1.mp4", 0, 10.1, "51-55", "the jump, in its own profile"),
 ("03B_the-jump-in-the-scene", "v", HALF, 5.0, 21.0, "54-56", "the scene at HALF SPEED: the lean, the jump, the floor draining (scene 3 to 10 s)"),
 ("03C_the-landing-the-amber-disc", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-13_disc-grow_take1.mp4", 0, 23.4, "57-59", "the landing, the disc growing"),
 ("03D_a-viscous-fluid", "v", cap("2026-11-13"), "1:46:57", "1:47:20", "60", "'a viscous fluid would pool like that'"),
 ("03E_solid-to-liquid", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-13_emission_take10_3s.mp4", 0, 23.4, "61-64", "the emission, top to bottom, 3 s"),
 ("03F_the-orange-light", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-13_light-with-blobs_take1.mp4", 0, 10, "65", "the light rising with the blobs"),
 ("03G_the-dance-the-example", "v", REF + "marchingcubes-wallx-8-november.mp4", 20, 32, "66-68", "the example wall"),
 ("03I_the-dance-feeding-the-disc", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-13_disc-grow_take3_arrivals.mp4", 0, 17.5, "68-71", "each landing feeds the disc"),
 ("03J_the-re-forming", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/phase 1 logo.mp4", 0, 27.7, "72-80", "phase 1's re-forming, hardening and fall (the approved film)"),
 ("03J2_the-re-forming-close", "v", F3 + "/12 Takes/02 Phase 1 - the lean and the liquid/2026-11-13_reform_take7_fall.mp4", 20, 47, "76-80", "the re-forming, closer: floating, hardening, the fall"),
 ("03K_outstanding-phase-one-approved", "v", cap("2026-11-13_s2"), "2:31:42", "2:32:06", "81", "'Outstanding!'"),
 # 04 PHASE 2
 ("04A_the-rain-on-the-bench", "v", cap("2026-11-14"), "0:44:10", "0:44:40", "82-85", "the rain on the bench, falling on the red logo"),
 ("04A2_the-rain-in-the-scene", "v", HALF, 56.5, 66.0, "86-87", "the scene at HALF SPEED: the rain and the first steam (scene 28.25 to 33 s; the rain from 29.4)"),
 ("04B_the-steam", "v", F3 + "/12 Takes/03 Phase 2 - rain, steam, floor/2026-11-16_steam_take2_local-heat.mp4", 0, 11, "87-89", "the steam, reading the heat"),
 ("04C_steam-approved", "v", cap("2026-11-16"), "0:42:27", "0:42:50", "90", "the steam approved"),
 ("04D_the-wash-red-to-blue", "v", F3 + "/12 Takes/03 Phase 2 - rain, steam, floor/rain-wash_take2.mp4", 0, 11.5, "91-92", "the run-off washing red to blue"),
 ("04E_cooling-as-one-object", "v", F3 + "/12 Takes/03 Phase 2 - rain, steam, floor/2026-11-16_temperature_take1.mp4", 0, 20.2, "93-96", "the temperature: cooling as an object"),
 ("04F_wet", "v", F3 + "/12 Takes/03 Phase 2 - rain, steam, floor/rain-blue-wet_take1.mp4", 0, 11.5, "96-98", "the clear coat, streaks, beads"),
 ("04G_the-floor-turns-blue", "v", HALF, 66.0, 70.0, "99-101", "the scene at HALF SPEED: the floor blue under the rain (scene 33 to 35 s)"),
 ("04G2_the-floor-blue-close", "y", F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_half-speed/frames/2100.png", 0, 13, "100-101", "the final scene's blue floor in the rain, punched in (half-speed frame 2100 = scene 35 s); was a contact sheet"),
 ("04H_excellent-phase-two-approved", "v", cap("2026-11-18"), "2:33:57", "2:34:20", "102", "'Excellent!'"),
 # 05 PHASE 3
 ("05A_the-code-from-our-about-page", "v", REF + "about-code-rain-18-november.webm", 13.5, 24.6, "103-104", "the About page code rain, in its player (0-14 s is the page above it)"),
 ("05B_the-rain-becomes-code", "v", HALF, 70.0, 74.0, "105", "the scene at HALF SPEED: the last band turning to code (scene 35 to 37 s)"),
 ("05C_code-approved", "v", cap("2026-11-20"), "0:37:42", "0:38:05", "106", "'It looks great. Approved'"),
 ("05D_the-cloth-the-example", "v", REF + "cloth-8-november.mp4", 6, 18, "107-108", "the cloth example"),
 ("05E_the-cloth-made-ours", "s", F3 + "/12 Takes/04 Phase 3 - code drops and cloth/2026-11-20_cloth-colour-C/views.png", 0, 8, "109", "face on, ultramarine"),
 ("05E2_the-cloth-bigger", "x", F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_half-speed/frames/2085.png", 0, 6, "110", "the final scene's cloth hung over the logo, punched in (scene 34.75 s): no sphere, ultramarine, solid; was a contact sheet"),
 ("05F_the-cloth-fades-in", "v", HALF, 74.0, 78.0, "111", "the scene at HALF SPEED: the cloth fading in above the logo (scene 37.5 to 39.5 s)"),
 ("05G_one-circle-backwards-first", "v", cap("2026-11-26"), "0:07:34", "0:07:56", "112", "our founder's answers: the circle"),
 ("05H_the-circle-from-the-side", "v", F3 + "/12 Takes/04 Phase 3 - code drops and cloth/2026-11-26_phase3-circle_take4-cloth-1s-longer/side.mp4", 0, 13.8, "113-117", "the circle, upright, from the side"),
 ("05I_through-the-cloth", "v", F3 + "/12 Takes/04 Phase 3 - code drops and cloth/2026-11-26_phase3-circle_take4-cloth-1s-longer/both.mp4", 0, 13.8, "116-121", "Home and side together: the outline through the cloth"),
 ("05I1_the-outline-held", "x", F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_clean/frames/1275.png", 0, 8, "118-121", "the logo's outline in the cloth, held (the final scene, frame 1275, a 2x crop)"),
 ("05I2_through-the-cloth-from-home", "v", F3 + "/12 Takes/04 Phase 3 - code drops and cloth/2026-11-26_phase3-circle_take4-cloth-1s-longer/home.mp4", 0, 13.8, "120-121", "the outline through the cloth, from Home"),
 ("05J_collision-physics-approved", "v", F3 + "/01 Discussion/2026-11-26_discussion_screen_part2.remux.mkv", "0:13:25", "0:13:48", "122", "'now we get more of the collision physics. Approved'"),
 ("05K_home-the-cloth-fades", "v", HALF, 78.0, 92.0, "123-125", "the scene at HALF SPEED: the circle's end, home, the floor gone (scene 39.5 to 45 s)"),
 # 06 PHASE 4
 ("06A_the-marble-spreads", "v", HALF, 92.0, 97.0, "126", "the scene at HALF SPEED: the marble from the touchdown (scene 45 to 48 s)"),
 ("06B_the-spotlight-example", "v", F3 + "/12 Takes/05 Phase 4 - marble and plinth/2026-11-23_marble-spotlight-example_take2/film.mp4", 0, 4, "127", "the spotlight example's marble"),
 ("06C_marble-made-as-an-image", "s", F3 + "/12 Takes/05 Phase 4 - marble and plinth/2026-11-23_marble-gpt_take1/home-77s.png", 0, 17, "127-129", "the marble made as an image"),
 ("06D_the-plinth-rises", "v", HALF, 97.0, 104.0, "130-133", "the scene at HALF SPEED: the plinth rising level with the headline (scene 48 to 52 s)"),
 ("06D2_the-plinth-risen", "s", F3 + "/12 Takes/05 Phase 4 - marble and plinth/2026-11-25_plinth_take3-rise5s-shadow-warm/a_home.png", 0, 18, "132-133", "the plinth risen, the logo on it"),
 ("06E_its-own-soft-light", "y", F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_clean/frames/1559.png", 0, 9, "134", "the finished plinth and logo, punched in (its own fill); was a two-take comparison"),
 ("06F_plinth-approved", "v", cap("2026-11-25"), "0:21:27", "0:21:50", "135", "'Plinth looks great'"),
 ("06G_marble-and-gold", "s", F3 + "/12 Takes/06 The whole scene/2026-11-30_whole-scene_home_clean/frames/1559.png", 0, 16, "136", "the finished image, held"),
]
# ⚰️ DROPPED 30 November, their frames checked (kept as the record):
#  ⚰️ DROPPED 30 Nov (its frames show the chat, not the bench result): ("03E2_solid-to-liquid-on-the-bench", "v", cap("2026-11-13"), "3:58:00", "3:58:20", "64", "the emission on the bench"),
#  ⚰️ DROPPED 30 Nov (its frames show the camera bench, not the bench result): ("03H_the-dance-approved", "v", cap("2026-11-10"), "0:41:42", "0:42:05", "68", "'look, movement and behaviour look great'"),
#  ⚰️ DROPPED 30 Nov (its frames show the chat, not the bench result): ("04B2_the-steam-on-the-bench", "v", cap("2026-11-16"), "0:34:00", "0:34:15", "89", "the steam on the bench"),
#  ⚰️ DROPPED 30 Nov (its frames show phase 1 red floor, not the blue, not the bench result): ("04G2_the-floor-on-the-bench", "v", cap("2026-11-18"), "2:30:20", "2:30:40", "101", "the floor turning blue on the bench"),
#  ⚰️ DROPPED 30 Nov (its frames show the chat, not the bench result): ("05B2_code-on-the-bench", "v", cap("2026-11-20"), "0:32:10", "0:32:30", "105", "the code drops on the bench"),
#  ⚰️ DROPPED 30 Nov (its frames show the chat, not the bench result): ("06D2_the-plinth-on-the-bench", "v", cap("2026-11-25"), "0:17:00", "0:17:20", "130-133", "the plinth on the bench"),

def dur(c):
    a, b = (t(c[3]), t(c[4]))
    return c[4] if c[1] in ("s", "x", "y") else b - a

def build(c):
    name, kind, src, a, b = c[:5]
    out = f"{OUT}/{name}.mov"
    vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fps=30,format=yuv422p"
    if kind == "c":  # a 2x punch-in on the left half (the text and the leaning logo)
        vf = "crop=iw/2:ih/2:iw*0.03:ih*0.32," + vf
    if kind == "x":  # a still, 2x punched in on the cloth and the logo (the right of a Home frame)
        vf = "crop=iw/2:ih/2:iw*0.47:ih*0.12," + vf
        kind = "s"
    if kind == "y":  # a still, 2x punched in lower: the logo and the floor or plinth under it (the right of a Home frame)
        vf = "crop=iw/2:ih/2:iw*0.42:ih*0.3," + vf
        kind = "s"
    if kind == "s":
        inp = ["-loop", "1", "-framerate", "30", "-t", str(b), "-i", src]
    else:
        inp = ["-ss", f"{t(a):.3f}", "-t", f"{t(b) - t(a):.3f}", "-i", src]
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inp, "-vf", vf, "-r", "30", "-an", "-c:v", "dnxhd", "-profile:v", "dnxhr_hq", out]
    subprocess.run(cmd, check=True)
    return out

missing = [c[2] for c in CUT if not os.path.exists(c[2])]
total = sum(dur(c) for c in CUT)
for c in CUT:
    print(f"{c[0]:<48} {dur(c):6.1f}s  lines {c[5]:<8} {c[6]}")
print(f"{len(CUT)} clips, {total/60:.1f} min. Missing sources: {missing}")
if DRY or missing:
    sys.exit(1 if missing else 0)
os.makedirs(OUT, exist_ok=True)
# the FILE NAME is the cut order: each clip lettered by its place in its section (01A, 01B ...), whatever its name above
seen = {}
for i, c in enumerate(CUT):
    sec = c[0][:2]
    seen[sec] = seen.get(sec, 0) + 1
    CUT[i] = (sec + chr(64 + seen[sec]) + '_' + c[0].split('_', 1)[1],) + tuple(c[1:])
log = []
for c in CUT:
    out = build(c) if (not ONLY or c[0].startswith(tuple(ONLY.split(",")))) else f"{OUT}/{c[0]}.mov"
    probe = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "default=nw=1:nk=1", out], capture_output=True, text=True).stdout
    n = int([x for x in probe.split() if x.strip().isdigit()][0])
    log.append({"clip": c[0], "frames": n, "seconds": n / 30, "lines": c[5], "source": c[2], "in": c[3], "out": c[4]})
    print(f"built {c[0]}: {n} frames")
json.dump(log, open(f"{OUT}/selects.json", "w", encoding="utf-8"), indent=1)
print(f"DONE: {len(log)} clips, {sum(l['frames'] for l in log)/30/60:.1f} min")
