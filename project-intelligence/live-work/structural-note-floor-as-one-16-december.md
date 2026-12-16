# Structural note — the marble floor as one, the bays given real depth (16 December 2026; D-101)

**Version 2.2** — the body brought in line with the table after the Architect's SECOND pass (same response file, appended);
v2.1 amended after the Architect's review (`live-work/architect-plan-response-floor-as-one-16-december.md`,
transcribed from Carl's paste; its numbers re-computed by the Builder and agreeing). **Status:** PROPOSED. Nothing built.
For Carl's approval (handoff-protocol §2.5 step 3), with six decisions of his own (§8).
⚰️ v1 (the same day) proposed real holes with the floor running on behind the strip to a 150 m horizon — WITHDRAWN: the same
geometry as today's fault (below).

## 0. Carl's brief and rulings (verbatim, D-101)

- *"The floor should be one piece of marble. The reveal and how it radiates outwards must not change. Also, have it go just a
  liitle beyond the arches. So it will seem that the arches are sitting on the marble"*
- *"the bay lights are going to change in intensity, but not yet"*
- Of the bays from close up: *"Its as if the back of the bay is floating. Thats because it is."*; of the descent to HOME: *"you
  can see the gap at the back of the basy"*; then *"yes. it is vey noticable and looks unnatural. Thats why i said the arches
  must sit on the floor."*
- Of the quick fix (crop the picture at the back wall's foot, row 841 of 908 — tried and REVERTED 15 December: *"revert it.
  it looks worse"*), raised again by Carl at his lowest camera and set against this note: *"your right. i dont want a quick
  fix, i need it to look right. This is the foundational work for the arches and marble to look right in the same world.
  Write your note, we will send it to the Architect."*

## For the Architect — what this note asks you to review

1. **The structure:** a second strip (the back wall) behind the arch face, the arch face's openings cut by alpha-to-coverage,
   the floor one plane, `bayFloor` removed. Is anything the current structure provides missing from §3?
2. **The far plane** 22.7 m → ~30 m: a camera setting every shot shares. The depth-precision claim (§3, last row) is computed,
   not measured.
3. **The ceiling over the corridor** (§3): a ring, or a taller back strip — which, and does either couple to anything?
4. **The reveal unchanged** (§2): the target radius held at today's number while the plane grows ~0.5 m. Sound?
5. **The order of work** (§6): art first, then geometry, then removal — each a take Carl judges.

**Open, Carl's (not for the Architect):** the hidden back wall's source — a clean image from GPT, or the Builder extending the
painted courses (§8e).

## v2.1 — the review's findings, and what changes

| # | Finding (the Architect) | Taken into the plan |
|---|---|---|
| 1 | "Framed as painted from HOME" and "the foot on the floor" cannot both hold: from HOME a real foot at 17.7 m shows **0.10 m** up the arch face; the painting puts it at **0.443 m** (the painter's eye ~3.9 m high) | Carl's ruling decides it: **the foot ON THE FLOOR.** Consequences, stated: the back image shows ~0.34–0.39 m LOWER than painted, so stone ABOVE the painted vault line shows through each crown (new art at the top); **from HOME the marble seen inside each bay shrinks from today's 44 cm band to ~10 cm** — correct geometry shows LESS bay floor than today (**Carl's to know before judging: §8a**). The back strip shares the front's centre and angles: its bays ×1.18 wider by construction (the ×1.13 figure withdrawn) |
| 2 | The hidden stone shows FROM HOME: at the frame's edge the view meets the strip at ~14°, the back strip shifts ~0.7 m — **~44% of a pier's hidden stone in the outer bays**; more at shot 1's END | The new art is a PRECONDITION of the first still. Its spec: the back wall's SIDES (behind the piers) and TOP (finding 1) |
| 3 | Two flat strips: the piers read paper-thin at 14–21° (no jamb returns, no soffit); the matte's edge unspecified | ⚠ **CORRECTED v2.2** (the Architect's second pass: v2.1 said "the FRONT edge" AND "the soffit stays on the front strip" — contradictory). The edge is **Carl's: §8f** (the Builder recommends the INNER edge). Added as the **MIDDLE ROUTE** in §4, in reserve: soffits and jambs extruded from the analytic arch (crown 84%, half-opening 35.6%), unlit, textured from the painted stone — **triggered by Carl reading the piers as cardboard** at HOME or shot 1's END |
| 4 | The reveal's reach comes from the floor's bound today (`hero-marble.ts` `revealRadius`); the bays' frames WILL differ (today the whole bay appears at once from its mouth; one plane carries the circle 2.7 m on into each bay) | The reach DERIVED from the back strip's radius (R + bay depth), so the bench's distance dial keeps them in step. The plaza's frames the same; **inside the bays the circle now radiates in — Carl's call against "must not change": §8b** |
| 5 | The ceiling: a taller back strip needs no upper limit as the camera nears (6.35 m at END, 9.05 m from 3 m) | **A RING** between R and R + 2.7 m at the cornice (6 m), unlit. ⚠ Its colour: *"A black space will read as a gap"* — **judged by Carl: §8c** |
| 6 | Price wording; the draw order | Corrected in §5. **`renderOrder`: the front strip first**, so the depth test rejects the back strip and floor behind the piers early |
| 7 | The corridor floor lit like the plaza (the strips cast no shadows) | Not a regression (take 3 the same). Carl's plan (a), the fall-off toward the arches, reaches the corridor automatically. A darker corridor (apart from its lamps) would be a term for points past the arch radius — **later, with plan (a): §8d** |
| + | The opening matte and the STONE MASK (handoff item 1) are the same rotoscope | **ONE matte, made once in step 1**, used by the cut-out AND `lampAt`'s light test (replacing the analytic semicircle) |

