# Session Handoff — 17 December 2026 (Thursday) → next session. THE CAMERA REWORKED; THE LOGO's BURSTS IN THE BALLPARK; NEXT: THE GOD-RAY EXAMPLE PORTED AS THE STARTING POINT

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 16 December session 2's (overwritten as this was written).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101, every entry dated 17 December 2026 (the tail of `decisions.md`). Carl, at the end: *"Lets park it until
the next session. This has some interesting possibilties. Write a handoff."*

## WHERE THINGS STAND

- **COMMITTED AND PUSHED:**
  - `b790861`: the text's reflection DISCARDED (Carl) and removed, with the reflector's resolution switch. The GPU fault
    went with it.
  - `3f99b4c`: the camera reworked.
    - THE DRYING SHOT is STATIC from the right, with the text in frame (`DRY_SHOT` take 3, solved from the world: level,
      turned 30°). It holds from the cut out of the rain to the high view.
    - SHOT 6 (the R-to-L truck) is DELETED.
    - A CLOTH CLOSE-UP (`CLOTH_CLOSE`) cuts in as the outline first shows (176°) and back to the static shot when it is
      fully legible (212.3°). It is square on, with small gaps top and bottom, and shows no logo (0 pixels, proven).
  - Clean-checkout builds passed for both.
- **⛔ UNCOMMITTED, ON THE BENCH:**
  1. **THE ARC AND RISE** (`hero-direction.ts` `arcToHighPoseAt`; `hero-bench.tsx`). From the touchdown (the wobble), the
     camera swings right to centre and rises 4.9° → 53.9° about HOME's aim. It arrives ON the high view at 8.6 s, so there
     is no cut. Carl: *"That does look cool. Thats great."* That is progress, not approval.
  2. **THE LOGO's BURSTS, STREAK VERSION** (`hero-post.ts` 8–10, `LOGO_BURSTS` / `logoBurstAt`, the bench folder "Logo
     bursts (from within)"). Two windows at the measured dark moments: +2.2 → +5.5 s and +11.4 → +13.5 s after the
     touchdown. The glow from within is a screen blend; the rays are a 2D streak up from the logo's highlights. Carl: *"a
     good attempt, not quite right but we are in the ballpark."* **TO BE REPLACED** (NEXT 1). Keep its windows, envelope,
     warm-up and dials plumbing.
  3. The structural note `live-work/structural-note-logo-bursts-17-december.md` (it describes the STREAK: amend it), the
     records, and the 17 December scripts.
- **BUILT AND REVERTED:** the gold reflecting the colonnade (the hybrid). Carl: *"revert it, ive got an idea"*, before
  looking. The gold is as approved.

## NEXT (Carl's order)

1. ⛔ **THE GOD-RAY EXAMPLE, PORTED, AS THE STARTING POINT.** Carl: *"base it on the example. then we will fine tune it and
   make it our own"*; *"that will be a starting point, we will bring our own thing into it"*. The example is
   `webgpu_postprocessing_godrays` (threejs.dev has the source; the code is in `node_modules/three/examples/jsm/tsl/display/`:
   `GodraysNode.js`, `BilateralBlurNode.js`, `depthAwareBlend.js`). Read in full on 17 December.
   - **The port.** Its three nodes are ported LINE FOR LINE into the post foundation's own top-level, warmable passes. The
     reason is the 14 December rule: nested passes build at first use, a stall mid-arc. Three's bloom was ported for the
     same reason. Keep its algorithm, dials and defaults: steps 60, density 0.7, max density 0.5, distance attenuation 2,
     edge radius 2, edge strength 2, blur on.
   - **The light.** A shadow-casting POINT LIGHT just BEHIND the logo, so the rays PROJECT FORWARD (Carl: *"its best that the
     rays project forward"*) through the logo's openings and round its outline. It reads as from within: nothing visible
     causes it. It is on only during the bursts, and its shadow pass is warmed. Gold-white, two bursts (Carl).
   - **⛔ Rule 5a.** A second shadow-casting light is structural: amend the note before building. Then price it (D-108).
   - **The streak version's glow from within:** keep it or not is Carl's call. The example has no such term.
2. **RAISED, NOT CHOSEN:** the camera passing THROUGH the rays. Carl, flying the example: *"When a camera passes through them
   theres an interesting look"*: the air washed with light, the shadows as dark sheets. The arc could carry the camera
   through the logo's light.
3. Commit the arc and rise and the bursts once Carl has seen the example's version.

## OPEN, CARL's

- **The logo seen flying off and disappearing in the static shot** (Carl: *"we will fix that"*).
- **The night sky:** the god-ray decision was *"if not, the stars"*. God rays are now chosen (as bursts). Whether the stars
  still follow is Carl's call.
- **Shot 6's cost lessons** (now deleted, kept for the record): the logo's per-pixel material, the wet coat (~7–8 ms close
  up, never dried by the cloth), the world added since 14 December. In `live-work/hero-reflection-price-17-december.md`.
- **The dev cache's 404 on `/proto` at the first start**, a fourth time today. The fix is Carl's choice: the dev cache off,
  or clear `.next/dev/cache`.
- **The required reading** stands at ~9,000 words against the 8,000 ceiling, and is longer after today's D-101 entries.
  A prune when Carl wants one.
- The bays' brightness, the ceiling ring's colour, the radial reveal's appropriateness: still as 16 December left them.

## CORRECTIONS / RULES THIS SESSION (in D-101 or memory)

- ⛔ **When Carl points at an example, build THE EXAMPLE first** (its code, dials, defaults). Our own touches come after
  his look (memory: `feedback_example_first_then_our_own`).
- ⛔ **Carl's framing rule for this camera work:** *"The asset movement has to stay, where the camera is can change."*
- Building the hybrid in this long session was Carl's choice (*"Build it now"*) after he was asked about the
  fresh-session rule.
- The bursts' first takes in stills: the rays went DOWN (a render target's uv runs down the screen), and a 2D streak
  reads as an extrusion. The example avoids both.

## STATE

- **The dev server is RUNNING** (started this session after the 404 restart). Stop it if Carl says so.
- **Uncommitted:** `hero-bench.tsx`, `hero-direction.ts`, `hero-post.ts`, `decisions.md`, the structural note, the 17
  December scripts.
- **Films in `Videos` (top level):** `hero-rain-to-high-17-december.mp4` (the OLD drying shot and shot 6, before today's
  changes). Carl's to keep or delete.
- **Scope** (`chunk-scope.json`): the Phase 5 files are open. Any other file: name it and ask.
