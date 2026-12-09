# Session Handoff — 2 December 2026 (Wednesday). FILM 3 CUT, CAPTIONED, APPROVED; ALL FOUR FILMS APPROVED

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces the 30 November handoff. Delete it at the end of the
session that reads it, once its replacement is written.

**The record:** D-101 / D-107 in `decisions.md`, from *"FILM 3 IN RESOLVE: CARL CUTS FIRST"* (2 Dec) to the end; R-120, R-121.

## ⚠ ADDED 9 DECEMBER (session 1, cut short by a restart): WINDOWS UPDATE ON CARL's PC — not site work

Carl, 9 Dec: *"if i have to restart ... the current handoff stands but add to it the win update info."* Phase 5 was NOT
started; everything below this section stands as written. Diagnosis by reading only (the Builder's shell is NOT elevated).

- **KB5135566** (2026-12 cumulative security update, 26300.10075 → .10248): fails STAGING with **0x80070306** (12:24 and
  12:49). CBS.log: its forward deltas would not apply to the store's base files (`Hydration failed ... NTSTATUS_FROM_WIN32(774)`,
  delta checksums VALID) — 45 components, then 37, mostly Hyper-V / VM bus / Lxcore / MSMQ / IIS; "mark store corrupt"
  ×53. The 11:39–11:53 failures were downloads (0x80240034). Disk not the cause (24.7 GB free). Not Windows Sandbox (not
  enabled) — the cause reported for Nov's KB5132061 with the same code. No KB5135566 reports found yet.
- **Lenovo System Driver Update 26.10.0.6**: 0x80240016 = another install was running (queued at 11:39). Downloaded, pending.
- **Steps given to Carl, in an ADMIN PowerShell:** (1) the Lenovo driver by a COM snippet, saved as
  `live-work/scripts/install-lenovo-driver-9-december.ps1` (installs that one update only; prints Result / code / restart
  needed); (2) `DISM /Online /Cleanup-Image /RestoreHealth` — **RUNNING when this was written**;
  (3) `sfc /scannow`; (4) restart, Retry KB5135566. **Ask Carl for DISM's and sfc's final lines and the Lenovo result.**
- **DISM RESULT (13:41): 0x800f0915, "repair content could not be found".** CBS.log summary: 1,652 detected, 1,641 repaired
  (FileFlags); **11 payload files unrepairable — ALL version 10.0.26100.10248** (the December update's own, half-staged:
  ten IIS shared-library / web-engine files + CmAgent.dll), not the running 10075. WU serves no repair copy of an
  uninstalled version. **Next given to Carl:** `sfc /scannow` (checks the RUNNING system) → Retry KB5135566 once → if it
  fails, "Fix problems using Windows Update" (the dependable route).
- **If DISM finds nothing to repair, or it fails again:** the standalone KB5135566 from the Microsoft Update Catalog, or
  Settings → System → Recovery → "Fix problems using Windows Update" (in-place reinstall, keeps files and apps). Carl chooses.
- Read the new failure in `C:\Windows\Logs\CBS\CBS.log` (or the newest `CbsPersist_*.log`): grep `Hydration failed for component`.
- Seen at every restart, unrelated: BitLocker 24641, Firewall 2042, DCOM 10010, Maps Manager 7023.

## ⛔ NEXT SESSION: PHASE 5 — THE DIRECTION

Carl: *"The next session is phase 5 - the Direction. The storyboard is done and we get in there and move the camera about to
enhance our story."* A fresh session (his rule for substantial code). **Every code file is LOCKED** (30 Nov): each needs Carl's
word before an edit; scope is widened by Carl only (`chunk-scope.json`).

Starting points (read, don't re-derive):
- `live-work/hero-storyboard-25-november.md` — the spine, timed from the scene's own clock; three outside views.
- `live-work/camera-bench-and-storyboard-29-november.md` — the bench read against the storyboard (the HOW it has, the WHEN it
  lacks: no story clock, the bench's hero is 9 November's).
- `live-work/hero-event-order-25-november.md` — the final scene's events; ⛔ **phase 3 is the CIRCLE** (not the four passes).
- The scene's clock, 123 events: `Videos\C2B Films\03 The hero\12 Takes\06 The whole scene\2026-11-29_whole-scene_home\events.md`
  (⚠ MOVED today: the records name the old path; `03 The hero\moves.md` maps every one).
- **The camera bench `/proto/camera?idea=story`: ALL the hero's assets placed** as outlines (text white; five logos red/purple;
  cloth blue; plinth + logo yellow), committed `dd11ad8`. **Rule: each phase's colour is DELETED once that phase is directed.**
