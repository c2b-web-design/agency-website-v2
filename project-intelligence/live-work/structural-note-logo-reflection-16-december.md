# Structural note — the logo reflected in the marble (16 December 2026, session 2; D-101)

**Status: PROPOSED — stopped for review before building (CLAUDE.md Workflow 5a). Carl routes.**

## Why

Carl, of the colonnade's reflection with the plinth in it: *"yes, much, much better. Now thw logo relection"*. The target
(`hero-target-look-16-december.png`) has the logo mirrored in the polished marble. The floor's reflection today
(`hero-marble.ts` `colonnadeRefl`) is traced analytically — the colonnade (two cylinders) and the plinth (a box). The logo is
not a simple shape: it cannot be traced that way.

## What exists

`hero-wet-floor.ts` (12 December, structural note option A): three's `reflector()` — a camera mirrored in the floor renders
THE LOGO ONLY (its own layer) into a target at 0.25 of the screen; a disc over the rain's disc ADDS it (ripples, a streak,
water's Fresnel). It is drawn ONLY WHILE WET: from the rain's first landing to the marble's entrance (`wet × (1 − stone)`).
Cost measured then: at 0.5 the rain after the steam stepped 30 → 20 fps; at 0.25 with its warm-up, accepted.

## The options

**A — the same reflector, kept after the marble's entrance; the MARBLE reads its picture. RECOMMENDED.**
The reflector keeps rendering the logo (its layer only, 0.25) after the wet window; the marble floor's shader samples its
target at the screen position (as the wet layer does), with the same streak as the colonnade's, × the clear coat's Fresnel
(f0 0.04 — the marble, not water), and **× (1 − the plinth's cover)** — the analytic plinth hides the logo's reflection where
it stands in front of it (the same test that already stops the streaks). While wet, the wet layer draws as now.
- **Structural (5a):** the reflector's camera now LIVES PAST THE BOUNDARY IT DIED AT (the marble's entrance) — through the
  story's end and at HOME, the most-seen frame. One mechanism, not a second: no new camera, target or renderer.
- **Couples:** `hero-wet-floor.ts` (its lifetime: a second "keep" signal from the scene, and its target exposed),
  `hero-marble.ts` (the floor samples that target — a texture shared between two modules, as the face's picture is),
  `hero-scene.ts` (wiring).
- **Cost:** the logo drawn a second time EVERY FRAME after the entrance (quarter screen). To be priced with the Inspector
  before adoption (D-108).

**B — a mirrored copy of the logo under the floor, seen through it.** The classic trick. Needs the floor TRANSPARENT (it is
opaque, masked and lit by its own list) and a SECOND LOGO INSTANCE (with the gold, the heat, the drying… mirrored state).
Rejected: a second instance of the hero's most complex object, and the floor's pipeline changed.

**C — trace the logo analytically (a distance field of its shape in the floor's shader).** Exact and cheap per pixel once
built, but a new baked asset and a new build step; the logo's material (live red → blue → gold) would have to be
re-created in the floor. Rejected for now: far more machinery than A.

## The Builder's recommendation

A — one existing mechanism kept alive, the floor reading its picture, masked by the plinth already traced; priced before
it is adopted.
