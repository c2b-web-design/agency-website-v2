# Structural note — the colonnade reflected in the marble (16 December 2026, session 2; D-101)

**Status: PROPOSED — stopped for review before building (CLAUDE.md Workflow 5a). Carl routes; the Architect reviews.**

## Why this is needed

Carl's target (`live-work/hero-target-look-16-december.png`, "as close as possible"): long amber streaks on the marble under
each arch, the piers dark between them, the logo mirrored. Measured today (`hero-floor-falloff-stills-16-december.mjs`,
the story's end):

- The marble is near black (median albedo 0.0086 linear; the gold veins bright). The bays' lamps' DIFFUSE light shows
  only as brighter veins: in front of an arch 9.3 / 255 on, 1.7 off; in front of a pier 7.9 — no pool, no shadow.
- Each lamp's clear-coat REFLECTION (built today, GGX, the lamp's size widening the lobe, through the stone mask): a point
  lamp in a near-mirror coat is a GLINT — about 5,600 pixels changed in a close view, faint streaks.
- The target's streaks are the BAYS THEMSELVES reflected — each lit opening (the back wall's picture) mirrored and smeared
  down the polished floor; the piers' gaps are where the reflection sees stone. **That needs the floor to reflect the
  colonnade.** Which mechanism does it is the structural decision.

## The options

**A — the floor traces its own reflection to the colonnade (analytic, in the floor's shader). RECOMMENDED.**
For each floor pixel, the view ray mirrored about the floor meets the colonnade's cylinder (radius 15 m, a closed form);
at that point read the arch face's picture (`arch-front.webp`: stone or opening — the floor ALREADY reads this texture as
the stone mask) and, through an opening, the back wall's picture (`arch-back.webp`, at the second cylinder 2.7 m behind).
The smear down the floor: a few taps along the reflected ray's vertical direction, wider with distance (the coat's
roughness). Fresnel from the coat. No new render pass, no new canvas or renderer; one more texture bound to the floor's
material. Reflects the arches only — not the logo, the text or the plinth.

**B — extend the existing wet-floor reflector (`hero-wet-floor.ts`, three's reflector) to the arches and keep it on.**
Reflects everything (logo, text, arches) exactly. But it renders the scene a SECOND TIME every frame from the mirrored
camera (the hero's cost roughly doubles for what it reflects), and today the reflector lives only from the rain's first
landing to the marble's entrance — keeping it on is STATE SURVIVING A BOUNDARY IT DIES AT (5a). The reflector's plane is
the wet disc, not the whole floor.

**C — screen-space reflections (a post pass).** A new pass; reflects only what is on screen; known edge artefacts
(missing data at the frame's edges and behind objects). Rejected for the arches: from HOME the reflected arches are on
screen, but in the shots looking down the floor they would vanish at the frame's top edge.

## What it couples to

- A: `hero-marble.ts` (the floor's material: the face texture already shared with `hero-scene.ts` as the stone mask; the
  back texture would be shared the same way), the `ARCHES` geometry (radius, depth, height, bays — passed by `setBays`
  already). Must follow the arches' dials (the floor's reflection moves with them).
- B: `hero-wet-floor.ts` lifetime, its layer set, the frame's cost (D-108: price it).
- All: the logo's mirror in the target is a SEPARATE decision (A does not give it; B does).

## Price (D-108) — not measured yet

A: per floor pixel one ray–cylinder intersection, ~4–8 texture taps; to be priced with the Inspector before adoption.
B: a second scene render per frame; to be priced the same way.

## The Builder's recommendation

A for the arches (cheap, exact on the cylinder, the textures already in hand, caused by the painted bays themselves);
the logo's reflection decided separately.
