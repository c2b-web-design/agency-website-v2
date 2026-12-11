# The hero's shot list — Phase 5, the direction (kept like an EDL)

Started 9 December 2026 (D-101, *"PHASE 5's METHOD"* onward). **Carl directs; this file records.** One block per shot, in story
order. A SHOT ends at a CUT; a move inside a shot changes the camera's POSITION, not the shot (Carl, 9 December).

**The guide (WHEN):** `Videos\C2B Films\03 The hero\12 Takes\06 The whole scene\2026-11-29_whole-scene_home\film-timecoded.mp4`
— the 29 November whole scene at HOME (current: after `3874304`, the last change to the scene's behaviour), FILM and STORY
burned in, SMPTE 30 fps non-drop. FILM 0 = the opening's first moment; STORY 0 = the lean (FILM 00:00:04:00); the pre-roll
counts down as STORY −. Events by the frame: `events.md` beside it. Made by `live-work/scripts/hero-guide-timecode-9-december.py`.

**The positions (WHERE):** found on `/proto/hero` (Controls → Camera → Copy), hero units (4.411 units = 1 cm, the floor at
y −437.5). The Builder converts them to cm. `/proto/hero` and `/proto/camera?idea=story` line up exactly (Carl, 9 December).

**On the camera bench (its HUD, top right):** the same world in METRES — x from the centre line · y above the floor · z out
from the hero's origin; live as the camera flies (Home reads 0.00 · 0.88 · 5.82 m). Each position below also carries its
bench reading and the TURN / TILT it needs (degrees, the bench rig's: turn + = left, tilt + = up), computed from the hero's
target. **ONE RULER (9 December):** the hero's Camera panel now reads the same — position, aim (turn · tilt), target and
distance in the bench's metres — so the two pages' numbers are matched by eye; the hero's Copy keeps the raw units (+ `bench`).

**The rule for every shot (Carl, 9 December):** judge everything in the frame, not the subject alone; enhance the story AND
show the work in the best light, literally (the lighting is Phase 5's, with the camera).

**⛔ EVERY SHOT IN FOUR CHUNKS, IN THIS ORDER (Carl, 10 December):** *"First we establish position. Then what sort of
movement between positions. Then timing, when does it happen and how fast. Then what does the camera do, zoom, pan etc."* →
**1 POSITION · 2 MOVEMENT (its kind, between the positions) · 3 TIMING (when, how fast) · 4 THE CAMERA (zoom, pan …).**

**Status words:** SET (Carl's word) · APPROX (Carl's, to be refined) · PROPOSED (the Builder's, not ruled) · OPEN.

---

## SHOT 1 — Cam 1: HOME, then the move to the left

| | |
|---|---|
| **Chunk now** | ✔ 1 POSITION, ✔ 2 MOVEMENT (the arc), ✔ 3 TIMING (4.4 s from the headline grown) — on the bench (R-122, on the way). ⚰️ *Next (10 December): the push-in* — built 11 December as SHOT 3 below; the edit is on the page (10 December) |
| **Sequence** | ⛔ SET (Carl, 10 December): **the text appears → the camera moves into position → the subtext appears** (revealed while the camera is next to it; *"We will then alter the time the subtext will reveal"* — after the position) |
| **In** | FILM 00:00:00:00 (STORY −00:00:04:00) — SET (Home is shot 1, set in stone) |
| **Out** | the cut to shot 2 — OPEN |
| **Position A** | HOME: (0, −49.2, 2566.2) → target (0, 0, 0), fov 45° · cm (0, 88.0, 581.8) · **bench 0.00 · 0.88 · 5.82 m, turn +0.0°, tilt +1.1°, 22 mm** — SET |
| **Leaves Home** | ⛔ **NOT BEFORE THE 2D IS GONE** — SET (Carl, 9 December: *"the camera mustnt move until the 2d is gone"*). With the subtext now FADING IN (a take, 9 December), the 2D is gone at **~FILM 00:00:02:17** (computed; the guide film to be filmed again) — just before the logo's fade (00:00:02:25). ⚰️ Under the reveal it was FILM 00:00:10:10. The exact start after it: OPEN (*"as the leaning logo appears"* possible again) |
| **Position B — the END** | ⛔ **SET (Carl, 10 December, chunk 1: *"This is shot 1 end position."*)** · his Camera panel: **bench −5.52 · 0.58 · 1.84 m, turn −70.4°, tilt +2.7°, target −0.03 · 0.85 · −0.11 m, distance 5.83 m, fov 45°**, window 1401 × 695 layout px · hero units (computed from the panel, to the cm): (−2434.8, −181.7, 811.6) → target (−13.2, −62.6, −48.5) · against Home: the SAME distance (5.83 vs 5.82 m), **70.4° round to the left, 30 cm LOWER (58 cm off the floor), looking UP 2.7°**, the target 14 cm lower · Checked on his still: the headline whole, BOTH subtext lines whole on the floor (the requirement met). ⚠ The Controls panel covered the right ~18% of the frame (the canvas is the full window); the visitor sees that strip too |
| ⚰️ **Position B, 9 December** | (−2586.2, 43.6, 1107.4) → target (−0.1, −4.2, 0), fov 45° · cm (−586.3, 109.1, 251.1) · **bench −5.86 · 1.09 · 2.51 m, turn −66.8°, tilt −1.0°** — APPROX; ⚰️ SUPERSEDED by the END above (10 December) |
| **Arrives** | OPEN (the logo fully in 00:00:03:28, the jump 00:00:06:00 → touchdown 00:00:06:21, the first blob 00:00:09:10, the dance 00:00:11:01 → 00:00:18:01) |
| **Move** | ⛔ **AN ARC — SET (Carl, 10 December, chunk 2)**; the path and the AIM change TOGETHER, continuously — **no re-aim** (*"it must be a smooth movement"*); the aim corrected leftward during the arc so the text and subtext are NEVER out of shot; the END frame as set. Round the origin it is a constant radius (5.82 → 5.83 m), 71.6° of azimuth, 30 cm down. MEASURED (`scripts/shot1-arc-text-in-frame-10-december.mjs`): the aim swung straight loses the text off the left edge (17–93% of the arc, worst ~166 layout px out); corrected continuously (the text's centre moved evenly on screen from HOME's place to the END's) it is IN SHOT throughout — a pan peaking **7.4° left at ~60%**, 0° at both ends; tightest to the left edge ~32 layout px at ~68%. ⚰️ 9 Dec: an orbit 66.8°, out 56 cm, up 21 cm (position B) |
| **Lens** | 45° throughout — OPEN (a slight narrowing at the end would bring the logo closer: PROPOSED, not ruled) |
| **In the frame** | the text's depth revealed (flat from Home); its colour change, close; the logo fading in, the jump (mid-move), the landing; the blobs born; the amber web wide on the floor |
| **Known trades** | from the left, the lean and the landed logo are seen from BEHIND (face to +X; READ from the pose matrices; edge-on from Home CONFIRMED on the guide film, FILM 00:00:09:10) |
| **Light** | the lights placed for Home — OPEN (Phase 5's) |
| **Why (Carl)** | *"No one, short of Web Devs, are going to expect the camera to move. This is why this move is more powerful than a cut to Cam 2."* |

## SHOT 2 — Cam 2: into the thick of it (THE FIRST CUT)

| | |
|---|---|
| **In** | the cut — OPEN |
| **Out** | OPEN |
| **Position** | ⛔ **SET (Carl, 10 December, chunk 1; *"this is all from the same static position for Cam 2"*): bench 2.24 · 1.04 · 1.83 m, turn +50.8°, tilt −1.5°, target 0.00 · 0.96 · 0.00 m, distance 2.89 m, fov 45°** (window 1401 × 695) · hero units (computed, to the cm): (988.0, 21.2, 807.2) → target (0, −14.1, 0). Brief: *"close to the plinth, looking left"*, the FRONT of the logo, *"not in the middle of the blobs"* |
| **Movement** | ⛔ STATIC for its first use (Carl: *"the same static position"*) — chunk 2 |
| **Seen from it (Carl's five stills, 10 December)** | (1) the LEAN: the red logo FACE ON, filling the left half; the headline behind it, cut by it (*"buil"*, *"be seen."* show); the right half black. (2) the BLOBS: large, close to the lens (one cut by the frame's top), each reflecting the logo ("c2b" in them); the amber disc in the foreground; the text behind a blob. (3) the logo RE-FORMING, very close, filling the right, cut by the right edge; the headline small on the left. (4) the RAIN and the STEAM over the red logo, cut by the right edge; the floor turning blue. Only the cut's moment is used (a quick drop-in) |
| ⚰️ Position, 9 December | (578.2, 182.7, 803.4) → target (−4.7, 111.5, −6.5), fov 45° · cm (131.1, 140.6, 182.1); 227 cm from the target, 35.7° to the RIGHT, 4.1° above it, the aim raised ~25 cm · **bench 1.31 · 1.41 · 1.82 m, turn +35.7°, tilt −4.1°** — APPROX, superseded |
| **Move** | *"Cam 2 may not be static"* — OPEN |
| **Its place in the edit** | ⛔ SET (Carl, 10 December, of shot 1's END frame and the dark space right of the plinth): *"there will be a Cam 2 just in front of the plinth, closer and looking left. Cam 1 will have several seconds of footage but we will drop in Cam 2 footage over it."* → Cam 1's END frame stands as it is; the space on its right is served by the CUT to Cam 2, not by re-framing Cam 1 (the 9 December edit shape: a long Cam 1 base, Cam 2 dropped in) |
| **Lens** | 45° — OPEN |
| **In the frame** | the blobs filling the frame; the text through them on the left, tinted by the scene's light |
| **Light** | OPEN |
| **Why (Carl)** | *"a first cut and youre in the thick of it ... From the sedate Home to here in the space of several seconds is quite a transformation, a journey."* |

## SHOT 3 — Cam 1 again: the blobs' shot, the push that arcs round (11 December)

| | |
|---|---|
| **In** | the cut back from Cam 2 (0.4 s before the arrival's END; bench 16.45 s) — SET (10 December's take 2) |
| **Position A** | shot 1's END (where the cut lands) — SET |
| **Position B — the END** | ⛔ **SET (Carl, 11 December, chunk 1: *"if we cut to about here, we get close to the blobs and get the tint of the text in"*)**, read from the bench's remembered camera: **bench 1.92 · 0.83 · 1.95 m → target −0.25 · 0.76 · 0.15 m, turn +50.2°, tilt −1.5°, fov 45°** · hero units (846.4, −70.7, 861) → (−108.4, −103, 66.8). Cam 2's bearing, ~35 cm closer: reached by the MOVE, never by a cut back |
| **Move** | Carl: *"the push in past the text and getting closer to the logo coming apart ... arc around while keeping the blobs as the primary subject"*; *"A moving camera and moving blobs."* Take 1 (`hero-direction.ts` `BLOBS_SHOT`): ~116° round the front, the radius front-loaded, the azimuth back-loaded, height and aim linear; 1.8–2.9 m in front of the text; 7.9 m |
| **Timing** | 4.8 s, the raised cosine (bench 16.45 → 21.25 s); then the END HELD through the dance |
| **Verdict** | ✔ *"That looks great. Timing and speed are good."* (11 December; progress — approval at the chunk's end) |
| **Beat** | 0.5 s still on the cut back before the arc (`BLOBS_SHOT.beatS`; the film review) |
| **Part 2** | HOLD 2 s → a MIRRORED ARC 4.7 s round the front (44.6° → −44.6° from z, 2.74 m), CLIMBING 0.53 m to the top of "Websites built", the aim onto the blobs' centre, the lens 45° → 35° from the z axis's crossing (no text in the end hold) → HOLD ~2 s → the cut. Carl: *"The speed and the flow are good"* (`BLOBS_MOVE`) |
| **Out** | the CUT to shot 4 as the blobs become one (live; STORY ~18.33) |

## SHOT 4 — the solidifying and the rain: ONE close-up angle (11 December)

| | |
|---|---|
| **In** | ⛔ a CUT from shot 3's held END as the blobs become one: 0.8 s before the second-to-last blob reaches the gathering point behind the c (live, `mergeS`; STORY ~18.33 s). Carl: *"After the cut you can see the last bit of blob forming the logo in the new shot."* The connecting shot from the blobs: to come |
| **Position** | ⛔ SET — Carl's rain close-up (*"Looking right we should be this close"*): **bench 0.59 · 0.43 · 1.35 m → 1.35 · 0.51 · −0.05 m, turn −28.4°, tilt +2.7°, 45°**, on the logo's LEFT looking right; the same place for the solidifying (*"luck or serendipity"*) |
| **Movement** | the AIM raised by the fall's height (40 cm, live) so the logo is centred in the mould; STILL THROUGH THE FALL (*"its Einstein in an elevator. 2 moving objects cancel each other out"*); then a TILT down to the rain close-up from 0.15 s after the landing, 0.8 s. ⚰️ Take 1 a pedestal, take 2 a tilt following the fall |
| **Then** | held: the wobble, the steam, the rain (the steam's edge fixed for this distance, `a481b47`) |
| **Verdicts** | *"That looks a lot better"* (take 3); the cut: *"Far better than having the solidified logo there on its own."* (progress — approval at the chunk's end) |
| **Lens** | 30° (~45 mm), the camera 1.55× further back along its line — the same frame, flatter, truer metal (the film review) |
| **The rain's move** | from the wash's first showing (~26.7 s): a subtle 15% push + 4° pan RIGHT along the top toward the b, 7.5 s, ease-in only; *"more flow to it"* (`RAIN_MOVE`) |
| **Out** | ⛔ a CUT ON MOVEMENT (Carl's exception: into a wider, sedate shot) to shot 5 as the cloth starts to fade in (live; ~32.7 s), the move ~80% through |

## SHOT 5 — the drying: the establishing wide (11 December)

| | |
|---|---|
| **Position** | ⛔ SET — Carl: *"here is the establishing shot after the close up."* bench 1.54 · 1.28 · 3.39 m → 1.54 · 1.35 · −0.01 m, turn 0.0°, tilt +1.1°, 45°: square on, centred, the cloth above the logo (`DRY_SHOT`) |
| **Movement** | PROPOSED, take 2 (the Builder's, 11 December s2 — built UNASKED; Carl: *"you dont have to discard it. Im curious to see what youve come up with"*): `DRY_MOVE` — hold 1 s on the cut → a slow CRANE UP 30 cm, the aim fixed (STORY ~33.7 → 38.3, with the logo's climb to the cloth) → STILL before the logo comes down the front (the fall in a still frame). ⚰️ Run 1 also eased back 10%: brought the "t" of "built" into frame, dropped. ⚰️ Take 1: static |
| **Measured** | `scripts/hero-dry-geometry-11-december.mjs`, `hero-dry-move-check-11-december.mjs` (run 1): the gold's change HIDDEN behind the cloth (0 gold pixels across it); the static wide keeps the "t" out by ~2% of the half-frame only; the plinth's front cut by the frame's bottom once risen, the top half empty. ⚠ Take 2 (rise only) not yet re-checked on frames |
| **In the frame** | the cloth fading in (32.7), the circle 34.7–40.4 (the gold hidden behind the cloth, R-113), the cloth gone ~42 |
| **Out** | OPEN — what lies between it and shot 6: *"Then we can work out whats in between"* (Carl) |

## SHOT 6 — the plinth's rise: the next establishing shot (11 December, session 2)

| | |
|---|---|
| **Position** | ⛔ SET in principle (Carl's still: *"The next establishing shot will be this for the plinth rise."*) — LOW, from the logo's front RIGHT, looking LEFT and slightly UP: the gold logo large, upper right, its b cut by nothing; the marble plinth's front edge a long diagonal to the lower right; the marble floor's veins in the foreground; the headline and subtext small on the left, in depth. Read from the hero's remembered camera (Carl's Chrome, 11 December s2): raw `[1242.3, -171.6, 915.6]` → `[449.2, -207.2, -193.8]`, 45° · **bench 2.82 · 0.59 · 2.08 m → 1.02 · 0.52 · −0.44 m** |
| **The cloth in it** | Carl: *"We either keep it in or when we cut have it not be there as if the disappearance happens out of site. This brings up the issue of continuity, cause and effect."* FILMED (`scripts/hero-plinth-cut-film-11-december.mjs`, frame-stepped; shot 5's end still through the fall → CUT on the landing's frame → shot 6): the cloth a broad band across the top ~quarter of the frame (its folds and wavy hem: it reads as the cloth, not a sliver), still 0.5 s, faded by +1.7 s; the marble spreading below meanwhile; the plinth's rise carries the frame after. Carl: *"yes, i concur, leave it in. However, its exit could be better ... lift it out of the scene, but not straight up. Have it go back at 45deg"* → `hero-scene.ts` `CLOTH_EXIT` (take 1: 350 cm at 45° up and back, 2.5 s, eased in, no fade); filmed: it leaves the frame's upper left, clear by +1.9 s |
| **In** | ⛔ the CUT on the circle's LANDING (from shot 5, still through the fall) — IN THE EDIT (`PLINTH_SHOT`, Carl: *"Yes, proceed"*); checked: the cut on the landing's frame (STORY ~40.4) |
| **Movement / timing / camera** | OPEN |
| **Then** | the last move lands EXACTLY on HOME (the bookend; the story loops) |

---

## Candidates on record (14–16 November; `hero-camera-direction-14-november/camera-direction-note.md`), re-timed

Not shots yet: Carl's earlier direction and frames, mapped onto TODAY's clock (`events.md`, 29 November). Phase 1 is unchanged
since 13 November, so its times stand; the code drops' times moved with phase 2's rain.

| Story (today) | Candidate | Source |
|---|---|---|
| the dance, 00:00:07:01 → 00:00:17:01 | **UNDER THE DANCING BLOBS, LOOKING UP, WITH A SPEED RAMP** — *"First plotted move"*; the path threads between them (the lowest always 10–46 cm up). Fits Cam 2's *"may not be static"* — the Builder's reading | 16 Nov, item 12 |
| the re-forming, ~00:00:14:01 → 00:00:23:10 | **ACROSS THE TEXT** — low, left, the headline huge in front, the liquid logo in the mould beyond (*"This angle is great."*) | 14 & 16 Nov |
| the end of phase 1 | the camera **INTO POSITION for the rain**, close to the logo (zoom or position: open) | 14 Nov |
| the rain, 00:00:25:11 → | **CLOSE, "caught in the rain"** (the camera inside the rain's disc), then **THE PULL BACK** showing it LOCALISED; OBLIQUE for the wet look, LOW and RAKING for the beads | 14 Nov |
| the code drops' last band, ~00:00:30:27 → 00:00:31:10 (the note's 31:10–31:23 was the old clock) | **CAM 2 candidate: TO THE SIDE, ALONG THE LOGO's EDGE** | 16 Nov, items 14–15 |
| any | **FROM BEHIND, FLEETINGLY** (the text mirrored) | 16 Nov |
| the 5 s showcase after the plinth's rise (29 Nov) | **A SLOW STRAIGHT TRUCK ACROSS THE GOLD, low, near the plinth** — Carl's three stills, l → r in a straight line: *"look at the subtle way the gold changes because of the camera panning"* (the reflected studio slides across the letters: warm bronze → pale gold on the c and the 2, the b darkening). The Builder's link to the showcase hold; numbers to come (Copy at the start and end) | 9 Dec |
| the end (the showcase / before the loop) | **THE TOP-DOWN MOVE: A CRANE DOWN** — Carl's five stills: from HIGH OVERHEAD (the face copper-orange under the spotlight) down an arc to EYE LEVEL, FACE ON, close (pale bright gold), the logo centred throughout; the face DIPS NEARLY BLACK about two-thirds down (it reflects the dark above), then lights up as the camera lands — the gold comes alive at the end. The floor shadow reads "c2b" mid-move. An ORBIT in the vertical (elevation high → level, the radius closing). Numbers to come (Copy top and bottom); how long it lingers in the dark dip = its timing curve | 9 Dec |
| the end | **THE LOW ANGLE — LOOKING UP AT THE LOGO ON THE PLINTH** — Carl: *"look at the plinth, looking up at the logo- its a power move. its about dominance in a shot"*. Low, near the floor, the plinth a monument base in the foreground, the gold at its brightest (pale, studio-lit) against the black; the headline cut by the left edge (a lead-in, or a distraction: Carl's eye). The Builder: the logo's story is a RISE (molten red, level from HOME → gilded, looked UP to); the top-down move, carried on BELOW eye level, would END on it (one move, setting → dominance) — or a cut. Numbers to come | 9 Dec |
| the finished scene | **CAM 3: HIGH OVERHEAD** — the marble read as a surface; ⚠ the spotlight's reflection circles every 18.85 s on a load-dependent clock (decisions, 9 Dec); numbers to come | 9 Dec |
| phase 3 (the circle), phase 4 (marble, plinth, the 5 s showcase, the loop to HOME) | nothing on record yet — the notes predate both | — |

Standing principles (16 Nov): more than one camera; speed ramps sparingly; not a voyeur; each shot planned BACKWARD from the
next mark and its time; oblique is the logo's best light, small moves make the shading travel; the camera can hide part of a
transition (R-113's rule: the drying never seen).

## Open, method

- **Replicating a hero position on the camera bench** (Carl, 9 December: *"Moving the camera manually either by keyboard or
  controller on the camera bench i need to replicate the position."*) — the route is Carl's to choose.
- A timeline per idea (a new project opens empty: Carl's rule, its mechanism not built; structural).
- The way back: the hero playing the bench's shots from the beginning (Carl, 9 December: *"use the camera bench for
  individual shots. Once its in the Hero is to play it back from the beginning"*). Designed in principle in
  `structural-note-hero-camera-direction-14-november.md` v1.2 (route A: the bench plots, the scene stays; §1 one clock,
  §4 the MOVE's mathematics); its question 4 open; the note to be REWRITTEN for route A (+ moves anchored to the scene's
  events, several takes on the bench, a timeline per idea).
