# Structural note: the hero's post-processing foundation (14 December 2026, session 2)

**For:** Carl (Phase 5: no Architect, his override). **Status:** APPROVED (Carl, 14 December 2026, session 2: *"Approval given. Proceed"*), the four rulings as recommended. Step 1, the probe, in progress.
**Asked for:** the agreed order, item 2 (Carl: *"Yes, start the set up. Order hasnt changed."*; D-101, 14 December).

## Why this is structural

Every post item on the list works on the **finished picture**: the text's glow (shot 1), the afterimage bursts (the
dance, shot 3, STORY ~11–16), the transition (cut 3, STORY 18.33), and the rays and arches if they are chosen. Today
`hero-bench.tsx` draws the scene straight to the screen with one `renderer.render(scene, camera)`, so there is no
picture to work on. The foundation adds a **second full-screen render target** and a **second path through the frame**:
rule 5a. (*In Unreal terms: today there is no post-process volume. This note decides how the volume is built, before
any material goes in it.*)

## What the record already settles (12 December; the lens work, its code since removed)

- **The scene is drawn at the TOP LEVEL** (`renderer.render` into our own target), never by three's `pass()`. `pass()`
  draws the scene nested (call depth 1), where no warm-up compile reaches: first use cost 383–483 ms at the opening.
  Drawn at the top level, the synchronous builds were **the same nine** as straight to the screen.
- **The target copies three's own internal target.** Checked today in three r185's source (`Renderer.js:1425`,
  `:2446`). Because the hero outputs sRGB, three already draws every frame into a hidden **half-float, 4× MSAA,
  linear** target and converts it in a final step. A target with the same settings gives **the same pipeline keys**, so
  every warm-up we have still lands. Measured on 12 December: **the picture identical** at seven frozen moments (worst
  pixel 0–8 of 255, null control passed); per frame **+0.8 to +1.8 ms mean, inside run-to-run spread**.
- ⚠ That code is gone (`hero-lens.ts`, never committed). The measurements were made against the scene as it stood on
  12 December, before today's material switch and pre-warms. **They are re-measured on the rebuild, not inherited.**

## Decision 1: the foundation runs only in an effect's window (recommended), or always

| | A: SWITCHED (recommended) | B: ALWAYS ON |
|---|---|---|
| What | The plain path as today; the foundation only while an effect is live (shot 1, the bursts, cut 3) | Every frame through the foundation |
| The approved shots | **Untouched: the same code draws them** | Through a new path (proven identical on 12 December, to re-prove) |
| Frame cost | None outside the windows | ~1 ms on every frame, including the **rain close-up (already ~1 ms over)** and **shot 6 (no room)** |
| Memory | Three's target **plus ours**: ~100 MB more at 1920 × 945 (arithmetic, unmeasured: colour 4× half-float 58 MB, depth 29 MB, resolve 15 MB) | Same as today: three's own target is never made |
| Risk | The switch must not pop or stall (measured in step 1) | None at a switch; the cost lands where there is no room |

**Why A:** the cost goes only to the shots with room for it, and the approved shots stay on the approved path. It is
the same pattern as this morning's logo material, switched per effect and proven to the pixel. The switch is invisible
by construction (same keys, same picture at strength 0), **but that is measured, not assumed.** The memory is the real
price. It falls hardest on phones (a 1170 × 2532 screen is ~1.6× the pixels). Priced at mastering (D-108). If no effect
after cut 3 is chosen (the rays and arches are open), our target can be freed after cut 3.

## Decision 2: where the masks come from. A second, narrow draw (recommended), or MRT

The glow needs a mask (Carl, 9 November: the text alone glows, not a red-hot logo). Most later items will too.

- **A second, narrow draw (recommended).** After the scene, draw ONLY the masked objects (the text, by layer) in flat
  white into a small, single-sample mask target. *This is Unreal's Custom Depth/Stencil:* a few objects drawn again into
  their own buffer. Cost: the text's few meshes, once. **It changes no existing pipeline**: the new pipelines are only
  the mask material's, built at the top level by our own call. ⚠ Occlusion: if anything passes in front of the text in
  shot 1, the mask draw must test against the scene's depth (the target carries a depth texture). Checked on shot 1's
  frames in step 1, not assumed.
