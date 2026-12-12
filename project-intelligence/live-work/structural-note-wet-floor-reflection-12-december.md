# Structural note — the wet floor's reflection of the logo (12 December 2026, v1.0)

**For Carl (who routes it to the Architect, or not).** CLAUDE.md Workflow 5a: a second render of the scene every frame is a
second instance of an expensive resource, so it stops here before it is built.

## The ask

Carl (on §A 5 of `hero-closeup-fixes-11-december.md`, no logo in the wet floor): *"i know how light behaves undewater - will
it be expensive?"* … *"Build it, we can see what it costs afterwards."* His standing rule: *"We start with the best first
then fallback if we have to. i want quality."*

## The decision proposed — A, a reflection camera (three's own `reflector()`, r185 `ReflectorNode`)

- A mirrored camera renders **the logo only** (its own layer; never the steam, rain, text or floor) into a texture at
  `resolutionScale` 0.5, every frame **while the floor is wet** (the rain's first drop → the marble's rise); otherwise it
  does not render at all.
- A **wet-floor layer**: a floor-sized plane at `FLOOR_Y`, additive like the floor's glow, sampling that texture —
  **distorted by the rain's ripples, stretched downward into streaks** (the wet street at night), faded by **Fresnel**
  (strong at the low close-ups, almost nothing from the high view and HOME) and by distance from the logo.
- It reflects the logo's live colour for free (red → blue as it cools), and NO BLACK holds (it adds light; it never
  darkens).

## Rejected

- **B, a mirrored copy of the logo under the floor** — cheaper (one more draw), but the rain cannot break it (a copy
  cannot be rippled without a second logo material: a second shader compile), and the floor would have to read as partly
  see-through. The fallback if A's cost is too high.
- **C, screen-space reflections** — a full-screen pass every frame, fails where the logo leaves the frame, and is the
  lens-effects pipeline (`structural-note-hero-lens-effects-11-december.md`): not taken on before that note is decided.

## What it couples to

- **The frame budget (D-108: price it):** a second draw of the logo every wet frame, at half size; the steam (the heavy
  part) excluded. Measured AFTER the build (Carl's order), on his PC, with the steam running.
- **The background warm-up:** the reflector's pipeline and the wet layer's must compile in the warm-up, or the first
  drop stalls (the 16 November lesson).
- **The floor's draw order** (`hero-floor.ts`, note [R8]: the floor first among the transparents): the wet layer sits
  with it, under the rain, the steam and the logo.
- **The logo's material** renders twice (main + mirrored camera): its per-frame uniforms are shared, so the reflection
  matches; the mirrored camera's view direction differs (the reflection's highlights are its own — physically right).
- **The camera bench** (the cloth-and-gold view; `story-idea.tsx`, locked) — not touched.

## Files

- `components/hero/hero-wet-floor.ts` — **NEW** (the reflector, its layer, its on/off window, its dials). Needs Carl's word.
- `components/hero/hero-scene.ts` — OPEN (mounts it, the logo's layer, the wet window, the warm-up).
- `hero-floor.ts`, `hero-rain.ts` — NOT touched (the ripples are drawn from the wet layer's own noise driven by the
  rain's clock, which the scene already reads).
