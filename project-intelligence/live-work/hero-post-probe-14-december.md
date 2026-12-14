# The post-processing foundation: step 1, the probe (14 December 2026, session 2)

**Under:** `structural-note-hero-post-foundation-14-december.md` (APPROVED, Carl: *"Approval given. Proceed"*); D-101.
**Built:** `components/hero/hero-post.ts` (new, opened in the scope: `chunk-scope.json` `_heroPost14Dec`); `hero-bench.tsx`
(`?post=shot1` | `?post=always`; OFF by default; `__heroBench.draw` and `.post`). Nothing visible is meant to change: the
glow's strength is 0.

## What was built, and one route changed at the source

- The scene drawn at the TOP LEVEL into a copy of three's own frame-buffer target; the text's MASK by a second, narrow draw
  (an override material carrying the 9 November edge: ice × Fresnel × glow); the glow's BLUR; the COMPOSITE drawn through
  three's own output pass (the colour conversion is three's, unchanged).
- ⚠ **Decision 3 took the approved FALLBACK (route 2, our own passes), found at the source before building route 1.**
  Three's `bloom()` draws its passes inside the frame's draw (call depth 1, `Renderer.js:1540/1589`) through a quad private
  to its module (`BloomNode.js`): no `compileAsync` (always depth 0, `:911`) can reach the objects it draws with: the same
  trap as `pass()` on 12 December. Our passes are three's UnrealBloom algorithm (high pass, five mips of separable
  Gaussian at half resolution, kernels 6–22, the mip sum lerped by radius) with the approved dials (`HERO_BLOOM_DIALS`),
  each an ordinary quad warmed on the object that draws it.
- The warm-up runs in the background once the loop starts; the window stays plain until it is done (skips counted).

## The picture: IDENTICAL (`scripts/hero-post-probe-stills-14-december.mjs`, `…-diff-14-december.py`)

One page on `?post=always`, frozen; each moment drawn plain, plain again (NULL CONTROL), and through the foundation.

| Moment | Null control (worst px of 255) | Plain vs foundation (worst px) |
|---|---|---|
| Shot 1 mid-arc (the director's camera) | 0 | **0** |
| The logo's fade half in (alpha-to-coverage) | 0 | **0** |
| The blobs mid-dance | 0 | **0** |
| The steam, close-up (rain 1.5 s) | 4 (the steam differs draw to draw) | 5 (0.017% of pixels > 2) |
| The rain, close-up (rain 6 s) | 0 | **0** |

The warm-up: **1.5 s**, no failures; 16 frames drew plain while it ran; 270 frames through the foundation, no errors.

## The text's occlusion in shot 1: NONE (the mask read back against the screen)

- **The headline: 100% of its mask visible on screen** at mid-arc and with the logo half faded in: nothing passes in front
  of the text in shot 1. The mask needs no scene depth for shot 1.
- ⚠ **FOUND: the SUBTEXT is in the mask before it is revealed** (mid-arc: 19.7% of the mask's pixels are the subtext, not yet
  on screen). The override draws every mask-layer mesh whole, ignoring the text's reveal. **For the glow's chunk: the mask
  must follow the text's own reveal/opacity**, or a glow would light a subtext the visitor cannot see yet.
- Instrument note: WebGPU's read-back pads each row to 256 bytes (1905 px read as rows of 1920); found when the first
  reading came out stretched, fixed in the diff script.

## The builds in the live loop: three causes found and fixed (`scripts/hero-post-warm-miss-14-december.mjs`)

Plain (`off`): 7 synchronous builds (the pre-existing set: the output transform, the logo, the rain's landing).
- **Run 1, `shot1`: 22** — every foundation pass (15) missed its warm-up, plus the logo's fade depth. Causes, from three's
  source: (a) `compileAsync` takes the render context's depth from the RENDERER, the draw from the TARGET (a depthless
  target warmed as `depth24plus`) → the blur targets carry a depth buffer; (b) a bare quad's render list is keyed by the
  quad at the draw, by three's module scene at the warm-up → each quad in its own `Scene`; (c) the mask drawn from the
  hero's scene SHARED its lights node with the scene (three keeps ONE lights node PER SCENE, `Lighting.js`), so warm-ups
  built from the wrong light count.
- **Run 2: 9** — the blur and the logo fixed; the mask still 2 (a second camera does not separate a per-scene lights node).
- **Fix 3: the mask is its own scene of STAND-INS** (each text mesh's geometry, a mask material carrying its source's
  `positionNode`, its world matrix and visibility copied each frame). **Run 3: 7 — the SAME SEVEN as plain.** The
  foundation adds no synchronous build (warm-up ~1.0–1.2 s in the background, no failures, no cold skips in shot 1's
  window; 655 frames through it). The picture re-checked after every fix: still identical (worst 0; the steam 4, inside
  its null control).

## The price in shot 1 (`scripts/hero-post-cost-14-december.mjs`, 2 + 2 runs, the Inspector, headless, 1920 x 945)

| | Plain | Through the foundation (glow 0) |
|---|---|---|
| Shot 1's move, GPU a frame (median) | 1.9–2.1 ms | **5.8–6.5 ms (+~4 ms)**; still 60 fps, ~10 ms of room left |
| Shot 2 (control, plain in both) | 6.0 | 6.1–7.5 (run-to-run spread) |

By pass (ms): the scene 1.1–1.2 (unchanged) · **the composite 1.4–1.6** (a full-screen quad into three's 4× MSAA output
target, then three's own conversion: the price of "the colour conversion is three's") · **the mask 0.8–0.9** (a full-res
half-float target cleared and drawn) · the blur 1.2–1.6 in all (mip 0 the most, 0.26–0.36 a direction).
**Savings available, not taken (Carl's to weigh, D-108):** the composite straight to the canvas with the renderer's
output switched off around it (as three's `RenderPipeline` does; the conversion then in our shader: ~1 ms, identity to
re-prove); the mask at half resolution (the blur starts at half: ~0.5 ms).

## The savings (Carl: *"do the savings now"*)

- **The mask at HALF resolution: TAKEN.** The mask 0.8–0.9 → **0.58–0.68 ms** (~0.25 ms, less than the ~0.5 estimated);
  shot 1's GPU a frame 4.6–5.0 ms (2 runs; the earlier 5.8–6.5, the rest of the drop inside run-to-run spread); builds
  in the loop still **the same 7 as plain**. The picture at glow 0 not re-shot: the mask reaches it only × strength (0).
- **The composite straight to the canvas: NOT TAKEN, found at the source.** A canvas pipeline's key reads the renderer's
  LIVE output colour space and sample count when it is built (`WebGPUUtils.js` :184, :232); the warm-up builds later, so
  with the output switched off only around the composite's draw it would build the wrong pipeline and the draw would
  rebuild on the frame (the stall the foundation exists to avoid). Reason written at the composite in `hero-post.ts`.
