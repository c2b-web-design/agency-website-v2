# Session Handoff — 19 December 2026 (Saturday, session 2) → next session. THE HERO ON THE HOME PAGE

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 19 December session 1's handoff (overwritten).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101's tail in `decisions.md` (five entries, 19 December session 2), the structural note
`live-work/structural-note-hero-on-the-site-19-december.md`. Scripts: `live-work/scripts/hero-*-19-december.*` (this
session's: `hero-bench-move-check`, `-compare`, `hero-home-look`, `hero-home-freeze`, `hero-home-nojs`,
`hero-stars-under-header`).

## WHERE THINGS STAND

- **Committed and pushed at the end of this session** (Carl: *"commit asnd push then address the production build"*).
- **THE HERO IS ON THE HOME PAGE** (`app/page.tsx` → `components/hero/hero-site.tsx`). Carl ruled the structural note
  without the Architect (*"No need to consult the architect. Proceed and put it on the page."*): the scene fills the first
  window, the header over it; ONE stage for bench and site (`hero-stage.ts`, `hero-opening.tsx`, moved verbatim out of
  `hero-bench.tsx`); scrolled away it freezes (clock stopped), measured working; the bench proven unharmed through the
  opening and shot 1 (pixel-identical); past that the stepped check cannot judge (the story is wall-clock-dependent).
- **Carl's takes on the header** (all on the page): the dividing line made transparent; star #57 moved below the header
  (`hero-stars.ts`, the still re-rendered); the menu in the subtext's ice blue `#bed3ea` — ✔ *"Thats better, a lot more
  legible against different backgrounds"* (a take liked, mid-chunk).
- ✔ **THE CHUNK's END LOOK DONE (R-128):** Carl, after the production rebuild (:3100, cold load): *"ive looked. its good"*.
  `app/page.tsx`'s unlock REMOVED (re-locked; the hero files stay open with the Phase 5 files).

## NEXT (Carl's order)

1. **The clash** (deferred by Carl, *"deal with it after"*): NARROWED — HOME is tolerable (the mark sits on the W); the problem is SHOT 1's PUSH-IN, the text passing under the mark;
   the lockup ("Web Design" is a placeholder; its own creative type and size) is the room. His early ideas:
   `OneDrive\Pictures\Camera Roll\c2bLogo` (reference only).
2. **Monday: CS's SETUP** (unchanged from 19 December session 1's handoff: CB writes CS's Instructions from
   `strategist-role.md`; the connection's second test; one live home for `business-decisions`).

## OPEN

- `app/page.tsx` RE-LOCKED (its unlock removed after R-128); the three new hero files stay in `chunk-scope.json`'s `files`
  with the Phase 5 files until Carl says lock and test.
- The loop (23 November) not built. TO MASTERING as before (the 6.5 MB load, other devices, first-visit compile hitches).
- Flagged, not fixed: 7 lint warnings, all in old `live-work/scripts/*.mjs` (not site code); site code at baseline (1
  accepted error, 0 warnings).

## CORRECTIONS / LESSONS THIS SESSION

- A stepped, seeded bench is deterministic ONLY through the opening and shot 1; the story's start varied 12.97–13.22 s on
  the same seed. A pixel comparison past that point compares different moments — say so in any such check.
- `"Can you X?"` held: asked how (the star, the ice blue), Carl answered, then built.

## STATE

- The dev server (:3000) and the production server (:3100) were started this session.
