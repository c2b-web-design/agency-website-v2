# Plan: the logo's first visit, with no hold (29 November 2026) — v1.3, FOR PLAN REVIEW

**For the Architect, through Carl.** v1.3 replaces v1.2's guard 4 after Carl declined it (D-101, *"GUARD 4 (THE HOLD)
DECLINED"*): *"If the logo is built then waits for the jump its the same problem just shifted to the next action. If
theres inaction on the page whats to stop a user leaving? Thats why flow and timong is important"*. Carl: *"yes"* to v1.3
on this basis. Reviews so far: `architect-review-plan-split-gate-29-november.md` (v1.0),
`…-v1-1-…` (v1.1), `…-v1-2-…` (v1.2, overtaken). Structural (5a). **Nothing is built until Carl approves this plan.**

## ⛔ The rule this plan serves (Carl, 29 November)

**No action in the story may wait for the load.** Each build must be ready by the moment its action needs it. Where it
is not, the story runs on and never holds.

## What has been tried (headed, production, cold, AMD RDNA 2)

- **base, as committed** (the logo waits for the whole warm-up): late on every cold round, 0.52–1.03 s (probe 2).
- **side by side** (one build per object, the gate the whole warm-up): withdrawn after probe 2 (1.94 s late in one
  round).
- **reorder alone** (the fade asked first, the gate the whole warm-up): late in 2 of 5 (probe 3).
- **split one after the other** (headless, probe 1): on time, but its margins predicted the opaque logo not built by the
  swap (−2.2 s). The vanish was inferred, never seen.
- **splitov** (the fade gated on its own build, the rest alongside it): on time in 10 of 10 (probes 2 and 3).
  ⚠ Provisional: splitov always ran second in probe 3. The rotated measurement below settles it.
- **A′** (a light fade material): held in reserve, unbuilt; its risk is a visible swap.

## What changes (`components/hero/hero-scene.ts` only)

### Lever 1: build in the order the story needs things

`warmScene` makes its requests **in need order**, all issued at once and none awaited before the next is made. Each is a
targeted `compileAsync` of named objects, shown (visible, not culled) for its synchronous gather and restored at once, as
the show list does today.

| # | what | needed at | sets |
|---|---|---|---|
| F | the logo in its FADE material + its depth child; `floorHeat.mesh` (two calls) | the logo's fade (the gate) | `fadeBuilt` |
| T | the liquid (`view`) and the heat plane | touchdown (≥4.3 s after the swap, measured) | `touchBuilt` |
| O | the logo in its OPAQUE material | the swap (lever 2: not required) | `opaqueBuilt` |
| R | the rain (drops, code drops), the cloth, the marble's floor, the plinth | tens of seconds later | `warmed` (with F, T, O) |

- **The order inside `warmScene`:** F first, before `rain.warm(renderer)`, which is synchronous and would otherwise sit in
  front of the gate. Then T, O, `rain.warm`, R.
- ⛔ **The `prefiltered` dependency:** `warmScene` starts only once `prefiltered` is true (:3226). Every call is inside
  it, so none can run earlier.
- **The gate:** `openingReady = () => fadeBuilt`, in `stepFlow` and `stepOpening`.
- **The floor web:** `floorHeat.update(...)` is passed `fadeBuilt || warmed`. The web and the logo come in together.
- ⚠ **What changes against splitov (unmeasured):**
  - splitov made the fade's call and then two scene-wide gathers; this makes four targeted ones;
  - the floor web is on the gate's path;
  - T is asked for before O and R.
  - Side by side (one call per object, probe 2) was no faster overall. The difference here is the gate, which waits
    only for F. The measurement checks that F is not slowed.

### Lever 2: never wait for the solid logo

- At the swap (`opening.done`), the logo takes its opaque material **only if `opaqueBuilt`**.
- If not, it stays in the fade material: at opacity 1, transparent, after its depth-only pass. It swaps on the first
  frame `opaqueBuilt` is true, wherever the story is.
- **The story never waits.** `opening.done`, the story's clock and the jump are exactly as today.
- On Carl's PC this never happens: the opaque was built ≥1.65 s before the swap (worst, probe 2).
- ⚠ **Unmeasured differences while the stand-in is on:**
  - **Transmission:** it is not in the transmission buffer, so the ice-acrylic text behind it would not refract it.
  - **Sorting:** it sorts among the transparents.
  - **Edges:** the opaque uses alpha-to-coverage, at full coverage at opacity 1; the fade blends, with MSAA geometry
    edges. At opacity 1 these are probably indistinguishable.
  - **The melt:** the depth-only pass does not apply the dissolve, so in the melt it would still write the whole logo's
    depth, and transparents behind the dissolved parts (steam, rain) would be hidden. This matters only if the opaque
    is still unbuilt when the melt starts, which is several seconds after touchdown.
