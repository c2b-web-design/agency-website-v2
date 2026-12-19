# Structural note: the hero on the home page (19 December 2026, session 2)

**For:** Carl, to route to the Architect (or to rule alone if his Phase 5 override extends to this chunk: his call).
**Status:** PROPOSED. Nothing built. **Asked for:** the handoff's NEXT 1 (Carl: *"Yes, and proceed. Btw, try not to
destroy it, lol"*).
**Read for it:** `components/hero/hero-bench.tsx` whole; `app/page.tsx`; `components/layout/site-header.tsx`;
`app/layout.tsx`; `lib/canvas-on-screen.ts`; D-101 (23 November: the loop, the freeze, the navigation rulings);
`structural-note-hero-bench-11-november.md` (lines 89, 113: "not on the site is a fact of the imports, not a switch";
"the site's hero will need its OWN copy, or a shared module, decided then").

## Why this is structural (CLAUDE.md 5a)

The hero has only ever run as a whole-window instrument at `/proto/hero`. Putting it on `/` decides: where its canvas
lives in the page and what sits over it; whether the site and the bench share one copy of the stage or keep two; who
owns the story's clock when the hero is off screen (Carl ruled the behaviour on 23 November and marked it structural,
NOT BUILT); a WebGPU device joining the three WebGL canvases already on the page; and what replaces the page's own `h1`.

## What the record already settles

- **HOME is set in stone for the opening** (23 November): the page first reads as a standard hero.
- **The story loops and ends at HOME** (23 November). ⚠ **The loop is NOT BUILT**: today the story plays once. How the
  logo returns to red and leaning is still open. **Out of this chunk** unless Carl brings it in.
- **Scrolled away: the hero FREEZES**, nothing drawn AND the story's clock stopped, then resumes exactly where it stopped.
  **Navigated away:** unmounted; a return starts from the opening, at HOME. **Opened off screen:** it must still finish
  compiling (`/about`'s step-1 lesson). (23 November, Carl taking the Builder's advice.)
- **No bench chrome on the site** (11 November; 19 December measured it: the panel and meter cost the blobs ~15 fps).

## Decision 1: where the canvas sits