Also checked by the Architect: MSAA reaches the post's target (`hero-post.ts` samples), the far-plane couplings follow by
themselves (no fog; the logo-capture camera separate), the corridor lamps already treat points past the arch radius as the
corridor. ⚠ **Not traced (the Architect): the opening's camera path** — check it stays inside 30 m.

## 1. The fault, and why it is structural

The bay's depth is PAINTED: the back wall sits on the same flat strip as the piers (15 m out). The marble in each cut-out is
drawn along the camera's ray to the floor, so it lands 20–40 m behind the strip. MEASURED in the whole-scene film (take 3,
the centre bay, STORY 52.6–56.1): no dark line in the pixels — the floor under the back wall's foot is streaked flat like
floor tens of metres away, under a wall painted 2.7 m deep. A contradiction of perspective; it grows as the camera comes
down (the marble seems to drain under the arch). **No colour or light change can close it.** Any route that shows real floor
through a flat picture has the same geometry (v1 included).

## 2. The proposal — the bays given their real depth

| | Today | Proposed |
|---|---|---|
| **The arch face** (piers, arch rings, spandrels, cornice) | Strip at 15 m, the whole picture | **The FRONT strip** at 15 m: the picture with the OPENINGS cut out (alpha), unlit, as painted |
| **The bay's interior** (back wall, inner pilasters, vault) | Painted on the same strip | **The BACK strip** at 15 + 2.7 = 17.7 m: the interior as its own image, unlit, as painted |
| **The floor** | Plane to 17.7 m + the bays' floor painted on the strip by ray (`bayFloor`) | **ONE plane**, its material and lights as today, to just past the back strip (~18.2 m). `bayFloor` and the strip's copy of the floor's shading REMOVED |
| **The reveal** | Its circle from the logo's spot to 17.7 m + soft edge, 5 s | The same centre, edge and 5 s; its reach DERIVED from the back strip's radius (R + bay depth — today's 17.7 m at today's dials), so the distance dial keeps reveal and floor in step. **On the plaza the frames are the same; inside the bays the circle now radiates in (2.7 m) — §8b** (⚰️ v2–2.1: "unchanged … today's number": overtaken by finding 4) |
| **The corridor lamps** | In the floor's shader, through the analytic opening | Their positions and dials unchanged; their light test CHANGES: the analytic semicircle replaced by the STONE MASK (the same matte as the cut-out). ⚠ That is handoff item 1, a separate subject, joining this chunk — **Carl's to approve: §8g** |
| **The camera's far plane** | 22.7 m | **~30 m**: the back strip's far side is 23.5 m from HOME (5.82 + 17.7) |

