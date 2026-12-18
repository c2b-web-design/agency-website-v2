# Context Rules — the worked cases

⛔ **Moved here VERBATIM from `ai-system/context-rules.md` on 18 December 2026, on Carl's word** (*"fix the required reading"* → *"yes, proceed"*): the required reading measured 8,814 words against its 8,000 ceiling. **The rules are in `context-rules.md`**, each with a pointer here; **each section below is the whole section as it stood**, its rule and its worked cases. Read it when a rule seems arguable or you need the why. **Not required reading.** The same model as `claude-md-worked-cases.md` (26 October 2026).

---

### ⚠ Approved work is amendable — record the change where the approval lives
**Carl, 11 August 2026:** *"any file that is to do with approved work should be subject to amendments should new work on a particular element or section be recorded in said files."*

**When work lands on an element or section that an approved record describes, amend that record in the same chunk.** Not afterwards, not "when someone notices".

**This is distinct from supersession above.** A superseded decision was *replaced*. An **overtaken** decision still stands — but a fact it relied on, or a cost it weighed, has moved underneath it. Both need recording; only supersession had a rule.

**Where the amendment goes:**
- **A decision's reasoning is overtaken** → a **new** `decisions.md` entry that names what moved and why, plus a forward-pointer on the original. Do not silently edit the original's argument.
- **A code comment asserts something no longer true** → correct it *in place*, keep the original claim as history, and state what is still true. ⚠ **A reader reaches the comment before the governance file.**
- **A rejection is revisited** → say explicitly whether the amendment *reopens* the question or *decides* it. They are different, and only Carl decides.

⚠ **A DECISION IS NOT WRONG BECAUSE IT HAS BEEN OVERTAKEN, AND THE RECORD MUST SAY SO.** D-046 correctly declined the shared-canvas host on 9 August; two of its three grounds were then removed by unrelated work. **A cost/benefit judgement expires when either side moves.** Writing this up as "D-046 was mistaken" would be both false and corrosive — the next author would learn that records are attacked rather than updated. See **D-048**.

⚠ **SWEEP FOR EVERY COPY OF THE CLAIM, NOT JUST THE ONE IN FRONT OF YOU.** Stale assertions cluster: three comments asserting a removed viewport gate were corrected on 10 August, and the partial sweep left a **fourth** and then a **fifth** — the fifth *half* true, its true clause making the false one read as verified. `grep` the whole file for the claim.

⚠ **A STALE COMMENT IS AN INSTRUMENT.** It is what the next reader measures the code by, and it lies exactly as a bad harness lies — one misled a plan into asking the Architect to rule on a gate that no longer existed.

**What this rule does not license:** amending an approved record does not amend the approval. Changing what a file *says* about approved work is a Builder's job; changing the approved work itself needs Carl.

---

### ⚠⚠ AN INVARIANT THAT LIVES ONLY IN PROSE IS NOT ASSERTED — GATE IT OR EXPECT IT TO ROT

**Carl, 18 August 2026.** A comment that states an invariant records that it *was* true. It does
not detect the day it stops being true. **The distinction between a comment and a gate is who
finds out when the fact moves — a future reader, or the build.**

**The test:** *am I relying on a fact that nothing in code checks?* If yes, either assert it
(a measurement, a guard, a harness) or say plainly in the comment that it is unasserted.

⚠ **THE COST IS NOT THE STALE COMMENT — IT IS THE WORK BUILT ON IT.** A reader cannot tell a
verified invariant from a remembered one, because both are prose.

**Worked case, and the reason the rule is written now.** The Q5 button repair re-measures the
button's rect on every corridor step *even though the button does not move* —
**not because it moves, but because "it does not move" is a fact about today's CSS that nothing
in code asserts.** Re-measuring is cheap and makes the invariant self-checking rather than
remembered.

⚠⚠ **THIS IS THE GENERAL FORM OF THREE FAILURES ALREADY ON THE RECORD. All three were true when
written; none was asserted anywhere:**

