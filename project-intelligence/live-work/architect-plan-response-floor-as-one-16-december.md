# Architect plan response — the marble floor as one, the bays given real depth (16 December 2026)

⚠ **TRANSCRIBED BY THE BUILDER**, not written by the Architect (handoff-protocol §2.5): Carl pasted the Architect's review
into the Builder's chat on 16 December 2026; the text below is that paste, verbatim. **The Architect's window is the
authority if the two ever differ.** The paste ended mid-word (*"I"*); its last sentence, read from Carl's screenshot of the Architect's window the same day, is appended at the end.

**Reviewed:** `live-work/structural-note-floor-as-one-16-december.md` v2. **The Builder's check of its numbers** (computed,
independently, the same day): the back wall's foot from HOME 0.101 m up the face vs 0.443 m painted; HOME's frame edge meets
the strip at 14.3° → 0.69 m shift, 44% of a 1.55 m pier; the steepest ray through the crown 6.35 m at END, 9.05 m from 3 m —
all agree with the review.

---

Reading the arches' code to check the note's claims against the source.

  Searched for 4 patterns, read 4 files

Nearly done. One last check, for scene fog that would be tied to distance.

  Searched for 1 pattern

Review: structural note v2, "the marble floor as one, the bays given real depth"

Verdict: The direction is right. Real depth is the only kind of fix that can close a perspective fault, and the note does the job a structural note should: it lists what the current structure provides (5b), names its couplings, and keeps computed claims apart from measured ones. Before the art is commissioned, though, it needs to settle one contradiction and widen the art spec. Otherwise step 1 produces images that step 2 can't use.

I checked its claims against the code. Every number below is computed, not measured.

What checks out

- MSAA for alpha-to-coverage. It's on (hero-bench.tsx:1068). The scene also renders into the post's target with samples: renderer.samples (hero-post.ts:158), so alpha-to-coverage will work there. The cloth already relies on it (hero-cloth.ts:559).
- Far plane. 10000 units = 22.7 m, and HOME is 5.82 m from the centre, so 23.5 m to the back strip is right. Of the poses in hero-direction.ts, HOME is the farthest; END matches it, and CAM2, DRY, PLINTH and rain are all closer. I didn't trace the opening's descent path, so check where it starts.
- Far-plane couplings follow on their own. The post's depth tests read cameraNear/cameraFar as nodes (hero-post.ts:198, 315). maskCamera copies the camera (:340, :453) and the reflector copies its projection. There's no fog. The only other far: 10000 is the logo-capture camera (hero-logo.tsx:390), which is separate and unaffected.
- Depth precision. With near = 1 unit and a 24-bit depth buffer, resolution at 17.7 m is about 3.6 units (~0.8 cm). Moving far from 10000 to 13200 changes that by less than 1%. The note is right that the near plane decides it.
- The corridor lamps really are unchanged. lampAt already treats points past the arch radius as inside the corridor (hero-marble.ts:410). The main floor's spill (:458) will light the corridor floor without changes.

Findings, most serious first

1. "Framed as painted from HOME" and "the back wall's foot on the floor" can't both be true.
- The painted back-wall foot sits 0.443 m up the arch face (row 841 of 908).
- HOME's eye is 0.88 m high. From there, a real foot on the floor at 17.7 m would appear at 0.88 × 2.7 / 23.52 ≈ 0.10 m on the arch face.
- For the foot to appear where it's painted, the back strip would have to float 0.39 m off the floor, which is today's fault again.
- Put another way, the painting's interior implies an eye about 3.9 m high (if the painter stood at HOME's distance). Every shot's eye is between 0.58 and 1.28 m.

Carl's ruling (the arches sit on the floor) decides it: the foot goes on the floor. That has consequences the note should state:
- The back image shows about 0.39 m lower than painted, so stone above the painted vault line shows through the crown and needs new art too.
- From HOME, the marble visible inside each bay shrinks from today's 44 cm band to about 10 cm. Correct geometry shows less floor in the bays than Carl sees today. He should know that before judging the look.
- The ×1.13 scale is a horizontal, centre-bay-only figure. A back strip that shares the front strip's centre and angles stretches its bays ×1.18 (17.7/15) by construction anyway.

