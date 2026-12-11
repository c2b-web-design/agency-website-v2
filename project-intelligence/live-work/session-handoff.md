# Session Handoff — 11 December 2026 (Friday), session 2. PHASE 5: THE EDIT RUNS HOME → HOME; NEXT, THE FIXES, THEN THE POLISH

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces session 1's handoff. Delete it at the end of the
session that reads it, once its replacement is written.

**The record:** D-101 in `decisions.md`, every entry dated 11 December s2; `live-work/hero-shot-list.md` (SHOTS 5, 6);
`live-work/hero-closeup-fixes-11-december.md` (⛔ the next session's list).

## ⛔ THE NEXT SESSION (Carl: *"We will begin the next session with these fixes and then the pass."*)

1. **THE CLOSE-UP FIXES** — `live-work/hero-closeup-fixes-11-december.md` §A: the wash not top to bottom; a hard line on
   the c's outer left edge; a blue notch inside the b's bowl; the red line under the b's bowl curve (Carl's); no logo
   reflection in the wet floor (uncertain). All minor (Carl). FILM EACH from the shot that shows it before fixing — all are
   readings of one still. Files likely: `hero-scene.ts` (open), `hero-heat.ts`, `hero-steam.ts` (locked: Carl's word).
   Why now (Carl): *"The reason this has come to light now is because we are close up. Approval was given from Home."*
2. **THE PROFESSIONAL POLISH** (*"a full session for your professional polish"*) — the film review's open items: depth of
   field and motion blur, STRUCTURAL (`structural-note-hero-lens-effects-11-december.md`; measure the pass's cost first,
   then one effect on one shot; a new `hero-lens.ts` needs Carl's word).

## THE EDIT AS IT STANDS (`components/hero/hero-direction.ts`, played by `hero-bench.tsx` from HOME; STORY s, this PC)

HOME → shot 1's arc → Cam 2 → the blobs' arc and mirrored arc → the solidifying / rain close-up (its push and pan) → cut on
the move into **SHOT 5, the drying wide** (32.68): still until the shape shows in the cloth, then **IN AND DOWN on Carl's
diagonal, keyed to the CIRCLE's angles** (`DRY_PATH`: 176° the wide → 200° 45% along, tilted up 7.2° → 262° 70% along,
still for the fall; the times from the scene's own plan, `hero.circleTimeOfDeg`; Carl: *"Excellent!"*) → the landing
(40.40) → **the tease**: a dolly 15% toward the gold, tilting down (`DRY_TEASE`) → cut ON the move (+2.6 s) into **SHOT 6**,
Carl's low angle (`PLINTH_SHOT`), the plinth still rising → **the 5 s truck** across the gold to the mirrored angle, from
the cut (`PLINTH_MOVE`; *"that feels a lot better"*) → 1 s → cut to **SHOT 7, the high view** (HOME's orbit raised 55°,
`HIGH_SHOT`), hold 1 s, **down onto HOME exactly** (56.0). Progress verdicts only: approval at the chunk's end.

Also built this session: the cloth LIFTED OUT back at 45° (`hero-scene.ts` `CLOTH_EXIT`; *"a lot better"*); the marble's
square widened to its oval (`hero-marble.ts`); the SPOTLIGHT's clock started at the landing so its glow is out of the high
view at the cut (`HIGH_SHOT.lightAtCutDeg`, one source `highCutAfterLandS`) — the 9 December open item CLOSED.

## ⛔ RULES / CORRECTIONS GIVEN TODAY (D-101)

- **Showing is not a go:** Carl's still ("here's where we are") was built on uninvited — *"i didnt tell you to implement
  anything"*. Delegated craft is HOW, not WHEN.
- **Cuts:** Carl's exceptions to "never cut on a moving camera" now include the TEASE cut off by the money shot (*"It can cut
  on movement"*).
- **A zoom reads flat looking straight on; move the camera** (Carl). **Chunk it:** pick events on the logo's own trajectory,
  frame a shot per event from measured geometry, join the dots (*"If ever there was a task built for AI, its this one."*).
- **An approval holds at the distance it was judged** — recheck HOME-approved layers in the close-ups.
- **Cam 2 on the bench is the hero's Cam 2** (the leap), not the plinth shot (Carl had read it so).

## OPEN

- The camera bench's story view shows ONLY the cloth and the gold logo, opening at the drying wide (`story-idea.tsx`
  `ONLY_CLOTH_AND_GOLD`): DELETE when the work is done (Carl). The bench's third-person eye was cleared in Carl's Chrome
  (backups `…-backup-11-december`).
- From earlier, unanswered: the plinth's edge line; film the scene again (the guide film's opening STALE); film 3's title;
  the films' hosting; Carl's big jobs (extract, clone, purge LAST); a Windows restart.

## STATE

- **Scope:** ⛔ Carl: *"Any open protected files can stay open until the completion of Phase 5"* — the four Phase 5 files
  (`hero-direction.ts`, `camera-bench.tsx`, `hero-scene.ts`, `hero-bench.tsx`) stay open to Phase 5's end.
  `story-idea.tsx` and `hero-marble.ts` were LOCKED and tested this session (`_lockedStoryMarble11Dec`).
- Dev server KILLED at the session's end (Carl). Tree clean after the last push.