| | **A: the first window, header over it (recommended)** | B: the hero section only, below the header | C: a fixed stage behind the page (`/about`'s `RoomStage`) |
|---|---|---|---|
| Box | One window: `100 * var(--vh)` × the page's width, from the page's top | The window less the header (81 px) | The window, fixed; the sections scroll over it |
| HOME, the still, the 2D's registration | **Exactly the bench's.** The bench is a whole window, and its 3D text was placed from the home page's own markup under an 81 px header (its guide overlay carries an `h-[81px]` spacer). **The still needs no re-render.** | Scale by the canvas's height (they already do), so they still register. The framing shrinks to 91 % under a black band. Re-measure the seam | As A for the opening |
| The header | Over the night sky (the stars, the cornice's top at the edges). **Its `border-b` line would cross the sky: Carl's eye** | On the page's black, as today | Over the sky |
| Scrolling | The hero scrolls away with the page, like every section | Same | The running scene stays behind every section. Against the freeze ruling: it is never off screen |

**Why A:** it is the geometry every approval was given in. Carl, 1 September: *"The header should be included in the
height and width of the section."* The header + hero screen is one window today, and A fills exactly that window.

## Decision 2: one stage for the bench and the site, or two

| | **A: ONE STAGE, SHARED (recommended)** | B: the site's own copy | C: `HeroBench` with a "site" mode |
|---|---|---|---|
| What | The parts both need move out of `hero-bench.tsx` into one module (e.g. `hero-stage.ts`): the renderer and its start-up order, the resolution governor, the still and the 2D opening, the player (`direct`), the glow ramp and the trails, `frame`. The bench keeps its tools and plugs them in | A new site component re-implements the same parts | One component, a prop hides the tools |
| The bench | **Touched, by a MOVE**: no logic changed. Proven unchanged (below) | **Untouched** | Gains site branches |
| Afterwards | One source. Every take in mastering (the governor's numbers, the still's timing, the glow) is made once and is on both | **Two sources.** Every take must be made twice, and mastering tunes both. Drift is certain | Ships lil-gui, Stats, OrbitControls and the pad code to every visitor. **Rejected:** contradicts the bench note's "not on the site is a fact of the imports, not a switch" |

**Why A, and how it is kept from destroying the bench:** B is the safer choice today and A the safer one from mastering
on. The move is made so it can be checked. **Before:** the bench's frames at fixed story times, stepped
(`__heroBench.step`: HOME, the extrusion, shot 1's end, the rain close-up, the gold, the high view), plus the opening's
marks (`hero:StoryStart`, `hero:StillGone`). **After:** the same frames, compared pixel for pixel, and the marks within
run-to-run spread. The bench is not handed back until they match. ⚠ That is our own check, not an admissible harness
verdict (`verify/proven.json` is empty).

## Decision 3: the story's clock off screen, as ruled on 23 November

- One gate in the loop: canvas not on screen or tab hidden (`canvasOnScreen`, reused) → **the whole frame is skipped**:
  no scene step, no draw, no governor sample. On return, the timer's delta is dropped, so there is no 0.1 s jump. The
  render loop itself keeps ticking, which is cheap.
- ⚠ **The opening's 2D and the still run on the document's clock, not the scene's.** A visitor who scrolls away in the
  first ~6 s comes back to the headline fully in and the still still up. The hand-over waits on the scene's own state,
  so it resumes from there, coherently. **To be watched**, not assumed.
- **Opened below the hero** (`/#services`, `/#work` from `/about`'s or `/start`'s nav): the compile runs before the loop,
  so it finishes unseen; the loop idles until the hero is seen. **To be proven** off screen from the first frame.

## Decision 4: navigation away and back

- **Every link to `/` is a plain `<a>`** (`nav-links.ts`; no `next/link` into `/`), so every arrival is a full load and
  the opening's inline script runs. Carl's ruling holds with no new mechanism.
- ⚠ **The browser's Back button** can restore a page from the back/forward cache: the hero would come back frozen
  mid-story, against the ruling. Proposed: on `pageshow` with `persisted`, the page reloads (the story from the opening).
  Whether Chrome caches a WebGPU page at all is **unchecked**: tested, not assumed.
- ⚠ A client-side mount (a future `next/link` to `/`) would NOT run the script: the opening would play with no still
  and no 2D. Recorded as a hazard, not built for.

## Decision 5: what replaces the page's own text

The hero section's `h1` and `p` ("Websites built to be seen." / the subtext) go. The opening's 2D layer replaces them.
It is already in the server HTML, with the page's only `h1`. The 3D text is the visible text after the hand-over.
- The 2D `h1` stays in the page at opacity 0 after the hand-over: still read by screen readers and search engines. The
  2D subtext is never shown (`SUBTEXT_2D` false, 10 December), but its letters are in the HTML.
- ⚠ **WHEN THE 3D CANNOT DRAW** (no WebGPU and the WebGL2 fallback fails, or the renderer errors): today the headline
  stays in its 2D form, but **the subtext is never seen**. **With JavaScript off, neither shows** (the layer starts
  `display: none`). Today's page always shows both. **Proposed, small, in this chunk:** on a failure, the 2D subtext fades
  in; a `<noscript>` rule shows both. Otherwise mastering (D-094 defers accessibility, not a front door with no words).

## Decision 6: a WebGPU device beside three WebGL canvases

The home page already runs three WebGL contexts (react-three-fiber): the gold corners and the blue corners
(`corner-canvas.tsx`) and `Who we are` (`whoweare-button-scene.tsx`). The hero adds a WebGPU device. Nothing can be
shared across the two APIs.
- **A (recommended): leave them as they are; measure the opening with them on the page.** They mount at the page's
  load and compile while the hero's opening compiles (the first ~2.5–3.4 s).
- B: hold the three until the hero's first compile is done. **Couples them to the hero**, which is a new structure, so
  only if A's measurement shows the opening hurt.

## Decision 7: the heavy code off the critical path

`three/webgpu` and the hero's modules (`hero-scene.ts` alone 315 KB of source) would otherwise join `/`'s own bundle,
and the header's menu and the corners would wait for it. **Proposed:** a light server-rendered shell (the 2D layer, the
still's preload, the inline script, the canvas's box) and the stage loaded separately, client only (`next/dynamic`,
`ssr: false`). Next 16's docs to be read before it is written (`AGENTS.md`). The bench stays as it is: one page, nothing
else to hydrate.

## What the current hero section provides, and how each is kept (CLAUDE.md 5b)

| It provides | Kept by |
|---|---|
| The page's only `h1` | The 2D layer's `h1` (Decision 5) |
| Header + hero = exactly one window (`min-h-[calc(100*var(--vh)-81px)]`; the 81 px unasserted) | The section keeps its height in flow; the canvas is drawn behind header + section. `#services` starts where it does today |
| The text on the left (Carl, 1 September: *"vital for what i have planned for the hero"*) | This is that plan: the 2D is placed on the 3D, which is placed where the page's text was |
| `[&>div]:w-full` on the flex section | Kept if the section keeps `Container`; dropped with it otherwise (the comment says why) |
| The root `relative` div ("kept so nothing else moves") | It becomes the canvas's positioning ancestor: **it gains a job; its comment is amended** |
| The header painted over everything by DOM order | ⚠ The canvas, still and 2D are positioned; the header (`relative`, no z) and its mobile menu (`z-50`) **need an explicit stacking order** above them. Checked by eye at the menu |
| The page's `bg-neutral-950` (#0a0a0a) at the hero's foot | The canvas clears to `#050505`. ⚠ **An edge where the canvas meets `#services`' border**: looked at, not assumed |
| Page scrolling with the wheel, touch and keys over the hero | **No OrbitControls, no fly keys** (the bench's arrow keys `preventDefault`), **no pad polling** on the site |

## What this does NOT include (to mastering or Carl's)

The loop; phones, tablets and other GPUs; the 6.5 MB load now on `/`'s first visit; reduced motion; whether the canvas
keeps drawing a still picture after the story ends (to be measured, then Carl's); the header's border over the sky.

## Files

- **Protected, Carl to name:** `app/page.tsx` (permanently protected).
- **New, Carl to admit to the scope:** the shared stage (e.g. `components/hero/hero-stage.ts`), the site's hero
  (e.g. `components/hero/hero-site.tsx` + its shell).
- In scope already: `hero-bench.tsx`, `hero-scene.ts`, `live-work/`, the record files.
