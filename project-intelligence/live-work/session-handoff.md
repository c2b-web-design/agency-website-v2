# Session Handoff — 16 December 2026 (Wednesday, session 2) → next session. THE FLOOR REFLECTS THE WORLD; THE TEXT's REFLECTION LEGIBLE BUT WITH A GPU FAULT OPEN; NEXT: THE FAULT AND THE COST

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 16 December session 1's (rewritten as this was written).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101, every entry dated 16 December 2026, session 2 (the tail of `decisions.md`). Written at Carl's word:
*"compaction is35% Write a handoff, we will come back to it next session."*

## WHERE THINGS STAND

- **COMMITTED AND PUSHED:** `82e8d45` (the back wall's fill rebuilt from real blocks; the hemisphere's radial fall-off from the
  logo; the corridor lamps at the painting's fitted light, aimed, `bayGain` calibrated; the colonnade traced in the marble; the
  plinth and the logo in the reflection; the streaks weighted/jittered; new dials open their folder once) and `44b6ae3` (the
  plinth's rounded edges softened — Carl: *"Thats way better, a lot more subtle."*). Clean-checkout builds passed.
- **THE BASELINE (Carl: *"ok, we have a baseline"*):** the reveal LINEAR as before; the easing, the rounded fall-off and a clearer
  cut were tried and REVERTED (proven frame by frame against take 1).
- **⛔ UNCOMMITTED, ON THE BENCH — THE TEXT's REFLECTION (Carl's: the text reflected like the logo, building with the descent by
  the angle alone):** `hero-scene.ts` (the text joins the wet floor's reflection layer from the marble's entrance; `setTextPlane`),
  `hero-marble.ts` (on the text's side: fade with height, own strength, own streak; `reflectionRes`), `hero-wet-floor.ts` (the
  reflector at a quarter while wet, `keptRes` once dry; resized in `update`), `hero-bench.tsx` (dials "text refl: strength /
  fade (cm) / streak", "refl. sharpness (after rain)"). tsc clean, eslint silent. Seen at HOME (strength 2, fade 300): the
  headline and subtext mirrored and LEGIBLE. ⛔ WHY LEGIBLE (Carl, the session's end, with a close and a wide still): *"zooming
  in closer the logo reflection has form and the text looks like this. Zooming out the logo still keeps its form yet the text
  has lost all credibility. Hence trying legible texr."* — the logo's bold form survives the quarter picture and the streak;
  the text's thin strokes became bars (no credibility). Carl's frames were of the striped version (not reloaded).
- **⛔ THE FAULT (open, the reason it is not committed):** at the switch of the reflector's resolution (quarter → half, when the
  wet window ends) ONE frame raises *"GPUValidationError: Destroyed texture … used in a submit"* — a draw queued with a picture
  already destroyed (a possible one-frame glitch; the hero allows none). Moving the resize to the start of the frame
  (`update`) did not cure it: the destroyed texture is then the NEW half-size one — something resizes it again inside the frame.
  Not yet found. Suspects: the reflector's per-camera targets (the post passes render the scene from other cameras), or the
  marble's sampling bind group not refreshed after a resize (`logoPic` = `target.texture`).

## NEXT (Carl's order: *"we will get to the cost in the next session"*)

1. **The fault above** — find what resizes the target mid-frame; fix; prove with zero page errors through the switch.
   Fallback if it cannot be cured: no runtime resize (one resolution throughout — re-measure the rain's cost first).
2. **THE PRICE (D-108), with the Inspector, Carl's tab closed:** the colonnade's traced reflection (per floor pixel); the logo
   AND text drawn a second time every frame from the marble's entrance to HOME; the reflection's resolution (quarter vs half).
2a. **The text's reflection is UNLIT — its face dark, its extrusion white** (Carl, the session's end: *"im puzzled as to why
   the text reflection face is dark yet the extrusion is white."*; his bench values then: strength 6, fade 300, streak 0,
   sharpness 0.5 — *"its looking better. text is more legible."*). CAUSE (read in the code, not yet proven by a render): the
   reflector's camera sees `WET_FLOOR_LAYER` ONLY, and three filters LIGHTS by the camera's layers too — the text is lit by the
   scene's lights (default layer), so in the mirror it gets none; only its self-lit Fresnel edge (`hero-text-material.ts`'s
   `emissiveNode`, strongest at grazing: the extrusion) shows. The logo is lit in the mirror because it carries its OWN light
   list. FIX proposed: the text's lights also on `WET_FLOOR_LAYER` (the logo unaffected). Not built (Carl's choice of when).
