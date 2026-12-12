# The hero's close-up fixes and the professional polish — for the next session (11 December 2026, session 2)

Carl: *"We will do them all together in the next session ... we are going to need a full session for your professional
polish. Make a note of the fixes to be done. The reason this has come to light now is because we are close up. Approval
was given from Home."*

⛔ **Why now:** phase 2 (the rain, the wash, the steam) was judged and approved FROM HOME (R-107 – R-109). Phase 5's camera
puts the logo in CLOSE-UP, where faults invisible at HOME's 5.8 m are plain. Every phase approved from HOME needs looking at
again from the shots that now show it.

## A. The four close-up faults (Carl: *"you are correct and they are all minor"*)

Seen by Carl from his free camera, SQUARE ON and close in front of the logo, low, during the rain (one still; the Builder's
reading, ranked; NOT yet filmed or measured — film each from the shot that shows it, and from his angle, before fixing).

1. **The wash is not top to bottom.** Blue also along the BOTTOM (the c's base, the lower half of the 2's diagonal, the bottom
   bar) while red still holds the middle, its flame-shaped edges pointing UP into the blue. Run-off from the top cannot blue
   the bottom first. Where: the logo's material (`hero-scene.ts`, `logoMaterial`: `wet` from the run-off map) and the
   temperature (`hero-heat.ts`, LOCKED: cooling everywhere, faster where wet, conducting; its halo off the ink).
2. **A hard vertical line down the c's outer LEFT edge**, about a third of the way up: the shading cut, not curving round.
   Suspect: the steam's box edge (`hero-steam.ts`, LOCKED; its edge fixed for the close-ups this morning, `a481b47`, but
   not checked from square on) — unverified.
3. **A small blue notch inside the b's bowl**, its right side, about the height of the b's stem bottom: a wash patch or a
   gap in the surface — unverified.
4. **The RED LINE under the b's bowl curve** (Carl's crop: *"on the underside of the curve of the b theres a red line that
   gets cut off with water dripping off it. You can see here the implied geometry is darker, in shadow. From further away,
   from the shot position it looks off."*). The Builder's reading of the code (unverified on frames): each run of water ends
   at an edge facing DOWN, where it drips — the LAST place reached, so the last to cool; the downward face under the bowl
   takes that edge's temperature and holds a thin red line in shadow, ending where the curve shortens the runs above. A
   fix to consider: downward-facing edges cool WITH the face just above them (physically the drip edge, where water
   gathers, should not lag). Seen from the RAIN CLOSE-UP (shot 4) too.
5. (The Builder's, uncertain whether intended) **no reflection of the logo in the wet floor**, though the floor is lit and
   splashing.

## B. The professional polish — the film review's eight (D-101, *"THE FILM REVIEW — CARL HANDS OVER THE CRAFT"*)

| Suggestion | State |
|---|---|
| A beat before the first move after the Cam 2 cut | BUILT (`BLOBS_SHOT.beatS`) |
| Longer lenses for the close-ups | BUILT (`SOLID_SHOT.fov` 30°) |
| Lead room | NOT built, by choice (an eye-trace match across the cut serves better) |
| Breathing on long holds | NOT built, by choice (Carl: no cut on a moving camera; falls need a still frame) |
| Re-establish after the close-ups | BUILT as the drying wide (`DRY_SHOT`, then `DRY_PATH`) |
| Bookend on HOME | BUILT (`HIGH_SHOT`: down onto HOME exactly) |
| **Depth of field on the close-ups** | **OPEN — STRUCTURAL**, stopped for Carl: `structural-note-hero-lens-effects-11-december.md` |
| **Motion blur on fast action** | **OPEN — STRUCTURAL**, same note |

The note's order: (1) MEASURE FIRST, nothing adopted — a probe with the scene pass only (no effect): its frame cost at
Carl's window on the opening, the blobs and the steam; the opening's fade and the 2D → 3D hand-over looked at; (2) if
affordable, depth of field on the solidifying / rain close-up only (one shot, one effect) for Carl's eye; (3) motion blur
after, on the fall only, if 2 is approved. What it couples to: MSAA and the logo's alpha-to-coverage fade (a multisampled
target), the steam (no depth written), the text's selective glow and the 2D hand-over's colour, the background warm-up
(new pipelines → first-use stalls), the frame budget (the steam already ~30 fps headless; D-108: price it). New file
`hero-lens.ts` needs Carl's word. Best built in a fresh session (Carl's rule for substantial code).

## C. Also open