- Standing camera principles (16 Nov, D-101): shot 1 HOME, set in stone; no cut out of Home; Clair de Lune; storyboarded; SMPTE,
  zero at the lean; the camera may move from the subtext on. Camera moves sparingly and appropriately. Carl's method (D-104):
  describe → perform on the pad → refine; computed moves built like meshes (`bench-builder-take.ts`, version + 1).

## DONE THIS SESSION

- **Film 3 cut in Resolve by Carl; captions built on HIS render** (174; timed to his cut from his project file, placed on his
  frames, checked): **`Film 3 Edit 4.mp4` APPROVED (R-120).** Fixed on the way: 02K restored (an overwrite-insert had eaten 8 s:
  F9 Insert, not a drag); 01E's still start; **01G's smoke filmed again frame-stepped** (`00 References\vdb-smoke-2-december.mp4`);
  lines 10 and 127 split so each caption sits over the picture it names (` | ` = a forced break in `subtitles-draft.md`).
- **Film 01 APPROVED (R-121)** — Carl: *"All are approved"*. **All four films** copied to `Videos\C2B Films\` (named by folder).
- **Film 3's folder tidied**: takes into `12 Takes\01 Opening … 07 Camera`; seven empty template folders removed; `moves.md`.
- **D-108: three.js is mainly a HERO-section technique** (Carl), for clients too.
- Deleted at Carl's word: the 30 Nov and Edit 1 caption layers, `Film 3 Edit 1.mp4`.
- Pushed: `9bf982d` (film 3, its scripts), `1c98ab9` (all four approved). This handoff: not yet committed (force-add).

## OPEN, CARL's

- **Film 3's title: TBD after the music, before the cards.** Raised: *I Need a Hero*, *We Need a Hero*, *Do You Need a Hero?*
  (the Builder recommended the last). Music (Bonnie Tyler's progression hinted, melody echoed — 25 Nov, a caution on melody
  raised); the cards (`TitleCard.mp4`, Fusion); hosting (renders over GitHub's 100 MB).
- 02J and 02K stay STILLS (the quarter-speed floor offered, not taken). The freeze scan's 9 still stretches left to his eye.
- **Carl's big jobs ahead** (his, kept outside the repo): extract the site files, clone the system, purge the PC. The Builder's
  advice: purge LAST (the extraction and clone read what is there). Offered: a keep / remake / superseded list with sizes.
- Carried: the bench's 2D text vs resize; the dev-cache 404 on /proto (first start after a stop — probe `/proto/camera` and `/`);
  LOGO-FADE-FRAME; `chrome://gpu`. Disk C: **26 GB free (95%)**.

## CORRECTIONS AND LESSONS (this session)

- ⛔ **Length:** "30 minutes at most" was read as a ceiling; the record's budget was ~25 and the cut came in at 17.9 — never
  flagged. Report a shortfall against the stated budget, not only "inside the limit".
- ⛔ **Captions on the wrong pictures:** a line naming several clips' subjects landed whole on the first (the fill never crosses
  a cut). Check that no clip with a subject is left without a caption.
- ⛔ **Selects handed over without a motion check:** a still start (01E) and a stalled recording (01G) reached Carl.
  `film03-freeze-scan-2-december.py` lists still stretches. Playwright's `recordVideo` runs ~25 fps and stalls with the page:
  film an external page FRAME-STEPPED (take over its requestAnimationFrame; `film03-vdb-smoke-2-december.mjs`).
- ⛔ **An interrupted script had already overwritten a file in Carl's timeline (01E).** Back up first (done) AND say what a
  script writes over before running it.
- Say **"cut"**, not "blade" (Carl). Resolve: the caption layer comes in by **Import Media**; an import can silently drop clips
  (9 of 65) — check the count; renders take the PROJECT's name (`Film 1 Edit 1.mov`, `Film 3 Edit 2.drp`).
- Hand placements are keyed by caption TEXT (numbers shift when captions are added).

## STATE

- No dev server started this session. A 40-minute wake timer may still be running (a `sleep`; harmless).
- `Videos\C2B Films\03 The hero\`: renders `Film 1 Edit 1.mov` (Edit 1's picture), `Film 3 Edit 2/3/4.mp4`, the project files;
  `07 Subtitles\film3-captions-layer-edit3.mov` (the approved layer); `08 Selects` (01E and 01G rebuilt today).
