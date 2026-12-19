import { FLOW_OPENING, FLOW_TIMES, SUBTEXT_2D } from "./hero-direction";

/**
 * ⛔ THE OPENING's 2D, THE STILL AND THEIR INLINE SCRIPT — ONE SOURCE FOR THE BENCH AND THE SITE (19 December 2026, session 2;
 * `live-work/structural-note-hero-on-the-site-19-december.md`, Decision 2; Carl: *"Proceed and put it on the page."*).
 * MOVED VERBATIM from `hero-bench.tsx`: the constants, the markup and the script are the bench's as approved; only where the
 * layer and the still are PLACED differs by `variant` — the bench a whole fixed window, the site the page's FIRST WINDOW
 * (absolute, scrolling away with the page; the header over it). LIGHT BY DESIGN: it imports only `hero-direction.ts` (pure,
 * no three), so the page's server-rendered first paint carries no 3D code (Decision 7).
 */

/**
 * ⛔ THE FLOWING OPENING's 2D (26 November 2026; `hero-scene.ts`, `FLOW_OPENING`, its header, for Carl's words and the four
 * actions). The headline and subtext as HTML, the HOME PAGE's own markup (`app/page.tsx`'s hero: the guide below), in the
 * lit 3D face's colour (`FLOW_INK`, sampled from the scene's render at full light), OVER the canvas. An INLINE SCRIPT starts
 * them as the HTML is parsed — before any of the bench's script has loaded — so they are in the FIRST PAINT: (1) the
 * headline fades in over `headFadeS`; (3) ⛔ 9 December 2026: the subtext's two lines FADE IN TOGETHER as blocks over
 * `subFadeS` from `FLOW_TIMES.sub[0]` (one source with the scene; Carl: *"have the subtext fade in and not reveal"*).
 * ⚰️ Was: its letters each faded in (`letterGrowS`; was 0.12 s) as the old reveal's eased front passed them (`subLineS`). The scene's clock is handed the headline's animation time
 * at its first frame (`startOpeningAt`), so the 3D's growth and its subtext letters are timed against what the visitor has seen;
 * the HTML headline dissolves as the 3D headline starts growing back from under it, each HTML line once its 3D letters are
 * all in (each revealed ALREADY EXTRUDED, fading in with its 2D letter: 28 November 2026; `FLOW_OPENING` in the scene)
 * (`openingInfo.subDone`). Elements rendered by React, hidden, styled only by the script (`suppressHydrationWarning`: take 1
 * of the still showed hydration REMOVES nodes a script adds, `live-work/scripts/hero-opening-handover-probe-26-november.mjs`).
 * ⚠ The 2D registers with the 3D face only where the 3D text's layout was measured (Carl's window, 1896 x 946, at HOME —
 * the bench's camera starts there for this): the site needs the 3D laid out from the HTML (a structural note, not built).
 * ⚰️ B + C's opening still (`public/hero-bench/opening-poster.webp`) replaced the same day. `?open=a`: the old opening.
 * ⚠ OVERTAKEN 19 December 2026, session 2: "the site needs the 3D laid out from the HTML" — the site's canvas is the bench's
 * geometry (the page's first window, the header over it: the note's Decision 1), so the 2D registers there as on the bench.
 */
export const FLOW_INK = "#bed3ea";
/**
 * ⛔ THE 2D PUT ON THE 3D FACE (MEASURED, `live-work/scripts/hero-flow-registration-26-november.mjs`, at the REFERENCE window
 * 1896 x 946, HOME; the lit pixels of each line, 2D against 3D). Kerning OFF (above) made each block's misfit one
 * letter-spacing and one shift: the 3D's advances are 0.007 em tighter in BOTH blocks (headline lines 543/551 and 402/407
 * px; subtext 410/415 and 369/372); the headline's leading 1.088 (its second line 1 px low at 1.1). Every line then within
 * 1–2 px of its face; the colour exact.
 * ⛔ AT EVERY WINDOW (Carl, on his own window: *"alignment for text and subtext is way out."*): the camera's FOV is VERTICAL,
 * so the 3D's picture scales with the CANVAS's HEIGHT about its CENTRE, and does not reflow; the home page's markup did
 * (take 1: registered only at the reference window). Now the 2D is laid out ONCE, as measured at the reference (`FLOW_REF`:
 * the element boxes there, the shifts included, in CSS px at its root zoom 1.343; `scripts/hero-flow-ref-boxes-26-
 * november.mjs`), on a STAGE the reference canvas's size, centred on the canvas and scaled by the canvas's height
 * (`--flow-s`, set by the script and on resize). Fixed sizes, no breakpoints, explicit line breaks: nothing reflows.
 * ⚠ HOME only (the bench's camera starts there for this). The SITE still needs its own route (a structural note).
 * ⚠ OVERTAKEN 19 December 2026, session 2: the site's route is this one (the note's Decision 1).
 */