What the visitor sees: the arches standing ON the marble, the back wall standing on the marble 2.7 m behind them, at every
camera height and through every move — parallax between the two strips as a real colonnade has.

## 3. What the current structure provides, and how each is kept (Workflow 5b)

| Provided today | Kept by / what changes |
|---|---|
| One picture, one draw (the arches) | TWO strips, two draws (cheap: both unlit, one texture each). A second instance of a mesh, not of an expensive resource |
| The picture's opening edge drawn soft (one image) | The front strip's cut-out edge: **alpha-to-coverage** (the renderer's MSAA is on, 4 samples: `hero-bench.tsx`) — anti-aliased and still OPAQUE, so no sorting against the rain, steam and pools. ⚠ The edge is bright vault against dark pier: look for crawling at 20 m |
| The back wall always aligned with the arch (same plane) | Two planes; the back image's FOOT ON THE FLOOR (v2.1, finding 1) — so from HOME it shows ~0.34–0.39 m lower than painted, and its bays ×1.18 wider (same centre and angles). ⚰️ v2's "scaled ×1.13 to frame as painted" WITHDRAWN: it cannot hold with the foot on the floor |
| The parts of the back wall hidden behind the piers never seen | ⚠ **Now seen — from HOME itself in the outer bays (~44% of a pier's width), more at shot 1's END** (v2.1, finding 2). The back image needs stone where the piers stood: **NEW ART** — a clean back wall (GPT, as the bay was made: Carl's) or the Builder extending the painted courses from the picture's own pixels (a take for Carl). Carl chooses |
| The vault seen in the painter's perspective | The vault stays PAINTED on the back strip (flat, 2.7 m behind the arch ring). Fine from afar; ⚠ the close-ups: watch it read flat |
| Nothing above the arch openings | ⚠ A steep view up through an opening passes OVER the back strip's top (6.35 m at END, 9.05 m from 3 m). **A ceiling RING at the cornice** (v2.1, finding 5), unlit, its colour Carl's |
| The bays' floor matched to the plaza (take 3) | By construction: it IS the plaza |
| Today's black-floor fix (the cut-out's background before the reveal) | Superseded: the floor's own reveal does it |
| The arches' bench dials (distance, height, bays, shown) | ONE `place` drives both strips, the ceiling ring, the floor's bound AND the reveal's reach |
| The far plane at 22.7 m | ~30 m. Depth precision set by the NEAR plane (1 unit = 0.23 cm): ⚠ computed, not measured — check the strips' and plinth's feet for flicker after |

**Couples to:** the camera's far plane (shared: every shot; `hero-post.ts` `maskCamera` and the wet floor's `reflector()`
copy the camera and follow); the post passes' masks (check they ignore the strips); the camera bench (`/proto/camera`, no
arches): not affected; **the arches' matte texture SHARED by two materials** (the front strip's cut-out and the floor's shader,
for the stone mask — §8g).

## 4. Routes rejected

