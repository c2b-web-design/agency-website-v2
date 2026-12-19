# Session Handoff — 19 December 2026 (Saturday, session 1) → next session. STARS, THE PRICE, THE OPTIMISATION, THE ENVIRONMENT FIRST

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 18 December session 2's handoff (overwritten).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101's tail in `decisions.md` (every take, Carl's words verbatim), R-127 (the stars), and
`live-work/hero-price-and-stalls-19-december.md` (the measurements). Scripts: `live-work/scripts/*-19-december.*`.

## WHERE THINGS STAND

- **Committed and pushed at the end of this session** (Carl: *"then commit and push"*).
- ✔ **The night sky's stars APPROVED** (R-127): `components/hero/hero-stars.ts` (new), one field at infinity above the cornice.
- **The price (D-108):** the gold's turn 0.1–0.6 ms a frame (only while its blend is on); the stars 0.0–0.3 ms. Neither a stall.
- **THE OPTIMISATION — Carl: *"At this stage its good enough. The whole site has to go through "mastering. we will see if we
  can pick up improvements there."*** Story, production, first visit, this PC: Carl's window 59.3 fps (was 54–56), 1920 wide
  57.4 (was 50.1). Built (`hero-bench.tsx` unless named):
  - **The resolution governor** (`governResolution`; D-097 amended; Carl: *"big screens go softer is acceptable"*): the
    buffer's pixel ratio follows the GPU's own time per frame (timestamp queries, `trackTimestamp`), floor 0.7, `?res=fixed`
    = off. Take 4 (three measured failures before it, recorded).
  - **The visitor view `?visitor=1`**: no panel, Stats or read-outs. ⛔ **The bench's own panel cost the blobs ~15 fps** (layout
    every frame): judge smoothness at `?visitor=1`.
  - The liquid's field (`hero-scene.ts`, `effect.reset` / `addBall`): −~1 ms a frame, surface bit-identical.
  - `goldStudio.off` (the panel: "off (the approved gold)"); `hero:StoryStart` mark.
- **THE ENVIRONMENT FIRST** (Carl: *"Having the arches pop in is not c2b style"* → option A, *"As lond as the picture to 3d
  environment is seamless, go for it."*): `public/hero-bench/opening-environment.webp` (new, 2740 × 946, 134 KB, rendered by
  `hero-environment-still-19-december.mjs`) fades in over 2 s from first paint; the headline 1 s after it, its fade 3.0 s
  (`FLOW_OPENING.headFadeS`, was 1.5); the still hands over to the live scene (seamless: fine edges only differ, eased over
  0.6 s); the growth held until it is gone; the heavy GPU work after the picture is in. `?still=off` = without.
  ✔ Carl on the timing: *"Nailed it"* (production: picture in 2.5–2.7 s, text 3.5–3.7, extrusion 7.7–7.9).
- **THE CLOTH's FADE BLENDED** (`hero-cloth.ts`): the arches seen through it as a veil, going gently, no pop at full (the
  dithered fade had shown them as dots). ✔ Carl: *"the cloth is good."*

## NEXT (Carl's order)

1. **19 December, session 2: PUT THE HERO ON THE PAGE** (the home page), then commit and push. Carry with it: the governor,
   the still (⚠ RE-RENDER it from the site's camera if HOME differs — the script takes a width), the opening's timing, the
   visitor view's lesson (no bench chrome on the site). Read `hero-bench.tsx`'s `ENV_STILL`, `governResolution`, `stepStill`
   first. ⚠ The site's hero section and the bench differ (the 2D markup, the zoom); a STRUCTURAL decision under 5a if a second
   canvas, lifetime or mount changes — stop and write it.
2. **Monday: CS's SETUP** (parked from today's session 2). Unchanged from 18 December's plan: CB writes CS's Instructions as a
   signpost from `strategist-role.md` (start from CS's LIVE Instructions); what CS may DO vs DRAFT; the connection's second
   test (CS must FAIL to list `agency-website-v2`); one live home for `business-decisions`. `strategist-role.md` stays OPEN.
3. CS's July work; CS's governance review in a couple of weeks.

## TO MASTERING (Carl's verdict; not chunks)

The load's 6.5 MB (marble 2.5 MB, studio HDR 1.5 MB — Carl's eye on any re-encode); other devices (phones, tablets, other
GPUs, a real network); the rain's first second at 1920 (~44 fps); a few 50–200 ms hitches in the headline's first 0.8 s on a
FIRST visit (the first compile; the text under ~17 % there); one transient governor drop at ~22 s.

## OPEN, CARL's (carried)

The GitHub connection (parked); how CS's Instructions phrase CB's writing control; the direct routes between seats as a list;
the structure inside business-decisions; the dev cache's 404 (did NOT recur today); the bays' brightness, the ring's colour,
the radial reveal; the 17 Dec video; the VS Code voice call. THE HOUSE OF CARDS brainstorm (18 Dec handoff) still unrecorded.

## CORRECTIONS / LESSONS THIS SESSION

- **A harness that hides the page's text is seen by Carl as a fault** when he watches the test browser: he saw the headline
  "fade in, disappear, start again" — my screenshot harness hiding the 2D. Say when a visible test does that.
- **A screencast gap is NOT always a freeze**: it also means nothing changed (the 0.27 s still moment). Check the frames
  either side before calling it a stall.
- Carl's principle for the intro: ***"As long as something is happening on screen, thats engagement."***
- The scope guard refused `hero-stars.ts` (new); Carl: *"if you want the stars to have their own file you are authorised to
  create and use."* Opened this session (in `chunk-scope.json`, kept open with the Phase 5 files until Carl says lock and
  test): `hero-stars.ts`, `public/hero-bench/opening-environment.webp`, `hero-cloth.ts`.

## STATE

- **The dev server is running (:3000)**, started this session; the production server (:3100) is stopped.
- Playwright profiles in the system temp (`hero-intro-times-profile`) and the session scratchpad: disposable.
