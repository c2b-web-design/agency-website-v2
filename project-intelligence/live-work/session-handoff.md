# Session Handoff — 30 November 2026 (Monday). FILM 3: THE WORDS WRITTEN, THE SELECTS CUT, THE CAPTIONS BEING PLACED

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces the 29 November handoff. Delete it at the end of the
session that reads it, once its replacement is written. Written at Carl's word (*"compaction is 40% write a handoff"*).

**The record:** D-101 in `decisions.md`, from *"THE STORY OUTLINES, STEP 3"* (30 Nov) to the end. Film 3 lives in
`C:\Users\Carl Buckley\Videos\C2B Films\03 The hero\` (outside the repo).

## ⛔ NEXT SESSION: FILM 3 IN RESOLVE (Carl: *"Nexr session in Resolve"*)

Carl edits; the Builder logs and supports (the film edit pipeline: report what is in the frame, keep faults and suggestions
separate; edit choices are Carl's). Ready for him in `03 The hero\`:
- `08 Selects\` — 65 clips, 17.9 min, DNxHR HQ 1080p30, file order = cut order; `selects.md` (each clip, its source, its lines).
- `07 Subtitles\film3-captions-layer.mov` — the caption layer for V2 (ProRes 4444, the whole cut, 170 captions, 6 yellow →
  Subtract); `film3-captions.ass` + `film3-captions-rows.json` (re-time from his render if he trims: as film 04, a map of his
  cuts, then `film03-captions-build.py` adapted to read the render).
- Route: Media page → import `08 Selects` → Ctrl+A → Create New Timeline Using Selected Clips → the layer on V2 from 0.
- Open for Carl: film 3's title (*Breaking Out* a candidate); the cards (his Resolve template); music (a bed, Funky Claude's).
- ⚠ Do NOT hand him a new caption file once he has placed/faded captions (it wipes his work): wording before placement.

## ⛔ DONE THIS SESSION (agreed with Carl: *"proceed"*)

⛔ **UPDATE, later 30 Nov:** the selects (65 clips, 17.9 min) are BUILT and checked; the placement checked on all nine sheets and
FIXED (yellow by the background's median; the scroll's fixed height; comma splits; three stills replaced — D-101). ✔ **THE CAPTION LAYER IS DONE AND CHECKED** (`07 Subtitles\film3-captions-layer.mov`, 32,268 frames, alpha verified,
overlaid by eye; D-101). Steps 1–4 below are DONE: **film 3 is with Carl for Resolve.** Next: his cut and edit; then direct the hero.


1. **Was RUNNING in the background when this was written** (one chained command): `film03-selects-30-november.py --only
   02,03,04,05,06` (sections 02–06 rebuilt to the final list; 01 already built) THEN `film03-captions-build.py <scratch>/place`.
   Logs were in the session scratchpad (`selects-build.log`, `captions-build.log`), which may be gone.
   - **Check first:** `08 Selects\` should hold **65** `.mov` (01A…06H) and `selects.json` 65 entries, ~17.9 min. If not, re-run
     the selects build (`--only` with the missing sections; delete a section's old clips first — their letters shift).
   - Then `07 Subtitles\film3-captions.ass` + `film3-captions-rows.json` and `live-work/film03-captions-draft-30-november.md`
     should exist (171 captions). If not: `python project-intelligence/live-work/scripts/film03-captions-build.py <a scratch
     folder>` (~8–10 min; `--timing` checks the timing alone in seconds).
2. **Look at the placement sheets** (`<scratch>/place-NN.png`) — the caption over its picture, cover and brightness printed.
3. **Render the layer:** `python project-intelligence/live-work/scripts/film03-captions-layer-render.py premultiplied
   "…\03 The hero\07 Subtitles\film3-captions-layer.mov"` (~3 GB; ProRes 4444). Read the alpha back (films 02/04's lesson).
4. **Hand to Carl for Resolve:** import `08 Selects`, Ctrl+A, Create New Timeline Using Selected Clips; the layer on V2; yellow
   captions → Subtract. `03 The hero\selects.md` regenerated from what was built (generator was a scratch script: rewrite it if
   lost — it reads the cut list and `selects.json`).

## WHERE THINGS STAND

- **Camera bench: ALL ASSETS PLACED, committed and pushed `dd11ad8`.** The cloth hung (blue, story 34.73 s), the plinth risen
  and the logo on it (yellow, story 45.40 s). Carl: *"Now we have all the assets on the bench in exactly thr same position they
  are in the scene."* No logo outline at the cloth (*"the square frame helps"*). **Rule: each phase's colour is DELETED from the
  bench once that phase is directed.**
- **Locked and tested** every open file (22 closed; 22/22 denied through the guard, 4 records allowed, 4 real Edit probes
  refused). **Every code file needs Carl's word again.**
- **Order now (Carl):** edit film 3 (CURRENT) → direct the hero.
- **FILM 3, Carl's rulings today** (all in D-101):
  - shows **the FINAL scene and how we made it** — the discussion, the intro, phases 1–4; **NO misses, pivots or fixes**
    (unlike 01/02/04, which carry the method and its challenges: *"the film would be twice as long"*); **30 min at most**;
  - the finished scene still not played whole (25 Nov ruling stands);
  - **"Schrödinger's cloth" was a joke** — it is **Phase 3**;
  - the opening's information rewritten to the scene now; the intro filmed as it is; the text dissolve re-made to match;
  - line 2 in his words (*"information dumps"* … WebGPU); the courtyard *"made as an image"* (no tool named);
  - *"i trust your judgement"* on the words; *"give them more picture"* (the three.js description keeps its words).
- **Made today** (in `03 The hero\`): `07 Subtitles\subtitles-draft.md` (138 lines, done); `beat-list.md` and
  `live-work/hero-event-order-25-november.md` rewritten to the final scene; footage `2026-11-30_intro_2d-3d_home`,
  `2026-11-30_text-dissolve_take3`, `2026-11-30_whole-scene_home_clean` (52 s), `2026-11-30_whole-scene_home_half-speed`
  (true slow motion, `SLOW=2`), `2026-11-30_home-scroll`; `08 Selects\` (DNxHR HQ 1080p30, file order = cut order).
- **Scripts** (`live-work/scripts/`): `film03-intro-capture-30-november.mjs` (Carl's window by default; `SLOW=n`; the two
  capture faults fixed), `film03-text-dissolve-30-november.mjs`, `film03-home-scroll-30-november.mjs`,
  `film03-selects-30-november.py` (THE CUT LIST: source, in/out, lines; `--dry`, `--only 02,03`), `film03-captions-build.py`,
  `film03-captions-layer-render.py`; `story-frame-capture-29-november.mjs` (+ the cloth and the plinth).

## COMMITTED AND PUSHED at the end of the session (Carl: *"commit and push"*)

`decisions.md`, `active-sprints/current-sprint.md` (phase 3 = the circle; the passes ⚰️), `live-work/` (gitignored: the scripts,
the event order, `chunk-scope.json`'s lock, this handoff — force-add). Memory updated (phase 3 is the circle; the 404; the lock).

## OPEN, CARL's

- **The bench's 2D text does not follow a resize** while the 3D re-frames (observed; not admitted, not fixed; the hero is
  locked). For `open-defects.md` if Carl admits it.
- **The 29 Nov whole-scene film shows the 2D subtext over the 3D from ~10 s** (capture faults; its `events.md` timings fine).
  The clean film replaces it for film 3.
- **The dev-cache 404 on /proto** recurred (3rd time, first start after an overnight stop): the fix (cache off, or clear
  `.next/dev/cache`) is Carl's.
- The flowing opening is NOT approved (so film 3 shows no approval for it); film 3's title open (*Breaking Out* a candidate);
  the close's two lines go on Carl's card.
- Carried: LOGO-FADE-FRAME re-check; first vs return visit; `chrome://gpu`; the 2D/3D layout note.
- Disk: C: ~63 GB free before the rebuild; the selects ~27 GB; the layer ~3 GB.