const FLOW_TRACK_EM = -0.007;
/** the reference's root zoom: the 2D is laid out AT IT at every window (`hero-flow-zoomed`), so its lines round to the same
 *  pixels as where it was registered — laid out at each window's own zoom (1.0–1.34), the subtext sat 2–4 px high */
export const FLOW_REF_ZOOM = 1.343;
const FLOW_REF = (() => {
  const z = FLOW_REF_ZOOM;
  // (+7.25 px in x: the reference's 2D was measured on a 1896-wide layer while its canvas had kept the site's scrollbar
  // gutter, 1881.5 wide — the two centres 7.25 px apart; MEASURED, `scripts/hero-flow-projection-probe-26-november.mjs`:
  // the camera's projection lands on the lit pixels, gutter or none. The stage is centred on the canvas, so the 2D's
  // reference x is taken against the canvas's centre)
  const dx = 7.25;
  return { w: 1896 / z, h: 946 / z, head: [(120.45 + dx) / z, 387.33 / z], sub: [(116.45 + dx) / z, 602.61 / z] } as const;
})();
/**
 * ⛔ EACH LINE NUDGED ONTO ITS FACE (Carl: *"the text moves slightly left"* — at the hand-over the 3D sat 1–3 px left of the
 * 2D). MEASURED per line, the 3D against the 2D, by correlating the strokes' LEFT and TOP edges (the 3D's sides grow right
 * and down, so they cannot bias them) at 1896 x 946, 1600 x 860 and 1280 x 720 (gutter kept), averaged and taken to the
 * reference's px (÷ the stage's scale): [x, y] in the reference's visual px, the stage scales them with the canvas
 */
const FLOW_LINE_NUDGE = { head1: [-1.1, 0.8], head2: [-2.3, 0.8], sub1: [-1.5, 1.6], sub2: [-0.8, 1.2] } as const;
const nudge = (n: readonly [number, number]) => `translate(${n[0] / FLOW_REF_ZOOM}px, ${n[1] / FLOW_REF_ZOOM}px)`;
/**
 * ⛔ THE HEADLINE's WEIGHT MATCHED TO THE 3D's INK (Carl: *"when the light comes into play it should grow in intensityy,
 * theres a sudden change"*). FILMED live (`Videos\C2B Films\03 The hero\2026-11-26_flow-opening_take1-long`): at the hand-over
 * the headline's brightness dropped ~11% in a frame. MEASURED: the same colour, the same place, but the 3D's glyphs THINNER —
 * 22,158 solid px against the browser's Geist Bold's 24,524 (the browser draws the weight heavier than the typeface's own
 * outline). Geist is variable: by `scripts/hero-flow-weight-26-november.mjs`, 620 → 22,035, 640 → 22,511: 625
 */
