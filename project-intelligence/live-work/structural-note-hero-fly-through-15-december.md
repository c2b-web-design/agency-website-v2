# Structural note — the fly-through at the plinth cut (15 December 2026; D-101)

**Status: RULED BY CARL by instruction** — *"implement your suggestion, lets see how it looks and what the figures are."*
(the Builder had named it structural, 5a, and said it would go in this note; Carl ruled it as he did the afterimage's,
*"No, just build it"*). Written before the build so the record holds the decision, the alternatives and the couplings.

## What is built (take 1)

The transition at the PLINTH cut (shot 5's tease → shot 6), on the post-processing foundation (`hero-post.ts`):

1. **Shot 6 drawn by the SAME camera, moved.** For the window only: the scene into `sceneTarget` from the live tease
   pose (as now), then the SAME camera object set to shot 6's pose, the scene drawn again into `incomingTarget`, the
   camera put back. ⚰️ Not a second camera object: three r185 skips a shadow map already drawn this frame FOR THAT
   CAMERA (`ShadowNode.updateBefore`, `_cameraFrameId`), so the second draw re-renders no shadow maps; the floor's
   reflection redraws per render call (`ReflectorNode`, `bounces` on: `NodeUpdateType.RENDER`), so shot 6's own
   reflection is correct.
2. **`incomingTarget` is a copy of `sceneTarget`'s settings** (format, type, samples, depth texture): the same render
   context, so the scene's warmed pipelines serve it; no cold compile. ⚠ A second full-size multisampled target
   (~70 MB at 1896 × 946, 4 samples, half float): the price of 1.
3. **The SCISSOR: shot 6 drawn only inside the letters' box** — the logo's box projected through the matte's scale,
   clamped to the frame (three's scissor on a render target: `renderTarget.scissor`, switched by
   `renderer.setScissorTest`; WebGPU's y from the top). Its cost grows with the letters' size on screen.
4. **The MATTE: the gold logo's own silhouette** — a stand-in of `hero.logo` (its geometry, its world matrix) in a scene
   of its own, white, into a half-size target, drawn by a camera whose projection is SCALED about the point flown through
   (clip space: x' = s·x + (1 − s)·p·w) — sharp at any scale (not a magnified texture). Not depth-tested: the logo is
   ~99% unoccluded from 305° (measured today).
5. **The point flown through: the stroke point nearest the logo's centre**, found once by casting rays through the
   logo's own geometry (a point in a counter would end the fly-through in the tease's picture).
6. **The composite** gains shot 6: `mix(scene, incoming, matte)` before the glow and trails (both off here).
7. **The bench decides the window** (`hero-bench.tsx`): `L` seconds ending ON the cut (landing + 2.6 s); u 0 → 1;
   the scale s = Smax^(u^k) (accelerating, the Resolve fly-through); shot 6 HELD at its start pose (its truck starts at
   the cut, unchanged). At u = 1 the cut: shot 6 alone, plain.

**Take 1's values (the Builder's, on the panel):** L 1.0 s, Smax 60, k 2. ⚠ **The coverage guard:** over the last
15% of u, any frame area the letters have not yet covered crossfades to shot 6 — so the window cannot end on a pop if
the point's stroke is too thin for Smax. Visible as a dissolve if it does real work; Carl's eye decides.

## The latch (Carl's question, the Builder's pick: 200°)

The figures put the fly-through's natural reference at 200° (the c2b first legible in the cloth). **Between 200° and
the window there is nothing for the transition to DO** — tracking the logo needs no draw until the letters open. So
take 1 draws nothing before the window (no ~1 ms mask for 3.5 s unseen); the window sits at the tease's end, where the
speed concern (both shots drawn) is shortest. **Open, Carl's:** whether the fly-through should start nearer 200° (the
outline in the cloth) — then shot 6 would show through the cloth's c2b before the logo has landed or the plinth risen
(both cameras draw the same instant: shot 6 at 200° shows the logo still in the cloth).

## Alternatives rejected

- **three's `TransitionNode` with `pass()`** (the WebGPU example): draws both scenes NESTED inside the material
  (call depth 1), where no warm-up reaches — the foundation's ruling (D-101, 14 December). The WebGL example's
  `RenderTransitionPass` (both scenes at the top level, then a quad) is the structure followed.
- **A second camera object**: re-renders every shadow map for it; a second camera nobody else needs.
- **Shot 6 drawn full-screen** (the examples): two full scenes for the whole window — measured today: ~45 → ~22 fps.
- **The matte as a scaled texture** (the PNG or a one-time silhouette): soft and blocky when magnified 60×.
- **An incoming target at 1 sample**: a different render context — every scene pipeline cold-compiled on first use.

## What depends on the current structure (5b) and how each is kept

- **Anything reading the camera during the draw** (shader `cameraPosition`, the floor's reflector, billboards): each
  render reads the camera as it is AT that render — the outgoing draw sees the tease, the incoming sees shot 6. Kept.
- **Per-frame caches keyed by camera** (shadow maps): reused for the second draw (correct: the same instant; the shadow
  camera does not follow the view).
- **What runs once a frame before the draw** (`hero.update`, `hero.compute`, the glow's nearness, the edit's camera):
  unchanged; the camera is put back before anything after the draw reads it (`finally`).
- **The plain path outside the window**: untouched; the foundation runs only while the window is open.
- **The glow and the trails**: both off at the plinth cut (shot 1 only; burst 2 ends ~16.6). The composite's other
  parts multiply by their switches; unchanged when the transition is off (proved by frozen-frame compare).
- **The cut itself** (`hero-bench.tsx`, landing + 2.6 s): unchanged; the window ends on it.

## Couples to

`DRY_TEASE.cutAfterLandS` (the window's end), `PLINTH_SHOT` (the incoming pose), `hero.logo` (the matte and the
point), the foundation's warm-up (the matte and the new composite built in it), the scissor state (set and put back
around the one draw).
