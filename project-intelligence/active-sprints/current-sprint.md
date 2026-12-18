# Current Sprint — Sprint 3

---

## Sprint Goal

**The About section (`/about`).** §2 is the current work; §1 and §3 are touched where §2's work reaches
them. Carl, 3 October 2026: *"We are currently working on Sect 2. But some of it touches on Section 1 and
what we are about to do touches on Section 3. Its in the About section. After that we will return to the
home page and deal with a CTA at its bottom."*

⚠ **Proposed wording — Carl's to amend.** ⚠ The work has since run well beyond it (the home page, `/start`,
film 4, the hero) — see the workstreams below.

## Sprint Period

2026-10-03 → Open

---

## ⛔ Where the record of everything else lives

**Sprint 2 and everything built after it closed — the home page, `/start`, the logo, the verify runner,
and `/about` up to 3 October 2026 — is archived verbatim in `active-sprints/archive/sprint-2.md`.**

**Sprint 3's own detail — each workstream's full narrative, the Completed table and the update footers —
moved verbatim to `active-sprints/archive/sprint-3-detail.md` on 26 October 2026** (Carl: *"prune it as you
see fit"*). This file keeps one summary per workstream. **Add new detail to `decisions.md` and
`review-log.md`, not here** — this file grew back to 7,407 words in three weeks by narrating each session.

**When Carl points at another section for reference:** the reasoning is in `decisions.md` (by D-number),
the verdicts in `reviews/review-log.md`, the build history in the two archive files above.

---

## The About section as it stands

Plain `/about` is the reference state. Pushing `main` deploys it. Each line names where its reasoning
lives; this file does not repeat it.

| | What is on the page | Standing | Record |
|---|---|---|---|
| **The page** | Four full-viewport sections; the gold mark nailed top-left, identical across pages | Placement APPROVED | D-065, D-066, R-020 |
| **§1** | Two-register copy (statement and person); em dashes removed (*"into, with commas"*) | Copy AND layout APPROVED | D-072, R-023; D-095 tail (27 Sep) |
| **§1 → §2, the image scroll** | ONE sticky `RoomStage` behind §1 and §2: the room faded at 0.2 under §1, §2's room through a top-down smootherstep wipe; one wipe number (`roomWipe`) drives the mask and the §2 trigger; the stage leaves with §2 | ✔ **APPROVED** | D-092, R-032 |
| **§2, the room** | office-image-3, edited; its own solved camera; the four cards placed in room millimetres | Placement accepted by eye | D-095 |
| **§2, the cards** | CA, CB on the wall; CD, CS on the floor. Frosted glass face (transmission 0.86, roughness 0.35) | Material APPROVED in the room | D-082, D-089, R-028 (glass) |
| **§2, the neon** | Lit rims (CA/CB orange, CD/CS mirrored gold ↔ red), neon-only bloom, one brightness track per card, stutter ignition | Palette approved as a starting point | D-087, D-091, D-093, R-028 (neon) |
| **§2, the text** | Carl's copy, extruded, justified, running in pages at `/start`'s pace; two full pages per card at 68 mm | Pace and page model approved | D-094, R-029, R-030 |
| **§2, the light** | ONE take light (directional, still, room orange `#ff6528` at 0.25, 50° from upper-left); bevel highlight capped at 0.03, rim uncapped | ✔ *"both goals surpassed"* — a take | D-095 tail (3 Oct), R-031 |
| **§2, the sequence** | Strikes when the wipe clears CA's bottom: CA → CB → CD → CS → CA, looping, each card two cycles | Approved by eye (27 Sep) | D-095 tail (27 Sep) |
| **§2, the return rules** | Off screen draws nothing (step 1); reaching §4 sends a playing §2 STATIC (dark, empty); a 3 s linger in §3 re-arms it; the trigger reads both directions (wipe AND wall in view); card 1's face is the restart, "click to restart" large on it, flickering off as the rim flickers on | ✔ *"Functions and mechanisms are good"* | D-088 (13–14 Oct), R-052 |
| **§2 copy (the four roles)** | Four seats | PROVISIONAL | D-077 |
| **§2 → §3, the desk mark** | The 3D mark on the right desk, lit on CA's strike, wobbling every 20 s; the reader's scroll topples it (fall, rebound, flips, gold → platinum blue crossing) and drops it into §3's player | ✔ *"The logos journey looks extremely good"* | D-088, R-033 – R-041 |
| **§3** | Four film boxes 2 × 2, left; the viewer right (take 4, "the mark becomes the player"); the desk mark falls INTO it, the shock, the bounce, the code rain, the blue re-forms | ✔ R-086, R-087 | D-088 (21–22 Oct) |
| **§4** | Placeholder conclusion; the gold `Start a conversation` button (family member, 2×) | Button APPROVED; wording not settled | R-047 – R-051, R-060 |

**The code**, all in `components/about/` unless named:

- `app/about/page.tsx` — the page; its section comments carry the rulings.
- `about-card-canvas.tsx` — `RoomStage`, the cards' canvas, the room backplate, the take light, the desk mark.
- `about-room.ts` — the solved camera and the cards in room millimetres.
- `about-card-geometry.ts`, `about-card-mesh.tsx` — card shape (rim, bevel, face, the highlight caps).
- `about-card-glass.ts` — **PROTECTED** — the approved glass values.
- `about-neon.ts` — **PROTECTED** — neon values, the brightness track, `roomWipe`. `neon-bloom.tsx` — the frame owner and bloom.
- `card-extrude.tsx`, `card-text-timeline.ts`, `about-card-copy.ts` — the extruded text and its pages.
- `room-environment.tsx`, `room-plate.tsx`, `pillarbox-plate.tsx` — env map, plate, side bands.
- `logo-mark-*.ts`, `player-*.tsx` — the desk mark and the viewer.
- Benches: `/proto/card` (card family — read `cardDims()` first), `/proto/wall`, `/proto/logo`, `/proto/player`.

---

## Workstreams

One line of state each. Full narrative: `archive/sprint-3-detail.md`, including the four longest rows as they stood
on 12 December 2026 (moved there verbatim). ⚠ *History: the 26 October line "everything below was committed and pushed" was
true then; check `git status`, this file does not record git state.*

| Workstream | State | Record | Open |
|---|---|---|---|
| ✔ **Film 4 — "Your words, given form"** (`/proto/your-words`, `/proto/showcase`) | **THE PAGE APPROVED WHOLE** (R-094); the travelling light PARKED | D-088, R-088 – R-094 | The link NOT sent (Carl: *"We will just use the film in About."*); `/proto` noindex at launch |
| **The camera bench** (`/proto/camera`) | Carl's method for every shot (D-104): R1 the recorder, camera tracks T1a, shape clips, T1b trim and move (R-097), the third-person view (R-098). Phase 5 uses its timeline, Cam 1 / Cam 2 and the third person for the hero's shots (R-122, R-123); the cloth-and-gold story view deleted 12 Dec, `story-idea.tsx` locked | D-104, D-101 | Raised 27 Oct, status not re-checked 12 Dec: a speed spline editor; R2 |
| **The four films** (Resolve, Carl's) | All four APPROVED and gathered in `Videos\C2B Films` (D-107, 2 Dec): 01 Who we are button (R-121), 02 Ornate corners (R-100), 03 The hero (R-120), 04 Extruded lettering (R-101). Captions as one transparent layer (R-099); Kdenlive out | D-107 | Film 3: music → title → Carl's cards; the films' hosting |
| ✔ **The client film** (`scripts/client-film/`) | A captioned MP4 of a feature to email a client: a title card, captions, a drawn cursor, drafts and `--release` versions, saved outside the repo. **APPROVED** (R-095; played on Carl's phone). From the bench: approved in principle (needs R2's download and a picture-only view) | D-105, R-095 | `bench-transport.tsx`'s "D-pad right" tooltip (locked, stale) |
| ⛔ **The hero** (home; built on `/proto/hero`) — CURRENT | The logo's story from the lean to the gold, every phase APPROVED: phase 1 (R-106), phase 2 the rain, wash, steam and floor (R-109), phase 3 the code drops and ONE CIRCLE through the cloth (R-110, R-118, R-119; the four passes SUPERSEDED, R-113's rule stands), phase 4 the plinth (R-117). Film 3 APPROVED (R-120). **PHASE 5, the camera direction:** the shots played on the hero by `hero-direction.ts` (R-123, approved so far); the close-up fixes, the drips and the pools built 12 Dec | D-101, D-108 | 14 Dec, PERFORMANCE (`4538ea5`): the logo's material switched per effect (the same picture, proven to the pixel), the liquid's upload ranged, the blobs' field stopped at the last entry, the touchdown pre-warm: the rain close-up ~20 → 30 fps in Carl's Chrome (*"a lot smoother"*: APPROVED SO FAR, R-124, to be looked at again after post-processing), the jump 60 headless; three's Inspector on `/proto/hero?inspector=1` (per-pass GPU times). The order agreed: post-processing IN THE ORDER OF THE SCENE (Carl), each item priced with the Inspector (the text's glow APPROVED, R-125; the afterimage APPROVED, R-126, 14 Dec s3) → the steam (~8–10 ms) once a render target exists → a full pass at mastering. Record: `live-work/hero-gpu-layers-14-december.md`. 13 Dec: the shot framework page (`live-work/hero-shot-framework-13-december.md`, each shot's PURPOSE blank for Carl; rule 16 no effect pops); the post-processing and background LIST, nothing chosen (the transition on one light cut, the text glow by nearness, rays going backwards, the afterimage in bursts, the arches as a curved backdrop). 15 Dec: the transition PARKED (the fly-through's take 1 reverted); THE ARCHES built (GPT's colonnade, 13 bays, as painted; *"our scene has come to life"*), the marble out to them, the bays' floor and the corridor lamps in progress — next the STONE MASK (D-101). 16 Dec: the bays given REAL DEPTH (the arch face, the back wall 2.7 m behind, a ceiling ring, ONE marble floor, the stone mask; the far plane 30.2 m; structural note v2.2, two Architect passes, Carl *"all accepted"*); the bay picture now Gemini's redrawn bay (15 bays). 16 Dec s2 (`82e8d45`, `44b6ae3`): the back wall's fill rebuilt; the floor's hemisphere falling off from the logo; the corridor lamps at the painting's light; the colonnade, the plinth and the logo reflected in the marble; the plinth's edge softened. The text's reflection committed (`3228c04`), then DISCARDED by Carl 17 Dec and removed with its resolution switch (the GPU fault gone with it). 17 Dec: the reflections priced (~1 ms each); shot 6 at 30 fps (the logo's screen share and its wet coat; D-101). The camera reworked (Carl): the drying shot STATIC from the right, the text in frame, held to the high view; shot 6 DELETED; a cloth CLOSE-UP from the outline's first showing to its legibility (176°–212°). UNCOMMITTED: the ARC AND RISE to the high view (*"That does look cool"*); the logo's BURSTS from within at the two dark moments (streak version, *"in the ballpark"*). 18 Dec: GOD RAYS DISCARDED and the streak bursts REMOVED (Carl); the gold's darkness on the arc and descent FIXED (the face mirrored the judging studio's black gap; the corners' route: a tilted copy of the studio blended in, `GOLD_TURN`; Carl: *"the logo dark face has been fixed"*); the resize fault ("Destroyed texture … used in a submit") FIXED in `hero-wet-floor.ts`. The CLOTH's exit (Carl corrected: not the logo) now a gentle, steady rise until out of shot (*"a lot better and smoother"*; its distance to be solved from the edit; D-101). Detail: `live-work/session-handoff.md` |
| The desk mark (`/about` §2 → §3) | The journey end to end, tied to the scroll, its light directed | D-088, R-033 – R-041 | A jump drops in dark; the runway's length and the lag are takes |
| `/about` §3, the films and the viewer | Boxes 2 × 2, the viewer, the same logo falling in | D-088, R-086, R-087 | `structural-note-viewer-on-about-21-october.md` to amend (Builder) |
| The button family (`Who we are` teal, `Start a conversation` gold, `Next step` platinum blue) | All three APPROVED on their pages, all carrying the studio HDRI (the logo standard); the cards' warmth on `Next step` | D-088, R-042 – R-060, R-069, R-070 | `Next step`'s traveller dark (`?traveller=1`), to be repositioned |
| Home §2 / §3 copy and the ornate corners | Rewritten as us; corners on the page, lit, compiling without blocking | D-099, D-100, R-080 – R-085 | — |
| `/start` | **Closed out** — the corridor's colour, the heading's travel, the half-speed recession; the space images; the Q&A cards' glass tube and travelling light | D-023, D-051, R-061 – R-078 | **Send: after the hero, before mastering** (domain and mailbox first — Carl's steps) |
| The site's scale | Root zoom from one accessor above 1412 px; every canvas in layout px | D-097, R-063 – R-065 | — |

---

## Carried, open — Carl's

- The image scroll: §1's last lines pass over the opaque room; scroll-up fades it again; phones not
  looked at; `RoomPlate` has no `priority`.
- Flash cap at 3 (at the cap) ~87–88 s; continuous rendering while the text loops.
- RIM-DARK may be resolved by the take light — a deliberate look before it is closed (`open-defects.md`).
- The per-card text spots (`?textlight=1`, `card-extrude.tsx`) are in the code, off.
- `neon-bloom.tsx` re-arm; the films' hosting.
- **Flag only:** `components/about/about-card-glass.ts:491` says anisotropy "NEEDS A tangent ATTRIBUTE" —
  untrue on three r185 with UVs (proven on film 4). Protected; not edited.
- ✔ Film 4's tone mapping RULED (Carl, 29 Oct: *"i will take your recommendation"*): NEUTRAL, under D-106 (the showcase standard: the route per object; Neutral for materials under studio light).
- Accessibility, mobile and reduced motion are deferred to mastering (D-094).

---

## Standing — applies to all work

- **No target date** (Carl, 13 December 2026: *"Remove that target"*; it was 1 December 2026, before that 19 November; D-101). Order (Carl, 22 October): film 4 → the hero → edit the four films → Send → mastering.
  ⛔ **Changed (Carl, 29 October, verbatim):** *"Slight schedule change. We will edit the 3 films we have then all that is
  left to build is the Hero. That will take several sessions."* → **edit films 01, 02 and 04 NOW → the hero (several
  sessions; film 3 is its capture).** Then Send (Carl: *"Yes, after the hero we will connect the "send" button"*), then mastering.
