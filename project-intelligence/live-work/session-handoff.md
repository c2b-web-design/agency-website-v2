# Session Handoff — 29 November 2026 (Sunday). THE LOGO's FIRST VISIT FIXED; THE SCENE RE-FILMED; THE CAMERA BENCH MATCHES THE HERO ON SCREEN, WITH THE TEXT AND FIVE LOGOS

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces the 28 November handoff. Delete it at the end of the
session that reads it, once its replacement is written. Written at Carl's word (*"compaction is at 40%. Write a handoff"*).

**The record:** D-101 in `decisions.md`, from *"THE SPLIT GATE PLANNED, GUARDED IN CODE"* (29 Nov) to the end.

## ⛔ NEXT (agreed with Carl)

1. **THE STORY OUTLINES, STEP 3 ON**, on the camera bench (`/proto/camera?idea=story`). Steps 1–2 DONE and approved (*"yes
   thats it"*): the text WHITE; the logo leaning (story 1.0), at the jump's height (2.37), landed (4.7) and hovering hard in
   the mould (23.4) RED; landed from the fall (25.7) PURPLE. Next, in the story's order, each checked and approved by Carl:
   - the cloth, and the logo's outline as it meets it (the circle);
   - the plinth risen and the logo on it (gold);
   - the blobs' region, the amber disc, the rain, the steam, the floor webs (as Carl asks).
   - ⛔ **RULE (Carl): once a phase is directed and approved, its colour is DELETED from the bench** (*"Keeping things clean
     and legible"*).
   - Note: `live-work/structural-note-story-outlines-29-november.md` (+ its amendment). Places come FROM THE RUNNING SCENE at
     `events.md`'s times (a capture script, as `story-frame-capture-29-november.mjs`), never typed.
   - The logo's outline: the hero's logo geometry as edges (to decide).
2. **The storyboard**, written from the new film's `events.md`. Carl said *"not yet"* to writing it; the outlines come first.
3. **Carl's direction workflow** (D-101, *"HOW THE CAMERA WILL BE DIRECTED"*):
   - positions are found on the HERO (its Camera panel's Copy), then converted to the bench by `hero-frame.ts`;
   - start, end and timing come from Carl; the Builder computes the move (an arc while zooming) as the Builder's take;
   - Cam 1 = HOME; a Cam 2 somewhere.
   - NOT BUILT: the arc-with-zoom MOVE shape (14 November note §4); the way back (a move played in the hero); the bench
     timeline on the story's clock / SMPTE.

## WHERE THINGS STAND

- **Pushed `3874304`: the logo's first visit.**
  - The opening's prefilter on its three maps; the cloth's map later (`primeCloth`).
  - The warm-up in NEED ORDER: the gate F = the logo's fade + the floor web; the opaque asked once F is done; the fade STANDS
    IN until the opaque is built (nothing holds); the shadow warm-up from `compute()` 0.5 s into the story.
  - **The logo's rule changed to the 3D HEADLINE** (Carl: *"tie it to just the 3d text"*).
  - The subtext slowed ×1.18 (`subLineS` 3.3, `subGapS` 2.95); the 3D subtext revealed from the 2D's last few words
    (`sub3dAt` 0.6).
  - Carl: *"thats better"* (BETTER, not approved). Measured in his Chrome (Incognito, dev): the logo let in at 8.3 s (was
    10.2–11.2).
  - The stand-in's lustre: *"not a problem"*, Phase 5's.
- **Carl's rulings:**
  - **No inaction on the page:** no action may wait for the load (the hold, guard 4, declined).
  - **A 5 s gold showcase after the plinth → a 60 s target**, *"leave it for now but note it"*.
  - The 3D's opening, as filmed: the scene is ~55 s to the plinth on a first visit (STORY 45.4 s).
- **THE FILM:** `Videos\C2B Films\03 The hero\2026-11-29_whole-scene_home\`.
  - `film.mp4` is 52 s, frame-stepped, at HOME, the BUILT path (the logo at 2.8 s, a return visit's timing).
  - `events.md` has 123 events printed from the scene's clock: the plinth risen at STORY 45.4 / FILM 49.4.
  - The old 86 s film is DELETED (Carl's word).
- **THE CAMERA BENCH (uncommitted):**
  - `hero-frame.ts` is GENERATED from the running hero (`story-frame-capture-29-november.mjs`).
  - **Bench cm = (hero − (0, FLOOR_Y, 0)) / 4.41087572266**: the hero's world in cm, its floor at 0, no rotation.
  - HOME on the bench is (0, 88.03, 581.79) cm, pitch +1.10°, fov 45.
  - `story-idea.tsx` (`?idea=story`): the text's edges white; HOME a yellow cross and line of sight; `fullView`.
  - `camera-bench.tsx`: an idea's Home carries yaw / pitch; `fullView` puts the picture on the whole window; the transport
    TOP LEFT; **U** hides the controls.
  - **Measured in SCREEN pixels** (`story-home-check-29-november.mjs`, `SCREEN=1`): every text edge within 0–1 px of the hero
    (the "t" +6: the hero's logo covers it). Carl has looked: the text matches; the five logos *"yes thats it"*.

## COMMITTED AND PUSHED (the session's last commit, after `3874304`)

- Code:
  - `components/hero/hero-scene.ts` (read-outs `sketchToWorld`, `floorY`);
  - `components/hero/hero-frame.ts` (new, GENERATED: the frame, HOME and `HERO_LOGO_POSES`);
  - `components/showcase/story-idea.tsx` (new);
  - `components/showcase/bench-ideas.ts`, `components/showcase/camera-bench.tsx`.
- `decisions.md` since `3874304`.
- `live-work/` (force-added):
  - `camera-bench-and-storyboard-29-november.md`, `structural-note-story-outlines-29-november.md`;
  - scripts `film03-scene-log-29-november.mjs`, `film03-scene-events-29-november.py`, `hero-scene-length-29-november.mjs`,
    `story-frame-capture-29-november.mjs` (re-run it to regenerate `hero-frame.ts`), `story-home-check-29-november.mjs`;
  - this handoff.

## SCOPE (`chunk-scope.json`)

- ⛔ **KEPT OPEN INTO THE NEXT SESSION (Carl, end of session):** *"we can keep them open for the next session. When the camera
  bench has all the assets we will lock and test every protected file that is open.. Then we edit Film 3. Then we direct the
  hero."* No re-asking for the files open now. **ORDER: all the assets on the bench → lock and test every open protected
  file → edit film 3 → direct the hero.**

- **Opened today:** `story-idea.tsx`, `hero-frame.ts` (*"proceed"*) and `camera-bench.tsx` (*"proceed"*). Lock and test when
  Carl says.
- Any file NOT open now still needs Carl's word.
- **The Architect:** Carl overrode its review for the logo work and for the outlines (*"we dont need the architect- all the
  numbers are there"*).

## OPEN, CARL's

- **First visit vs return visit:** with everything built, the logo comes when the headline is grown (~3.7 s), mid-subtext;
  the subtext was paced for the first visit (~8.3 s). Carl: *"as long as i have numbers when things happen thats what
  counts"*. Not ruled.
- **LOGO-FADE-FRAME** (`open-defects.md`, locked): the shadow warm-up moved off the fade; the entry may now be stale. Re-check
  in Carl's Chrome; Carl admits or removes entries.
- Carried:
  - his `chrome://gpu` line;
  - where "never time from a filmed run" is recorded;
  - the 2D/3D site layout note;
  - film 3's edit;
  - target 1 December.

## CORRECTIONS AND LESSONS (this session)

- ⛔ **`hero.reform`'s times (`hardS`, `landS`, `endS`) run on the EMISSION's clock** (story − `arrival.durationS` 4.7). Read as
  story time, the first "hovering" and "landed" outlines were the logo still liquid in the mould (Carl: *"no, its still
  hovering"*). Check every read-out's clock before using its times.

- **Carl's own Chrome is the instrument.** The Playwright tool's "LATE" measured against a due that slid with the 3D: it
  read 0.5–1 s where Carl saw 5 s. The Console line, after the logo is in:
  `[...performance.getEntriesByType("paint"),...performance.getEntriesByType("mark").filter(m=>m.name.startsWith("hero:"))].map(m=>m.name+" "+(m.startTime/1000).toFixed(2)).join("\n")`
- **An Incognito RELOAD is not a first visit:** the HTTP cache stays until every Incognito window is closed. The shaders are
  not kept.
- **Compare the SCREEN, not each picture by its own height:** the normalised check hid a 16 px canvas difference.
- **Measured faults fixed:**
  - a fixed box still takes its column's `space-y` margin;
  - outlines with no depth write are painted over by later draws (draw them last);
  - a pyramid in the frame's shape, seen from its own eye, draws the frame box.
- **Copying from chat:** a URL followed by a full stop gets copied with the stop (Carl got a 404).
- Python edit scripts: write a backslash before a backtick as `\\` in the Python source.

## STATE

- **The dev server on :3000 is STOPPED** (Carl: *"kill the server"*, end of session). Start it for the next session's work.
- Nothing on :3100.
- No recording of the Builder's is running.
