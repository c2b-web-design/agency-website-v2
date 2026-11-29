# The Architect's review of the split-gate plan v1.1 (29 November 2026)

Reviews `plan-split-gate-29-november.md` v1.1. Routed by Carl (pasted, 29 November 2026).

## Verdict
All nine review points answered; R1–R3 correct against the code. One issue in the rulings section before Carl rules:
the two rulings are really one. Three smaller amendments. None changes the structure.

## Checked against the code and the record
- R1: the right shape. `floorHeat.update` resets the web's visibility every frame (`hero-floor.ts`:281), so restoring it
  after the fade's gather is safe.
- R2: `compute()` is the right place. The lean's hold is 2 s (`ARRIVAL.holdS`, :632); 0.5 s falls inside it.
- R7: "+1.65 s swap / +4.33 s touchdown, worst" matches the probe 2 record (D-101).
- R9: Carl's "last resort" remark on Option D is recorded (D-101).

## Before Carl rules
A. **Ruling 1 is Option D in a narrower form.** Guard 4 makes the opening's end wait for the load, which is what
   Option D asked about; Carl called holding the opening for the load a last resort (*"if other options do not work wer
   may have to try it"*). The plan's safe default is that move, applied to the opening's END rather than the logo's
   arrival, on slow devices only. That may make it acceptable, but put it to him as ONE question with the quote beside it.
B. **Carl can't rule on a look he hasn't seen.** The hold never happens on his PC. Recommend a temporary switch in a
   probe build (Carl's word) that delays `warmed` by a few seconds so he can see the held logo. The SwiftShader run is a
   test of guard 4 WORKING, not a worst-case bound: CPU shader compiling doesn't scale like a GPU driver's.

## Amendments
C. **The shadow warm-up has two synchronous gathers; R2 places only the first.** `warmShadow` awaits each caster in turn
   (:2625–2668): the plinth's gather runs when the logo's shadow compile finishes, at an uncontrolled time, possibly
   during take-off. Same as today, but the 5b row covers only the logo's gather. Record both gathers' frames.
D. **"With no hold, every frame is unchanged" is off by up to one frame.** `fadeHeld = opening.t − opening.fadeT` is
   `logoFadeS` plus the ending frame's overshoot; today the formula snaps to exactly `logoFadeS`. ≤0.7% of the spread,
   invisible, but the claim is wrong and the bench's frame-identity check could catch it. Fix: `fadeHeld = logoFadeS`
   unless the swap was actually held, or reword. Either way amend :2904 ("a pure function of the story's clock").
E. **R4's "that draw then builds synchronously, a stall" is unverified.** A pipeline still compiling is SKIPPED by r185's
   draw (:2529–2530); what three does with a REJECTED one (rebuild synchronously, or skip: the logo vanishes) is
   unchecked. Mark unverified; the failure path, not blocking.

## Recommendation
Amend A and C–E, then to Carl: one ruling (guard 4 as narrow Option D) plus his word on the forced-hold probe. Once he
approves, the plan is ready to build.