- **Keep today's painted bays' floor (take 3).** The fault Carl showed, and two shaders for one floor.
- **v1: real holes, the floor running on behind to a horizon.** The same geometry: the back wall still floats.
- **The floor stopping just past the arches behind a flat picture.** The cut-outs mostly empty: a dark gap in every bay.
- **THE MIDDLE ROUTE (in reserve; the Architect's, v2.1):** the two strips PLUS the soffits and jambs extruded from the
  analytic arch, unlit, textured from the painted stone. **Trigger:** Carl reading the piers as cardboard (HOME, shot 1's END).
- **Full 3D bays (modelled piers, vault, back wall).** Beyond the framework (*as painted*); the two strips give the depth
  that is seen. Kept in reserve if the close-ups show the painted vault as flat.

## 5. Price (D-108)

Expected: CHEAPER than today — today's strip runs the floor's full physical shading on EVERY pixel and then mixes it away
outside the band (`hero-scene.ts`; ⚰️ v2 said "discarded": wrong);
both strips become unlit. Added: the floor's fragments inside the bays (small), a second draw. Measured with the Inspector
before Carl judges (his tab closed while it runs).

## 6. The order of work (each a take for Carl)

1. **The art:** the front image (the opening matte along the edge Carl chooses — §8f — rotoscoped from the picture and
   checked against THAT edge as measured, not the analytic arch; the SAME matte as the stone mask for `lampAt`, §8g) and the back image (the interior placed with its foot ON THE FLOOR, plus the hidden stone at the SIDES and the
   TOP: Carl's choice of source, §8e).
2. **The geometry:** the two strips, the floor's bound, the far plane, **the ceiling ring** (decided: finding 5), the draw
   order (the front strip first). **The opening's camera path traced** (the Architect did not): every camera inside 30 m.
   Stills from HOME, the descent, Carl's close-up positions.
3. **`bayFloor` removed;** the reveal checked: **the plaza's frames the same before and after; the bays' frames as Carl rules
   in §8b**; the price.

## 7. Files

`hero-scene.ts` (the strips, the far plane), `hero-marble.ts` (the bound, `bayFloor` removed), `hero-bench.tsx` (the dials
place both), and NEW `public/hero-bench/arch-front.webp`, `arch-back.webp` (to be named to Carl and added to the scope
before writing). `arch-bay.webp` kept as the source.

## 8. Carl's decisions (not the Architect's)

⛔ **ACCEPTED, Carl, 16 December 2026: *"all accepted"*** — a, b, f (the INNER edge), g; e as the Builder recommended (to be
confirmed). c and d are judged at the build.

a. **Less marble in the bays from HOME** (~10 cm against today's 44 cm), as correct geometry gives — accepted?
b. **The reveal radiating 2.7 m on INTO each bay** (today each bay's floor appears at once) — accepted as "how it radiates
   outwards", or must the bays keep today's timing?
c. **The ceiling ring's colour** — judged by eye when built.
d. **A darker corridor** apart from its lamps — with plan (a), later.
e. **The art's source** — the painting's own pixels extended (the Builder's recommendation: the match is exact; GPT if the
   extension reads as copied or the top will not hold), now covering the SIDES and the TOP.
f. **The cut-out's edge** (the Architect's real error, v2.2). MEASURED on `arch-bay.webp` (817 × 908): the FRONT edge (face
   meets soffit) — crown y 144, sides x 102 / 715 (37.5% of the bay); the INNER edge — crown y 173 (the soffit a 0.18 m band
   at the crown), sides ~x 125 (a ~0.13 m jamb return). The ANALYTIC arch the lamps use matches NEITHER: its crown (84%, y 145)
   is the front edge, its sides (35.6%, x 118 / 699) fall INSIDE the face's edge, part-way across the jamb — so the step-1
   check is against the chosen edge as measured, not the analytic numbers.
   - **Front edge:** the soffit and jamb returns leave the front strip; on the back strip they would sit 2.7 m back (wrong) —
     so they are LOST; the piers read thinnest; the light passes the widest outline.
   - **Inner edge (the Builder's recommendation):** the painted soffit and jamb returns STAY on the front strip, flattened on
     the face — correct as painted from the centre, a stand-in for real returns elsewhere (the middle route remains the
     trigger if they read flat); the light passes the narrowest outline, where a real opening stops it.
g. **The stone mask joining this chunk** (handoff item 1 brought in): the lamps' light through the painted stone's silhouette
   (the same matte), the matte texture shared by the strip and the floor's shader.