2. The hidden stone shows from HOME itself, not only from oblique views.
- At the edge of HOME's frame, the line of sight meets the strip at about 14°, so the back strip shifts about 0.7 m relative to the front.
- A pier is about 1.56 m wide (5.40 m × (1 − 2 × 0.356)), so roughly 45% of the stone the piers used to hide becomes visible in the outer bays.
- At shot 1's END the near bays are much more oblique than that.

The new art is a precondition for the very first still, not an edge case. Its spec should cover the sides (behind the piers) and the top (from finding 1).

3. The piers will read paper-thin, and the matte's outline isn't specified.
Two flat strips have no jamb returns and no soffit (the underside of the arch). At the 14–21° angles above, a real pier would show 0.15–0.4 m of side face. Here you'd see straight past a zero-thickness edge to the back wall. The note also doesn't say whether the cut-out follows the opening's front edge (the soffit ends up flattened onto the back strip) or its inner edge (the soffit stays flattened on the front strip).

I'd suggest adding a middle route to §4, between "two strips" and "full 3D bays": extrude only the soffits and jambs from the analytic arch the lamps already use (crown 84%, half-opening 35.6%), unlit, textured from the painted stone. Then name what triggers it, e.g. Carl reading the piers as cardboard at HOME.

4. The reveal: tie its reach to the back wall, and don't promise identical frames.
- Today the reveal's reach comes from the floor's bound: revealRadius = share × (|spot − centre| + bound.r + feather) (hero-marble.ts:706). Keeping today's number therefore means separating the two.
- Derive it from the back strip's radius (R + bayDepth) rather than freezing 17.7 m, or the bench's distance dial will put the reveal out of step with the floor.
- Step 3's "the same frames before and after" won't hold inside the bays. Today the bays' floor takes its reveal from the strip's mouth (hero-scene.ts:2200 → hero-marble.ts:453), so the whole depth appears at once. As one plane, the front visibly carries 2.7 m on into each bay. The plaza frames will match and the bays' frames won't. That's arguably the radiating done correctly, but it's Carl's call against "must not change", so the note should predict it.

5. The ceiling: I'd build the ring.
The height a taller back strip would need has no limit as the camera comes closer: y = crown + 2.7 × (crown − eye) / distance. That gives about 6.38 m at END (it matches the note) and about 9.1 m from 3 m away. A ring between R and R + 2.7 at the cornice height (6 m) closes the box for any camera height used in the story. It couples to nothing new. Its colour matters, though: Carl's own words are "A black space will read as a gap." A flat ceiling at 0x050505 over a painted vault could read exactly that way.

6. Price (minor).
- Today's strip isn't "discarded outside the band". It runs the full physical shading on every pixel and then mixes it away (hero-scene.ts:2216–2227). The cheaper-than-today expectation still holds, but the wording should be fixed.
- The strips and the floor all sit at the same centre, so three.js's front-to-back sort won't order them. Set renderOrder so the front strip draws first. Then the depth test rejects the back strip and the floor behind the piers early.

7. The corridor floor is lit as if it were open plaza.
The strips cast no shadows (hero-scene.ts:2233), so the spotlight and ambient light reach under the "roof" as on the plaza. That's not a regression, since take 3 does the same. But Carl's plan (a), the fall-off towards the arches, will now apply to the corridor automatically. If the corridor should be darker apart from its lamps, it needs a term in the main floor's shader for points past the arch radius. That has to be weighed against "the main marble floor must not change".

An opportunity. The front image's opening matte and the stone mask (handoff item 1) are the same rotoscope. Make it once in step 1 and both the cut-out and lampAt's light test use it. The note should say so, so the art isn't done twice.

Short answers to the note's five questions

