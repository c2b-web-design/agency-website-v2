# Structural note: directing the hero's camera — the bench plots, the hero plays the sequence. v2.0 (9 December 2026)

**For:** Carl, to route to the Architect (CLAUDE.md Workflow 5a: a third owner of the hero's camera; the hero reading the
camera bench's timeline; several takes and a timeline per idea on the bench; new shapes in the bench's shared chain file).
**Status: PROPOSED. Nothing in it is built.** Rewritten in full for route A, as v1.2 said it would be "when the move is due"
(Carl, 2 December: Phase 5 is now). **v1.2 and before: git `0377f20`** (v1.0's recorder on the hero bench, SUPERSEDED by
route A on 14 November; v1.2's four questions, three now answered — below).

## Carl's words

9 December 2026 (D-101, from *"PHASE 5's METHOD"*):
> "The way im going to do it is use the camera bench for individual shots. Once its in the Hero is to play it back from the
> beginning. As we go through the 4 phases previous assets can be removed from the bench. Thats why theres an overlap from
> the start."

> "These ideas will probably stay in some capacity. They come from camera positions and screenshots. Things ive noticed and
> noted while building. Seeing things individually is one thing, its how they fit together in a sequence."

> "yes, it should be perfected on the camera bench first. Thats why i had it built that way. From coordinates and
> descriptions we will get in the ballpark, only minor iterations or tweaks may be needed."

14 November (v1.2): *"its primary function is to plot camera position and movement ... Any camera movements can be mapped."*

## What is already in place (since v1.2)

- **The outlines** — every hero asset on `/proto/camera?idea=story` at its true place, by colour (`dd11ad8`); each phase's
  colour deleted once it is directed (29 November). *v1.2's questions 2 and 3: answered.*
- **The conversion** — `hero-frame.ts`, generated from the running hero: the bench's world is the hero's in cm, the floor
  at 0. The two pages line up exactly (measured 0–1 px, 29 November; Carl's eye, 9 December). *Question 1: answered.*
- **One ruler** — the hero's Camera panel and the bench's HUD read the same metres, turn and tilt (9 December, `e30be79`).
- **WHEN** — the guide film with FILM and STORY timecode (`…\2026-11-29_whole-scene_home\film-timecoded.mp4`) and
  `events.md`. **WHERE** — the hero's Copy. **The record** — `live-work/hero-shot-list.md`, one block per shot.
- **Left: question 4, THE WAY BACK** — this note.

## What this note does NOT decide

**The shots.** They are Carl's, in the shot list. This note is the instrument that plays them.

## The decision (proposed)

### 1. One timeline: the bench's, on the guide film's clock

The story idea's timeline on the bench IS the sequence: **its 0 = FILM 00:00:00:00** of the guide film; a clip placed at
2.83 s means FILM 00:00:02:25. Cam 1, Cam 2 … are its tracks; a cut is a clip on another track (the bench's one rule,
`sourceAt`). The ruler reads **SMPTE, FILM and STORY** (Carl's 16 November principle, still not done), with the scene's
events as markers from `events.md` (to place a move "on the first blob" by eye). Shots are perfected there, one at a time.

### 2. The hero plays the bench's timeline, from the beginning, on a refresh

- **The same evaluator.** The hero imports `bench-chain.ts` (pure, no imports) and asks `poseAtT(chain, T)` each frame —
  the function the bench itself plays with. One rule for what is on screen when, cuts included; no second evaluator.
- **The conversion at the edge.** The pose is in the chain's units → the bench's world cm (the chain's `units`) → the
  hero's world (`hero-frame.ts`'s scale and floor, inverted). Lens: the vertical fov as is; roll applied.
- **Where the timeline comes from — one switch, two sources:**
  - `?direct=bench` — **the bench's saved timeline for the story idea**, read at load from the browser (the two pages
    share one origin, so one storage). Carl edits a shot on the bench, refreshes the hero, sees it in the sequence.
  - `?direct=1` — **the PRINTED sequence**: a code file (`components/hero/hero-direction.ts`, the chain's data and a
    version). Printing = the Builder copies the approved timeline into it. This is what the site will ship.
  - No switch — the hero as now (Home, the orbit, flying).

### 3. The clock: anchored to the scene, not to the wall

The guide film runs a fixed clock; the live page does not. **The logo's fade waits for the scene to be built**: FILM
00:00:02:25 on the film, ~8.3 s from navigation on Carl's cold first visit (29 November). A move timed by the wall would
start before the logo exists. Read from `hero-scene.ts` (it computes this today for the floor, `sinceFade`):

- **Before the fade starts:** the camera holds the timeline's pose at the fade's FILM time (2.83 s) — HOME.
- **From the fade:** T = 2.83 s + seconds since the fade (the fade's own clock, then `OPENING.logoFadeS` + the story's
  clock). **Everything after the fade is deterministic** — the story is stepped by its own clock, frame-stepped and live
  alike — so the camera and the scene cannot drift.
- ⛔ **And the camera holds HOME until the 2D is gone** (C1, ruled): the first move waits for the scene's `subDone` + 250 ms
  as well as for its timeline time — whichever is later. (With the subtext's fade, 9 December: the 2D is gone ~FILM
  00:00:02:17 on the guide clock, just before the fade; on a slow load it may come later or earlier relative to the fade —
  hence an anchor of its own.) The fade anchors the clock; the 2D's going gates the first move. ⚠ One frame to check in the
  build: the film's `opening.done` at 00:00:04:00 vs the fade's start + 1.2 s = 00:00:04:01.

### 4. Who owns the hero's camera

Today: the mouse's orbit and the pad / keys (the fly rig). Directed: **the timeline owns it from the load**; the orbit and
the fly rig are idle. **Any fly input or drag hands the camera to Carl for the rest of that run** (the readout shows where
he is); a refresh plays again from the beginning. A directed run never writes the remembered pose.

### 5. The bench: several takes, and a timeline per idea

- **Several takes.** `bench-builder-take.ts` holds ONE take; a new version replaces it. A sequence needs one per computed
  shot: a LIST, each take with its own id (`shot-1`, `cam-2` …) and version, placed and replaced by id, withdrawn when
  taken off the list. Carl's own flown clips are never touched (as now).
- **A timeline per idea** (Carl, 9 December: *"When opening a new project the timeline should be empty"*): the chain's
  storage key per idea, so the story's shots never appear on another idea and the reverse. The present shared timeline
  stays the plain workshop's.

### 6. The move's shapes (v1.2 §4, kept) and ORBIT (new)

v1.2's MOVE stands: one eased clock driving path, aim and lens together; paths STRAIGHT, ARC (by its bend), PARABOLA; the
aim handed from point to point; the zoom in mm. **Added: ORBIT** — about a centre: angle, radius and height each
interpolated, the aim on the centre (or handed on). Shot 1 (Home → B: 66.8° about the same target, 582 → 638 cm, +21 cm)
is an orbit; a glide through waypoints only approximates one.

## ⛔ Constraints found — Carl's decisions, before the first playback

**C1. THE OPENING's 2D TEXT IS REGISTERED AT HOME ONLY.** The headline and subtext are HTML over the canvas, laid on the 3D
faces at HOME (`hero-bench.tsx`, `FLOW_REF`). The headline's 2D starts dissolving as its 3D grows, FILM 00:00:00:23;
**the subtext's not until FILM 00:00:10:02 (STORY 00:00:06:02)**, gone ~0.25 s later (`flow2d.headOut` / `sub1Out` in
`events.md`: the moment each 2D block starts its dissolve; the log's fade 0.25 s). **A camera move before then leaves the 2D
subtext fixed on the screen while the world turns behind it.** Shot 1's provisional start — as the logo fades in, FILM
00:00:02:25 — is inside that window. Options, each Carl's:
- (a) shot 1 leaves Home after the subtext's hand-over (FILM ≥ 00:00:10:02 — after the first blobs);
- (b) the subtext hands over earlier (reopens the opening's timing, *"thats better"*, 29 November);
- (c) the 2D subtext fades out as the camera leaves (changes what the visitor sees);
- (d) the move begins inside the window but so slowly that the 2D's drift stays under a set limit (a number to measure).
**⛔ RULED (Carl, 9 December 2026): (a).** *"the camera mustnt move until the 2d is gone. ive moved the camera and the 2d
subtext stays where it is while the 3d text moves. this is the first number to be aware of and note"* → **the 2D is gone at
FILM 00:00:10:10 (STORY 00:00:06:10)**: the dissolve starts at `subDone` (00:00:10:02) and lasts 250 ms
(`FLOW_FADE_OUT_MS`). **For the player: the camera holds HOME until the scene reports the 2D gone (`subDone` + 250 ms) —
an anchor of its own, not a time** (the opening's subtext runs on its own clock; its offset from the fade on a live load is
not assumed). (b), (c), (d) raised, not chosen.
**⛔ THEN THE SUBTEXT CHANGED (Carl, 9 December, a take):** *"have the subtext fade in and not reveal"* — both lines fade in
as blocks (`subFadeS` 1.0 s), the 3D under them, the 2D dissolved once the 3D is in. The rule stands (*"that rule still
applies. Its the camera that is moving"*); the number moves: **the 2D gone ~FILM 00:00:02:17 on the guide film's clock**
(computed; the film to be made again), just before the logo's fade. The gate in the player is the same event.

**C2. THE GOLD IS NEVER SEEN CHANGING (R-113).** In phase 3 the gold comes on behind the opaque cloth *"from HOME"*
(`hero-scene.ts`, the circle); the dry runs STORY ~00:00:36:11 → 00:00:36:23 (`events.md`). Every phase-3 shot is checked
against it: the logo's changing face hidden from that camera, or the camera elsewhere.

**C3. WHAT HOME WAS HIDING.** The scene was built and judged at Home. Off Home, each shot is checked for: the floor's
edges (they cut to black left and right, carried since R-114); the backs of the text (dark grey, the key is in front); the
logo's flat back (the lean and the landing face +X); the rain column's top (drops start 400 cm up, "above the frame at
Home", `hero-rain.ts`); the camera inside or near the steam's box (its raymarch starts at the camera); the cloth's back and
hang; any bench guide still drawn. Carl's rule for every shot: judge the whole frame.

## Alternatives rejected

- **v1.0, the recorder on the hero bench:** a second recorder store; superseded by route A (14 November).
- **v1.1, the scene on the camera bench:** the units, the idea contract, the draw twice; superseded by v1.2.
- **A second evaluator in the hero** (its own interpolation of the shots): two rules for what plays when, drifting apart.
- **Timing by FILM / the wall clock:** out of step on any load but the film's.
- **Copy and paste of the timeline as the way back:** kept for PRINTING only; for iteration, the refresh reads the bench.
- **Shot 1 as a glide through waypoints:** approximates the orbit; ORBIT states it exactly.

## What it couples to

- **`components/showcase/bench-chain.ts`** — shared, APPROVED, pure: read by the hero; gains ORBIT (and v1.2's MOVE);
  its Node check (`live-work/scripts/bench-chain-check-26-october.mjs`) extended; every existing kind unchanged.
- **`components/hero/hero-frame.ts`** — GENERATED, not edited by hand: the inverse conversion lives with the player (or the
  generator prints it).
- **`components/hero/hero-scene.ts`** — a read-out of the direction clock (§3) if the existing getters do not suffice;
  no change to the story.
- **`components/hero/hero-bench.tsx`** — the camera's ownership (§4); the switch; the player.
- **`components/showcase/camera-bench.tsx`, `bench-builder-take.ts`, `bench-timeline.tsx`** — several takes, the timeline
  per idea, the SMPTE ruler and markers.
- **The site, later:** ships the printed chain and the evaluator; never the bench's tools.

## What depends on the current structures (5b)

- **The flowing opening forces HOME** (the remembered pose ignored): kept — the sequence starts at Home.
- **The remembered pose beats HOME otherwise:** kept for undirected runs; a directed run never writes it.
- **The 2D opening's registration:** C1.
- **R-113's hidden gold:** C2. **The Home-only judgements:** C3.
- **The bench's shared timeline** (every idea's, today): split per idea (§5); Carl's flown clips in it stay with the
  workshop.
- **The single Builder's take** (`BUILDER_TAKE`, null since 9 December): becomes the list; the Vader move stays kept,
  unused (`VADER_MOVE_TAKE_4`).
- **The 26 October bench harness reads the HUD by pattern** (`camera-bench-verify-26-october.mjs`): the ruler change must
  keep it, or the harness is amended with it.
- **Phase 1–4's frame-stepped films** run undirected: unchanged unless a script asks for `?direct`.

## Cost (D-108)

The player: one `poseAtT` and a camera matrix a frame — negligible; the printed chain a few KB. **The cost that matters is
each SHOT's**: a camera close to the steam or among the blobs fills more of the screen with the costliest passes. Each
shot's frame cost is measured in the hero at Carl's window when it is printed.

## The build, smallest useful scope first

1. **The hero plays the bench (`?direct=bench`)**, anchored to the fade (§2–§4), with **ORBIT** (§6) and **the takes list**
   (§5) — and shots 1 and 2 placed on the bench as the Builder's takes, their open values PROVISIONAL and marked. Carl
   refreshes the hero and sees the flow (with C1 answered for the first look).
2. The bench's **SMPTE ruler and event markers**; **a timeline per idea**.
3. **Printing** (`hero-direction.ts`, `?direct=1`) and the loop back to HOME.

## Proposed files (NOT authorised)

Step 1: `components/hero/hero-bench.tsx`, `components/showcase/bench-chain.ts` (+ its Node check),
`components/showcase/bench-builder-take.ts`, `components/showcase/camera-bench.tsx`; `components/hero/hero-scene.ts` only
if a read-out is needed. Step 2: `components/showcase/bench-timeline.tsx`. Step 3: a new `components/hero/hero-direction.ts`.

*v2.0 written 9 December 2026 by the Builder for Carl and the Architect, from Carl's words and the code as read that day.*