| the prose | what it stopped being | how it was found |
|---|---|---|
| the **mark-name** collision — a mark named the canvas by a `[0]` read nothing guaranteed | ambiguous once a second canvas existed | chased backwards from a suspect figure, **four days after being found and worked around in one consumer** |
| the **`clip-path` / transform** comment | wrong property *and* wrong thread | only when an instrument built on it read green through a filmed freeze |
| the **58px passenger ride** premise | a fixed defect, not current behaviour | caught in plan review — **it had already been carried into a task brief as fact** |

**None of these was a coding error. Each was a true sentence that outlived its subject**, and each
cost days because the thing built on top inherited the claim without re-checking it.

⛔ **Do not "fix" this by deleting invariant comments.** The comment is the only place the *reason*
survives. Add the assertion, or add the words **"unasserted — verify before relying on this."**

#### ⚠⚠ THE RULE WAS WRITTEN AND THEN BROKEN TWICE THE SAME DAY — 18 August 2026

**Recording this is more useful than recording either fault.** Both happened within hours of the
rule above being added, by the author who added it.

**1. The `position: fixed` containing block.** The Q5 repair plan asserted:

> *"`fixed` resolves against the viewport, the same space `getBoundingClientRect()` reports in —
> **they agree by construction with no arithmetic**."*

⚠ **True only when no ancestor establishes a containing block.** Any ancestor with `transform`,
`filter`, `perspective`, `contain` or `will-change` makes `fixed` resolve against *that ancestor*.
The host was mounted inside the corridor subtree; its computed `left/top` read **654.7 / 616.8** —
correct — while it painted at **1080 / 879**. **The button rendered with no chrome and the mesh sat
in the lower-right corner.** ⛔ Caught by Carl looking at the screen, not by any instrument.

**2. "The corridor cannot advance past Q5."** Inferred from a walk harness returning zero hit
targets, reported as *"confirmed and pre-existing"*, and **turned into a design decision put to
Carl about deferring a verification.** The corridor advances fine; the harness queried DOM buttons
for hit targets that are bare divs firing on `pointerdown`. See
`live-work/instrument-defect-12-false-constraint-18-august.md`.

> ### ⛔ THE LESSON IS NOT "TRY HARDER TO REMEMBER THE RULE."
> Both faults were **stated in prose in the same document that relied on them** — one in the plan's
> own justification, one in the paragraph directly above the wrong conclusion. **Writing the
> invariant down is what failed.** The assertion is the fix: compare computed `left/top` against
> `getBoundingClientRect()` and fail loudly; make a zero-hit-target walk fail loudly rather than
> report a quiet zero.

---

### ⚠⚠ AN INSTRUMENT THAT NAMES A GLOBAL PROPERTY WHILE CHECKING A LOCAL ONE LIES BY IMPLICATION

**Worked case, 14 August 2026 — `verify/one-context.mjs`.** It is called *one-context*, it prints
**"✅ ONE CONTEXT"** and **"2/2 runs held ONE context across all five questions"**, and every word
of that is **true of the thing it checks**: the card host's canvas is created once, never lost,
same element at Q1.

⚠ **And the page was creating a NEW WebGL CONTEXT ON EVERY QUESTION STEP** — eight across a
five-question walk — because `NextStepMeshButton` sits inside the keyed phrase and is rebuilt each
time. **The harness never looked at any canvas but the host.** The shared-host restructure was
built, measured and shipped against that green verdict while a second canvas paid the exact cost
the restructure existed to remove.

**The defect is not a wrong answer. It is a true answer to a narrower question than its name
implies.** A reader — including its author — reads "one context" as a claim about the *page*.
Nothing in the output said otherwise, so nothing prompted anyone to check.

⚠ **THE RULE: every harness must declare what it does NOT watch, IN ITS OUTPUT — not only in its
header.** A scope caveat in a comment is read once, by whoever opens the file; the verdict is read
every run, by whoever is deciding something. **The place a limit has to appear is next to the
number it qualifies.**

    ⛔ VERDICT — 2/2 runs held ONE context across all five questions
    ✅ VERDICT — 2/2 runs: the CARD HOST held one context across all five questions.
                 ⚠ NOT WATCHED: every other canvas on the page (the warm-up, the
                   contact field, NextStepMeshButton). This is not a page-wide count.

**Applies to every instrument in `verify/`, not just this one.** Before trusting a green verdict,
ask what the harness would have to be watching for that verdict to mean what its name says — and
if the answer is "more than it watches", the output must say so.