- The bench's cloth-and-gold story view (`story-idea.tsx` `ONLY_CLOTH_AND_GOLD`): DELETE when the work is done (Carl).
- The camera bench carries the edit only to its 30 s Cam 1 clip (shots 3 onward are on the hero only).
- Uncommitted: the D-101 lock record and this note (commit with the next push).

## D. FILMED, 12 December 2026 (Carl's close-up pose, his window 1920 × 945, frame-stepped; `scripts/hero-closeup-faults-film-12-december.mjs`, `scripts/hero-closeup-cut-ab-12-december.mjs`)

Carl, on his stills: *"you can see where the red band on the inside suddenly cuts off"* … *"here as well, on the 2"*.

- **THE CUT on the counters' inner walls (the b's bowl, the 2, the c)** = §A 3 (the blue notch) and Carl's new one. A/B at
  rain 3.0 s, one moment three ways: heat OFF makes it HARDER; **wet coat 0 REMOVES it** (the walls stay red, the notch
  goes). So it is the WET COAT (`hero-scene.ts`, `wet` → `clearcoatNode`): the run-off map restarts a run at every gap, so
  the up-facing wall under a counter is wet at once (below-top ≈ 0) while the wall just above it ends the run above (dry);
  the coat switches where the wall turns from facing sideways to facing up. `hero-scene.ts` is OPEN.
- **§A 1, the bottom first** = the run-off map BY DESIGN (`hero-maps.worker.ts`, `runoffMapData`): rain falls through the
  counters and lands on the lower strokes' up-facing edges. Physics for vertical rain, not a bug; whether it reads right
  is Carl's.
- **§A 4, the red under the b's bowl** — seen at rain 5 s on the outer underside: the temperature (the run's end, last
  wet). Not yet A/B'd.
