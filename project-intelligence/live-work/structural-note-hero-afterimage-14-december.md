# Structural note: the afterimage bursts on the post foundation (14 December 2026, session 3)

**✔ APPROVED BY CARL, NOT ROUTED (14 December 2026, session 3): *"No, just build it. if you film it i will give you feedback on it."*** Was: for Carl to route to the Architect; PROPOSED. CLAUDE.md 5a: the afterimage was foreseen by the approved
foundation note (`structural-note-hero-post-foundation-14-december.md`, "The order proposed" 3), but three of its parts are
structural and were not: new buffers, the foundation running in shot 3, and where the trigger is read from.

## The brief (Carl, 14 December 2026, D-101, verbatim on the framework page)

- PURPOSE: *"the shock of the landing of the logo makes it come apart. The effect of the afterimage are a couple of moments of
  discombobulation."* / *"It can be seen as the blobs momentary confusion. They merge frequently, trying to get the
  collective wherewithal to reform the logo"*
- *"a still camera, and should happen twice. for between 500ms and 1s."*
- *"seeing as the merges are choreographed that would be better rather than the clock. Place to do it would be the 2 holds
  after the pan."*
- House rule 16: no effect pops on or off. A burst stops laying trails and the old ones DECAY.

## The measurement (`live-work/hero-afterimage-merges-14-december.log`, script `scripts/hero-afterimage-merges-14-december.mjs`)

The bench stepped at 1/60 s, two runs, identical results (the choreography is deterministic).

| Hold (measured: camera still) | Merges in it (blob pairs whose surfaces join) |
|---|---|
| **Hold 1**, after the push-arc: STORY **9.63 → 11.62** (1.98 s) | **10**: the first at 9.77 (0.14 s in), then 9.87, 9.92, 9.98, 10.27, 10.43, 10.92, 11.00, 11.47, 11.55 |
| **End hold**, after the mirrored arc: STORY **16.32 → 18.33**, the cut (2.02 s) | **~30**, the first on the camera's landing frame (16.32). From **17.02** the blob count falls (10 → 9 → 8): the RE-FORMING has begun, the blobs gathering into the logo |

⚠ The join is a proxy from the blobs' centres (three's field: two equal balls' surfaces meet at D ≤ 2√(s / (iso/2 + 12))).
NOT watched: the squash (blobs pressing the floor are wider), blob-to-pool merges, the picture. To be checked by eye on the
chosen merge before the trigger is built on it.

## Decision 1: two new full-screen buffers, our own passes

The trails need the last frame's result: one buffer read, one written, swapped each frame (three's `AfterImageNode` does the
same). **Two single-sample half-float targets at the drawing buffer's size, in `hero-post.ts`**, created and warmed with the
foundation, freed by us on dispose.

- Memory: 8 bytes a pixel each. Carl's window 1896 × 946: **~14 MB each, ~29 MB the pair.** A 4K screen at DPR 2: ~66 MB
  each. ⚠ Priced against the audience's devices (rule 13).
