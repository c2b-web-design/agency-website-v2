# Session Handoff — 14 December 2026 (Monday), SESSION 2. THE TEXT's GLOW BUILT: SHOT 1 ONLY, RAMPED FROM 0.741, CARL: "its good. its very subtle"

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces session 1's handoff. Delete it at the end of the
session that reads it, once its replacement is written. ⚠ Written early (Carl at 91% of his session limit): if the
session went on after this, the record (D-101, the probe record) is newer than this file.

**The record:** D-101, the entries from "THE POST-PROCESSING FOUNDATION: THE STRUCTURAL NOTE APPROVED" onward (the
approval, the legibility reason, the dial); `live-work/structural-note-hero-post-foundation-14-december.md` (APPROVED);
`live-work/hero-post-probe-14-december.md` (every measurement). **Git:** pushed `7c5edd0` (the foundation, the dials, the records and scripts; clean-checkout build passed).

## WHERE THINGS STAND

- **The structural note APPROVED** (Carl: *"Approval given. Proceed"*): switched (the foundation only in an effect's
  window), the mask from a second narrow draw (not MRT), the new pipelines warmed off the frame, `hero-post.ts` opened.
- **Built:** `components/hero/hero-post.ts` (NEW; `chunk-scope.json` `_heroPost14Dec`, open — lock when Carl says);
  `hero-bench.tsx`: `?post=shot1` | `?post=always`, OFF by default; `__heroBench.draw` (the frame as the loop draws it —
  a harness judging an effect must call it) and `__heroBench.post`. Glow strength 0: nothing visible meant to change.
- **Route 1 of decision 3 failed AT THE SOURCE → the approved fallback:** three's `bloom()` draws nested through a private
  quad; our own passes (UnrealBloom's algorithm, the approved dials).
- **MEASURED:** the picture IDENTICAL (worst pixel 0 at four moments; the steam inside its own null-control noise); the
  headline NOT occluded in shot 1; ⚠ the SUBTEXT is in the mask before it is revealed (for the glow's chunk).
- **The builds in the loop: run 3 = the SAME 7 as plain** (run 1 22; three causes in three's source, fixed — the mask is
  now its own scene of stand-ins: three keeps one lights node per scene). **Price in shot 1: +~4 ms GPU a frame** (1.9–2.1
  → 5.8–6.5; composite 1.4–1.6, mask 0.8–0.9, blur 1.2–1.6), 60 fps. **Savings (Carl: "do the savings now"):** the mask
  at half resolution TAKEN (mask 0.58–0.68 ms; shot 1 now 4.6–5.0 ms a frame; still 7 builds); the composite straight to
  the canvas NOT TAKEN (a canvas pipeline's key reads live output state at build time: it would stall; reason in the code).
- tsc clean; lint at the baseline (1 error, 0 warnings).

## NEXT (Carl's order, unchanged)

1. ✔ The probe finished and recorded; the savings done (one taken, one not possible without a stall).
2. Shot 1's framework lines: Carl answered with the GLOW's rules instead (D-101, "THE TEXT's GLOW — CARL's RULES");
   PURPOSE / MUST SHOW / MUST NOT wait until Carl has moved the dials (his word: practice over theory) — don't ask before.
3. ✔ **THE GLOW, BUILT (D-101, 14 December, from "THE GLOW BAKED" to "THE GLOW IS SHOT 1's ONLY"):** on `/proto/hero` by
   default (`?post=off` none). Ceiling 0.134 / 0.5 / 0.2 (`HERO_GLOW`); all three ramp from 0 below nearness 0.741
   (`HERO_GLOW_RAMP_FROM`, Carl's spot in the film) to the ceiling at shot 1's end; the subtext glows as it reveals; the
   mask tests the scene's depth (no glow through a blob); OFF from the cut to Cam 2 (*"the blobs are our main character"*).
   Carl on the take: *"its good. its very subtle."* (a verdict on the take, not the chunk's approval). Still the same 7
   builds as plain. Films and stills: `live-work/hero-glow-film-14-december/` (not committed). ✔ Shot 1's framework
   lines WRITTEN (Carl's words; "draws them in ... from a website voyeur to being pulled in"), house rule 17 (smooth movement
   between assets, everywhere), leading the user subtly (D-101). NEXT, Carl's: the glow's chunk approval; then the afterimage.

## CORRECTIONS / RULES GIVEN THIS SESSION

- The glow's legibility reason and the dial: both in D-101 (Carl's words there).

## OPEN (Carl's)

- Where the rays and the arches fall in scene order; `context-rules.md`'s size (4,448 words, raised 12 Dec, unanswered).
- From earlier: film 3's title; the films' hosting; Carl's big jobs; a Windows restart.

## STATE

- **Scope:** the Phase 5 four kept open; `hero-maps.worker.ts`, `hero-wet-floor.ts`, `hero-heat.ts`, `hero-rain.ts`;
  NEW `hero-post.ts` (open on Carl's approval).
- **The dev server is UP** (PID 6672, port 3000) — Carl: keep it up.
- The session-1 handoff said its baseline files were "staged, not committed": they were committed (`ef71e2d`).
