# Session Handoff — 19 December 2026 (Saturday, session 2) → Monday. THE HERO ON THE HOME PAGE; THE LOCKUP's LETTERING NEXT

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 19 December session 1's handoff (overwritten).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101's tail in `decisions.md` (19 December session 2: from "THE HERO ON THE HOME PAGE — THE STRUCTURE" to
"THE LOCKUP's web design — THE DIRECTION"), R-128, the structural note
`live-work/structural-note-hero-on-the-site-19-december.md`. Scripts: `live-work/scripts/hero-*-19-december.*`.

## WHERE THINGS STAND

- **Everything committed and pushed** (the last code commit `e1c50c3`; the lettering record `def7476`; this handoff after).
- ✔ **THE HERO IS ON THE HOME PAGE — R-128** (Carl, production cold load: *"ive looked. its good"*). One stage with the
  bench (`hero-stage.ts`, `hero-opening.tsx`, `hero-site.tsx`); the header over the sky; the freeze off screen. `app/page.tsx`
  RE-LOCKED. After R-128, all on the page and pushed:
  - the header: its line transparent; the menu the subtext's ice blue `#bed3ea`; star #57 below the header;
  - four stars (#63, #175, #16, #170) moved off the leaning logo at shot 1's end (`STAR_MOVED`, `hero-stars.ts`);
  - the intro's horizontal scrollbar FIXED (the still widened the page; now the page's width, `object-fit: cover`);
  - THE CLASH SOLVED BY THE CAMERA (Carl's route; *"Thats great."*): shot 1's END raised 8 cm (the arc angled up from
    HOME, the push connected) and the push RISES early (`BLOBS_SHOT.pushLiftCm` 50) — the W 16 px under the mark at its
    closest. ⚠ Not looked at: the blobs' framing mid-push (the camera up to ~40 cm higher). ⚠ Shot 1's pan table not
    re-solved (the in-shot rule checked by measurement).

## NEXT (Carl's order)

1. **MONDAY, SESSION 1: THE LOCKUP's LETTERING — STEP 1, MEASURE THE MARK.** Carl's direction (D-101, the last entry):
   route 1 (rendered once as 3D metal with the mark, an image: header and business card); no divider; HANDWRITING, our
   own, based on c2b — monoline, joined, lowercase (recommended; Carl not yet ruled), on the mark's line, the joins taken
   from his AI examples (option 1's w-e-b, option 4's s-i-g-n), the g's tail as the closing flourish (raised, not decided).
   STEP 1: measure the mark from `LOGO_OUTLINE` (`components/about/logo-mark-outline.ts`) — stroke width ÷ height, the
   bowls, the 2→b join, the c's tapers, the letter spacing — the brief in numbers. Then (later sessions) draw, build as
   the mark is built, Carl's eye at header size beside the mark. His references: `Downloads` (the Gemini/GPT images of 19
   December), `OneDrive\Pictures\Camera Roll\c2bLogo` (early ideas). ⚠ A NEW BENCH OR FILE is structural / scope: ask.
2. **MONDAY, SESSION 2: CS's SETUP** (unchanged from 19 December session 1's handoff: CB writes CS's Instructions from
   `strategist-role.md`, starting from CS's LIVE Instructions; what CS may DO vs DRAFT; the connection's second test — CS
   must FAIL to list `agency-website-v2`; one live home for `business-decisions`. `strategist-role.md` stays OPEN).

## OPEN

- The hero files stay in `chunk-scope.json` `files` with the Phase 5 files until Carl says lock and test.
- The loop (23 November) not built. TO MASTERING: the 6.5 MB load (the header's mark PNG is 846 KB — a WebP candidate),
  other devices, the first-visit compile hitches.
- Flagged, not fixed: 7 lint warnings, all in old `live-work/scripts/*.mjs` (not site code).

## CORRECTIONS / LESSONS THIS SESSION

- A stepped, seeded bench is deterministic ONLY through the opening and shot 1 (the story's start varied 12.97–13.22 s on
  one seed): a pixel comparison past that compares different moments — say so.
- Carl's camera instinct can point the wrong way; MEASURE his route AND its opposite before building (his "down" made the
  clash worse; "up" solved it) — he took it well: *"So i had the right idea, judy in the wrong direction?"*
- I reported a number from a sparse print-out ("barely rises": 60) when the true peak between steps was 40 — read the
  whole series before stating an extreme.
- An absolute element wider than the window widens the page (the still): a fixed one does not.

## STATE

- The dev server (:3000) is running, started this session; the production server (:3100) STOPPED (Carl: *"kill 3100"*).