- **§A 2, the c's outer left line** — NOT SEEN from this pose (0–7 s).
- **§A 5, the floor reflection** — absent in every frame.
- The wash is done by ~7 s at this pose (the last red at the b's stem foot); the cloth arrives ~11 s.
- **THE CUT — TAKE 3 BUILT, for Carl's eye** (`hero-scene.ts` only, `WALL_WET`; Carl: *"Yes, proceed."* on the bar *"we would
  not expect the atoms ... to be less energetic in a straight line"*): on the walls the wet coat FOLLOWS THE COOLING
  (full by a quarter of the way to blue); the face keeps its own front (approved, unchanged); `heat.share` now gets the
  face's front (heat off = the colour as before). Takes 1–2 (a warped ring of map taps) rejected by the Builder's eye:
  cream blotches on the up-facing walls. Film: `closeup-walls-take3-12-december.mp4` (scratchpad), frames at 3 s / 5 s
  show no cut on the 2 or the b. Uncommitted. Not yet judged by Carl.
- Carl saw takes 1–2 live (HMR): *"the rain got quite intense there"*, *"the gold not perfectly dry ... was interesting.
  Although not appropriate for us in this scene, it was good to see what is possible"* — RAISED, NOT CHOSEN for the hero
  (the cream blotches read as wet gold). On take 3: *"the line is still there, its better than it was and less noticable."*
  Carl's physics: *"The rain is falling straight down. Its going to fall on the top first and drip both the face and the
  back."* He is reviewing take 3's film (paused) for how the rain behaves on the logo.
- **DRIPS AND THE POOL — AGREED, HELD** (Carl, on the film: *"From the top area on the C + 2 there would be drips that land
  here"*; *"there are also 2 curved edges ... look at this droplet. Wheres that goona go. Also on the b. theres a gap, rain
  would pool there"*). The Builder's reading: water clings to an underside and runs downhill along it, dropping from its
  lowest point (or in drops along a steep overhang) — the 2's curve's droplet runs down the 2's diagonal's underside to the
  bar; the bar's top between the 2 and the b is a TROUGH (rain, the b's stem foot, the 2's run) that pools, then spills
  down the face and back. Two chunks: (1) drips — the rain's own drops released from drip points found from the ink
  (`hero-rain.ts` LOCKED + `hero-scene.ts`); (2) the pool. On opening `hero-rain.ts` for (1): *"yes but not yet."* —
  NOT opened; wait for Carl's go. ⛔ §A 1 (the bottom first) reads as RIGHT by Carl's physics (rain and drips land on the
  lower strokes).
- **THE BLACK COLD WALLS** (Carl: *"im puzzled why they are black. If the cold hasnt reached there yet should they be red
  and account for its shadow?"*; *"this effect is not consitent"*; *"the bevel is blue/cold ... the rain that has pooled, yet
  its black when it should be blue"*). PROBED (`scripts/hero-innerwall-cold-probe-12-december.mjs`, rain 3.2 s, the
  temperature's thresholds 0.15–0.17 = cooled beyond the air): the up-facing walls (the bar's top, the 2's diagonal top, the
  b's bowl bottom) ARE cold, as cold as their bevels; coat 0 changes nothing. So the colour is right and the REFLECTION is
  black: the cooled metal reflects the desk mark's JUDGING STUDIO (`LOGO_JUDGING_STUDIO`: five softboxes, all in front /
  above / below, on #0d0b09). An up-facing wall seen from a near-level camera mirrors the horizon BEHIND the logo — empty in
  that studio; the bevel tilts toward the front softboxes, so it reads blue. (A first probe at 0–0.02 showed the whole logo
  blue: the air's share alone.) Options put to Carl; nothing built.
- **NO BLACK — BUILT, a take** (`hero-scene.ts`, `NO_BLACK`: the world's blue at the horizon in the cooled reflection +
  never darker than a deep shade of its own colour; from the rain until the cloth dries it). Rain 5 s: the trough's top
  between the 2 and the b now a blue band (was black). Carl, live: *"this is good. the underside bevel- no black,"* —
  PROGRESS, not approval (end of chunk).
- Carl, live, on NO BLACK: (1) ✗ *"This is not good. with the black background in the scene it looks like missing
  geometry"* — the c's top outer wall (up-facing, between the front and back bevels) still reads BLACK; OPEN, not yet
  measured (the Builder's Chrome read of his pose was refused: ask before using his Chrome again). (2) ✔ progress: the c's
  counter bottom, *"the transitions at the edges of blue and red. its on the right lines, gradient like."*
- **NO BLACK take 2** (written when Carl stopped the call; `shade` 0.08 × the OWN HUE normalised, knee 0.1): typecheck and
  lint clean; at 5 s from the Builder's pose the c's top outer wall is navy, not black — Carl's black was from his own
  (unread) pose. Not judged.
- **THE STRAIGHT LINE, "THE LAST TO GO"** (Carl: *"you can see in the next frames the gradient coming in at the top. the
  straight line is the last to go."*). MEASURED (cold-beyond-air probe, 5 s): a near-VERTICAL straight edge on the b's
  bowl's right side — the RUN-OFF MAP's column boundary: columns under the counter restart their run at the bar's top
  edge (wet early); the columns just right of it run from the bowl's top (wet late); nothing spreads water sideways. It
  feeds both the temperature (`hero-heat.ts` reads the same front) and the coat, so the fix belongs in ONE source, the map
  (`hero-maps.worker.ts`, `runoffMapData`) — water wandering sideways as it runs down. File not in scope: asked.
- **THE WATER WANDERS SIDEWAYS — BUILT, a take** (Carl: *"yes, proceed."*; `hero-maps.worker.ts` ADDED to scope,
  `_runoffSpread12Dec`): `runoffMapData` now one top-to-bottom sweep, a cell reached from above (+1 cell) or along its own
  row across the ink (+`sideCost` 3 × a smooth noise 1 ± 0.6, knots 6 cm); `RUNOFF` carries the three dials. At 5 s (the
  cold-beyond-air probe) the straight vertical edge on the b's bowl is gone: a smaller red patch with a wandering edge; the
  stem's top-right takes the bowl's water in a wavy edge. Typecheck and lint clean. Not judged.
- Carl, pre-rain still: *"one last thing to drive the point home. Pre rain - only shades of red"* — THE REFERENCE for the
  rule: the walls in shadow are deep red, never black.
- **THE WET FLOOR's REFLECTION — BUILT, take 1** (`hero-wet-floor.ts` NEW, `_wetFloor12Dec`; note
  `structural-note-wet-floor-reflection-12-december.md` v1.0 option A; Carl: *"Authorised to use and yes, proceed"*, no
  Architect). Three's `reflector()` at half size, its mirrored camera on the logo's layer only (5); a disc over the rain's
  disc adds it — rippled, streaked (8 samples), Fresnel (water F0 0.02), soft rim; wet from the first landing (in over 2 s)
  to the marble's spread. Its pipelines in the warm-up's R. Seen at 5 s and 8 s from Carl's pose: the red and blue under the
  logo, rippled. Typecheck and lint clean. NOT MEASURED (cost: after, Carl's order); the first drop not yet checked for a
  stall. Not judged.
- **THE WET FLOOR's COST, FOR REFERENCE** (`scripts/hero-wet-floor-cost-12-december.mjs`; real time, fresh headless Chrome,
  1920 × 945, Carl's pose; rAF ms; the reflection's target 953 × 473). Clean runs: ON ×3, OFF ×2 (one OFF run discarded —
  Carl's hero tab was playing). Median / p95 / worst:
  - FIRST frames (−0.3 → 0.6 s): ON worst 100 / 167 / 150 ms; OFF 67 / 67 — **a hitch at the reflection's first frames**
    (the warm-up does not cover its first render: unverified which part).
  - BURST (the steam): 50 ms median both — no difference.
  - RAIN (5 → 8 s): ON median 34 / 50 / 50; OFF 34 / 34 — **often one 30 → 20 fps step** after the steam.
  - CLOTH (12 → 20 s): 33 ms median both; frames over 34 ms ON 66–77 of ~255, OFF 59–67.
  Levers, not built: the reflection at a quarter size (it is rippled and streaked anyway), and its first render made in the
  warm-up. ⚠ Headless on this PC, not Carl's Chrome.
- **THE WET FLOOR, take 2** (Carl: *"implement the fix first. decide which one is best"* — the Builder: both, they fix
  different things): `RES` 0.5 → 0.25 (target 476 × 236), and the warm-up makes the reflection's first real render (the logo
  in its opaque material into the sized target, after its pipeline is built). MEASURED, ON ×2: FIRST worst 83 / 83 ms (take
  1 ON 100–167; OFF 67); RAIN median 34 / 34 (= OFF; take 1 often 50); CLOTH over-34 frames 60 / 54 (OFF 59–67); BURST
  unchanged. The picture at 5 s: as take 1, slightly softer. Uncommitted.
- **THE CODE IN THE COURTYARD's SKY — take 1** (Carl: the blobs' black is the night sky they mirror; *"if we add and object
  in the sky, that would become distorted getting rid of most of the black"* … in code, the code rain's glyphs: *"Most
  fitting as thats fits into the story with our logo discombobulating"* … *"keep them so they come out as the colour of the
  blobs arches and courtyard floor. The blobs must be seen as they are now, only with a little less black spaces. Also,
  accross the night sky, the columns and sixe can be playrd woth given the medium"*). `scripts/courtyard-code-sky-12-
  december.py`: the original (`Videos\C2B Films\03 The hero\00 References\Golden c2b Emblem in Illuminated Courtyard.png`)
  cropped exactly as the site's (rows 128–895, matched), 64 columns of the shared glyphs (MS Gothic; kana + digits
  mirrored, c 2 b) in the arches' light (251, 208, 94), sizes 13–34 px, 3–10 a column, fading from the head and toward the
  pole, widened by 1/cos(elevation), wrapped at the seam, ADDED to the sky only (rows ≤ 205; every other pixel the
  original's). `public/hero-bench/courtyard-emblem-code.jpg` (JPEG 92: 426 KB, the original 415 KB), loaded by `hero-scene.ts` (the old file kept). Stills
  (`scripts/hero-blobs-sky-stills-12-december.mjs`, the blobs' arc at 0.2/0.5/0.8): the black caps now carry dim red
  glyph-work; a faint starburst at each top (the columns converge at the zenith). Not judged; uncommitted. Also: Carl's
  11 November approval of the DARK SKY (*"Wow ... the dark sky ... giving an anber edge to the blob"*) noted — the amber rim
  is kept (the arches unchanged).
- **CARL's CODE COLONNADE — take 2, LIVE ON THE BENCH** (Carl: *"look in downloads and try that one"*:
  `Downloads\Golden Code Colonnade and Reflection.png`, 1508 × 1043, his image-model take — gold code rain filling the sky,
  the colonnade, emblem and paving re-made). `scripts/courtyard-code-colonnade-12-december.py`: resized to 1536 wide,
  cropped to 2:1 at rows 157–924 (its colonnade matched to the old map's, error 4.3/255); seam 7.6/255 (old 10.6); JPEG 92,
  455 KB (old 415). `public/hero-bench/courtyard-code-colonnade.jpg`, now loaded by `hero-scene.ts` (the Builder's painted
  `courtyard-emblem-code.jpg` and the original kept for A/B). Stills at the blobs' arc 0.5: the tops carry DENSER dark-red
  glyph texture than the painted take (less black, evenly), the arches' bands as before; the starburst at each top MORE
  marked (the columns meet at the zenith). Not judged; uncommitted.
- **THE SPLODGE AND THE 2's STRIPE — take** (Carl: *"just before it cuts, theres a shade of blue that looks out of place. a
  light blue splodge"* … *"its where the straight line is on the b"* … *"is it not a coincidence that where the 2 straight
  lines were these are there?"* … *"looking what is happening locally in these locations it doesnt look right"*). The edit's
  rain close-up filmed as played (`scripts/hero-rain-closeup-edit-film-12-december.mjs`; the cut to the drying wide measured
  at story 32.67 s, the wash 0.79). A/B at 32.5 s (`scripts/hero-splodge-ab-12-december.mjs`): coat 0 took most of the
  splodge; NO IN-BETWEEN (any cooling point fully cold) left it → not the red/blue blend: the cooled metal's wet coat
  mirroring the judging studio's RIGHT softbox's hard edge (the b and the bar's end sit there from this camera). The 2's
  last red = the same cause as the old line (the longest run, too little sideways spread). Built: the cooled blue reads a
  FEATHERED copy of the studio (`JUDGING_FEATHER` 0.6), back to the hard one as the cloth dries it (the gold unchanged);
  `RUNOFF.sideCost` 3 → 1.5. Frames: the bar's patch without its edge; the 2's and the b's last reds rounded, wandering.
  Film: `rain-closeup-end-take2-12-december.mp4` (scratchpad). Not judged; uncommitted.
- **THE SPLODGE — take 3: the horizon blue REMOVED** (Carl on take 2: *"Its still there but now on th bevel as well"*).
  Closer crops: a VIVID blue patch on the b's inner wall/bevel, in takes 1 and 2. A/B at 32.6 s with `NO_BLACK`'s horizon
  band off: the patch GONE → it was the Builder's own world-blue band (a sideways wall mirrors the horizon). Removed (also
  wrong as physics: the floor lies below the horizon); the pooled tops stay navy on the rule alone (5 s, checked). Kept:
  the feathered softboxes, the wider sideways spread. Film: `rain-closeup-end-take3-12-december.mp4`. Side effect: the 2's
  face a less saturated blue than take 2 (it too had carried the band). Not judged; uncommitted.
- **EDGES COOL FIRST — BUILT, a take** (Carl: *"they do look un natural. if the edges had more gradient or that area
  faded/changed it would be an improvement"*; his crop of the c's top arc, edge blue fading into red: *"this to me looks
  more natural"*; `hero-heat.ts` opened: *"yes, proceed"*, `_heatEdges12Dec`). Each ink cell's distance to the edge (once,
  from the ink); an extra cooling `edgePerS` 0.8/s × (1 at the edge → 0 at `EDGE_CM` 2.5 cm, eased); a bench dial "edge
  cooling (/s)" in Heat (0 = as before). From Carl's pose at 3/4/5 s: the c's left red strip GONE (its edge blue, the face
  fading in); the b's underside and the bar's bottom edge blue, the last reds rounded patches inside. ⚠ At 3 s every edge
  is already blue round a red face: an outline — judge whether it reads as caused or drawn (the dial). Not judged.
- **THE DRIPS — BUILT, take 1** (Carl: *"The drips and the pool, Lets look at this"* … *"yes. proceed"*; `hero-rain.ts`
  opened, `_heroDrips12Dec`). `DRIP` (64 slots of the rain's own buffer past its live count; from rest under gravity; a
  streak lengthening with speed; the rain's splash; full while the wash runs, dying over 2.5 s after; stopped before the
  circle) + `dripPoints` in `hero-scene.ts` (the undersides' lowest points from the ink, one per flat bottom; landing straight
  down to the next metal or the floor; the gate = the wash reaching it; front and back edges). ⚠ FIRST BUILD BROKE THE RAIN:
  9 storage buffers in the step (WebGPU's default limit 8) — the drips' speed and wait merged into one (8). Seen at 7 s:
  drips from the 2's curved underside into the trough, splashes on the bar's top and the 2's diagonal. Film:
  `closeup-drips-12-december.mp4`. Not judged; uncommitted. Next: THE POOL (design to Carl first).
- **THE POOLS — BUILT, take 2** (Carl: *"implement it"*). `POOL_FILM` + `poolFilms` in `hero-scene.ts`: a water FILM a few mm
  deep (the tops are open front and back: no deep pool) in the lowest part of every concave inside bottom (a top cell
  sheltered in a counter): the trough between the 2 and the b, by the b's stem, the c's counter; the letter's whole depth;
  children of the logo; formed by the wash (half of it), rippling, faded as the circle takes the logo up. Take 1 (a white
  body) read as beige MASKING TAPE; take 2: no body colour, ADDED reflections only, rougher ripples. ⚠ In the edit's shots
  (all near-level: the rain close-up, the drying wide) the film is seen edge-on and BARELY SHOWS — physically honest (a
  film reflects the dark sky at a grazing angle). Not judged; uncommitted (drips + pools).
