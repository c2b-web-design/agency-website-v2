# The hero's GPU cost by layer: the jump and the rain close-up (14 December 2026; D-101)

Carl's list, item 2 (*"Measure the GPU cost of each layer in the rain close-up"*), widened by Carl to the jump (*"yes"*).
Measurement only; nothing built from it.

**Method.** `scripts/hero-layer-gpu-14-december.mjs`: the scene frozen at each STORY time (the bench's loop stopped and
then restored), the same frame drawn 15 times (after 4 warm-up draws), `render` → `onSubmittedWorkDone`, median. Each
visible layer is hidden in turn, and what it **saves** is its cost. Two runs; they agree within ~1–3 ms.
⚠ Savings need not add up (overdraw, depth). Not watched: Carl's Chrome (headless, this PC: AMD RDNA 2 integrated),
production (dev), per-draw GPU timing.

## The frame and its largest layers (ms; run 1 / run 2)

| STORY | Frame (render → GPU done) | The logo | Steam | Liquid | Floor glow | Other |
|---|---|---|---|---|---|---|
| 2.6 — Cam 2, the leap | 21.2 / 22.3 | **12.9 / 13.6** | — | — | 2.0 / 2.6 | |
| 3.6 — in the air | 27.2 / 27.3 | **13.5 / 13.5** | — | 5.2 / 5.7 | 2.7 / 2.4 | the text ~0.5 each |
| 4.4 — the landing | 16.9 / 16.4 | 2.6 / 2.9 | — | **7.0 / 6.3** | 3.5 / 3.4 | marble 1.2 |
| 26.6 — the rain lands | 45.3 / 45.7 | **28.5 / 28.5** | 8.6 / 7.0 | — | 1.7 / — | rain 0.5 |
| 29.5 — the wash | 49.5 / 52.0 | **31.0 / 31.5** | 10.0 / 9.8 | — | 2.1 / 1.3 | rain 2.2, wet floor 1.7 / 1.0, pool films ~1.5 |
| 31.8 — late | 40.0 / 42.6 | **31.5 / 33.8** | — | 0.7 / — | 1.5 / 1.1 | wet floor 2.3 / 1.3, rain 1.2 |

- **An empty scene costs ~4–6 ms** (clear, output transform, canvas): the floor of every frame.
- **`hero.compute`** (rain, cloth, steam and heat steps) costs 0.1–0.2 ms at the jump and 3.5–4.2 ms in the rain.
- **The logo's shadow cast:** within noise (−2.8 to +0.8 ms).

## The logo: its shader, not its size

`scripts/hero-logo-shader-cost-14-december.mjs`. The same frozen frames, with the logo's material swapped in the page
only, each compiled before it is timed:

| STORY | Story material | Simple lit + clear coat | Lit, no coat | Flat | Logo hidden |
|---|---|---|---|---|---|
| 29.5 | 55.3 | 25.2 | 24.7 | 25.6 | 22.3 |
| 31.8 | 43.7 | 15.4 | 13.3 | 12.1 | 9.1 |
| 3.6 | 31.7 | 20.6 | 26.9 ⚠ noisy | 18.6 | 20.4 |

**In the close-up, ~28–30 ms of the frame is the story material's own nodes.** Drawing the logo at all costs ~3–6 ms,
and the clear coat almost nothing. What the logo's fragment shader computes for every pixel (`hero-scene.ts`, the logo's
material) includes:
- the liquid's swell and wobble (`mx_noise_vec3` × 2);
- the wet coat's ripples and beads (`mx_noise_vec3` × 2);
- the runoff edge (`mx_noise_float`);
- the dissolve's cells and wobble (`mx_cell_noise_float`, `mx_noise_float`);
- the heat, the wash and the cooling (textures).

Each feature is multiplied by its own dial, so **it is computed whether it shows or not**. ⚠ Which node costs what is
NOT measured. ⚠ The logo's screen share is NOT measured: the canvas readback came back blank.

## What it means

- **The rain close-up's ~20 fps** is the logo's material (~30 ms) plus the steam (~8–10 ms) on a ~5 ms floor.
- **The jump's dip** is the logo (~13 ms) plus, at the landing, the liquid (~6–7 ms) and the floor's glow (~3 ms).
- Routes (raised, NOT chosen; each needs Carl, and a structural note where it shapes the material):
  1. Compute each feature only while it is live: a real branch on its dial (uniform, coherent), or one material
     variant per phase, each pre-warmed.
  2. Cheaper noise for the same look: fewer octaves, a baked noise texture.
  3. The same per-node ablation first, to name the expensive nodes before any change.

## The logo's material, slot by slot

Carl: *"Time the logo's effects"*. `scripts/hero-logo-nodes-cost-14-december.mjs`: the same frozen frames; each node slot
of the live material set to null in turn, under its own program key, compiled and timed, then restored. After the
restore the frame was back at its baseline every time. A slot's saving is what only that slot needs, because shared terms
(the temperature, the dry share, the run-off front) stay while any slot uses them.