- The swap frame, the stand-in's duration and the late swap's frame are measured.

### Touchdown, with no guard

- If T is not built by touchdown, the liquid's first draws are skipped (a pipeline still compiling is skipped by r185's
  draw, :2529–2530), so it appears late. Or, if its request was lost, it is built synchronously: a freeze.
- Lever 1 gives touchdown the most margin it can have; it does not guarantee it. **Only cheaper shaders do (lever 3, a
  later chunk).**
- On Carl's PC the margin was ≥4.33 s (probe 2, splitov worst).

### The shadow warm-up (from v1.1–v1.2, unchanged)

- Removed from the end of `warmScene`. Started in `compute()`, which has the renderer:
  `if (warmed && opening.done && !shadowStarted && storyT >= SHADOW_AFTER_S)`.
- `shadowStarted` is never reset; it covers `stepFlow`, `stepOpening` and `replayArrival`.
- `SHADOW_AFTER_S` = 0.5 s: inside the lean's 2 s still hold, off the fade's and the swap's frames.
- Only the FIRST of its two synchronous gathers is placed. The plinth's runs when the logo's shadow compile ends, as
  today. The tool records both.
- ⚠ The cause of LOGO-FADE-FRAME is still unproven; the result goes to `open-defects.md` either way.

### A failed build: the Architect's flag ACCEPTED AND MADE VISIBLE, not fixed

- On a rejection: `console.warn`, then its flag is set, so nothing waits forever.
- The read-out `warmFailed` names which call failed: F, T, O or R.
- ⚠ **Unverified:** what three r185 does with a rejected pipeline at its draw, a synchronous rebuild or a skip.

## 5b — what depends on the current structure

| behaviour today | how it is kept |
|---|---|
| the logo is never drawn before it is built | the gate is F (the fade, its depth, the web) |
| the opaque logo is drawn only once built | lever 2: the stand-in until `opaqueBuilt` |
| the swap happens at `fadeT + logoFadeS` exactly | unchanged (no hold), so the floor web's spread across the swap is unchanged; v1.1's `fadeHeld` is not needed |
| the liquid and heat plane are built before touchdown | by timing only, now asked second (T); NOT guaranteed (above) |
| the floor web is never drawn before it is built (the floor note's own rule 6, `hero-floor.ts`) | in F; passed `fadeBuilt \|\| warmed` |
| the rain's step program and the steam's computes | unchanged (`rain.warm`, `HeroRain.warm`), after F, T and O |
| `warmScene` builds everything the story draws | the four calls together cover `show`'s list exactly; each object named once |
| the shadow pass is built before the marble | `compute()`, run once, 0.5 s into the story; ~72 s of margin |
| a replay finds everything built | the flags persist; `shadowStarted` stops a second run |
| the race fix (`e561aed`: the logo added hidden) | untouched; each call shows the logo for its gather only |

## Verification

- `tsc`; lint (the one known error, zero warnings); build.
- **Measured against base, in ROTATED order** (headed, production, 5 rounds, recorder off; Carl's word on the rounds,
  given 29 November: *"i will go with your recommendation"*). The tool records:
  - F, T, O and R done;
  - the logo's lateness;
  - the margin at the swap and at touchdown;
  - whether the stand-in was used, and for how long;
  - the fade, swap and both shadow-gather frames, with the three after each;
  - `hero:WarmShadowDone`.
- Carl judges in Incognito, headed, with no recording running.

## Not in this plan: lever 3, cheaper shaders (a later chunk, judged on the bench)

The logo's shader carries every phase (the melt, the wash, the wetness, the drying, the heat): ~76 KB, ~4.7 s to build
cold. Only a lighter build makes a slower GPU than Carl's on time. Two routes:
- **A′:** a light fade material, for the opening only;
- **a per-phase split:** each phase builds only what it uses, and the later ones build behind the earlier ones.

Both touch the logo's material, so each is its own chunk with a null control.

## Not changed

- The look, the opening's timings, Carl's due rule, the story's clock.
- `hero-floor.ts`, `hero-marble.ts` and every other file.