- **Rejected: three's `afterImage()` node.** It draws its own passes nested inside the frame and builds its pipelines at first
  use: the first burst would stall (the approved note's Decision 3; the `bloom()` lesson). Our own quads, warmed before the
  loop, as the glow's passes.
- **Rejected: half resolution.** Halves the memory but softens the trails. Shot 3's holds are close to the blobs and may
  fall under rule 10 (no blur); that is Carl's call, so full size is proposed.
- **Changed from three's shader, stated:** three clears a trail pixel in one step when it falls below 0.1 (a hard cut-off).
  Ours fades it to zero instead, so a trail's tail cannot snap off on the lit floor (rules 11, 16). The fade's length is set
  from the frame time, so a burst lasts the same at 30 or 60 fps.

## Decision 2: the foundation runs in shot 3's two holds

Today the foundation is switched on in shot 1's window only (the glow); elsewhere the frame is drawn plain. The bursts need
it on from the merge to the end of the decay. Proposed: on for each burst's window only, switched at the hold's start (the
camera already still).

- ⚠ **The switch must be invisible.** The probe proved the switch identical to the pixel in shot 1. Shot 3's holds draw what
  shot 1 did not: the blobs (MarchingCubes), the pool and its heat, the wet floor's reflection of the blobs. **Re-proved by
  frozen-frame compare in each hold before the burst is built.**
- At the CUT (the end hold) the history is cleared: the whole picture changes there, so clearing is not a pop, and it stops
  shot 3's trails ghosting into shot 4.
- Hold 1: burst (≤ 1 s) plus its decay must be finished before the mirrored arc starts at 11.62, or the moving camera
  smears the whole frame. From the first merge (9.77) that leaves 0.85 s of decay after a 1 s burst.

## Decision 3: the trigger is read from the scene

A merge event is computed in `hero-scene.ts` from the same blob centres the field is built from (`updateCubes`'s `balls`),
exposed on the direction read-out. One source.

- **Rejected: the measured story times written in as constants.** That is the clock again; it goes stale if the blob count,
  speed or the holds move.
- **Rejected: the harness's copy of the join formula** as the trigger. The script copies `fieldParams`; a trigger sharing a
  constant with the instrument that checks it cannot fail (memory: the q5-stutter harness).

## Decision 4: the trails masked to the blobs (amended, 14 December 2026, session 3)

Carl placed the SECOND burst on the film: **STORY 14.83 → 15.92**, in the mirrored arc, the camera MOVING (*"start it here and
keep it on. Not dor single frames, the eyr will miss it ... then end it here. on and off"*), and ruled the trails to the blobs
alone: *"no, just the blobs."* So this burst is placed by TIME (14.83 has no merge; 15.92 is blobs 5 and 7), and the whole
frame cannot carry it (the moving camera would smear the floor).

- **The mask: the glow's pattern, not a new mechanism.** The blobs drawn alone into a single-sample mask target (as the
  text is for the glow), each mask pixel kept only where the scene there is not nearer than the blob (the 14 December
  glow-through-a-blob fix: the scene's depth). The trail is laid from the masked pixels only; the rest of the frame is the
  scene as drawn.
- **One mechanism for both bursts:** hold 1's burst goes through the same mask (the same look; no second mode). ⚠ The
  Builder's choice, stated for Carl.
- **Cost:** the blobs drawn a second time (the mask pass) inside each burst's window only; the field is computed ONCE
  (`updateCubes`), the mask draws the same geometry. Shot 3 measured 5.0 ms GPU (~11.7 ms room, headless). Priced with the
  Inspector before Carl judges. (10 November: the raymarched liquid's own mask once halved the frame rate; a different
  technique, but the reason to price it.)
- **Memory:** a mask target added (the glow's is half size, half float: ~3.6 MB at Carl's window).
- **The foundation also runs through 14.83 → the decay's end** (the arc), the switch re-proved there as in the holds.
- **⛔ Off (Carl: *"when the order is given to off, the after image doesnt stop having ab effect. What ever trails are there
  would complete."*):** at 15.92 (and at hold 1's end) no new trail is laid; the trails already there DECAY AT THEIR OWN
  RATE to nothing: not hastened, not cleared. (Was: "fade out over ~0.4 s, gone before the end hold": withdrawn.) The
  foundation runs until the history is empty, then switches back to plain. Masked to the blobs, a decay that runs into a
  camera move does not smear the frame, so the hold-1 limit above (burst + decay before 11.62) no longer binds.

## The settings (delegated: Carl, *"youre at liberty to play with the settings ... just male it fit in the time frame we have"*)

Starting values, judged on the bench, not argued here: the damp ~0.80 a frame at 60 fps (converted from the frame time), a tail of
~0.4 s after the off; the decay also loses a small fixed amount each frame so a bright (HDR) highlight ends in the same time.
Burst 1: on at hold 1's fifth merge (10.27) for ~0.9 s, gone by 11.62. Burst 2: on 14.83 → 15.92, gone by 16.32.

## What it couples to (5b)

The holds' times (`hero-direction.ts` `BLOBS_SHOT`, `BLOBS_MOVE`; the end hold ends at the live cut, `mergeS`); the
foundation's switch and warm-up (`hero-post.ts`); the 72 measuring scripts that call `renderer.render` (they draw plain:
any script judging the afterimage uses `__heroBench.draw()` and says so); the Inspector (new named passes).

**Files:** `hero-post.ts`, `hero-scene.ts`, `hero-direction.ts`, `hero-bench.tsx`: all open in `chunk-scope.json`.

## For Carl to rule

1. The three decisions above (with the Architect).
2. **Which merge in each hold.** Hold 1 has ten; the first falls 0.14 s after the camera settles. ✔ **Hold 1: the FIFTH (Carl: *"on hold 1 pick 5."*): blobs 5 and 8, STORY 10.27.** Burst + decay ≤ 1.35 s to the arc. The end hold's first is on
   the camera's landing frame.
3. ✔ **SUPERSEDED by Decision 4:** Carl placed the second burst in the arc (14.83 → 15.92), not the end hold (*"not on the close up"*). Was: **The end hold is where the re-forming begins** (blobs absorbed from STORY 17.02): the blobs finding their wherewithal.
   A burst of confusion there, before 17.02, or after it.