| Slot (what it carries) | Jump 3.6 | Close-up 29.5 | Close-up 31.8 | Showing in the close-up? |
|---|---|---|---|---|
| `clearcoatNode`: the wet coat's lobe (its env lookups and normal with it) | 6.5 | **13.5** | **14.9** | yes (wet) |
| `envNode`: 4 reflection-map lookups (courtyard, studio, two judging) | 2.7 | **9.6** | **10.0** | partly: the courtyard only while liquid |
| `positionNode`: the liquid's swell (noise, VERTEX) | 0.4 | 5.6 | 6.4 | **no** (the logo is hard) |
| `outputNode`: ACES where cooled, the no-black lift | 2.8 | 5.8 | 6.3 | yes |
| `clearcoatNormalNode`: the coat's ripples and beads (2 × noise) | 2.3 | 5.4 | 5.9 | yes |
| `colorNode`: red → blue → gold | 2.7 | 5.0 | 6.2 | yes |
| `normalNode`: the liquid's wobble (noise) | 0.9 | 2.2 | 3.1 | **no** |
| `maskNode`: the dissolve and fill (cell noise, flow map, noise) | 0.7 | 1.8 | 1.3 | **no** |
| `roughnessNode` | 0.2 | 0.8 | 1.1 | yes |
| **All slots null** (plain physical, env map) | saves 12.5 | saves 27.9 | saves 28.5 | |

**Work paid for nothing at the moment measured** (dial at 0):
- **The close-up:** the liquid's swell and wobble (~8–9 ms), the dissolve (~1.5 ms), and part of the reflections (the
  courtyard lookup is only for the liquid).
- **The jump** (dry, before the rain): the wet coat and its ripples (~9 ms) and the output curve (~2.8 ms).

Estimate, NOT measured: computing each feature only while it shows would take ~10–13 ms off the close-up (the coat,
reflections, colour and curve stay: they show) and ~10–12 ms off the jump.

## BUILT: the logo's switches (14 December 2026)

Carl: *"So only the way its constucted changes. Procedd"*. `logoMaterial` in `hero-scene.ts` (its header has the switches
and the build rules). The switches are liquid (`harden` < 1), rain (`wash` > 0), gold (any cloth progress > 0, set each
frame), dissolve and fill (each level < 1e5). `logoGates.ungated` = 1 forces every switch on (the A/B).

**Proven the same picture** (`scripts/hero-logo-gates-pixels-14-december.mjs`): **11 of 11 frozen frames identical, every
pixel**, at STORY 1.0 through 45.0. Each frame compared the old material (a TEMPORARY copy, removed after), the switched
one and the forced-on one. In the two frames where the steam varies from draw to draw, the comparison was made with the
steam and the rain hidden, where the controls are exact.
- **The first build was WRONG in the rain** (up to 233 levels off): three's `normalLocal` is a stored variable, first
  built inside the gold switch, so it was unset with the gold off. It is now read outside every switch.

**Frozen frames, old → switched (ms):**

| Moment | Old | Switched |
|---|---|---|
| The jump (3.6) | 27.7 | 16.8 |
| Rain landing (26.6) | 47.9 | 27.9 |
| The wash (29.5) | 53.2 | 32.1 |
| Late close-up (31.8) | 42.8 | 21.6 |
| The gold (41) | 24.9 | 19.2 |
| Shot 6 (45) | 32.9 | 24.2 |

The reflection lookups go from 12 to 6 in the close-up and to 3 at the jump.

**Live** (the 13 December profiler, 2 runs, against this morning's):

| Window | This morning | Now |
|---|---|---|
| The dance | 45 fps | 55 |
| The solidifying | 26 | 58 |
| **Rain close-up** | 18–21 | **34** |
| The drying wide | 33 | 50 |
| The gold | 30 | 41 |

**The jump** (the intro timeline, 2 runs) is **60 fps** from STORY 0.5 to 7.5 (was 41–46). The warm-up builds the logo
earlier (`WarmFLogoDone` 8.9–9.2 s, was 9.7–10.5) and adds no mid-story build (the same 7 rain items).
⚠ Not watched: Carl's Chrome; production.

## The baseline before post-processing: each shot's GPU cost (14 December 2026)

Carl: *"we will take your order"* (the baseline → the shared foundation's structural note → shot 1's framework lines → the
text's glow). `scripts/hero-shot-budget-14-december.mjs`: `/proto/hero?inspector=1`, headless, dev, the edit playing,
2 runs (agree within 0.6 ms). The Inspector's GPU time per frame (every pass; timestamp queries), against **16.7 ms at
60 fps**. ⚠ The windows after shot 3 are approximate. ⚠ Headless on this PC: Carl's Chrome reads lower.

| Shot | GPU a frame (median; p90) | Main pass | fps | Headroom at 60 |
|---|---|---|---|---|
| 1 the arc | 2.8–3.4 (6.4) | 2.0–2.5 | 60 | ~13 ms |
| 2 Cam 2 | 6.0 (6.3–6.9) | 5.4–5.5 | 60 | ~10.6 |
| 3 the blobs | 5.0 (5.7–5.9) | 4.2 | 60 | ~11.7 |
| 4 solidifying | 7.9–8.1 (9.1–9.3) | 7.2–7.5 | 60 | ~8.7 |
| **4 rain close-up** | **17.2–17.5 (30.3)** | 15.6–15.8 | **30** | **none (~1 ms over: frames miss)** |
| 5 drying wide | 13.5–13.8 (16.6–16.8) | 11.9–12.0 | 60 | ~3 |
| **6 plinth and gold** | **17.4–17.6 (19.0–19.2)** | 15.7–15.8 | 59 | **none (at the edge)** |
| 7 high view | 8.5 (8.7–8.9) | 7.2 | 60 | ~8 |

Reading: shot 1 (the text's glow, first in scene order) has the most room. The close-up is ~1 ms over budget: the
steam's fix (after the post-processing foundation) may take it to 60 here. Shot 6, the money shot, has none: any effect
there needs its own room made first.