const FLOW_HEAD_WEIGHT = 625;
// (at 625 the letters are narrower: the lines 532/543 and 394/402 px against the 3D's, ~0.8 px a gap — +0.0102 em of tracking
// gives the width back; the left edges already matched)
const FLOW_HEAD_TRACK_EM = -0.025 + FLOW_TRACK_EM + 0.0102;
// ⛔ 10 December 2026: ONE SOURCE with the scene's beats (`FLOW_OPENING.textOutS`: the camera is free once the 2D headline is gone). Was 250 here
export const FLOW_FADE_OUT_MS = FLOW_OPENING.textOutS * 1000;
/** ⛔ the headline's 2D → 3D hand-over (10 December 2026, `animate`): from this 3D depth, over this long — a take */
// ⛔ TAKE 2, the same day (Carl: *"its still there"*): MEASURED at his window (1896 × 946 device px; `live-work/scripts/hero-2d-
// 3d-registration-10-december.mjs`, the 3D frozen): the 2D and 3D REGISTER (best shift 0, 0 px) but differ in SHADING — the
// 3D face's bevelled edges darker than the 2D's flat fill (the 2D's bright area +7.6% at weight 625; other weights worse:
// its tracking was fitted at 625). No 2D setting copies shading, so the change is spread across the growth with the
// extrusion's own change, not made a moment. ⚰️ Take 1: { depth: 0.6, ms: 500 }
export const HEAD_HANDOVER = { depth: 0.1, ms: 1400 } as const;
const FLOW_KEYFRAMES = "@keyframes heroFlowIn{from{opacity:0}to{opacity:1}}";
const FLOW_SUB = ["We show you what your website could be, ", "then we build you a site for sore eyes."] as const;
// ⛔ 9 December 2026: THE SUBTEXT FADES IN AS BLOCKS — every letter of both lines one fade, `subFadeS` from `FLOW_TIMES.sub[0]`
// (Carl: *"have the subtext fade in and not reveal"*; the camera holds HOME until the 2D is gone). ⚰️ THE REVEAL, below, as it
// was (16–29 November):
// the inverse of the scene's eased sine (`beat`): u = acos(1 − 2y) / π — a letter at share f of its line's ink is reached at u
// ⛔ EACH LETTER FADES OVER `letterGrowS` (0.5 s), the time its 3D letter (already extruded, since the same day) takes to fade in with it (28 November 2026; Carl:
// *"There appears to be a slight stall after the W on the word "We""*). ⚰️ Was 0.12 s: where the eased front moves slowly
// (each line's start and end) a letter finished before the next began, and the screen stood still — MEASURED
// (`live-work/scripts/hero-flow-letter-gaps-28-november.mjs`): W→e 277 ms, t→h 148 ms, two of 54 ms. From 0.4 s none
// ⛔ 10 December 2026 (`SUBTEXT_2D` false — the 2D subtext DROPPED, the 3D revealed up close; first hidden by `SUBTEXT_HIDDEN`): its fade-in left out of the script — its
// letters stay at their React opacity 0; the dissolve on `subDone` (below) then fades letters already at 0 (no effect)
/**
 * ⛔ THE ENVIRONMENT FIRST — THE STILL OF THE COLONNADE (19 December 2026; D-101, D-108). Carl: *"Having the arches pop in is
 * not c2b style. A fade will work better. The text was built first, the arches added later. They both contribute to the
 * scene. Establishing the environment first will work better."* … of the route (a still in the first paint): *"A. is the
 * best route. Theres no camera movement at this point. As lond as the picture to 3d environment is seamless, go for it."*
 * MEASURED first (`live-work/hero-price-and-stalls-19-december.md`, a screencast of a first visit): the 2D headline faded
 * in at 1.0–2.2 s, then the screen did not change for ~1.2 s (the scene's first compile), then the colonnade appeared AT
 * ONCE at ~3.4 s — on a first visit the scene cannot draw before ~2.5–3.4 s. THE ORDER NOW:
 * 1. THE STILL (`src`, rendered from the scene at HOME without its text: `live-work/scripts/hero-environment-still-19-
 *    december.mjs`) fades in from black over `inS` as soon as it is decoded (the inline script, before React). It is WIDE
 *    (`aspect`): under the camera's vertical field of view every narrower window is a centred crop at the same height, so
 *    one picture fits every window; placed on the canvas's own box (`flowScale`).
 * 2. THE HEADLINE fades in over it once the heavy GPU work is done (THE HOLD ON THE PICTURE, below; ⚰️ take 1: `inS` later,
 *    by its animation's delay — the scene's clock still subtracts any delay it carries).
 * 3. THE HAND-OVER: the canvas stays hidden while the still fades in (so the live scene never shows through it early); once
 *    the still is fully in, the colonnade's pictures are decoded (`hero.environmentReady`), a frame drawn with them is done
 *    on the GPU, and the 2D headline is fully opaque (the 3D text under it cannot show), the still fades OUT over `outS`
 *    onto the same picture, live.
 * 4. THE GROWTH (the letter extrusion) is HELD until the still is gone (`hero.holdOpening`): it never starts hidden.
 * If the still has not decoded within `waitMs` of the script, or fails, the opening runs as before (no still).
 * `?still=off` = without it (the A/B; and how the still itself is rendered). ⚠ The still is the bench's HOME: when the hero
 * goes on the site it is rendered again from the site's camera (as the 26 November still was to be).
 * ⚠ 19 December 2026, session 2: NOT re-rendered — the site's camera IS the bench's HOME, on the same box (the page's first
 * window): the note's Decision 1.
 */