## CORRECTIONS AND LESSONS (this session)

- ⛔ **Phase 3 is the CIRCLE** (R-118/R-119): the Builder cited the four passes from `current-sprint.md`'s stale row (Carl:
  *"Update your referencing"*). Read the event order and D-101, not the long sprint row.
- **Capture faults:** a capture's CSS (no gutter) must go in BEFORE load (else the 3D re-frames, the 2D does not); the opening's
  clock STOPS at its end — drive hand-overs by the film's clock. **Home registers only at Carl's window** (1896 × 946).
- **Section totals hide clip overloads** — check captions per clip (`--timing`) before the slow placing.
- **OCR's "bench on screen" test was too loose** — six picks showed the chat; check frames by eye.
- Long Python in a bash heredoc fails in this shell ("unexpected EOF"): write the script to a file. A `"\f"` in a non-raw Python
  string wrote a form feed into `beat-list.md` (caught and fixed): build backslashes with `chr(92)`.
- `rm` with a shell variable is blocked by a safety check: use literal paths.

## STATE

- **The dev server on :3000 is STOPPED** (Carl: *"stop the server"*; the whole tree, port confirmed free). Start it, and probe
  `/proto/camera` as well as `/`, next session (the dev-cache 404).
- The background build/placement may still be running (python + ffmpeg); check before starting another.
- No recording of the Builder's is running.