⚠ **This is the same family as the harness rules already recorded** — sharing a constant with the
fix, keying on a property the design varies, never having gone red. **All four are ways an
instrument can be working perfectly and still mislead.**

---

### ⚠⚠ NO GATE ASSERTS SOURCE-FILE SANITY — a control character passed all four

**Worked case, 14 August 2026, commit `b17eac4`.** A literal **NUL byte (0x00)** was written into
`answer-card-canvas.tsx` in place of a space — `labels.join("\0")` instead of `labels.join(" ")`.
It was committed and pushed.

⚠ **IT PASSED EVERYTHING:**

    npx tsc --noEmit        clean
    npm run lint            1 problem (1 error, 0 warnings) — the known baseline, unchanged
    npm run build           compiled successfully
    the behavioural walk    00000 across all five arrivals — the CORRECT result

**And it passed because it worked.** NUL is a legal string separator, so the key computed
correctly and the feature behaved exactly as intended. **No gate in this project asserts that a
source file contains only sane characters**, and none of them noticed.

⚠ **WHAT ACTUALLY CAUGHT IT: `grep` refused to search the file.** Git and ripgrep classify a file
containing NUL as **binary**, so `Grep` returned *"binary file matches"* instead of results. The
defect surfaced as a **tool failing to work**, not as any check failing.

**The consequences, which are worse than the byte:**
- **`git diff` degrades to "Binary files differ"** — the file becomes unreviewable in every diff
  view, so a reviewer sees nothing at all rather than something wrong.
- **Search tools skip it silently.** Any later `grep` for a symbol in that file returns nothing,
  and "no matches" reads as "not present" — the exact inference that produces a wrong conclusion.

**The rule:** ⚠ **if a search tool reports a source file as binary, stop and find out why.** Do not
work around it by switching tools. That message is not noise about encodings; on a `.ts`/`.tsx`/
`.mjs` file it means the file contains something that does not belong in source.

⚠ **AND THE GENERAL LESSON, WHICH IS THE POINT OF RECORDING IT HERE: a green gate proves the thing
it tests, and nothing else.** Four gates agreed the file was fine. None of them was asked whether
the file was *well-formed*, because nobody had thought to ask. **The failure mode is not a gate
being wrong — it is a gate being absent and its absence looking identical to a pass.**

---

### ⚠⚠ A BRAINSTORM IS A SOURCE OF RECORD — AND AN IDEA CAN BE CHOSEN BY BEING EXPANDED ON

**Carl, 18 September 2026:** *"When im brainstorming at the start of a section things i mention,
albeit provisionally should be recorded. Its clear that some ideas were not."*

**What Carl raises at the start of a section is recorded, including what he does not pick — and
which is which is marked.** Provisional is a status, not a reason to omit.

⛔ **THE HARDER HALF: CARL DOES NOT ALWAYS SAY "I REJECT A AND B."** He raises three options and
then develops one. **The development IS the decision.** Carl: *"These were options, however when i
expanded on an idea i had settled on it should of been clear that the other 2 ideas had not been
chosen."*

**So record the unchosen ones as RAISED AND NOT CHOSEN.** ⚠ **Being dropped is not the same as
being recorded as dropped** — a reader finding the original sentence sees live options and no
indication that two are dead.

⚠⚠ **WORKED CASE — the neon timing, D-087.** Carl raised *"a loop, or mouse proximity, or add an
element of randomness"*, then expanded only on the loop, giving its mechanism, its musical frame
and its durations. ⛔ **Nothing anywhere said the other two were dead.** Mouse proximity survived
in one quoted sentence in a **gitignored** file and was never mentioned again. **A session planning
chunk 3 would have found three live options and asked Carl to decide something he decided on
11 September.**

⛔ **THE TEST: if a future reader could not tell which option is live, the record has failed** —
even though every word in it is true.

**THE FORM:** `live-work/templates/brainstorm-record.template.md` — every brainstorm is recorded through it, each field asked
every time, including **the MEDIUM (WebGL or WebGPU)**, decided from the scene's description by the questions in the form
(Carl, 5 November 2026: *"yes, add it"*; D-101).