// `inS` 1.0 → 2.0 (Carl, 19 December 2026, on the first take: *"the picture fade in can happen a bit slower, more gentle coming
// into view. then the 2d text can come in slightly later and the extrusion can happen when it does now. so there wont be
// such a gap."*): the headline starts as the picture completes (its delay = `inS`); the growth already waits for the
// hand-over, so it follows the headline closely
// ⛔ THE TEXT 1 s AFTER THE PICTURE, ITS FADE LONGER (Carl, 19 December 2026, given the times — first visit, dev: the
// picture in 4.73 s, the text 6.90 s, the extrusion 9.64 s): *"betwee, 4.73 and 6.90 thats a lot of dead space. Have the 2d
// text start at 1s after the picture but make the fade in longer. As long as something is happening on screen, thats
// engagement."* → the headline's delay = `inS` + `textAfterS` from the picture's start (the script; the scene's clock
// subtracts the delay), its fade 1.5 → 3.0 s (`FLOW_OPENING.headFadeS`). The heavy GPU work still starts once the picture is
// fully in (`stillFadedIn`): it runs in the 1 s and under the slower fade. ⚰️ The calm-screen hold of the same day (the
// headline waited for the first compile and calm frames, ≤ 3 s then ≤ 0.6 s): *"the gap is too long"*
export const ENV_STILL = { src: "/hero-bench/opening-environment.webp", inS: 2.0, outS: 0.6, waitMs: 1500, textAfterS: 1.0 } as const;

/**
 * THE SCRIPT, by variant. The BENCH's is the approved string unchanged (`?open=a`, `?still=off`, the remembered camera's
 * `away` test, the still FIXED to the window). The SITE's (19 December 2026, session 2): no flags and no remembered camera (a
 * visitor always opens at HOME), the still placed on the page's first window (ABSOLUTE, top 0, one window high: it scrolls
 * away with the page, as the canvas does). Everything else character for character the same.
 */
