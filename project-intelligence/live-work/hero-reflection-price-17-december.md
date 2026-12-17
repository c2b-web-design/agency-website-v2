# The floor's reflections priced (17 December 2026; D-101, D-108)

The handoff's item 2 (Carl: *"commit and push then go to the cost"*), the text's reflection discarded and removed first
(`b790861`). Measurement only; nothing built from it.

**Method.** `scripts/hero-reflection-price-17-december.mjs`: `/proto/hero?inspector=1`, headless, 1920 × 945, DPR 1, dev,
the edit playing from a fresh load (the 14 December shot-budget method). Four variants, each its own load, 2 runs:
- `base`: as built.
- `reflOff`: the floor reflector stopped at STORY 41 (`hero.wetFloor.on = false`), so the logo is not drawn a second time.
- `noArches`: the floor's shader built WITHOUT the traced colonnade and plinth (a TEMPORARY flag in `hero-marble.ts`,
  reverted after the run; the logo's reflection sampling kept).
- `none`: the floor's shader without any reflection.

## GPU time per frame (Inspector, every pass; median ms, run 1 / run 2)

| Window | base | reflOff | noArches | none |
|---|---|---|---|---|
| control: the drying wide (34–39.5, before the marble) | 16.0 / 15.0 | not timed ¹ | 16.0 / 17.0 | 15.6 / 17.5 |
| shot 6, the plinth and the gold (42–48) | 25.0 / 25.1 | 26.2 / 25.4 | 24.2 / 26.0 | 23.7 / 25.5 |
| shot 7, the high view (51–56) | 14.9 / 15.3 | 15.8 / 14.6 | 13.8 / 14.7 | 13.4 / 14.7 |
| HOME, held (57–63) | 22.5 ² / 14.3 | 15.2 / 13.5 | 13.2 / 14.0 | 12.6 / 14.5 |

**The reflector's own pass** (`Scene [ Reflector ]`, 476 × 236): **0.9–1.1 ms** in every window from the marble's entrance on.

¹ The variant waits for STORY 41 before timing. ² Run 1's HOME was an outlier (30 fps, p90 29 ms); run 2 and every other
variant read 13–15.

## What it means

- **The noise is about ±1.5 ms.** The control window, where the variants are identical, reads 15.0–17.5.
- **The logo drawn a second time costs ~1.0 ms**, read directly from its own pass. Switching it off moves the totals by
  less than the noise.
- **The colonnade and plinth traced in the marble cost ≤ ~1 ms**, below this method's resolution. `base` → `noArches`
  saves 0.3–1.1 ms where the two runs agree in sign. The logo's reflection sampling is lost in the noise too.
- **Shot 7 and HOME hold 60 fps** with ~2 ms of headroom (14–15 ms against 16.7).
- ⛔ **SHOT 6 IS AT 30 FPS IN EVERY VARIANT** (23.7–26.2 ms; 14 December: 17.4–17.6). Neither reflection is the cause:
  removing both leaves it at ~24–25 ms. Present from shot 6 on: a shadow-map pass (`hero marble spotLight`, 1024²). What
  added the ~7 ms since 14 December (the arches, the bays' depth, the floor's light, the plinth) is NOT measured.

⚠ NOT WATCHED: Carl's Chrome (his reads differ); production; the timestamp queries' own cost; the windows are approximate
story times.

## Shot 6 by layer (17 December 2026; Carl: *"yes, proceed"*)

`scripts/hero-shot6-layers-17-december.mjs` (a copy of the 14 December frozen-frame method, plus each shadow-casting light
switched off in turn): the scene frozen at each STORY time, the same frame drawn 15 times, each visible layer hidden in turn;
its SAVING is its cost. Headless, dev, 2 runs. ms, run 1 / run 2.

