# Structural note — depth of field and motion blur on the hero (11 December 2026)

**For:** Carl (Phase 5: no Architect, his override). **Status:** PROPOSED — nothing built.

## The decision

Carl asked for the film review's suggestions to be implemented (D-101, 11 December). Two of them — **depth of field on the
close-ups** and **motion blur on fast action** — work on the RENDERED IMAGE, and the hero has no step where the image can be
worked on: `hero-bench.tsx` draws the scene straight to the screen (`renderer.render(scene, camera)`, MSAA). Both need the
scene drawn into an off-screen image with its depth, then the lens effect applied, then shown. That is a NEW RENDER PATH for
the whole hero — structural.

## What it would be (route A, recommended)

- three r185's WebGPU post-processing (`RenderPipeline` + `pass(scene, camera)`): one scene pass to a colour + depth target,
  then three's `dof()` node (bokeh depth of field), focus distance and aperture driven per shot by the edit
  (`hero-direction.ts`: the close-ups focus on the logo, the wide moves stay sharp); motion blur from a velocity output of the
  same pass (`mrt` with `velocity`) and three's `motionBlur()` node, ON only where things move fast (the leap, the fall).
- The effect strength is 0 outside the shots that use it, but the PASS runs every frame once it exists.

## Alternatives rejected or held

- **B — fake depth of field per object** (blur the background by a material trick): no extra pass, but every material
  would need its own handling (the floor, the rain, the steam, the text) — many changes, never right at the edges.
- **C — no depth of field; longer lenses only** (done today for the close-up): gives some of the look at no cost.
- **D — motion blur only via the rain's own streaks** (already drawn as streaks): no pass; nothing for the logo's fall.

## What it couples to (to enumerate before building, rule 5b)

- **MSAA:** the scene pass must keep it (the text and the logo's edges); the logo's opening fade uses ALPHA-TO-COVERAGE,
  which needs a multisampled target — the pass target must be multisampled, or the fade changes.
- **The steam:** drawn transparent over the scene in the same pass; depth of field must read the depth WITHOUT the steam
  (the steam writes no depth: fine) — check it is not double-blurred.
- **The text's glow (selective bloom, 9 November)** and the 2D → 3D hand-over (registration with HTML at Home): any pass
  changes colour handling (tone mapping, output colour space) — the hand-over must still match.
- **The warm-up and the stalls work:** a new pass compiles new pipelines — it must join the background warm-up or it
  brings back a first-use stall.
- **The frame budget:** the steam already runs ~30 fps on this PC headless (33 ms); a full-screen pass adds a fixed cost
  EVERY frame. D-108: price it for the audience before adopting.

## The order proposed

1. Measure first, nothing adopted: a probe build with the scene pass only (no effect) — the frame cost of the pass itself,
   at Carl's window, on the opening, the blobs and the steam; the opening's fade and hand-over looked at.
2. If the pass is affordable: depth of field on the solidifying / rain close-up only (one shot, one effect) for Carl's eye.
3. Motion blur after, on the fall only, if 2 is approved.

Files: `hero-bench.tsx`, `hero-scene.ts`, `hero-direction.ts` (open); a new `hero-lens.ts` for the pipeline (needs Carl's
word). Best built in a fresh session (Carl's rule for substantial code).