function flowScript(v: { flags: boolean; away: string; page: boolean }): string {
  const open = v.flags ? `var o=new URLSearchParams(location.search).get("open")||"";if(o==="a")return;` : "";
  const stillGate = v.flags ? `new URLSearchParams(location.search).get("still")!=="off"` : "true";
  // ⛔ THE SITE's STILL INSIDE THE PAGE's WIDTH (Carl, 19 December 2026, session 2: *"Ay the intro there is a scrollbar that is
  // there for a few seconds at the bottom of the viewport then disappears. Soes it need to be there?"*). MEASURED: placed as the
  // bench's (its height the window's, centred, `width: auto`), the WIDE still (2740 × 946) ran −429 to 2311 px on a 1896 page —
  // ABSOLUTE, it widened the page (scrollWidth 2311) and gave it a horizontal scrollbar until the hand-over removed it (the
  // bench's is FIXED, which never widens a page). Now the page's own width, the picture cropped inside it (`object-fit: cover`,
  // centred): for a picture wider than the window that is the SAME centred, full-height crop. The bench's string unchanged
  const stillBox = v.page
    ? "position:absolute;top:0;left:0;width:100%;height:calc(100*var(--vh));max-width:none;object-fit:cover"
    : "position:fixed;top:0;left:50%;height:100%;width:auto;max-width:none;transform:translateX(-50%)";
  return `(function(){${open}${v.away}var L=document.getElementById("hero-flow-2d");if(!L)return;L.style.display="block";var z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;var S=document.getElementById("hero-flow-stage");S.style.width=(1896/z)+"px";S.style.height=(946/z)+"px";S.style.setProperty("--flow-s",String(L.getBoundingClientRect().height/946));document.getElementById("hero-flow-zoomed").style.zoom=String(${FLOW_REF_ZOOM}/z);var h=document.getElementById("hero-flow-head");var go=function(d){h.style.animation="heroFlowIn ${FLOW_OPENING.headFadeS}s cubic-bezier(0.37,0,0.63,1) "+d+"s both";${!SUBTEXT_2D ? "" : `[1,2].forEach(function(n){var sp=document.getElementById("hero-flow-sub"+n).querySelectorAll("span");for(var i=0;i<sp.length;i++){sp[i].style.animation="heroFlowIn ${FLOW_OPENING.subFadeS}s linear "+(${FLOW_TIMES.sub[0]}+d)+"s both";}});`}};var E=null;if(${stillGate}){E=document.createElement("img");E.id="hero-env-still";E.alt="";E.setAttribute("aria-hidden","true");E.style.cssText="display:none;${stillBox};opacity:0;z-index:0;pointer-events:none;will-change:opacity";E.src="${ENV_STILL.src}";document.body.appendChild(E);}var went=false;var goOnce=function(d){if(went)return;went=true;go(d);};if(!E){goOnce(0);}else{var done=false;var start=function(ok){if(done)return;done=true;if(ok){E.style.display="block";E.style.animation="heroFlowIn ${ENV_STILL.inS}s cubic-bezier(0.37,0,0.63,1) 0s both";L.dataset.heroStill="1";goOnce(${ENV_STILL.inS + ENV_STILL.textAfterS});}else{E.remove();goOnce(0);}};var dec=function(){(E.decode?E.decode():Promise.resolve()).then(function(){start(true)},function(){start(true)})};if(E.complete&&E.naturalWidth)dec();else{E.addEventListener("load",dec);E.addEventListener("error",function(){start(false)});}setTimeout(function(){start(false)},${ENV_STILL.waitMs});}})();`;
}

/**
 * ⛔ WHEN THE 3D CANNOT DRAW — THE PAGE STILL READS (19 December 2026, session 2; the note's Decision 5). The site's words are
 * this layer's: if the renderer does not start or its device is lost, the headline is brought back to full and the subtext
 * (never shown in 2D since 10 December, `SUBTEXT_2D`) fades in, over the still or the page's black. Called by the site's
 * hero only; the bench shows its failure in `data-hero-error`.
 */
export function showOpening2D(): void {
  const L = document.getElementById("hero-flow-2d");
  if (!L) return;
  L.style.display = "block";
  const wrap = document.getElementById("hero-flow-headwrap");
  if (wrap) {
    wrap.style.transition = "opacity 1000ms linear";
    wrap.style.opacity = "1";
  }
  const h = document.getElementById("hero-flow-head");
  if (h && !h.getAnimations().length) h.style.animation = `heroFlowIn ${FLOW_OPENING.headFadeS}s cubic-bezier(0.37,0,0.63,1) 0s both`;
  for (const n of [1, 2]) {
    const line = document.getElementById(`hero-flow-sub${n}`);
    if (!line) continue;
    line.style.transition = "opacity 1000ms linear";
    line.style.opacity = "1";
    line.querySelectorAll("span").forEach((s) => {
      s.style.transition = `opacity ${FLOW_OPENING.subFadeS * 1000}ms linear`;
      s.style.opacity = "1";
    });
  }
}

/** ⛔ WITH JAVASCRIPT OFF (the note's Decision 5): the layer and every word shown, as the page always showed them */
const NO_SCRIPT_CSS = "#hero-flow-2d{display:block!important}#hero-flow-head,#hero-flow-head *,#hero-flow-sub1 span,#hero-flow-sub2 span{opacity:1!important}";