- ⛔ **THE ORDER TO THE FINISH (Carl, 16 November 2026, session 3; D-101):** finish building the hero (`/proto/hero`; next the floor) → **camera direction, its own phase** (`/proto/hero` + `/proto/camera`, its order discussed step by step) → the hero on the site → edit film 3 → the four films on the site → the Send button → mastering (phones, tablets). *"We are on the home straight and the finish line is in sight."*
  ⛔ **Amended (Carl, 25 November 2026, session 2; D-101):** *"we will come back to the polish, the icing on the cake. The film editing is a big job and the storyboarding is after that."* → **film 3's edit NOW → the storyboard (the camera direction) → the hero's polish** (our own marble, the showcase lights) → the hero on the site → … as above.
- **The hero's right-side space:** still empty; D-026's guard held until the hero was the chunk, and Carl opened it on 2 November. Nothing goes in it without his design.
- **Future work is not recorded here** — Carl keeps it outside the repository (D-038).
- **At site completion:** the workshop/template separation — full record
  `live-work/references/workshop-template-and-client-delivery.md`; summary in `archive/sprint-2.md`.
- ⚠ **Two review entries share the number R-028** (glass placement; the neon) — cite them by subject.
- **`verify/proven.json` is empty** — no harness pass is admissible (`open-defects.md`, D-064).