1. Anything missing from §3? Yes: the vertical framing (1), the stone above the crown (1–2), the jamb returns (3), the draw order (6), and the corridor's lighting (7).
2. Far plane to ~30 m? Sound. The couplings follow automatically (verified above). Precision is unchanged by the far plane (computed).
3. Ceiling? A ring at the cornice, with its colour judged by Carl.
4. Reveal unchanged? Sound once it's derived from R + bayDepth. The frames inside the bays will differ, and the note should say so.
5. Order of work? Right, but step 1 can't start until finding 1 is settled, because it decides what the back image has to contain.

I can write this up as the review record in project-intelligence/live-work/, or fold the corrections into a v3 of the note, whichever you'd rather send to the Architect.

*(The Builder: the corrections were folded into the note by the Builder as v2.1, the same day — the Architect wrote nothing.)*

---

## The SECOND pass — on v2.1 (16 December 2026)

⚠ **TRANSCRIBED BY THE BUILDER** from Carl's second paste, verbatim. The Architect's window is the authority. The Builder's
response: the note brought to v2.2 (the body in line with the table; the cut-out's edge measured and put to Carl as §8f; the
stone mask's joining as §8g).

That file is v2.1 now, not v2. The Builder has already folded my review into it, credited as the Architect's review and with my numbers re-computed. The findings table (lines 37–46) carries all seven findings and the matte opportunity accurately.

The trouble is that the body underneath the table wasn't brought into line, so in four places the note now says two different things. One of the amendments is also wrong on the geometry.

A real error

1. The front-edge matte and the soffit contradict each other (line 41). It says the cut-out follows the opening's front edge and that "the painted soffit stays on the front strip's picture." Both can't be true. The soffit is the underside of the arch. In the painting it shows inside the front edge's outline, so a front-edge cut removes it from the front strip. There are two consistent ways to do it:
- Cut at the front edge: the soffit goes onto the back strip (flattened 2.7 m back) or is lost.
- Cut at the inner edge: the soffit stays on the front strip, flattened onto the face.

Two things follow from this choice:
- Step 1's check. The art is to be checked against the analytic arch (crown 84%, half-opening 35.6%). The note should say which edge those numbers were measured on. If it's the other edge, the check will be out by the soffit's width.
- The stone mask. The same matte now also blocks the lamps' light, so the choice decides where the light pools' edges fall.

The body contradicts the table

2. The reveal (§2, line 68). It still says "UNCHANGED — the same centre, radius, edge and 5 s (the target radius kept at today's number)." Finding 4 replaced that: the reach is derived from R + bay depth, and the bays' frames will differ (§8b). As written, a reader of §2 would build the frozen number.

3. Step 3 (§6, line 119). "The reveal checked unchanged (the same frames before and after)" can't pass, given finding 4. It should read: the plaza's frames the same; the bays' frames as Carl rules in §8b.

4. Step 2 (§6, line 117). It still says "the ceiling ring if the measure needs it." The ring is decided in the table and in §3, and the measure already showed it's needed at any camera that comes close.

5. The corridor lamps (§2, line 69). It says "Unchanged," but the "+" row swaps lampAt's analytic semicircle for the stone mask, so they do change. That swap was handoff item 1, a separate subject, and it's now inside this chunk. Carl should approve that expansion knowingly. It also adds a coupling that §3's "Couples to" doesn't list: the floor's shader would sample the arches' texture, so one texture is shared by two materials.

Small things

- Line 5 says "four decisions of his own (§8)"; §8 lists five (a–e).
- Line 32 points the art-source question at §3; it now lives in §8e.
- §8 comes before §7.
- Line 87 (the bench dials): one place should now also drive the ceiling ring and the reveal's reach, not just the two strips and the floor's bound.
- Line 50: the untraced camera path for the opening is flagged, but no step in §6 does the check. Add it to step 2.

For Carl: settling #1 (the soffit's edge) changes what step 1 asks the art to contain. Points 2–5 are edits to bring the body in line with decisions already made in the table, with no new judgement needed, apart from Carl approving the stone mask joining this chunk.