export default function HeroOpening({ variant, away = "" }: { variant: "bench" | "site"; away?: string }) {
  const site = variant === "site";
  return (
    <>
      {/* ⛔ THE STILL OF THE COLONNADE (`ENV_STILL`): fetched from the first byte; the <img> itself is made by the script, a
          child of <body> (React 19's hydration skips unexpected tags there; above the canvas, under the 2D's z-index 1) — not in
          JSX, so no lint suppression (`@next/next/no-img-element`) */}
      <link rel="preload" as="image" href={ENV_STILL.src} fetchPriority="high" />
      {/* ⛔ THE FLOWING OPENING's 2D (`FLOW_INK`'s header): the home page's hero markup, hidden; shown and started by the script
          as the HTML is parsed (not for `?open=a`; hydration leaves the script's styles: `suppressHydrationWarning`) */}
      <style>{FLOW_KEYFRAMES}</style>
      {/* (no kerning: the 3D text's typeface has none — `three`'s typeface JSON carries advances only — so a kerned 2D would
          drift from its face letter by letter; measured: line 1 9 px wider in 3D, line 2 2 px narrower) */}
      {/* ⛔ THE SITE (19 December 2026, session 2): the layer on the page's FIRST WINDOW (absolute in the page's `relative` root,
          top 0, one window high), not the whole fixed window — the same box as the canvas, so the stage scales by the same
          height and scrolls away with it */}
      <div id="hero-flow-2d" suppressHydrationWarning className={site ? "pointer-events-none absolute inset-x-0 top-0 h-[calc(100*var(--vh))] overflow-hidden" : "pointer-events-none fixed inset-0 overflow-hidden"} style={{ display: "none", zIndex: 1, color: FLOW_INK, fontKerning: "none", fontVariantLigatures: "none" }}>
        <div id="hero-flow-stage" suppressHydrationWarning style={{ position: "absolute", left: "50%", top: "50%", width: FLOW_REF.w, height: FLOW_REF.h, transform: "translate(-50%, -50%) scale(var(--flow-s, 1))", transformOrigin: "50% 50%" }}>
          <div id="hero-flow-zoomed" suppressHydrationWarning style={{ position: "absolute", inset: 0 }}>
          <div id="hero-flow-headwrap" suppressHydrationWarning style={{ position: "absolute", left: FLOW_REF.head[0], top: FLOW_REF.head[1] }}>
            <h1 id="hero-flow-head" suppressHydrationWarning style={{ margin: 0, opacity: 0, whiteSpace: "nowrap", fontSize: 60, fontWeight: FLOW_HEAD_WEIGHT, lineHeight: 1.088, letterSpacing: `${FLOW_HEAD_TRACK_EM}em` }}>
              <span style={{ display: "inline-block", transform: nudge(FLOW_LINE_NUDGE.head1) }}>Websites built</span>
              <br />
              <span style={{ display: "inline-block", transform: nudge(FLOW_LINE_NUDGE.head2) }}>to be seen.</span>
            </h1>
          </div>
          <p style={{ position: "absolute", left: FLOW_REF.sub[0], top: FLOW_REF.sub[1], margin: 0, whiteSpace: "nowrap", fontSize: 16, lineHeight: "26px", letterSpacing: `${FLOW_TRACK_EM}em` }}>
            {FLOW_SUB.map((line, k) => (
              <span key={k}>
                <span id={`hero-flow-sub${k + 1}`} suppressHydrationWarning style={{ display: "inline-block", transform: nudge(k === 0 ? FLOW_LINE_NUDGE.sub1 : FLOW_LINE_NUDGE.sub2) }}>
                  {[...line].map((c, i) => (
                    <span key={i} suppressHydrationWarning style={{ opacity: 0 }}>
                      {c}
                    </span>
                  ))}
                </span>
                {k === 0 && <br />}
              </span>
            ))}
          </p>
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: flowScript(site ? { flags: false, away: "", page: true } : { flags: true, away, page: false }) }} />
      {site && (
        <noscript>
          <style>{NO_SCRIPT_CSS}</style>
        </noscript>
      )}
    </>
  );
}
