# Session Handoff — 13 December 2026 (Sunday). THE FRAMEWORK PAGE; A POST-PROCESSING AND BACKGROUND BRAINSTORM, ALL ON THE LIST

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 12 December session 2's handoff. Delete it at the
end of the session that reads it, once its replacement is written.

**The record:** D-101 in `decisions.md`, the entries dated 13 December (from "THE SHOT FRAMEWORK PAGE" to "THE ARCH TILE: GPT's
CHOSEN", plus "CARL: THE TARGET REMOVED" beside the 18 November target entry); `live-work/hero-shot-framework-13-december.md`.
⚠ **NOT COMMITTED** (Carl did not ask): `decisions.md`, `current-sprint.md`, this handoff (staged with `-f`), and
`.claude/settings.json` (three permission entries from Carl's "always allow" on today's browser prompts: the Chrome tab list,
threejs.org, threejs.dev — his grants, left as they are).

## ⛔ THE NEXT SESSION (14 December) — "plenty to develop" (Carl); nothing chosen to build yet

- Carl: *"weve got a lot through the brainstorming, plenty to develop."* Where to start is HIS. ⛔ Nothing on the list is
  authorised to build; the polish still restarts from the FRAMEWORK, not from a technique.
- **The framework page** (`live-work/hero-shot-framework-13-december.md`): Part 1, sixteen rules already ruled, each with Carl's
  words and source; Part 2, the seven shots with **PURPOSE / MUST SHOW / MUST NOT left BLANK for Carl**; "Not decided here",
  the list below.
- **THE LIST (raised, nothing built; each needs a structural note and a measured price before any build):**
  1. **The transition** (three's `TransitionNode`; dissolve or matte wipe) on ONE of the three light cuts. MEASURED: cut 3
     (shot 3 → shot 4, STORY 18.33) the lightest, ~44 fps while both angles draw (+6 ms); cut 1 38–39 fps; cut 2 32–33.
     Cuts 1 and 2 bracket the 2.7 s Cam 2 drop-in. Carl: *"we will not implement yet."* A second camera only for the overlap.
  2. **The text's glow brought into the hero** (the 9 November selective bloom, `components/showcase/hero-bloom.ts`, approved
     and built on the sketch bench, never carried into the hero): OFF at HOME; rises with the camera's nearness to the TEXT
     through shot 1's arc; Carl's method: *"when the arc is completed we dial it up to what we want, then work backwards"*;
     at shot 3's tint on the text, dialled down or off by eye.
  3. **Rays off one object, going BACKWARDS** (three's `radialBlur`, direction flipped, our own copy): one object through a
     mask; the vanishing point a point IN THE WORLD behind it (a screen-fixed centre would flatten). Purpose (Carl): *"our
     objects exists in a black 3d world, it would be a way to add depth"*. Object and moment: not chosen. Not in close-ups.
  4. **The afterimage** (three's `AfterImageNode`): 2–3 BURSTS of 0.5–1 s in the blob dance, never the whole dance; each
     switched off by letting its trails decay (rule 16). Whole-screen: the camera moves most of the dance (still in shot 3's
     holds ~2 s and Cam 2's 2.7 s). `damp` is per frame: set it from the frame time if built.
  5. **A background: THE ARCHES** — GPT's bay (`Videos\C2B Films\03 The hero\00 References\Golden Stone Archway in Shadow.png`,
     the tile x 103 → 920, CHOSEN over Nano Banana's) repeated round ONE curved strip at a real distance (a cyc / matte
     painting: real parallax; one mesh, one draw; the count free); the code sky and the emblem OUT; our floor fading to black
     before it (Carl saw the floor problem). ~220° across × ~25–30° up covers every shot as edited (computed). ⚠ It resolves
     the 26 October orbit ambiguity (*"the logo could be rotating"*) — flagged, Carl's to weigh.
  - **Depth of field:** NOT reopened; Carl's condition: *"if the scene had some real depth there could be a place for it"*.
- **The shared foundation (Builder's observation):** every item draws the scene to a picture at the TOP LEVEL (the 12 December
  lens lesson) and most need a MASK channel (glow, rays, maybe the afterimage). When Carl opens one, that foundation is the
  first structural note; each effect after it is small.
- **Offered, not chosen:** (a) stop the blobs' marching-cubes field once the blobs are in and the pool gone (MEASURED: it runs
  every frame to the story's end, ~4.3–5.5 ms CPU, drawing 0 triangles from STORY 20; does NOT lift the close-up on this PC);
  (b) a per-layer GPU measurement of the rain close-up (~21 fps headless, ~39 ms of ~46 ms a frame is GPU, not CPU);
  (c) three's **Inspector** on the bench (per-call GPU timings via timestamp queries — the blind spot of today's probes).

## THIS SESSION

1. A PC check at Carl's request (not the project): scam notifications from one site, blocked by Carl in Chrome; nothing
   downloaded or installed, no remote session, Defender clean.
2. **The target date REMOVED** (Carl: *"Remove that target"*): `current-sprint.md` Standing reads "No target date".
3. **The framework page** written; **two measurements** (`live-work/scripts/hero-frame-budget-13-december.mjs`,
   `hero-dissolve-cost-13-december.mjs`; headless, this PC; ⚠ neither watches GPU time per layer).
4. The brainstorm (the list above), from three's examples on threejs.dev (the code beside the running page — Carl's tip).
5. Music, for the films (Carl's and Funky Claude's, not this seat's): the four masters are 8:28 / 9:15 / **17:43** (the hero)
   / 8:35; the beds LOOP seamlessly; variations on a theme across the phases; NOT Mickey-Mousing (*"this is not the silent
   movie era"*). Gemini's music download read: MP3, 44.1 kHz, 192 kbps, −11.4 LUFS, true peak +0.3 dBTP.

## ⛔ CORRECTIONS / RULES GIVEN THIS SESSION

- **RULE 16 — NO EFFECT POPS ON OR OFF** (Carl: *"your turning off point is important and should be noted."*): an effect is
  brought in and taken out over time; a trail decays, a glow ramps, a transition has its length (framework Part 1; D-101).
- **ONE AUTHOR PER PROJECT** (Carl): this seat may READ `C:\Users\Carl Buckley\Music Production` (Funky Claude's) for context,
  never write there; FC and the Architect never write here. ⚠ BEHAVIOURAL: nothing in this seat's permissions blocks the path
  (found by listing it). FC has ONLY that folder, not this repo; CLI-only, read-only now; write access promised for the films'
  backing music.
- **The transition: the lightest, and only one of the three** (Carl).

## OPEN (Carl's)

- The framework's PURPOSE lines; which list item first, if any.
- `context-rules.md` remains the largest required read (4,448 words, mostly worked cases) — raised 12 Dec, unanswered.
- From earlier: the plinth's edge line; film 3's title (music → title → cards); the films' hosting; Carl's big jobs; a
  Windows restart.

## STATE

- **Scope** (`chunk-scope.json`) UNCHANGED: the Phase 5 four kept open (`hero-direction.ts`, `camera-bench.tsx`,
  `hero-scene.ts`, `hero-bench.tsx`) plus `hero-maps.worker.ts`, `hero-wet-floor.ts`, `hero-heat.ts`, `hero-rain.ts` (the last
  LOCKED by Carl's word). No code changed this session.
- The dev server STOPPED (the whole `next dev` tree, port 3000 free).
- Images: the arch and Gemini's bay copied into `00 References`; the tiled strips in the scratchpad (not kept).
