# Session Handoff — 14 December 2026 (Monday), SESSION 3 → THE NEXT SESSION. THE AFTERIMAGE APPROVED; THE TRANSITION NEXT: THE FLY-THROUGH THE LOGO, CHOSEN

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces session 2's handoff (deleted as this was written).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101, the entries dated 14 December session 3, from "THE AFTERIMAGE's PURPOSE, CARL's" to "✔ THE AFTERIMAGE
APPROVED"; **R-126**; `live-work/structural-note-hero-afterimage-14-december.md` (APPROVED by Carl without the Architect:
*"No, just build it"*); the afterimage's lines on `live-work/hero-shot-framework-13-december.md` (PURPOSE, WHERE, TRIGGER).
**Git:** `c2fac89` (the afterimage, pushed); this handoff committed and pushed at the session's end (Carl: *"commit and push"*).

## WHERE THINGS STAND

- **✔ THE AFTERIMAGE, APPROVED (R-126):** *"Its more pronounced in Hold 2 as the 2 blobs dive downwards, with some nice
  trails coming of it. My biggest qualm is that it would read as a glitch, but its deliberate and looks grat approved."*
  Carl's purpose: *"the shock of the landing of the logo makes it come apart ... a couple of moments of discombobulation"*,
  *"the blobs momentary confusion"*. On `/proto/hero` by default (`?trails=off` the A/B).
  - The BLOBS' trails only (a depth-tested mask of `hero.blobsView`), two bursts: **burst 1** on hold 1's FIFTH MERGE (STORY
    ~10.27, 0.9 s; merges from `hero.merges`, the scene's own blob centres), **burst 2** STORY 14.83 → 15.92 in the mirrored
    arc (Carl's frames; kept as offsets from the arc's start). At each off the trails DECAY at their own rate (Carl: *"What
    ever trails are there would complete"*). Look: `HERO_TRAILS` damp 0.88, fade 0.003 a 1/60 s (the Builder's, delegated:
    *"just male it fit in the time frame we have"*); the panel's "Afterimage" folder.
  - Code: `hero-post.ts` (steps 5–7; `draw(on, parts)`), `hero-direction.ts` (`AFTERIMAGE`, `blobsHold1At`, `blobsArcAt`),
    `hero-scene.ts` (`merges`, `blobsView`), `hero-bench.tsx` (the bursts each frame; `__heroBench.trails`).
  - Measured: the switch identical to the pixel (negative control 498,240 px); builds the same 7 as plain; +5–6 ms GPU a
    frame in a burst (headless). ⚠ Unattributed: a 117–150 ms frame at opening ~9–10 s in both trails-on build runs, not in
    the one control run (before the story; the trails do not draw there). One cost run's burst 1 at 30 fps, not repeated.
- The text's glow: APPROVED (R-125), shot 1 only.

✔ **CHOSEN (Carl): *"This idea we will develop in the next session. its chosen. w will work out th details."*** — the transition is
the FLY-THROUGH, forward through the gold logo's own silhouette, at the PLINTH cut (the tease → shot 6). Work out the details
(below) with Carl, then a structural note (5a: the second camera, the logo's mask pass).

## NEXT (Carl: *"Lets do that next session"*): THE TRANSITION — ⛔ WHICH CUT IS OPEN AGAIN

⛔ **Carl, after this handoff was first written:** *"i might change it from Cut 3. With the new afterimage it might conflict with
the close up. Any transition there might interfere with the afterimage.. It might be more prudent to have it later on."*
⛔ **DECIDED** (Carl: *"Its a decision. if its a transition there i dont think it will work now"*): **NOT cut 3** (D-101).
**Ask him first which later cut.** Carl, last: *"it will probably be the cloth or plinth cot."* — the CLOTH cut (rain close-up → the
drying wide) or the PLINTH cut (the tease → the money shot), both cut on the move; both neighbours are the heaviest shots (a
dissolve draws both): **price both cuts first** (the 13 December dissolve-cost script's method).
⛔ **CARL's IDEA, CHOSEN AS THE LOOK: the next shot THROUGH THE c2b SHAPE** — our own matte from his file
`C:\Users\Carl Buckley\OneDrive\Pictures\Camera Roll\c2b-flat-white-alpha-cleaned-1x.png` (1301 × 768, flat white, hard alpha;
as a distance-from-the-edge field). Open: grow out or close in; screen-fixed or on the logo in the frame; the cut; the length
(D-101). ⛔ **The technique, Carl's:** *"Its an old Davinci Resolve trick. "flying through text""*; *"i think through it, forward.
Lets lead the user"* — the letters scale up (a zoom) until the camera flies FORWARD THROUGH them into the next shot; the purpose:
LEADING THE USER. Open as well: the point flown through, the speed curve. RAISED (*"and maybe use one of the transitions inside the logo
only"*): one of three's six mattes working inside the letters only. ⛔ **Then Carl, on the Builder's point that the logo is already in the scene: *"Thats a great idea, theres a logo shape there
already."*** → the matte is the GOLD LOGO's OWN SILHOUETTE drawn from the scene (as the blobs' mask), matching it at any angle as
shot 5's tease DOLLIES in (not a lens zoom; the logo landed but RISING on the plinth: a moving target, followed by construction); the PNG is the idea's reference, not needed in the repo. Raised with it: the camera still and the logo
growing, or the tease's zoom, or both (Carl: *"a combination of both"*).
⛔ **WHEN AND HOW FAST (Carl):** *"If we picked a point in time, say when the logo is fully visible, the speed of the transition is
important. it could be tied to the zoom ot can trajectory. At that point, the gold logo is our main character, not the cloth."*
→ START when the gold logo is fully visible (MEASURE it: its depth-tested silhouette whole and in frame); the SPEED tied to the
tease's dolly; the matte the logo alone. Open: does it end at the present cut (2.6 s after the landing)?
⛔ **CRUCIAL (Carl):** *"the plinth is rising towards the end of the shot. the rise is split over 2 shots, the next one as well"* —
the rise must read unbroken across the fly-through (both angles draw the same instant: continuous by construction). Open: shot
6's camera during the overlap (its truck starts at the cut: held at its start pose, or already moving?). Facts: burst 2's trails end ~16.6, cut 3 is 18.33 (no overlap in the
frame; his concern is two effects close together); only cuts 1–3 were priced for a dissolve (13 December); the later shots
have the least room (the rain close-up ~1 ms over, shot 6 at the edge, shot 7 ~8 ms) — a later cut needs its price measured
first. The paragraph below was written for cut 3; its method stands for any cut.


Post-processing in the order of the scene. **The transition** (three's `TransitionNode`: a dissolve or a matte wipe) on ONE
light cut — **cut 3** (STORY ~18.33, the blobs' held end → the solidifying close-up), measured the lightest on 13 December
(+6 ms while two angles draw). D-101 13 December: *"we will not implement yet"* — **Carl reopened it by naming it next**;
confirm with him at the start. Open: dissolve or matte, the matte's shape, the duration. **Start from its framework, as the
afterimage did:** what the transition is FOR at that cut, where, MUST NOT; then a structural note (a SECOND CAMERA exists only
for the overlap: the incoming shot's pose from its own `hero-direction.ts` function — structural, 5a), on the foundation
(our own quads at the top level, warmed; NOT three's node: nested draws). The afterimage does not
reach the cut: burst 2's trails are gone by ~16.6. Then the rays and the arches
(where they fall: Carl's).

## CORRECTIONS / RULES GIVEN THIS SESSION (all in D-101)

- **Merges over the clock** where the choreography offers them (*"seeing as the merges are choreographed"*); but Carl placed
  burst 2 by eye on a film when the merges did not read (*"Its hard for me to say ... film it and i can slow it down and
  pause"*): **film it, let him pick the frames.**
- **"Not for single frames, the eye will miss it"**: an effect's on-time is a stretch, not a frame.
- **An effect's off lets it complete** (the trails decay at their own rate, not hastened) — rule 16 as Carl means it.
- **Delegated values:** *"youre at liberty to play with the settings ... Pin point accuracy is not needed"* — set, film, he
  drills down if needed.
- **Carl may rule a structural note himself** (*"No, just build it"*): asked "route or rule?", he ruled.

## OPEN (Carl's)

- The transition (above); where the rays and the arches fall.
- `context-rules.md`'s size (4,448 words, the largest required read; raised 12 Dec, unanswered).
- From earlier: film 3's title; the films' hosting; Carl's big jobs; a Windows restart.

## STATE

- **The dev server is STOPPED** (Carl: *"kill the server"*).
- **Scope** (`chunk-scope.json`): the Phase 5 four kept open (`hero-direction.ts`, `camera-bench.tsx`, `hero-scene.ts`,
  `hero-bench.tsx`), plus `hero-maps.worker.ts`, `hero-wet-floor.ts`, `hero-heat.ts`, `hero-rain.ts`, `hero-post.ts` (open
  until Carl says lock and test). Any other file: name it and ask.
- tsc clean; lint at the baseline (1 error, 0 warnings). Films local, not committed: `live-work/hero-afterimage-bursts-film-14-december/`,
  `live-work/hero-afterimage-film-14-december/` (the end hold, merges numbered).
