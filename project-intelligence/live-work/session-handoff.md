# Session Handoff — 15 December 2026 (Tuesday) → 16 DECEMBER. THE ARCHES ARE IN; NEXT: THE STONE MASK (the painted stone as the lamps' invisible occluder) AND THE FLOOR AS ONE

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 14 December session 3's (deleted as this was written).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101, every entry dated 15 December (from "THE FLY-THROUGH's DETAILS: THE FIGURES" to the last). Nothing
from today is committed (Carl did not ask). First written mid-session (*"Wtite a handoff then build it"*), then brought up to the
session's end (*"Add it to the handoff and we will di it in tomorrows session"*).

## WHERE THINGS STAND

- **THE TRANSITION: PARKED** (Carl: *"By parking the transition and putting in the curved arches first"*). The fly-through
  through the gold logo at the PLINTH cut was built (take 1) and REVERTED (*"A transparent logo against a black background
  creates a mess"*); kept as `live-work/fly-through-take1-15-december.patch` + `structural-note-hero-fly-through-15-december.md`.
  Carl: *"If most of the screen is black ... it wont register as a transition"* — the arches give it something to register
  against. Raised, not chosen: fly INTO the gold (an object wipe), a lit rim. Measured: the gold whole from 305° (STORY 39.42);
  the c2b legible in the cloth from 200° (STORY ~38.5, the Builder's latch pick); two angles at the plinth cut ~45 → ~22 fps
  headless. ⚠ The 13 December dissolve prices are UNSAFE to quote (their script timed draw calls).
- **THE ARCHES (Carl's framework, D-101):** PURPOSE *"perspective but also more context ... solves the transition issue. The
  relection in the nlobs will be jusified"*; WHEN *"From beginning to end"*; LOOK *"Similar to the image itself. Its a night
  scene"*; MUST NOT compete with the gold. BUILT: GPT's bay (`public/hero-bench/arch-bay.webp`, 817 × 908, its black floor band
  a MATTE in the alpha: rows 842–907, x 119–700) on one curved strip, `ARCHES` in `hero-scene.ts`: radius 15 m about the
  scene's centre, 6 m to the cornice, 13 bays (268°: 11 showed the strip's end at shot 1's END), drawn as painted, one draw.
  Carl: *"I feel as if our scene has come to life"*; the cloth's fade over the bay: *"That looks amazing!"* (now two bays show
  through it: re-check). The crop at the back wall was tried and REVERTED (*"it looks worse"*; the full piers give depth).
- **THE MARBLE OUT TO THE ARCHES** (`hero-marble.ts` `setBound`, `toArches`): the floor bounded by the arches' circle + 2.7 m,
  the reveal to it in the same 5 s (faster spread). Carl: the main marble floor must not change (its own look).
- **THE BAYS' FLOOR** (`hero-marble.ts` `bayFloor`, `hero-scene.ts` the arches' material): inside the matte, the marble as the
  floor would land, seen along the ray from OUR camera (take 2; take 1's squashed depth looked painted on). ⚠ OPEN FAULT: from a
  camera near the floor and close (Carl's view), the rays barely fall: VERTICAL STREAKS (fix proposed, not built: fade to the
  marble's average behind the back wall). Its light today: a flat plaza level (`bayPlaza`, measured) + lamps by dial.
- **THE BAYS' LAMPS** (`hero-marble.ts` `lampAt`): take 1 (a glow per bay, on the bays AND the main floor, `bayGain` dial) —
  Carl, at HOME: *"wait. its the best look yet."* Then Carl on the 13 December colonnade picture: the bays are ONE LONG
  CORRIDOR (*"you can walk through them, they are connected"*), lit by lamps above the crowns casting ARCH-SHAPED pools with
  soft edges and the PIERS' SHADOWS. Take 2 of the lamps (light reaches the plaza only through the openings, the line from
  lamp to point tested against the arch's measured shape: crown 84% of the height, half-opening 35.6% of the bay) is WRITTEN
  BUT NOT COMPILING (TSL type errors in its helpers: `ReturnType<typeof float>` params too narrow — loosen to `unknown` and
  cast inside). The roving yellow spotlight does NOT touch the arches (they are unlit; its layer is the floor's).

## BUILT AFTER THE FIRST HANDOFF (uncommitted; D-101, the last 15 December entries)

- **Step 1 — the bays' floor shaded by the floor's own material** (`hero-scene.ts`: the arches' material a
  `MeshPhysicalNodeMaterial` with `marble.lights`, `marble.surface`, the UP normal; the picture outside the matte). Measured
  with the arch light at 0: the bays 0.0001–0.0003, the plaza in front 0.0002–0.0004 — the same floor. `bayPlaza` removed.
- **Step 2 — the corridor lamps through the openings** (`hero-marble.ts` `lampAt`, compiling; the softness corrected to
  `size × (1 − t)`). Seen from above (`live-work/scripts/hero-arch-light-overhead-15-december.mjs`, takes marble settings as
  argv): broad light, NO pier stripes — checked in python: with openings 71% of a bay, a point before a pier sees both
  neighbouring lamps. The opening is an ANALYTIC semicircle on straight jambs (crown 84%, half-opening 35.6%).
- ⚠ `bayGain` defaults to 0.3: the corridor lamps ADD light to the main floor at load (Carl: the main floor must not change
  — set it by eye or default it to 0 before any approval).

## NEXT — 16 DECEMBER (Carl: *"we will di it in tomorrows session"*)

⛔ **THE AIM, Carl's last word:** *"these are guides. This is the look im looking for. the marble and the floor are from 2
different worlds. Placing them in the scene is a start. now we have to make them belong to it."*
(Carl's correction: *"meant to say marble and arch from 2 worlds"* — the MARBLE floor and the ARCHES.)

⛔ **CARL's PLAN, verbatim (the last word of the session; D-101):** *"so its this hemispheres light fall off that will be the
base. The roving light acting like a street light for our assets. A fall off towards the arches. it must still read a marble.
A black space will read as a gap. So gradually growing darker as it nears the arches. We then use the arch lights with the
mask. Put them on a dial. A dial for feathering too. we can decide how sharp the shadows edges will be. What we will end up
with is arch shapes of light on the floor"* → in order: **(a) the base:** the hemisphere with a FALL-OFF toward the arches,
never black; **(b) the roving spotlight** as the assets' streetlight; **(c) the arch lights through the STONE MASK** (item 1
below), a STRENGTH dial and a FEATHER dial (shadow-edge sharpness): arch shapes of light on the floor.

⛔ **CARL's REFERENCE, given last (*"this is better tan what id imagined"*):** `Videos\C2B Films\03 The hero\00 References\Luxury
Marble Arcade Website Showcase.png` — our scene in the colonnade, a downlight at each vault's crown, a POLISHED dark green
marble floor readable everywhere, long streaks of light under each bay and the logo mirrored: REFLECTIONS in a glossy floor.
⛔ And his earlier iteration, `Golden Archway Reflections and Marble Glow-1.png` (same folder): the CAST-SHADOW concept — light
pouring from each bay, the piers' LONG radiating shadow wedges — which needs the lamps LOW and DEEP (the height dial must go
below the crown). ⛔ CARL's PROMPT BETWEEN THEM (his brief, verbatim in D-101):
**EACH ARCH ITS OWN LIGHT WITH ITS OWN DIALS** + a FEATHER dial, the MASK; iteration 2 is nearer what he wants but too intense —
**keep the marble's GREEN AND GOLD** (*"It's somehow drowned out here and the color is lost"*): the arches' light less intense. Open it with Carl first: how the reflections
sit with his plan (a)–(c) (the Builder's raised route: the strip reflected in the
floor's coat, computed in its shader). An inspiration (*"something like this"*), not a target.

1. **THE STONE MASK** (Carl: *"the arch shape is what the light cannot pass through. The solid parts, the stone ... i mean the
   columns and the stone. Look at your company logo text. the text is physical, light cannot shine through it."*): the
   PICTURE's own solid stone — piers with capitals and bases, the arch ring, the cornice and wall — rotoscoped into an
   INVISIBLE mask (a second image or channel from `arch-bay.webp`: stone solid, the lit openings clear). In `lampAt`, where
   the lamp → floor line crosses the colonnade (`u` along the strip by the bay's repeat, `v` by height), LOOK UP the mask:
   stone blocks, opening passes; soft by the lamp's size. Replaces the analytic semicircle. The shadows = the painted stone's
   silhouettes. Then the lamps' placement by eye (Carl's dials: above the crown, back inside, size; the strength).
2. **THE FLOOR AS ONE** (Carl: *"The floor should be its own thing, as one."*) — PUT TO CARL, NOT RULED: the camera's far plane
   22.7 → ~70 m (precision set by the NEAR plane: far moves it negligibly), the floor one plane to ~60 m, the arches back to the
   picture with the matte a TRUE HOLE (step 1's drawn floor removed), the reveal beyond the arches arriving with the arch in
   front. A shared camera setting: ask Carl to rule first. A camera below the cut-out's top (44 cm) would see the floor's edge.
3. **Carl's realism** (*"What im after is realism"*): the roving spotlight like a STREETLIGHT — darker toward the marble's outer
   edges, still readable as marble (its spread and fall-off: the main floor's dials, Carl's); ⛔ Carl's reference, shown after the push:
   the ORIGINAL oval floor (the Marble folder's "floor out to the arches" OFF: *"that was the original size floor"*) — bright
   round the text and logo, falling away at its rim: keep that middle, the floor beyond darker but still marble; ⚠ the oval's dark edges were its FADE (a mask into the
   background), not light: with the floor out to the arches the hemisphere (0.25, no fall-off) lights it all evenly — the
   streetlight must come from light falling off (the spot's spread / a broad fill, the hemisphere down); the corridor lamps lighting near
   the arches. Raised by the Builder, not chosen: the reference's long stripes may be REFLECTIONS of the lit openings in a wet
   floor (an analytic reflection of the strip in the coat).
4. Then: the price of the arches + floor + lamps (Carl's tab closed while it runs); the streaks from very low cameras; the
   cloth's moment re-check (two bays now); the blobs' reflections (Carl's purpose); the parked transition.

## CORRECTIONS / RULES GIVEN THIS SESSION (all in D-101)

- *"Bear in mind the main marble floor must not change"* (the bays' light kept off it; take 1 of the lamps put it on with
  Carl's request to spill out of the bays — at its dial 0 the floor is as before).
- Carl sets values by eye on dials; he moves them to the extreme to see (*"i put it on full to hightlight the extreme"*).
- A frame-stepped film's start must not wait on a time known only later (the landing's): step to the cloth first.
- Cost harnesses: time FRAMES by `requestAnimationFrame`, never `renderer.render` calls (the wet floor's mirror is nested).

## STATE

- **The dev server is RUNNING** (started this session, `npm run dev`, port 3000).
- **Scope** (`chunk-scope.json`): the Phase 5 files kept open, plus `public/hero-bench/arch-bay.webp` and
  `components/hero/hero-marble.ts` (both authorised 15 December). Any other file: name it and ask.
- Uncommitted: `hero-scene.ts`, `hero-marble.ts`, `hero-bench.tsx`, `arch-bay.webp` (new), `decisions.md`, the framework page.
- Films (local, not committed): `live-work/hero-fly-through-film-15-december/`, `hero-plinth-rise-film-15-december/` (from the
  landing; from take-off), `hero-arches-cloth-film-15-december/`. Scripts in `live-work/scripts/` dated 15 December.
- Open from before: `context-rules.md`'s size; film 3's title; the films' hosting; Carl's big jobs; a Windows restart.
