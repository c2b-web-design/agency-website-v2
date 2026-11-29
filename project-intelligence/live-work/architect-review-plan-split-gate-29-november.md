# The Architect's review of the split-gate plan v1.0 (29 November 2026)

Reviews `plan-split-gate-29-november.md` v1.0. Routed by Carl (pasted, 29 November 2026). Checked against
`components/hero/hero-scene.ts` as committed (`707759a`).

## Verdict
The plan is sound and the route is right, but two things need fixing before it is built. Guard 4, as written, breaks
the floor web's spread at the swap. The shadow warm-up's new start point is only partly specified.

## Confirmed against the code
- `prefiltered` (§4): the warm-up only starts once `prefiltered` is true (:3226). A call inside `warmScene` can't run
  earlier.
- The depth mesh is a child of the logo (`logo.add(depth)`, :1766), so `compileAsync(logo, camera, scene)` reaches it.
- Replay: `resetOpening` never clears `warmed` (:2685–2700). Flags that persist pass a replay through every gate.

## Must fix
1. **Guard 4 snaps the floor web back at the swap.** Not in the 5b table, and caused by the hold itself.
   - :2907 measures time since the fade began: `opening.t − opening.fadeT` in the opening, `logoFadeS + storyT` after
     the swap.
   - The two meet only because today the swap always lands at exactly `fadeT + 1.2 s`.
   - While held, `opening.t` runs on and the web opens to the rim (`opened = 1` after 2.5 s). At the swap, the time since
     the fade drops back to 1.2 s, so `opened` falls to 0.48: the web jumps back to half and spreads out again.
   - Fix: carry the held time across the swap, e.g. `(opening.t at the swap − fadeT) + storyT`.
   - Add a 5b row: "the web's spread is continuous across the swap, by accident of when the swap falls."
2. **Item 5 doesn't say where `warmShadow` is started from.**
   - `opening.done` is set in three places: `stepFlow` (:2732), `stepOpening` (:2777) and the bench's `replayArrival`
     (:3173). `openingAgain` resets it.
   - `update()` has no renderer; `warmShadow` needs one. So it needs a run-once flag and a check in `compute()`:
     `warmed && opening.done && !shadowStarted`.
   - Without that, a replay runs it again, or the bench path never starts it and the marble's 1.3 s stall returns.
   - It also moves the pass's synchronous gather onto the swap frame: measure the swap frame and the three after it.

## Needs specifying
3. **The fade's own call (item 1):**
   - `compileAsync` gathers only visible objects. The logo is added hidden (`e561aed`); `floorHeat.mesh` is hidden until
     ready. Show both (visible, not culled) for the gather, then restore, as `warmScene`'s show list does (:2548–2554).
   - `floorHeat.mesh` is not under the logo: its own call; `fadeBuilt` from both promises (`Promise.all`).
   - Say whether it comes before or after `rain.warm(renderer)`, the synchronous first line (:2535). After, and the gate
     waits behind it.
   - The floor web in the fade's call is new against the probe and unmeasured: now on the critical path.
4. **Item 6 is today's behaviour with a new name** (:3230–3233, `.catch(console.warn).finally(() => warmed = true)`).
   Present it as "the Architect's flag accepted, made visible", not a fix. `warmFailed` records which build failed.
5. **The visible-differences list leaves out alpha-to-coverage** (review §5 asked by name). The fade:
   `alphaToCoverage = false`, transparent, no depth write (:1747–1749). The opaque: alpha-to-coverage at exactly opacity 1
   (:1730–1732). Probably indistinguishable at opacity 1: say so, marked unmeasured.

## Evidence labelling
6. **The headline result has §1's problem too.** In probe 3 splitov always ran second, so a shared driver cache would
   flatter its on-time result. Against it: in probe 2, base ran after the previous round's modes, with identical shaders,
   and was still late. Make that argument, or call "on time on Carl's PC" provisional until the rotated measurement
   after the build.
7. **The margins come from different probes and modes:** "+1.65 s swap" is splitov, probe 2; "+3.95 s touchdown" is
   reorder's worst, probe 3 (splitov's worst: +4.33 s probe 2, +4.98 s probe 3). Conservative is fine; label it.

## Smaller points
8. Guard 4 holds only the story's clock. The cloth follows the emission's clock (from the story): fine.
   `marble.update(delta)` (:2785) runs on the scene's clock: confirm nothing seen before the marble is timed against the
   story.
9. Carl's pending ruling on Option D should be named in the plan alongside guard 4's.

## Recommendation
Back to the Builder for v1.1 covering 1–3, with 4–7 as wording changes. Then ready for Carl's two rulings: guard 4's
slow-device hold, and Option D.
