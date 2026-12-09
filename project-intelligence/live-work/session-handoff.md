# Session Handoff — 9 December 2026 (Wednesday). PHASE 5 — THE METHOD SET; WINDOWS UPDATE HALF DONE

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces the 2 December handoff. Delete it at the end of the
session that reads it, once its replacement is written. The session ended on a PC RESTART (Windows Update), not a wrap-up.

**The record:** D-101 in `decisions.md`, from *"⛔ PHASE 5's METHOD: A TIMECODED GUIDE"* (9 Dec) to the end; and
`live-work/hero-shot-list.md`, `live-work/structural-note-hero-camera-direction-14-november.md` **v2.0**.

## ✔ WINDOWS UPDATE RESOLVED (9 December, 21:42) — the in-place reinstall ("Fix problems using Windows Update")

Checked after it: **26H2 build 26300.10248** (KB5135566 installed), nothing pending; the AMD Radeon driver present (not a
generic one — Chrome's 3D not on software); Text size 100% (the density unchanged); Wi-Fi / Bluetooth / the Xbox pad OK;
node 25.9, npm, git, ffmpeg, Python working; the repo intact and level; 42.1 GB free. Left, Carl's: one more restart when
convenient (a CBS reboot pending — normal after a reinstall); `C:\Windows.old` (the way back, ~10 days; his to remove; read as ~46 GB — Storage settings shows the true reclaimable
figure).
The history below is kept for the record.

## (history) WINDOWS UPDATE — what failed and why (not site work)

- **KB5135566** (the December cumulative update) fails STAGING with **0x80070306**: its patches would not apply to the store's
  base files (CBS.log `Hydration failed`, mostly Hyper-V / VM bus / WSL / IIS). DISM RestoreHealth **0x800f0915**: 1,641 of
  1,652 repaired; the 11 left are the update's OWN half-staged 10248 files (Windows Update serves no copy). **sfc: no
  integrity violations** — the running Windows is healthy.
- **The Lenovo System Driver Update 26.10.0.6: INSTALLED** (Succeeded, 0x00000000; Settings showed "Pending restart").
- **Carl restarted to finish it, then: Retry KB5135566 ONCE.** If it fails again → Settings → System → Recovery →
  **"Fix problems using Windows Update" → Reinstall now** (keeps apps, files, settings; ~1 h, several restarts). Not Reset
  PC, not Rebuild PC. To read a new failure: `C:\Windows\Logs\CBS\CBS.log`, grep `Hydration failed for component`.
- **AFTER THE RESTART (18:08):** the Lenovo driver finished ("Installation Successful" 18:07). **KB5135566 failed AGAIN at
  18:39 with 0x800F0993** — the same failure in the new servicing stack's words (TurboStack staging: "Could not hydrate
  coadmin.dll / uihelper.dll … 10.0.26100.10248"); **KB5043080 (the base package) failed to stage with it**; at 18:13 the
  half-staged update could not be removed ("Absent … 0x800736b3"). Matches November's reported trio (0x80070306 /
  0x800f0993 / 0x800f0989). Copilot's second opinion (pasted by Carl): Catalog first, then the in-place repair; the Builder,
  with KB5043080 failing: **straight to "Fix problems using Windows Update" → Reinstall now.** Ask Carl the outcome.
- A script Carl runs needs its FULL path: `powershell -ExecutionPolicy Bypass -File "C:\Users\Carl Buckley\agency-website-v2\project-intelligence\live-work\scripts\<file>"` (a relative path failed).

## ⛔ PHASE 5 — THE NEXT SESSION's FIRST JOB (Carl, 9 December, before the restart)

> "in the next session what we will do first is move the camera into position. We will need the subtext in shot. then get
> the subtext to reveal at the appropriate time."

→ **1. SHOT 1's MOVE: HOME → the position, the SUBTEXT IN SHOT** (the camera free once the 2D is gone; aimed at the text —
*"no logo is there yet"*; position B's frame already held the subtext on the floor, to be checked with it as a requirement).
**2. THE SUBTEXT's REVEAL at the appropriate time** — Carl's idea: revealed in 3D, letter by letter, up close, once the
camera is in position (the 2D subtext dropped; the block-fade take in the code today would be replaced). Both need the hero to
play a move (the player, structural): name the files and ask, and settle the gate's route (below) first.

## ⛔ PHASE 5 — WHERE IT STANDS

**The method (Carl):** the camera bench perfects INDIVIDUAL shots; the hero PLAYS THEM BACK FROM THE BEGINNING on a refresh;
each phase's outlines come off the bench as it is directed. WHEN = the guide film's timecode; WHERE = the hero's Copy;
HOW = a move card (path, aim, timing curve, lens, at rest, out). Carl: *"From coordinates and descriptions we will get in the
ballpark, only minor iterations or tweaks may be needed."* He must SEE it in real time to judge.

**⛔ OPEN, CARL's — the next step:** the player (the hero playing the bench's timeline) is STRUCTURAL. Put to him, not
answered: **(a)** amend note v2.0 → v2.1 (the new opening, the aim on the text, cut-ins), he routes it for review, then plan,
then build; or **(b)** he overrides the gate for a FIRST TAKE (the player, shots 1–2 and one cut-and-back, hard-coded,
provisional), the note following. The Builder said (a) is safer, (b) sooner. Ask.

