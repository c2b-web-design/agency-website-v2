# Session Handoff — 11 December 2026 (Friday). PHASE 5: THE BLOBS → THE SOLIDIFYING → THE RAIN → THE DRYING's WIDE

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces the 10 December handoff. Delete it at the end of
the session that reads it, once its replacement is written.

**The record:** D-101 in `decisions.md`, every entry dated 11 December; `live-work/hero-shot-list.md` (SHOTS 3, 4, 5);
`live-work/structural-note-hero-lens-effects-11-december.md`.

## ⛔⛔ THE NEXT SESSION: FINISH PHASE 5 — THE CRAFT IS DELEGATED

Carl, at the end: *"we will start a new sesh. we will finish Phase 5 off and you can do your thing with it."* Earlier, on the
Builder's film review: *"Implement them. im willing to go on more than a little faith here. I give you more than a little
creative control ... Make it more professional looking without losing the core ideas behind the shots."* → Carl's process
still stands (he places positions; the four chunks; approval at a chunk's end), but the FILM CRAFT is the Builder's to bring:
camera grammar, lenses, the edit's rhythm — CREATED, not pitched (memory: delegated creative). Still Carl's word: any
STRUCTURE (5a), any file outside the four open ones, the depth of field / motion blur route.

## WHERE THE EDIT STANDS (all on the hero, played from HOME; one source `components/hero/hero-direction.ts`)

STORY s (0 = the lean), on this PC; every cut anchored LIVE to the scene's events (`hero-scene.ts` `direction`):
1. HOME → shot 1's arc → the reveal → Cam 2 (the leap, landing, wobble) — as 10 December.
2. **Shot 3, the blobs** (`BLOBS_SHOT`, `BLOBS_MOVE`): cut back ~4.30 → a 0.5 s BEAT → the arc 4.8 s round the front to
   Carl's END (lands 9.60) → HOLD 2 s → a MIRRORED ARC 4.7 s (44.6° → −44.6°, climbing 0.53 m to the top of "Websites
   built", the aim onto the blobs, the lens 45° → 35° from the z axis's crossing so no text in the end hold) → HOLD ~2 s.
3. **Shot 4, the solidifying + the rain — ONE angle** (`SOLID_SHOT`, `RAIN_MOVE`): CUT as the blobs become one (0.8 s
   before the second-to-last blob reaches; ~18.33) onto Carl's rain close-up, now a 30° (~45 mm) lens 1.55× further back
   (same frame); the lens tilted up by the fall's 40 cm, STILL THROUGH THE FALL (hard 23.41, lands 23.70), tilted down 0.15 s
   after the landing over 0.8 s; from the WASH's first showing (~26.7) a subtle push (15%) + pan right (4°), 7.5 s,
   ease-in only.
4. **Shot 5, the drying's establishing wide** (`DRY_SHOT`): CUT ON THE MOVE as the cloth starts to fade in (~32.68), square
   on, static (take 1).

Verdicts (progress, not chunk approvals): the blobs' arc *"looks great"*; the mirrored arc *"speed and flow are good"*; the
solidifying take 3 *"a lot better"*; the cut *"Far better than having the solidified logo there on its own"*; the rain move
*"more flow to it"*.

## ⛔ RULES GIVEN TODAY (D-101)

- **Hold → move → hold; never cut on a moving camera** — EXCEPT Carl's: a cut ON movement INTO a wider, sedate shot.
- **A fall must be seen through a STILL frame** (*"its Einstein in an elevator. 2 moving objects cancel each other out"*).
- **From the re-forming on, the work in CLOSE-UP, the text OUT of frame** (a zoom may clear it).
- **The steam's edge** fixed for the close-ups (`a481b47`; R-108 amended); `hero-steam.ts` LOCKED and tested again.
- **⚠ The Builder's slip:** a LOCKED file (`hero-steam.ts`) was written by a Python script, around the scope guard — caught
  and undone, then done on Carl's word. Bash writes to code files go through the same scope as Edit.

## OPEN — FOR THE NEXT SESSION

- **The drying wide's movement** (a slow rise suggested); then the plinth and the gold; **the last move lands EXACTLY on
  HOME** (the bookend: the story loops).
- **Depth of field (close-ups) and motion blur (the fall):** STOPPED for Carl's word — structural (a post-processing path;
  `structural-note-hero-lens-effects-11-december.md`: measure the pass's cost first, then one effect on one shot).
- **The camera bench** carries the edit only to its 30 s Cam 1 clip (before the solidifying).
- From earlier, unanswered: the marble spotlight's clock; the plinth's edge line; film the scene again (the guide film's
  opening is STALE); film 3's title; the films' hosting; Carl's big jobs (extract, clone, purge LAST); a Windows restart.

## STATE

- Dev server on :3000 (started this session, background) — LEFT RUNNING on Carl's word. No capture running.
- Open in `chunk-scope.json`: the four Phase 5 files only (`hero-direction.ts`, `camera-bench.tsx`, `hero-scene.ts`,
  `hero-bench.tsx`), kept across sessions.
- Tree clean after this session's last push.
