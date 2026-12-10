# Session Handoff — 10 December 2026 (Thursday). PHASE 5: SHOT 1 + CAM 2 + THE REVEAL ON THE HERO — APPROVED SO FAR

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces the 9 December handoff. Delete it at the end of
the session that reads it, once its replacement is written.

**The record:** D-101 in `decisions.md`, every entry dated 10 December (from *"PHASE 5 GOES WITHOUT THE ARCHITECT"* to the
end); R-122, **R-123**; `live-work/hero-shot-list.md` (SHOT 1, SHOT 2 / Cam 2).

## ⛔⛔ FIRST: "ONE CAMERA TO RULE THEM ALL" — THE PRINCIPLES STAND, THE HOW IS EASIER

Carl, at the session's end: *"so this new camera information which im gonna call "One camera to rule them all" changes the
process and the thinking. It makes it easier."* … *"i didnt know i could ask you shoot this from this position, the camera
spawns somewhere else, now shoot this etc i dont even have to shoot things in order"* … *"The virtual same way. The
principles still apply, its how we go about it that will be easier and different."* → **the principles unchanged** (the four
chunks, the edit's shape, the world's light, approval at a chunk's end); **the how:** the scene has ONE camera, each shot is
placed for itself (position + when in the story, anchored to the scene's events), directed in ANY ORDER; no travel planned
between shots. The push-in below is still the next subject unless Carl picks another shot first. ⛔ Carl: *"the re evaluation comes between sessions. i already know the route, in session we get down to the practicalities."* — he arrives with the route: take his lead and get to work.

## ⛔ THE NEXT SUBJECT — THE PUSH-IN (Carl's to place)

After Cam 2's cut, back on Cam 1 (STORY ~4.3 s, the wobble ending), **a push-in as the blobs appear and the logo transforms.**
⛔ **NOT LINEAR** (Carl: *"dolly or zoom? youve missed the point. a push either way will show white letters. a linear
movement"*): the move must bring the camera ROUND so the text's sides lit by the blobs and the floor come into view — the
white → red change on the text as the blobs emerge is the thing to SHOW (*"look how well the text shows the "same world"
ethic"*). Chunk 1: **Carl places the push's END (Copy)**; then movement (a curve, the aim turning), timing, the camera.
Don't re-ask dolly or zoom.

## ⛔ STANDING RULES GIVEN TODAY (all in D-101 / memory)

- **No Architect for Phase 5** (Carl's override). Carl's word still needed before any structure; file scope per file.
- **Every shot in FOUR CHUNKS:** 1 position → 2 movement → 3 timing (when, how fast) → 4 the camera (zoom, pan …).
- **Approval comes at the END of a chunk;** mid-chunk verdicts are progress (R-122 "on the way").
- **⛔ FOUR FILES KEPT OPEN ACROSS SESSIONS** until Carl says close: `components/hero/hero-direction.ts`,
  `components/showcase/camera-bench.tsx`, `components/hero/hero-scene.ts`, `components/hero/hero-bench.tsx`
  (`chunk-scope.json` `_phase5KeepOpenAcrossSessions10Dec`). Do not re-ask for these; any other file needs his word.
- **Claude in Chrome authorised for Phase 5 — never ask, just use it** (*"Stop asking. Just use Claude in Chrome"*). The
  extension drives only tabs in its OWN group: open a tab on `localhost:3000` (same origin = same localStorage), act,
  close it; Carl reloads his own tab. The permission PROMPTS he saw come from Claude Code / the extension, not from me —
  told him how to set "always allow" (`/permissions` is not available in the VS Code panel).
- **The light is the world's; the camera an observer.** The text's red tint (blobs + floor, mostly on the EXTRUSION) is
  seen or not by where the camera stands — correct as is. No light added for the camera.
- **Camera placement is PER SHOT** (Carl: thinking IRL "where have we been / now / next" *"means diddly squat in the digital
  world"*): one camera; Cam 1/2 are labels; an unused camera has no position. Keep the real-world EDIT rules only.

## WHAT WAS BUILT TODAY (pushed: `30ec640` + this session's last commit)

- **`hero-direction.ts` (new) — the edit's ONE SOURCE:** shot 1's arc HOME → Carl's END (−5.52 · 0.58 · 1.84 m, turn
  −70.4°, tilt +2.7°), the aim turned by a GENERATED pan table so the text stays in shot (`scripts/shot1-move-generate-
  10-december.mjs`; re-run if the text, HOME or the END changes), 4.4 s, raised-cosine ease; **Cam 2** static (2.24 · 1.04
  · 1.83 m → 0.00 · 0.96 · 0.00 m) **from 0.4 s before LIFT-OFF to 0.4 s before the ARRIVAL's END** (anchored live); the
  reveal 3.8 s; the bench's clock copies (unasserted).
- **The player (`hero-bench.tsx`):** plays the edit on the scene's own clock, ONLY on a load that starts at HOME; any fly,
  drag or Home hands the camera to Carl. **`/proto/hero` reloads where it was left** (away from HOME: no player, no 2D layer).
  To watch the edit: Home, then reload.
- **The beats (`hero-scene.ts`):** headline grown → the move → the subtext **revealed letter by letter in 3D at the camera's
  arrival** (the 2D subtext dropped) → the logo (waits for the reveal's end and its build).
- **The bench:** `__benchPlaceEdit()` places Cam 1's 30 s recording + Cam 2's clip (replaces its own copies; never on load).
  Re-placed in Carl's Chrome after each change (Cam 2 now 13.75 → 16.45 s on the bench).
- **The opening's smoothness (measured headless at his window; scripts `hero-move-stutter-measure`, `hero-growth-frames`,
  `hero-growth-brightness`, `hero-hold-brightness`, `hero-2d-3d-registration`, all `-10-december`):** the cloth's map
  prefiltered BEFORE the first frame (`CLOTH_MAP_IN_THE_DARK`; costs the 3D's first frame ~1.2 s on a cold load, told to
  Carl); the **SETTLE gate** (the growth waits for the start-up, the 2D held still); the logo's opaque build with its fade
  (`O_WITH_F`); the 2D → 3D hand-over spread across the growth (`HEAD_HANDOVER` 0.1 depth, 1,400 ms); **the 3D headline
  fades in over 36 drawn frames** (`headFadeIn`). Move and growth worst frames 17 ms (were up to 284 ms).

## OPEN, CARRIED

- The bench's `benchHoldS` 2.75 s is now further from the hero's live start (the settle adds ~1 s) — the bench's clock is a
  reference only.
- From 9 December, unanswered: the marble spotlight's clock (load-dependent; 3 options); the plinth's sliding edge line;
  film the whole scene again once the opening settles (the guide film's opening is STALE).
- Carried (2 December): film 3's title; the films' hosting; Carl's big jobs (extract, clone, purge LAST).
- Windows: one more restart when convenient (a CBS reboot pending); `C:\Windows.old` is Carl's to remove.

## STATE

- Dev server on :3000 (started this session, background). No capture running. Tree clean after the last push.
