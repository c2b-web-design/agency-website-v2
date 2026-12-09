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

**Status words:** SET (Carl's word) · APPROX (Carl's, to be refined) · PROPOSED (the Builder's, not ruled) · OPEN.

---

## SHOT 1 — Cam 1: HOME, then the move to the left

| | |
|---|---|
| **In** | FILM 00:00:00:00 (STORY −00:00:04:00) — SET (Home is shot 1, set in stone) |
| **Out** | the cut to shot 2 — OPEN |
| **Position A** | HOME: (0, −49.2, 2566.2) → target (0, 0, 0), fov 45° · cm (0, 88.0, 581.8) · **bench 0.00 · 0.88 · 5.82 m, turn +0.0°, tilt +1.1°, 22 mm** — SET |
| **Leaves Home** | *"Probably as the leaning logo appears"* — APPROX: the fade FILM 00:00:02:25 → 00:00:03:28 |
| **Position B** | (−2586.2, 43.6, 1107.4) → target (−0.1, −4.2, 0), fov 45° · cm (−586.3, 109.1, 251.1) · **bench −5.86 · 1.09 · 2.51 m, turn −66.8°, tilt −1.0°** — APPROX |
| **Arrives** | OPEN. PROPOSED: settled by the first blob, FILM 00:00:09:10 (≈ 6.5 s from the fade) |
| **Move** | an ORBIT about the same target: 66.8° to the left, out 582 → 638 cm, up 21 cm — the numbers' reading; its ease OPEN |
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
| **Position** | (578.2, 182.7, 803.4) → target (−4.7, 111.5, −6.5), fov 45° · cm (131.1, 140.6, 182.1); 227 cm from the target, 35.7° to the RIGHT, 4.1° above it, the aim raised ~25 cm · **bench 1.31 · 1.41 · 1.82 m, turn +35.7°, tilt −4.1°** — APPROX |
| **Move** | *"Cam 2 may not be static"* — OPEN |
| **Lens** | 45° — OPEN |
| **In the frame** | the blobs filling the frame; the text through them on the left, tinted by the scene's light |
| **Light** | OPEN |
| **Why (Carl)** | *"a first cut and youre in the thick of it ... From the sedate Home to here in the space of several seconds is quite a transformation, a journey."* |

---

## Open, method

- **Replicating a hero position on the camera bench** (Carl, 9 December: *"Moving the camera manually either by keyboard or
  controller on the camera bench i need to replicate the position."*) — the route is Carl's to choose.
- A timeline per idea (a new project opens empty: Carl's rule, its mechanism not built; structural).
- The way back: the hero playing a directed move on its own clock (structural, a note first).
