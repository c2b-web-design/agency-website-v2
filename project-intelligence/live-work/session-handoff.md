# Session Handoff — 14 December 2026 (Monday), SESSION 2 → SESSION 3. THE TEXT's GLOW APPROVED; THE AFTERIMAGE NEXT

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces session 2's working handoff. Delete it at the end of
the session that reads it, once its replacement is written. Session 3 is the same day (Carl: a third session; compaction
was at 37%, his limit at 41%).

**The record:** D-101, the entries dated 14 December from "THE POST-PROCESSING FOUNDATION: THE STRUCTURAL NOTE APPROVED" to
"THE TEXT's GLOW APPROVED"; **R-125** (the glow, APPROVED); `live-work/structural-note-hero-post-foundation-14-december.md`
(APPROVED); `live-work/hero-post-probe-14-december.md` (the probe's measurements); `live-work/hero-shot-framework-13-december.md`
(shot 1's lines, house rule 17).
**Git:** pushed `7c5edd0` (the foundation), `eb6d0da` (the glow), `d2cecde` (shot 1's lines). Then R-125, the D-101
approval line and this handoff, committed and pushed at the session's end (Carl: *"commit and push"*).

## WHERE THINGS STAND

- **✔ THE TEXT's GLOW, APPROVED (R-125: *"text glow is approved"*; before it *"its good. its very subtle."*).** On
  `/proto/hero` by default. `hero-post.ts`: the scene drawn at the top level into a copy of three's own target; the text's
  mask as its own scene of STAND-INS (the 9 November ice × Fresnel edge), each following its line's own fade
  (`userData.glowFade` from `hero-scene.ts`) and testing the scene's DEPTH; our own UnrealBloom passes; the composite through
  three's output pass. Carl's ceiling `HERO_GLOW` 0.134 / 0.5 / 0.2; all three ramp from 0 below nearness
  `HERO_GLOW_RAMP_FROM` 0.741 to the ceiling at shot 1's end; **0 from the cut to Cam 2** (*"the blobs are our main
  character"*). Plain at 0 (HOME and the 2D hand-over untouched). Builds in the loop: the same 7 as plain. Shot 1's
  price ~+3 ms GPU a frame (headless), 0 elsewhere.
- **The bench:** `?post=off` (no foundation), `?post=shot1|always` (the probe's identity modes). The panel's "Glow" folder:
  the LIVE values, nearness, and a "ceiling" sub-folder (incl. "ramp starts at"). `__heroBench.draw` (the frame as drawn —
  a harness judging an effect must call it), `.step(dt)` (the loop's frame body: frame-accurate films), `.glow`, `.post`.
- **Films and stills** (local, not committed): `live-work/hero-glow-film-14-december/` — the stepped shot-1 films with the
  values burnt in, the on/off stills at Carl's dance pose. Scripts `live-work/scripts/hero-post-*`, `hero-glow-*` (committed).
- **Shot 1's framework lines WRITTEN (Carl's words):** PURPOSE headed *"Shot 1 literally draws them in. They go from a
  website voyeur to being pulled in."*; the text's lines to a vanishing point LEAD THE USER to the logo (as the Q&A, R-077),
  subtly (*"Many people dont like to be lead"*). **House rule 17, everywhere:** smooth movement between assets.

## NEXT (Carl's order: post-processing in the order of the scene)

1. **The afterimage bursts in the dance** (three's `AfterImageNode`, trails; 2–3 bursts of 0.5–1 s, each switched off by
   letting its trails DECAY — rule 16; D-101, 13 December). **Start from its framework, not the technique:** what the bursts
   are for in the dance (the blobs are the main character now), where they fall, MUST NOT. Then on the foundation: a
   history target; warmed like the glow's passes (own quads at the top level, NOT three's node: it draws nested — the
   `bloom()` lesson); masked to the blobs or the whole frame — Carl's. Priced with the Inspector (shot 3 has ~11 ms room).
2. Then the transition (cut 3, the lightest); the rays and the arches (where they fall: still Carl's).

## CORRECTIONS / RULES GIVEN THIS SESSION (all in D-101 or memory)

- **Ask before writing my reading into Carl's lines** — confirmed right (*"yout right for asking"*).
- **Leading the user, subtly; the resolution withheld** (Mozart's Lacrimosa); **a designed slow beat is tension** (Helm's
  Deep and the Ents) — memory `project_leading_the_user.md`.
- **Numbers in practice, not theory:** the framework lines were written only after the dials were moved.
- **Carl stopped two tool calls** this session (the "any mode" edit; a stills run) — on "stop", halt and report what may
  have been written.
- Threshold bites over ~0.1–0.25 only (the Fresnel source is mostly dim); Carl's W test sets it: the bevel's shading
  visible through the glow.

## OPEN (Carl's)

- Where the rays and the arches fall in scene order.
- `context-rules.md`'s size (4,448 words, the largest required read; raised 12 Dec, unanswered).
- From earlier: film 3's title; the films' hosting; Carl's big jobs; a Windows restart.

## STATE

- **The dev server is UP** (PID 6672, port 3000) — Carl: keep it up.
- **Scope** (`chunk-scope.json`): the Phase 5 four kept open (`hero-direction.ts`, `camera-bench.tsx`, `hero-scene.ts`,
  `hero-bench.tsx`), plus `hero-maps.worker.ts`, `hero-wet-floor.ts`, `hero-heat.ts`, `hero-rain.ts`, and `hero-post.ts`
  (`_heroPost14Dec`, open until Carl says lock and test). Any other file: name it and ask.
- tsc clean; lint at the baseline (1 error, 0 warnings).