3. **The text reflection's levels** — Carl tuning on the bench (strength 2, fade 300 seen); then film the descent
   (`scripts/hero-descent-glow-film-16-december.mjs` — the descent window; its stamp prints the glow, now 0).
4. Commit the text reflection once 1 is clean.
5. ⛔ **GOD RAYS — CARL's DECISION, after the text reflection** (Carl, the session's end: *"After the text reflection i have to
   decide if there will be any Godrays. im aware of overkill, like having too many plugins in a DAW to play with. If not- its
   the stars for you and me and our other colleages."*). His to decide; nothing to prepare unless he asks (D-108: price any
   layer adopted). If no god rays → item 6.
6. ⛔ **THE LAST THING: A NIGHT SKY ABOVE THE ARCHES** (Carl, 16 December 2026, session 2, after the final push: *"This will be the
   last thing we are doing. its an earlier image but it will break up the black above the arches and inform the viewer that it
   is a night sky."*). THE REFERENCE: `live-work/hero-night-sky-reference-16-december.png` (an earlier bench still: a few faint
   STARS — two or three white points — in the black above the cornice). ⚠ No star layer exists in the code now
   (`hero-scene.ts` searched: none); where those points came from in that take is not known — find it first. Then, as every
   layer: what it is in the world (a sky far beyond the colonnade's top, seen over the cornice), its light (it must not light
   the scene unless Carl wants it to), its cost (D-108).

## OPEN, CARL's

- **The radial reveal's appropriateness** — Carl: *"Im torn on whether its appropriate"*; put to him: the impact wave (now), the
  light reveals it, the water dries off it. Not chosen. The reveal's only note was its speed.
- **The cut into shot 6 reads as a jump cut** (STORY 42.96; frames missing to Carl's eye). Options put: a clearer cut (tried:
  `pushFrac` 0.65 — *"its lost its flow"*, reverted), one continuous move, a short dissolve. Not chosen.
- **"i think the bays have too much brightness"** — asked which (the bay pictures vs their light on the floor); never answered.
- The ceiling ring's colour; a darker corridor; the Architect's extruded soffits in reserve (the painted vault reads as a
  crescent from LOW and CLOSE only).
- Seen in Carl's wide still: the bay behind the logo BLACK when the bench camera is zoomed far out — the far plane (30.2 m;
  every camera must stay within 12.5 m of the centre for the back wall to draw: `hero-arch-depth-check-16-december.mjs`); the
  story's cameras are inside it. Not a fault of the story; a bench limit.
- Carl's bench Glow ceiling strength is at 0.36 (his 14 December value 0.5) — a panel value, not code; asked if intended.

## CORRECTIONS / RULES THIS SESSION (all in D-101 or memory)

- ⛔ **Carl's analogy names the EFFECT, not only the asset:** "the wrong asset" meant the text's REFLECTION, not its glow — the
  Builder built a descent glow (removed). Confirm which effect before building.
- ⛔ **Long dial names push lil-gui's slider and box off the panel** (Carl could not move "text reflection: strength (0 none,
  1 = the logo's)") — keep names short.
- The Glow folder's dials do nothing at HOME or after shot 1 (the glow is shot 1 only) — say so when Carl reaches for them.
- Measure before claiming a cause: the "jump" was the cut into shot 6, not the fall-off (a wrong fix was built first).
- `fallMin` etc. are dials: Carl sets values by eye; give him the dials, not the values.

## STATE

- The dev server is STOPPED (Carl, the session's end: *"commit and push and kill the server"*). Start it for the next session.
- **Committed and pushed at the session's end** (Carl's word), INCLUDING the text reflection with its open GPU fault (item 1).
- Carl, the session's end: *"next session is ok. i think we are onto it. ... weve made great progress today. its looking good so far"*.
- **Scope** (`chunk-scope.json`): the Phase 5 files open (incl. `hero-marble.ts`, `hero-wet-floor.ts`, `hero-scene.ts`,
  `hero-bench.tsx`, `hero-direction.ts`), `arch-front.webp`, `arch-back.webp`. Any other file: name it and ask.
- Films (Videos): `hero-touchdown-marble-reveal-16-december.mp4` (take 1, the baseline), `-take2` (eased), `-take3`
  (eased + rounded fall-off), `hero-clearer-cut-16-december.mp4`, `hero-descent-text-reflection-16-december.mp4` — Carl's to
  keep or delete.
- Scripts dated 16 December in `live-work/scripts/` (the static probe `hero-reveal-static-probe-16-december.mjs` was never run).
