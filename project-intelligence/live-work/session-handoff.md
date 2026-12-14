# Session Handoff — 14 December 2026 (Monday), SESSION 1 of 2. PERFORMANCE DONE; POST-PROCESSING NEXT, FROM ITS FOUNDATION

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 13 December's handoff. Delete it at the end of
the session that reads it, once its replacement is written.

**The record:** D-101 in `decisions.md`, the entries dated 14 December (from "THE BLOBS' FIELD STOPS ONCE THE LOGO IS
WHOLE" to "THE ORDER BEFORE POST-PROCESSING"); **R-124** in `review-log.md`; `live-work/hero-gpu-layers-14-december.md`
(every measurement of the day, the logo's switches, the per-shot baseline).
**Git:** pushed `4538ea5` (the performance work, the Inspector) and `d658b87` (the plinth fill, R-124, the sprint row).
⚠ **STAGED, NOT COMMITTED** (Carl did not ask): the per-shot baseline (`decisions.md`, `hero-gpu-layers-14-december.md`,
`scripts/hero-shot-budget-14-december.mjs`) and this handoff (`-f`).

## ⛔ SESSION 2 (today) — THE AGREED ORDER, CARL's: *"we will take your order"*

1. ✔ DONE: the baseline, each shot's GPU cost with the Inspector (below).
2. **NEXT: THE SHARED FOUNDATION AS A STRUCTURAL NOTE (rule 5a) — to Carl BEFORE any build.** Every post item draws the
   scene to a picture first and most need a mask. The note must settle: three r185's post path (`pass()` drew the scene
   NESTED, where no warm-up reached — the 12 December lens lesson: draw the scene at the TOP LEVEL); **MSAA** (the canvas's
   antialias does not carry into a target; the logo's fade is ALPHA-TO-COVERAGE and needs samples); where the MASKS come
   from (MRT or a second draw); what the foundation itself costs per shot (the Inspector); the pre-warm of every new
   pipeline; the 5b list (what the canvas path gives today, by accident of where it sits).
3. Shot 1's framework lines (PURPOSE / MUST SHOW / MUST NOT, `live-work/hero-shot-framework-13-december.md`) — Carl's.
4. Then the text's glow (shot 1), priced with the Inspector.

**Post-processing IN THE ORDER OF THE SCENE (Carl):** the text's glow (shot 1's arc) → the afterimage bursts (the dance,
STORY ~11–16) → the transition (cut 3, STORY 18.33, "the lightest"). ⚠ OPEN, Carl's: where the RAYS and the ARCHES fall.

**The baseline** (headless, dev, GPU a frame, 16.7 ms = 60 fps): shot 1 ~3 ms (room ~13) · shot 2 6.0 · shot 3 5.0 ·
shot 4 solidifying 8.0 · **the rain close-up 17.2–17.5 (p90 30.3; 30 fps, ~1 ms over)** · shot 5 13.5–13.8 · **shot 6
17.4–17.6 (no room: the money shot)** · shot 7 8.5. Windows after shot 3 approximate.

**THE OPTIMISATION ORDER (agreed with Carl; the test: would post-processing change or remove it?):** now — done; AFTER
the post-processing choices — **the steam** (~8–10 ms in the close-up: its fix, half resolution composited, needs the
foundation's render target) and the remaining reflections / the coat; AT MASTERING — a full pass (Carl's Chrome,
production, phones, tablets).

## THIS SESSION (all measured; detail in the record)

- **The logo's material SWITCHED per effect** (liquid / rain / gold / dissolve-fill on uniforms; `logoGates.ungated` the
  A/B): **the same picture proven to the pixel** (11 of 11 frozen frames, old = switched = forced on). Rain close-up
  18–21 → 34 fps headless, **~20 → 30 on Carl's Chrome**; the jump 41–46 → 60.
- **The liquid's upload ranged** (was 7.2 MB a frame: 11.4 ms CPU at the landing).
- **The blobs' field stops at the last entry** (STORY 19.96; a replay reopens it).
- **The liquid pre-warmed in its draw state** (STORY 0.2: no synchronous build at touchdown).
- **Three's Inspector on `/proto/hero?inspector=1`** (per-PASS CPU/GPU; its import cycle and late attach fixed;
  `types/three-inspector.d.ts` declares its Settings tab). Its panel sits top right, over the bench GUI's top.
- **The plinth:** the edge LINE is the circling spotlight's (KEPT: *"it adds to the realism"*); the corner DOT was the
  plinth fill's → the fill now lights without reflecting (`hero-marble.ts`; the A/B dial *"plinth fill: its reflection"*);
  the face darker — KEPT (*"It differentiates it slightly from the floor"*). The lights carry Carl's `#f7f8c9`.
- Carl's first cold load (slow, ~20 fps): most likely the dev server's 4.1 s recompile; Incognito was fine.

## ⛔ CORRECTIONS / RULES GIVEN THIS SESSION

- **"APPROVED SO FAR" = approved at the STAGE we are at** (Carl): *"what i mean so far is the stage we are at. i suspect
  that when post pro is completed we may have to look at it again"* (R-124). Record it as approval-so-far, not "progress".
- **Post-processing in the order of the scene** (above).
- **A file outside the scope:** name it, ask; on Carl's yes open it in `chunk-scope.json`, write, LOCK again, probe the
  lock with a real edit (done twice today: `types/three-inspector.d.ts`, `hero-marble.ts`). Carl asked mid-way *"Do you
  need the scope widened?"* — answer plainly what was opened on his word and its state.
- **Two sessions today; the handoff at the end of session 1; Carl announces compaction at ~50%** (the chat box's
  indicator). **Keep the dev server UP** (Carl).
- Builder's lessons, in memory: a TSL `If()` stores a shared value where FIRST built (silent wrong pixels; three's
  `normalLocal` is a stored var); three's WebGPU uploads a WHOLE attribute without update ranges.

## OPEN (Carl's)

- Where the rays and the arches fall in scene order; shot 1's framework lines (then the others as reached).
- `context-rules.md` the largest required read (4,448 words) — raised 12 Dec, unanswered.
- From earlier: film 3's title (music → title → cards); the films' hosting; Carl's big jobs; a Windows restart.
- ✔ Closed today: the plinth's edge line (kept); the field's earlier stop (built).

## STATE

- **Scope** (`chunk-scope.json`): the Phase 5 four kept open (`hero-direction.ts`, `camera-bench.tsx`, `hero-scene.ts`,
  `hero-bench.tsx`) plus `hero-maps.worker.ts`, `hero-wet-floor.ts`, `hero-heat.ts`, `hero-rain.ts` (the last LOCKED by
  Carl's word). `types/three-inspector.d.ts` and `hero-marble.ts` opened on Carl's yes and LOCKED again (probed).
- **The dev server is UP** (PID 6672, port 3000) — Carl: keep it up.
- `components/showcase/marching-bench.tsx` (its own MarchingCubes copy, outside the scope) still uploads whole: unchanged.
