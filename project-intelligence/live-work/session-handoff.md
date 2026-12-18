# Session Handoff — 18 December 2026 (Friday) → next session. THE GOLD's DARK FACE FIXED; THE CLOTH's EXIT SMOOTH; THE RESIZE FAULT FIXED; THE REQUIRED READING PRUNED

⛔ **READ THIS FIRST, THEN `project-intelligence/` AS NORMAL.** It replaces 17 December's (overwritten as this was written).
Delete it at the end of the session that reads it, once its replacement is written.

**The record:** D-101, every entry dated 18 December 2026 (the tail of `decisions.md`). Carl, at the end, of the two open
items: *"thats for the next session."*

## WHERE THINGS STAND

**Everything committed and pushed; `main` = `origin/main`.** Today's commits:
- `f844261` — the RESIZE FAULT fixed (`hero-wet-floor.ts` `fit`: the reflector's target sized and rebuilt before the
  frame; Carl's overlay twice, "Destroyed texture … used in a submit"; Carl after: *"No issues"*), and the STREAK BURSTS
  REMOVED (`hero-post.ts` back to `3f99b4c`).
- `a239874` — THE GOLD's DARK FACE on the arc and the descent FIXED: a tilted copy of the judging studio BLENDED into the
  gold's reflection (`hero-direction.ts` `GOLD_TURN`, `hero-scene.ts`; the bench folder "Gold's studio (dark moments)").
  The whole move now ≥ 73 brightness (was 32 at the worst). Carl: *"the logo dark face has been fixed"* (progress, not
  approval).
- `f5b905f`, `d2a36ff` — THE CLOTH's EXIT: a gentle ramp to a steady 120 cm/s, no acceleration; out of frame at +4.1 s
  after the landing, asleep at +6.25 s (600 cm, solved from the edit). Carl: *"That look a lot better and smoother."*
- `ce8a528`, `a783748` — THE REQUIRED READING PRUNED, 8,814 → 7,160 words: `context-rules.md`'s worked cases moved
  VERBATIM to `ai-system/context-rules-worked-cases.md`; the hero row of `current-sprint.md` moved VERBATIM to
  `archive/sprint-3-detail.md`; CLAUDE.md's two stale lines made true (unlocked on Carl's word, relocked, probed).

## NEXT (Carl's order)

1. **Price the gold fix** (D-108): its frame cost in the Inspector (`/proto/hero?inspector=1`) — one extra reflection
   lookup on the gold's pixels while the blend is above 0 — and **look at it with post-processing on** (every trace
   today ran with post off).
2. **The night sky's stars** — Carl's call. The 16 December decision was *"god rays … if not, the stars"*; god rays are now
   DISCARDED, so whether the stars follow is open.

## OPEN, CARL's

- The dev cache's 404 on `/proto` at the first start: it did NOT happen today (two starts). The fix stays Carl's choice.
- From 16 December, still as left: the bays' brightness, the ceiling ring's colour, the radial reveal's appropriateness.
- `Videos\hero-rain-to-high-17-december.mp4` (the OLD drying shot and shot 6): Carl's to keep or delete.
- The VS Code voice call: worked once at 12:59, then 12 further `voice_call` messages were logged as received with no
  response or error (extension 2.1.352). Carl may report it with `/feedback`; voice works for him in the desktop app and
  Chrome.

## CORRECTIONS / RULES THIS SESSION (in D-101 or memory)

- ⛔ **GOD RAYS DISCARDED** (Carl: *"discard the godrays"*); the camera-through-the-rays idea dead with them.
- ⛔ **IT WAS THE CLOTH, NOT THE LOGO** that flew off and disappeared after the landing (Carl corrected 17 December's
  record). Fixed by the steady exit above.
- ⛔ **NEXT.JS STAYS ON 16.2.5 UNTIL THE SITE IS FINISHED** (Carl); the overlay's "(stale)" badge is not an issue.
- ⛔ **CHECK `.claude/protected-files.json` BEFORE NAMING FILES FOR SCOPE.** The Builder asked to open four files as "outside
  the open scope"; CLAUDE.md is PERMANENTLY PROTECTED and the guard refused it. The ask has to say *permanently protected*,
  the reason and the risk — Carl then authorised it separately.
- **MEASURE, DON'T REASON, A REFLECTION's DIRECTION.** The gold's tilt was reasoned one way and recorded another way the day
  before; a held sweep of five tilts settled it, and showed the right tilt follows the camera. Take 1 (easing the ANGLE)
  made new dips through the middle angles; blending at a fixed angle did not.
- **The Strategist and the Designer live in the desktop app**; Carl brainstorms the business with them by voice. ⚠ The
  Builder said business planning is not recorded here — WRONG: the site-completion plan (the workshop, the storeroom, the
  governance review before the first clone) is in `live-work/references/workshop-template-and-client-delivery.md`. Carl:
  it is recorded here *"at this stage, it will be mobed to the Strategist."*

## STATE

- **The dev server is RUNNING** (restarted after Carl's VS Code reload). Stop it if Carl says so.
- **Uncommitted:** this handoff only (force-add it, `git add -f`).
- **Scope** (`chunk-scope.json`): the Phase 5 files open as before; the four governance files of the prune LOCKED again and
  probed (`_requiredReading18Dec`, `_claudeMdCount18Dec`).
- **Today's scripts** (`live-work/scripts/`): `hero-resize-fault-18-december.mjs` (HOME / "label" / "throughout" modes),
  `hero-gold-studio-tilt-18-december.mjs` (the sweep, or `track`), `hero-static-shot-exit-stills-18-december.mjs`,
  `hero-cloth-exit-in-frame-18-december.mjs`.
