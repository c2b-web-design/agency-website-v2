# Plan v1.0 — stop the blobs' field once the logo is whole (14 December 2026; D-101)

Carl: *"Lets address the Offered, not chosen … Stop the blobs' shape calculation once they've settled … Lets do them in
order."* Item 1 of 3. **For plan review. NOT built.**

## What runs now (measured 13 December, `live-work/scripts/hero-frame-budget-13-december.mjs`)

In `hero-scene.ts`, `live` (blobs on AND the emission started or the pool down) never turns false again. So each frame
from the merge to the story's end:
- `updateCubes`: resets the 56³ field, adds the floor term, polygonises. It draws **0 triangles in every frame from
  STORY 20 to 48**. Cost **~4.3–5.5 ms CPU a frame**, headless, this PC.
- `stepHeat` (the blobs' floor glow): a 56 × 56 pass and `heatTex.needsUpdate = true`, **a texture upload every frame**
  for a plane that is hidden (`filled` = 1). ⚠ Its cost was not separated on 13 December: unmeasured.

## The change (one file: `components/hero/hero-scene.ts`, open in `chunk-scope.json`)

In the scene's `update`, after the resolution and isolation handling and before `updateCubes`:

    const fieldDone = reform !== null && emitT >= fullAt() && effect.geometry.drawRange.count === 0;
    if (fieldDone) { view.visible = false; blobRead = []; return; }

- **Time condition:** `fullAt()` (the last blob's reach + `pourS` 2.8 s). By then every blob has entered (out of the
  field at reach + `enterS` 0.6 s) and the pool is drained (the last carrier's touch + `drainS` 0.6 s, before its reach).
- **Measured condition:** the last pass drew nothing. If a bench dial puts something in the field (a wall, `wallx` /
  `wallz`), the count stays above 0 and the field keeps running. The clock says when; the field confirms it is empty.
  The gate does not rely on prose about the field.
- **No new state.** The gate is worked out again every frame from what already exists.

## 5b — what the per-frame run provides, and how each is kept

| Provided by `updateCubes` / `stepHeat` after `fullAt` | Kept by |
|---|---|
| The liquid drawn | Already hidden (0 triangles → `view.visible` false). The gate sets it false: the same |
| `blobRead` (the bench's blob read-out) | Already `[]` (no balls). The gate sets `[]`: the same |
| `danceT` advancing | Read only in `updateCubes` and `planReform` (already planned). Not used after `fullAt` |
| `poolHits` (the disc's arrivals) | Detected only while `!reform`. Not used after `fullAt` |
| The reform plan made | Made at `reformStart`, before `fullAt` |
| `contact` (heat source) | Last written as all zeros (no balls). Left as it is |
| The heat texture | The plane is hidden (`filled` = 1) and `heat` cleared each frame. The texture keeps its last upload, unseen; on replay `stepHeat` rewrites it on its first frame |
| The orange light | `out − filled` = 0 already; set above the gate, unchanged |
| The floor heat's sources 1–3, the wet floor, the gold, the marble | All set ABOVE the gate in `update`; untouched |
| `view` following `effect`'s transform | Unseen while hidden; copied again when the field runs |
| Replay (`replayArrival`, `openingAgain`) | `storyT` → 0 → `emitT` < 0 → `reform = null` → `fullAt()` = ∞ → the gate opens. The clock is never moved backwards anywhere else (grepped: `storyT` is only reset to 0) |
| The pre-warm (compiling the liquid) | Runs before touchdown, long before `fullAt` |

**One bench-only edge, already odd today:** changing *number of blobs* on the bench after the re-forming is planned
leaves the plan's count. The gate does not change this.

## What the visitor sees

**Nothing changes.** After `fullAt` the liquid draws nothing and the heat plane is hidden, both before and after the
change. Rule 16 doesn't apply: nothing fades, because nothing visible stops.

## Checks after the build

1. `npx tsc --noEmit`; `npm run lint` (the baseline: 1 error, 0 warnings).
2. The 13 December script run again (2 runs, headless, dev). Expected: `updateCubes` absent from windows B–E, present in
   A; the liquid at 0 triangles throughout; the CPU per frame in B–E down ~4–5 ms; the GPU-bound close-up (C) unchanged.
   ⚠ The same limits as the 13th, printed with the numbers: not GPU time, not Carl's Chrome, not production.
3. Replay on the bench: the blobs come out again on a second story (the gate reopens).
4. Carl's eye on `/proto/hero`, a cold load and the full story.

## Alternatives rejected

- **Turn `live` false after `fullAt`.** `live` also drives `view.visible` and the early return that empties
  `blobRead`, and it gates the floor heat's source 1 (`if (live && poolT >= 0 …)`). Changing it would move that source's
  collapse branch. Too wide.
- **A latch (`fieldStopped = true`).** New state that must be cleared on replay: a second thing to keep in step. The
  stateless gate needs no clearing.
- **Time condition alone.** Relies on the claim that the field is empty at `fullAt`. That holds with today's dials but
  nothing would check it.