| | Shot 6, 43 (plinth rising) | Shot 6, 45 (the gold) | Shot 6, 47 (late) | Shot 7, 53 | HOME, 58 |
|---|---|---|---|---|---|
| **The frame** (render → GPU done) | 30.2 / 30.4 | 31.5 / 30.4 | 29.1 / 29.7 | 19.8 / 19.8 | 18.8 / 19.3 |
| An empty scene (the floor of every frame) | 6.0 / 5.9 | 6.1 / 6.4 | 6.3 / 6.0 | 6.8 / 5.8 | 5.9 / 7.5 |
| **The logo** | **15.3 / 15.4** | **17.3 / 16.3** | **12.8 / 14.4** | 5.0 / 6.9 | 6.6 / 6.0 |
| The marble group (floor + plinth) | 5.3 / 6.1 | 7.0 / 4.7 | 5.9 / 6.7 | 3.3 / 3.4 | 2.1 / 2.7 |
| — of it, the marble floor | 3.0 / 3.3 | 4.4 / 3.2 | 4.0 / 4.7 | 3.1 / 3.1 | 2.3 / 2.8 |
| The arches | 2.1 / 2.3 | 2.4 / 1.2 | 1.0 / 1.8 | 0.9 / 0.7 | 1.4 / 1.3 |
| The wet floor (the reflector) | 1.6 / 1.8 | — / 1.1 | 0.7 / 0.8 | 1.3 / 1.0 | 0.9 / 0.7 |
| The text (each) | 0.7–1.2 | 0.5–1.5 | < 0.4 | 0.5–0.8 | 0.4–0.6 |
| The marble spotlight's shadow (1024²) | 0.2 / 0.6 | −0.5 / −0.8 | 0.1 / 0.1 | −0.2 / 0.6 | 0.6 / −0.7 |

**Reading:**
- **The logo is half of shot 6's frame: 13–17 ms**, against 5–7 ms at shot 7 and HOME. The same object costs 2–3× more in
  shot 6. Likely its screen share (the close camera) on a per-pixel material, and/or a switch on in shot 6 that is off
  later. NOT measured which: the 14 December slot-by-slot method (`hero-logo-nodes-cost-14-december.mjs`) at shot 6 would
  name it.
- **The world built since 14 December adds ~7–10 ms in shot 6**: the marble (floor and plinth, 5–7), the arches (1–2.4),
  the reflector (~1). This matches the Inspector's rise from 17.4 to ~25 ms.
- **The shadow costs nothing measurable.**
- ⚠ The 14 December figure for the logo in shot 6 was not taken by layer: whether the logo's own cost has grown is not known.

## The logo in shot 6, slot by slot (17 December 2026; Carl: *"yes, proceed"*)

`scripts/hero-shot6-logo-slots-17-december.mjs` (the 14 December slot method: each node slot of the live material set to
null in turn, under its own program key, compiled, timed, restored; frames back at baseline after every restore). 1 run.

| | Shot 6, 43 | Shot 6, 45 | Shot 6, 47 | HOME, 58 |
|---|---|---|---|---|
| The logo's screen box | 33% | 37% | 34% | **4.5%** |
| The logo's cost (hidden) | 15.0 | 16.0 | 15.3 | 6.6 |
| All story slots null saves | 12.2 | 12.0 | 11.4 | 4.7 |
| `clearcoatNode` (the wet coat) | 3.9 | 5.2 | 4.8 | 1.7 |
| `clearcoatNormalNode` (its ripples and beads, 2 × noise) | 3.1 | 3.2 | 3.1 | 0.9 |
| `envNode` (the reflections) | 1.8 | 2.3 | 1.6 | noise |
| `maskNode` (dissolve and fill) | 1.0 | 0.8 | 0.6 | 0.5 |
| `outputNode` (ACES, no-black) | 0.7 | 1.0 | 0.7 | 0.1 |
| colour, roughness | 0.3–0.9 | | | |
| the liquid (`positionNode`, `normalNode`) | ~0 (the switch works) | | | |

**Reading:**
- **Why the logo is dearer in shot 6: its screen share** (a box ~8× HOME's) on a per-pixel material. No switch is wrongly on:
  the liquid's slots cost nothing.
- **The wet coat and its beads are the largest part: ~7–8 ms of shot 6.** `clearcoatNode = wet × coat` (`hero-scene.ts`,
  `logoMaterial`) does not use `dried`: the gold logo keeps the rain's coat (`hero.wet.coat`, a dial, 1) to HOME.
- **It SHOWS, faintly** (`scripts/hero-shot6-coat-ab-17-december.mjs`: the coat at 1 vs 0, frozen): at STORY 45, 0.93% of
  the frame differs by > 8/255 (at most 49/255), a soft sheen on the gold faces and brighter edges; at HOME 0.02%.
  Removing it is a change to the look (the rain's coat, R-109), not a free saving.
