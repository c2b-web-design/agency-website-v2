# The Architect's review of the split-gate plan v1.2 (29 November 2026)

Reviews `plan-split-gate-29-november.md` v1.2. Routed by Carl (pasted, 29 November 2026).

⚠ **OVERTAKEN by Carl's ruling the same day** (D-101, *"GUARD 4 (THE HOLD) DECLINED"*): *"If the logo is built then
waits for the jump its the same problem just shifted to the next action. If theres inaction on the page whats to stop a
user leaving?"* Guard 4 and the forced-hold probe are out. Fix 1 below supports the ruling: on the devices guard 4 covers,
the visitor would get a late logo AND then a hold.

## Verdict
The code plan is ready to build: A–E answered, the new `held` flag right. The ruling section needs three wording fixes;
one matters, because it is wrong about the devices the ruling covers.

## Checked
- [vD] `held`: the web's spread is continuous through a hold (`sinceFade` before the swap equals `fadeHeld + storyT` at
  its start); with no hold `fadeHeld` is exactly `logoFadeS`, every frame as today. Correct.
- [vA] Carl's quote is in D-101, 29 November, as quoted.
- [vC]/[vE]: stated as unplaced and unverified; the tool records both shadow gathers. Right handling.

## Fix before it goes to Carl
1. **"The logo, on time" is wrong for the devices guard 4 applies to.** Guard 4 engages only on GPUs ~2× slower at
   compiling, where the logo is already ~5 s late. The visitor sees a late logo, then a hold of ~1–2 s, not an on-time
   logo then a hold.
2. **Show Carl's condition is met** ("if other options do not work"), a line each: base late on every cold round; side by
   side withdrawn after probe 2; reorder alone late in 2 of 5 (probe 3); A′ held in reserve, unbuilt, with its own
   visible-swap risk.
3. **"The probe-1 failure (−2.2 s at the swap) was this" overstates it.** Probe 1 measured a negative margin; the vanish
   was inferred, never seen; and it was the one-after-the-other split, headless. Wording: "the failure probe 1's margins
   predict."

## Suggestion for the forced-hold probe
Two delays, ~2 s (the estimate for a GPU ~2× slower) and ~5 s (a much slower device). A delay on `warmed` only shows the
held look honestly (the opaque is built: the fade material at opacity 1); it won't show frame drops from compiles still
running, but the question is the look.

## Recommendation
Fixes 1–3 (wording), then to Carl: his word on the forced-hold probe, then the ruling on guard 4. If he approves, nothing
further; it can be built.