- **MRT** (the scene writes colour AND mask in one draw; *Unreal's GBuffer*). This is how the 9 November glow was built
  and approved (note v1.3, the sketch bench). **Rejected for the hero:** an extra output changes the pipeline key of
  **every material in the scene**: the logo's switched variants, the liquid, the steam, the floor, the cloth. Every
  warm-up would have to be rebuilt with MRT bound. And three builds asynchronously **from the renderer's live target
  and MRT** (the 9 November finding). Our background warm-ups run while the story draws (the rain, the liquid at
  STORY 0.2, the steam), which is exactly the condition that gave wrong builds and GPU errors on 9 November. The sketch
  bench accepted a first-frame hitch; the hero cannot (rule 16; 28 November).

⚠ **This changes the STRUCTURE of the approved glow, not its look.** Its dials (strength 0.45, radius 0.35, threshold
0), its one glowing object, and its composite carry over. The hero's canvas is opaque, so the 9 November composite
reduces to `encode(colour + glow)` at alpha 1: the same formula at a = 1. A different mask source is Carl's to approve.

## Decision 3: the new pipelines built off the frame

Three's effect nodes (`bloom()`, `afterImage()`, the transition) run their own internal passes, and **those compile at
first use**: dof did on 12 December (a 184–200 ms frame at the cut). Routes, best first:

1. **Built before the loop starts**, with `compileAsync` on each internal pass against its own target. No frame is being
   drawn then, so the 9 November hazard (builds read the live target while the loop draws) does not arise. It reaches
   into three's private fields; **the precedent is the prefilter primer** (`primePrefilter`, `hero-scene.ts`), which
   mirrors three r185's PMREM passes, pinned to the version, with a re-check note for upgrades.
2. **Fallback: our own passes** (a separable blur written as ordinary quad meshes we own, warmed like any object). More
   code, nothing private.

Step 1 measures whether route 1 leaves any synchronous build (the 12 December `hero-warm-miss` script).

## MSAA

- **The scene target: the renderer's own 4×**, as three's. The logo's opening fade and the cloth's fade are
  ALPHA-TO-COVERAGE and need the samples. Kept.
- ⚠ **One honest difference:** three tells materials **0 samples** on its own path (`currentSamples`, `Renderer.js:2471`)
  and the true **4** in ours. In r185 only three things read that: `Line2NodeMaterial`, clipping combined with
  alpha-to-coverage, and `shapeCircle`. The hero uses none of them together (its only clipping, the liquid's group, has
  no alpha-to-coverage; checked today, **unasserted**). The bench's guide lines may sharpen in the foundation path.
  They are bench only.
- **The mask and the effect passes: single sample.** They are blurred or composited, so an aliased mask edge is never
  seen. Saves the memory.

## What drawing to the canvas gives today, and how each survives (rule 5b)

| Behaviour | Where it comes from | Under A (switched) |
|---|---|---|
| sRGB conversion, half-float precision | three's hidden target + output step | Ours copies its settings; the composite uses three's own `renderOutput` |
| Every warm-up lands (the logo's variants, the rain, the liquid, the steam, the pools) | Keys gathered against the canvas = three's target | Same settings = same keys; **re-measured** |
| A background compile mid-story builds the right pipeline | It reads the live target at build time | The foundation restores the canvas (null) after each frame; any build during a frame sees our matching target |
| The logo's and the cloth's alpha-to-coverage fades | 4× samples | 4× kept |
| The wet floor's reflection | three's reflector, drawn **inside** the main render, sized to the drawing buffer, `screenUV` | Our target is the drawing buffer's size, so it is unchanged; its own target and keys are its own |
| Shadow maps, the prefilter, the heat | Their own targets; the shadow warm-up saves and restores target AND MRT | Unchanged |
| The 2D → 3D hand-over at HOME | Plain path, glow 0 at HOME (Carl's method: set at the arc's end, worked backwards) | Plain path at HOME: untouched |
| Root zoom (DPR × zoom), resize | `setPixelRatio` / `setSize` | Our target follows the drawing-buffer size |
| The Inspector's pricing | Each `render` call is a pass | Our calls are named passes: the foundation prices itself |
| A lost device stops the loop | `onDeviceLost` | Unchanged; the foundation's state is restored on a throw and the frame falls back to plain (the 9 November rule) |
| Disposal | `hero.dispose()`, `renderer.dispose()` | `RenderPipeline.dispose()` frees only its quad: our targets are freed by us (9 November) |
| **72 measuring scripts** call `renderer.render(scene, camera)` themselves | They redraw a frozen frame | They would draw **plain**, silently. `__heroBench.draw()` added (the frame as the loop draws it); any script judging an effect uses it and says so in its output |

## The order proposed

1. **Probe, nothing visible:** the foundation built (switched, in shot 1's window, no effect), the text's mask drawn, and
   three's bloom built off the frame at strength 0. Measured: the picture identical at the switch (frozen frames, null
   control), synchronous builds at the switch and first use (`hero-warm-miss`), the Inspector's cost in shot 1 (the
   scene, the mask, the bloom), and the occlusion of the text in shot 1.
2. **Shot 1's framework lines** (Carl's), as agreed, then **the text's glow**: set by eye at the arc's end, worked
   backwards to 0 at HOME, priced.
3. The afterimage and the transition come in scene order, each on the same foundation, each its own chunk.

**Files:** `hero-bench.tsx`, `hero-scene.ts` (the text's layer for the mask), `hero-direction.ts` (the glow per shot):
all open. **A new `components/hero/hero-post.ts`** (the target, the mask, the pipelines, the warm-up): **outside the
scope; needs Carl's word.** Best built in a fresh session (Carl's rule for substantial code).

## For Carl to rule

1. **Switched (A) or always on (B).** Recommended: A.
2. **The mask from a second, narrow draw instead of the approved MRT.** Recommended: the second draw.
3. **The warm-up route:** three's own nodes warmed through their internals (precedent: the prefilter primer), our own
   passes if that fails. Recommended as written.
4. **`hero-post.ts`** opened in the scope for the probe.
