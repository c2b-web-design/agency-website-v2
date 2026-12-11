# The hero's close-up fixes and the professional polish — for the next session (11 December 2026, session 2)

Carl: *"We will do them all together in the next session ... we are going to need a full session for your professional
polish. Make a note of the fixes to be done. The reason this has come to light now is because we are close up. Approval
was given from Home."*

⛔ **Why now:** phase 2 (the rain, the wash, the steam) was judged and approved FROM HOME (R-107 – R-109). Phase 5's camera
puts the logo in CLOSE-UP, where faults invisible at HOME's 5.8 m are plain. Every phase approved from HOME needs looking at
again from the shots that now show it.

## A. The four close-up faults (Carl: *"you are correct and they are all minor"*)

Seen by Carl from his free camera, SQUARE ON and close in front of the logo, low, during the rain (one still; the Builder's
reading, ranked; NOT yet filmed or measured — film each from the shot that shows it, and from his angle, before fixing).

1. **The wash is not top to bottom.** Blue also along the BOTTOM (the c's base, the lower half of the 2's diagonal, the bottom
   bar) while red still holds the middle, its flame-shaped edges pointing UP into the blue. Run-off from the top cannot blue
   the bottom first. Where: the logo's material (`hero-scene.ts`, `logoMaterial`: `wet` from the run-off map) and the
   temperature (`hero-heat.ts`, LOCKED: cooling everywhere, faster where wet, conducting; its halo off the ink).
2. **A hard vertical line down the c's outer LEFT edge**, about a third of the way up: the shading cut, not curving round.
   Suspect: the steam's box edge (`hero-steam.ts`, LOCKED; its edge fixed for the close-ups this morning, `a481b47`, but
   not checked from square on) — unverified.
3. **A small blue notch inside the b's bowl**, its right side, about the height of the b's stem bottom: a wash patch or a
   gap in the surface — unverified.
4. **The RED LINE under the b's bowl curve** (Carl's crop: *"on the underside of the curve of the b theres a red line that
   gets cut off with water dripping off it. You can see here the implied geometry is darker, in shadow. From further away,
   from the shot position it looks off."*). The Builder's reading of the code (unverified on frames): each run of water ends
   at an edge facing DOWN, where it drips — the LAST place reached, so the last to cool; the downward face under the bowl
   takes that edge's temperature and holds a thin red line in shadow, ending where the curve shortens the runs above. A
   fix to consider: downward-facing edges cool WITH the face just above them (physically the drip edge, where water
   gathers, should not lag). Seen from the RAIN CLOSE-UP (shot 4) too.
5. (The Builder's, uncertain whether intended) **no reflection of the logo in the wet floor**, though the floor is lit and
   splashing.

## B. The professional polish — the film review's eight (D-101, *"THE FILM REVIEW — CARL HANDS OVER THE CRAFT"*)

| Suggestion | State |
|---|---|
| A beat before the first move after the Cam 2 cut | BUILT (`BLOBS_SHOT.beatS`) |
| Longer lenses for the close-ups | BUILT (`SOLID_SHOT.fov` 30°) |
| Lead room | NOT built, by choice (an eye-trace match across the cut serves better) |
| Breathing on long holds | NOT built, by choice (Carl: no cut on a moving camera; falls need a still frame) |
| Re-establish after the close-ups | BUILT as the drying wide (`DRY_SHOT`, then `DRY_PATH`) |
| Bookend on HOME | BUILT (`HIGH_SHOT`: down onto HOME exactly) |
| **Depth of field on the close-ups** | **OPEN — STRUCTURAL**, stopped for Carl: `structural-note-hero-lens-effects-11-december.md` |
| **Motion blur on fast action** | **OPEN — STRUCTURAL**, same note |

The note's order: (1) MEASURE FIRST, nothing adopted — a probe with the scene pass only (no effect): its frame cost at
Carl's window on the opening, the blobs and the steam; the opening's fade and the 2D → 3D hand-over looked at; (2) if
affordable, depth of field on the solidifying / rain close-up only (one shot, one effect) for Carl's eye; (3) motion blur
after, on the fall only, if 2 is approved. What it couples to: MSAA and the logo's alpha-to-coverage fade (a multisampled
target), the steam (no depth written), the text's selective glow and the 2D hand-over's colour, the background warm-up
(new pipelines → first-use stalls), the frame budget (the steam already ~30 fps headless; D-108: price it). New file
`hero-lens.ts` needs Carl's word. Best built in a fresh session (Carl's rule for substantial code).

## C. Also open

- The bench's cloth-and-gold story view (`story-idea.tsx` `ONLY_CLOTH_AND_GOLD`): DELETE when the work is done (Carl).
- The camera bench carries the edit only to its 30 s Cam 1 clip (shots 3 onward are on the hero only).
- Uncommitted: the D-101 lock record and this note (commit with the next push).
