# Session Handoff — 12 December 2026 (Saturday), session 2. THE LENS TRIED AND DROPPED; TWO STALLS GONE; THE POLISH WAITS FOR CARL's HOMEWORK

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 12 December session 1's handoff. Delete it at the
end of the session that reads it, once its replacement is written.

**The record:** D-101 in `decisions.md`, the entries dated 12 December (session 2), from "THE LENS, STEP 1 MEASURED" to "THE
POLISH WAITS FOR CARL's HOMEWORK"; `live-work/structural-note-hero-lens-effects-11-december.md` (now CLOSED). The work is
pushed at `2458012`; this handoff, the hero row of `current-sprint.md` and the last two D-101 entries in the commit after it.

## ⛔ THE NEXT SESSION — NOTHING SCHEDULED BY CARL

- **THE POLISH IS PAUSED until Carl brings his homework.** Carl: *"There are no short cuts, if you try, you get slop. If you
  research, learn and have a vision - it gets better. Put short, i need to do some homework on the polishing and we will go
  again."* It restarts from a FRAMEWORK — each shot's purpose and rules, then only techniques that serve them — not from a
  list of techniques. ⛔ Build nothing as "polish" meanwhile. If Carl wants help, the offer on the table: one page gathering
  what is already ruled (HOME in stone, no cut out of HOME, camera moves sparingly, one camera placed per shot, cut on
  movement, no glitch, D-108 pricing, close-ups under the microscope) with each shot's PURPOSE left blank for him to set.
- **Offered, not chosen (not polish):** measure where the rain close-up's frame time goes (~30 fps headless) — first whether
  the blobs' marching-cubes field still runs after the blobs have merged into the logo. Ask before starting.

## THIS SESSION (all pushed)

1. **The word count** (Carl: *"Address the word count issue first"*): `current-sprint.md` 4,718 → 2,244 words — the four
   longest workstream rows moved VERBATIM to `active-sprints/archive/sprint-3-detail.md`, one summary each. The required read
   ~8,150 words with a ~1,000-word handoff.
2. **The lens** (`hero-lens.ts`, BUILT AND REMOVED): step 1 measured — three r185's `pass()` draws the scene NESTED (call
   depth 1), where no warm-up reaches; option A (redirect the warm-up) built and measured ineffective; option D (the lens draws
   the scene itself at the top level, three's own target state) cost nothing measurable, the picture identical. Step 2, depth
   of field on the solidifying / rain close-up: +~9.5 ms a frame, its steps compile at first use. Carl: *"i dont think these
   lens effects are useful here"*, then the RULE below. The file deleted, the bench restored, `hero-lens.ts` removed from
   `chunk-scope.json`. All that was learned is in D-101 for any later post-processing.
3. **The rain-landing stall** (Carl: *"theres a stall when the rain falls"*): the warm-up built the rain phase's pipelines in
   another STATE than the draw's (the steam's two states on one render object; the opening's lights off; the pool film never
   warmed). `hero-scene.ts` `warmRainPhase` (`RAIN_PREWARM_S` 4) compiles them again, once, 4 s before phase 1's end, in their
   draw state. Worst frame 350–400 → 133–166 ms headless. ✔ Carl: *"not noticable"* (reloaded and incognito).
4. **The stall at the cut to the close-up** was the depth of field's first use — gone with the lens. ✔ Carl: *"its gone and
   the new dials are gone"*. Progress verdicts; the chunk's approval at its end.
5. Probes kept (`live-work/scripts/`, `*-12-december.*`): `hero-warm-miss-12-december.mjs` lists every render pipeline three
   builds SYNCHRONOUSLY in the loop, why (key, render object, shader text), every pipeline release and every frame over
   100 ms — the instrument for any future first-use stall. ⚠ Still seen, cheap now: the steam, drops, splashes and floor heat
   re-built at the rain's landing (their state changes there; cause not named).

## ⛔ CORRECTIONS / RULES GIVEN THIS SESSION

- **CLOSE-UPS ARE UNDER THE MICROSCOPE** (D-101; memory `project_closeups_under_the_microscope.md`): *"we dont need blur,
  bokeh or bloom. This is a close up to highlight craftmanship ... If anything, we need sharpness and clarity. W are putting
  ourselves under the microscope for clients to scrutinise at this point."* Scope: the close-ups (the text's glow not reopened).
- **A FRAMEWORK BEFORE CREATIVE LATITUDE** (memory `feedback_framework_before_creative_freedom.md`): Carl — *"My mistake was not
  to let you have at it, it was doing so without a framework."* He knows Resolve and its subtext: speak in those terms.
- **A shape decision is put to Carl even mid-fix** — done twice today (option A, then D), each approved before building.
- **Measure with Carl's tab idle**: two timing rounds were disturbed today (36 and 67 frames in 3 s) and discarded.

## OPEN (Carl's)

- Unanswered from session 1: the 1 December target in `current-sprint.md` "Standing" has passed; `context-rules.md` is the
  largest required read (4,448 words, mostly worked cases).
- From earlier: the plinth's edge line; film 3's title (music → title → cards); the films' hosting; Carl's big jobs; a
  Windows restart.

## STATE

- **Scope** (`chunk-scope.json` `files`): the Phase 5 four kept open across sessions — `hero-direction.ts`, `camera-bench.tsx`,
  `hero-scene.ts`, `hero-bench.tsx` — plus `hero-maps.worker.ts`, `hero-wet-floor.ts`, `hero-heat.ts`, `hero-rain.ts` (the
  last LOCKED by Carl's word: ask before editing). `hero-lens.ts` closed and deleted.
- The dev server STOPPED at the session's end on Carl's word (*"kill the server"*): the whole `next dev` tree, port 3000 free.
- Stills and timings of the session in the scratchpad (not kept).
