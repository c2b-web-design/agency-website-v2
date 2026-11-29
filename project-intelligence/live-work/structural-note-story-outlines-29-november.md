# Structural note: the hero's assets as outlines on the camera bench (29 November 2026) — v1.0, FOR REVIEW

**For:** the Architect, through Carl (Workflow 5a: new furniture on the camera bench; a conversion shared by two benches).
**Status:** PROPOSED. Nothing is built. Rewrites route A v1.2 (`structural-note-hero-camera-direction-14-november.md`) with
Carl's answers of 29 November. The read it follows: `camera-bench-and-storyboard-29-november.md`.

## Carl's words (29 November 2026, verbatim; D-101)

> "so where the camera bench will be useful is the precise location of assets. They do not have to be fully built out. A 3d
> outline will suffice. All the assets can be put in there all at once and be colour coordinated. For example, the text and
> subtext can be white. Leaning logo- red. Landing logo- red. Cooled down logo hovering- red. Landing= purple( red+blue logo
> occupy same space) so all the assets can be put in the scene all at once and can be distinguished by colour."

> "so in conjunction with the storyboard and film do it sequentially. Text first. From there you can work out the heros
> Home. Then logo, then jump etc"

## What it is

- **On the camera bench, a new idea** (`?idea=story`): every hero asset at each of its KEY PLACES, as a 3D OUTLINE (edges,
  not a material), ALL SHOWN AT ONCE, told apart by COLOUR; where two states share a space their colours MIX (additive: red
  + blue = purple).
- **STATIC:** nothing moves on the bench. The WHEN is the storyboard's (`…\2026-11-29_whole-scene_home\events.md`, printed
  from the scene's clock); the bench gives the WHERE, for plotting the camera with the tools it already has.
- **SEQUENTIAL, one asset a step, each checked against the film:** (1) the text, and from it the hero's HOME; (2) the
  leaning logo; (3) the jump's landing; then on in the story's order (the blobs' region, the disc, the mould, the fall's
  landing, the rain, the steam, the cloth and the circle, the gold logo, the plinth, the floor webs). Carl approves each.

## Step 1: the text, the conversion, Home

**THE CONVERSION COMES FROM THE TEXT.** Both benches draw ONE layout (`heroTextLayout`, `components/showcase/hero-text.tsx`):
- the camera bench draws it UNTRANSFORMED, in its world cm (`hero-idea.tsx`, `HeroText`: a plain group at the origin);
- the hero places it with one similarity (`hero-scene.ts`, `buildText`):
  `m = T(TEXT_TIPS centre x, FLOOR_Y, TEXT_TIPS z) · S · T(−(x1+x2)/2, −tipY, −front)`, where S = `unitsPerCm` (~4.41).

So **hero world → bench cm = m⁻¹**, exactly, with no measuring. Everything after step 1 goes through it.

**Built in step 1:**
- the conversion: `heroToBench(point)` and `heroToBenchMatrix(m4)`, from `m`;
- the text's outline: white edges of the same geometry, at the origin (it IS the bench's frame);
- **the hero's HOME on the bench:** `HOME` (`(0, −49.2, 2566.2)` looking at `(0, 0, 0)`, fov 45) converted → a camera
  marker and its frustum, drawn; and the bench's Cam 1 able to stand at it (the idea's `home`, `IdeaHome`).
- **THE CHECK (a null control):** the bench's view from the converted HOME against the hero's frame at HOME (today's film,
  frame 0 after the text is in), the outline over the picture: the text's edges must land on the hero's letters within a
  pixel or two at Carl's window. Measured, not judged by eye alone.

## Decisions for review

1. **Where the conversion lives (a single source).** Proposed: a small PURE module (e.g. `components/hero/hero-frame.ts`)
   holding `TEXT_TIPS`, the similarity's construction and its inverse; `hero-scene.ts` imports it for `buildText` (a move of
   existing code, its output byte-identical: checked by comparing `m`), and the story idea imports it.
   - Rejected: the idea importing `hero-scene.ts` (pulls `three/webgpu`, the TSL and the whole scene into the bench for
     three numbers);
   - Rejected: re-deriving `m` in the idea (a second source of truth: Workflow 5a).
2. **Where later assets' places come from (step 2 on).** Proposed: a CAPTURE script runs `/proto/hero` frame-stepped (as
   the film) and, at each event's time from `events.md`, writes each asset's world matrix and bounds, converted to bench
   cm, to a JSON file the idea reads (`…/story-places.json`). The numbers come from the scene itself and are never typed.
   - Rejected: computing poses from the hero's code in the idea (the arrival, the fall and the circle are the scene's
     runtime state, not constants).
3. **The outlines' geometry.** The text: the layout's own. The logo: the hero's logo geometry (the maps worker's
   `logoGeometry`) drawn as edges, written once into the JSON or rebuilt by the idea. To decide at step 2.
4. **The idea is FURNITURE** (`bench-ideas.ts`'s rule): its own file, one line in the list, nothing in `camera-bench.tsx`.
   It leaves with the C2B site.
5. **The colours mix by ADDITIVE blending** on the edges (red + blue = purple where they coincide).
   - ⚠ Coincident lines can z-fight. Proposed: depth test on, depth write off, additive, so overlaps add rather than flicker.
   - Unverified until step 2's red and blue logos are drawn together.

## What it couples to

- `hero-scene.ts` (`buildText`'s similarity moved to the shared module; nothing else).
- `hero-text.tsx`'s `heroTextLayout`: both benches already depend on it; a change to the layout moves both, as today.
- `bench-ideas.ts` (one line); `IdeaHome` (the converted HOME).
- `events.md` (the event times the capture reads); the film's frames (the step-1 check).

## Files (Carl's authorisation needed)

- NEW: `components/showcase/story-idea.tsx`, `components/hero/hero-frame.ts`, a capture script in `live-work/scripts/`.
- EDIT (in `chunk-scope.json` already): `components/hero/hero-scene.ts`, `components/showcase/bench-ideas.ts`.
- NOT touched: `camera-bench.tsx`, `bench-chain.ts`, `bench-timeline.tsx` (locked).

## Not decided here

- The direction itself (which shots), Carl's when the scene is finished (14 November).
- The story clock on the bench's timeline, the SMPTE display, and the way back (a plotted move played in the hero). Those
  are later chunks; this note only places the assets.

## Amendment, 29 November 2026 (built under Carl's override; D-101)

- **The convention changed** (Carl: *"put the text on the x axis, just to the left of 0.0.0 … Try to mimic the hero scene
  exactly"*): the camera bench's world is now the HERO's world in cm, its floor at 0 — not the text layout's frame. bench cm
  = (hero − (0, FLOOR_Y, 0)) / S; the text goes on the bench through `SKETCH_TO_BENCH`.
- **Decision 1 resolved differently:** no code moved out of `hero-scene.ts`; `hero-frame.ts` is GENERATED from the running
  scene (`story-frame-capture-29-november.mjs`, two read-outs added: `sketchToWorld`, `floorY`).
- **The Home frustum removed** (it drew the film's frame from Home); a cross at the eye and the line of sight instead.