## Blockers

None. The four 18 September blockers (all resolved or withdrawn) are preserved in `archive/sprint-2.md`.

---

*Last updated: 2026-12-18 — the hero row: god rays discarded, the bursts removed, the resize fault fixed (D-101). Before that: 2026-12-17 — the hero row: the price, the drying shot static, shot 6 deleted, the cloth close-up (D-101). Before that: 2026-12-16 (session 2) — the hero row: the floor lit and reflecting (D-101). Before that: 2026-12-16 — the hero row: the arches given real depth, the new bay (D-101). Before that: 2026-12-15 — the hero row: the transition parked, the arches (D-101). Before that: 2026-12-14 (session 3) — the hero row: R-125 and R-126 noted. Before that: 2026-12-14 (session 1) — the hero row: the day's performance work, the Inspector and the order agreed (D-101). Before that: 2026-12-13 — the hero row: the framework page and the brainstorm (D-101). Before that: 2026-12-12 (session 2) — PRUNED again on Carl's word (*"Address the word count issue first"*): the four
longest workstream rows (film 4, the camera bench, the film edits, the hero) moved verbatim to `archive/sprint-3-detail.md`
and replaced by one summary each.*

*Previously: 2026-10-27 — the camera bench flown and re-mapped; camera tracks note v3; the client film APPROVED (D-105, R-095). Before that: 2026-10-26 (later) — film 4 APPROVED WHOLE (R-092 – R-094): viewport 2 the camera journey; the camera bench proposed (D-104). Before that: PRUNED on Carl's instruction: 7,407 words → one summary per workstream; the
narrative, the Completed table and the update footers moved verbatim to `archive/sprint-3-detail.md`. Next: Carl's — the camera bench's note is with him for the
Architect; the order on record (22 October) is film 4 → the hero → the films' edit → Send → mastering.*