**Ruled today (all in D-101):**
- **A SHOT ends at a CUT;** a move inside it changes the POSITION. Shot 1 = Cam 1: HOME, then a move (no cut out of Home).
- **⛔ THE CAMERA DOES NOT MOVE UNTIL THE 2D IS GONE** (the opening's HTML text is registered at HOME only; Carl saw the 2D
  subtext stay put while the 3D moved). Under the old reveal: FILM 00:00:10:10.
- **THE SUBTEXT FADES IN, NOT REVEALS — a TAKE, BUILT and committed today** (`hero-scene.ts`, `hero-bench.tsx`:
  `FLOW_OPENING.subFadeS` 1.0 s, both lines as blocks, the 3D under them, the 2D gone 250 ms after the 3D is in). The 2D
  is now gone ~FILM 00:00:02:17 (computed), just before the logo's fade. **Not yet judged by Carl's eye.**
- **Then Carl's idea (RAISED, NOT BUILT):** the headline → the camera moves → **the subtext REVEALED IN 3D, letter by letter,
  UP CLOSE** (the 2D subtext dropped) → the logo. **The logo's timing UNCHANGED; during the move the camera LOOKS AT THE
  TEXT** (*"no logo is there yet, its empty space"*). Would replace the block fade; needs the player (the reveal triggered by
  the camera's arrival).
- **THE EDIT's SHAPE: a LONG CAM 1 BASE SHOT, Cam 2 / Cam 3 DROPPED IN** (cut to and back — the bench's track rule).
- **The logo faces +X in the lean and landing:** from shot 1's position B (left) Cam 1 sees its BACK (darker, still metal);
  Cam 2 (right) its FACE. Carl: *"it deserves to be seen from the front too. both POVs are good."*

**Shots (numbers in `hero-shot-list.md`; APPROX unless marked):** shot 1 Cam 1 HOME → position B (an orbit 66.8° left,
bench −5.86 · 1.09 · 2.51 m, turn −66.8°, tilt −1.0°); shot 2 Cam 2 into the blobs (bench 1.31 · 1.41 · 1.82 m, turn +35.7°,
tilt −4.1°). **Candidates, NO NUMBERS YET (ask for Copy):** Cam 3 HIGH OVERHEAD; a straight TRUCK across the gold (the
reflections travel — the 5 s showcase); the TOP-DOWN CRANE to face-on (the gold dips dark, then lights up); the LOW ANGLE
looking up (*"a power move ... dominance"*; the crane continued below eye level would end on it). The 14–16 Nov candidates
re-timed in the same file.

**Found, put to Carl, not ruled:** the marble's SPOTLIGHT circles (one lap 18.85 s) on a clock that starts at LOAD, so its
place at any story moment varies by load — (1) put it on the story's clock, (2) rotate off, (3) leave to Phase 5's
lighting. The plinth's thin bright edge line SLIDES with the camera → most likely its rounded edge in the light (not R-114's
cloth streak) — Carl's eye. C2: R-113's hidden gold holds for every phase-3 shot. C3: off Home, the floor's edges, the
text's backs, the rain column's top, the steam's box show.

## DONE THIS SESSION (all pushed)

- **The guide film timecoded:** `Videos\C2B Films\03 The hero\12 Takes\06 The whole scene\2026-11-29_whole-scene_home\
  film-timecoded.mp4` (FILM + STORY; script `live-work/scripts/hero-guide-timecode-9-december.py`). ⚠ **Its OPENING is now
  STALE** (it shows the old reveal) — film the whole scene again once the opening settles (asked, not answered).
- **One ruler on both pages:** the hero's Camera panel and the bench's HUD read the same metres from the floor + turn · tilt
  (`e30be79`); Copy keeps the raw units.
- **The camera bench:** the Vader move REMOVED, NOT DELETED (`VADER_MOVE_TAKE_4`, kept); the playhead reads 0 on an empty
  timeline (`af1e2fc`). Carl's rule recorded: **a new project opens with an EMPTY timeline** — the mechanism (a timeline per
  idea) NOT built (in the note).
- **`hero-shot-list.md`** started (EDL-like); **note v2.0** written (the bench plots; the hero plays the bench's timeline with
  the bench's own `poseAtT`; anchored to the scene's events; ORBIT added).
- Pushed: `429039a`, `0ef2c86` (Windows notes), `af1e2fc`, `e30be79`, and this session's last commit (the subtext take,
  the records, this handoff).

## OPEN, CARRIED (Carl's, from 2 December)

Film 3's title (after the music, before the cards; *Do You Need a Hero?* recommended); the films' hosting; Carl's big jobs
(extract the site files, clone the system, purge the PC — purge LAST); 02J / 02K stay stills. Carried: the bench's 2D text vs
resize; the dev-cache 404 on /proto (none today); LOGO-FADE-FRAME; `chrome://gpu`. Disk C: **24.7 GB free**.

## CORRECTIONS AND LESSONS (this session)

- A screenshot without numbers cannot be built from: ask for **Copy** with every position.
- A path given to Carl for HIS terminal must be absolute (the relative one failed).
- The test of a reveal/fade at the page's first paint must time from NAVIGATION, not the scene's clock (today's frames
  missed the 2D fade: the scene's clock was readable only ~5 s in on a cold load).

## STATE

- Every code file LOCKED (`chunk-scope.json` `files` = the four records; each opening today locked and probed).
- The dev server was up on :3000 (the restart ends it). No capture running.
