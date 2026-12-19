"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import Stats from "three/examples/jsm/libs/stats.module.js";
import { GUI } from "three/examples/jsm/libs/lil-gui.module.min.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import Container from "@/components/layout/container";
import { BTN, Edges, FEEL, readPad, rigAt, stepRig, type Intent, type Rig } from "@/components/showcase/camera-pad";
import { createHeroScene, FLOOR_Y, FLOW_OPENING, FLOW_TIMES, HERO_ENVIRONMENTS, HOME, SUBTEXT_2D, type HeroEnvironment } from "./hero-scene";
import { HERO_UNITS_PER_CM } from "./hero-frame";
// ⛔ 10 December 2026: THE DIRECTED EDIT, played (the player, below) — its ONE SOURCE
import { AFTERIMAGE, blobsArcAt, blobsHold1At, BLOBS_MOVE, blobsMovePoseAt, blobsPoseAt, BLOBS_SHOT, cam2Pose, HIGH_SHOT, highCutAfterLandS, highPoseAt, arcToHighPoseAt, dryPose, CLOTH_CLOSE, clothClosePose, EDIT, RAIN_MOVE, rainMovePoseAt, shot1Ease, shot1PoseAt, SHOT1, SOLID_SHOT, solidPoseAt, type Shot1Pose } from "./hero-direction";
import { RAIN_MAX_DROPS } from "./hero-rain";
import { createHeroPost, HERO_GLOW, HERO_GLOW_RAMP_FROM, HERO_TRAILS, trailTailS, type HeroPost } from "./hero-post";
import { LOGO_OUTLINE } from "@/components/about/logo-mark-outline";

/**
 * ⛔ THE HERO's BENCH — `/proto/hero` (11 November 2026, session 1; D-101; the structural note
 * `live-work/structural-note-hero-bench-11-november.md` v1.3). Carl: *"Can we moves the marching scene to a new bench with
 * a different scale. We will still need access to cameras as the end of the animation process."* … *"WebGPU"*.
 * STEP 1 of four (note, "The decision"): the scene (`hero-scene.ts`) under the bench's tools, and HOME. Step 2 the logo
 * at the lean and the scale; step 3 the three.js text, the volume, the blobs; step 4 the cameras.
 *
 * ⛔ THE BENCH's TOOLS, NEVER ON THE SITE (Carl: *"the controls would be good to have access to on the bench, for tweaking
 * and making it our own. It should not be on the site though along with the frame rate counter"*): the panel, the FPS
 * meter, the orbit controls, the home page's text over the canvas, the camera readout. They live HERE; the scene module
 * imports none of them.
 *
 * The bench owns: the renderer (WebGPU; a lost device stops the loop), the CLOCK (`Timer`, `connect(document)`, disposed
 * here), the loop (waits for the scene's `ready`), the orbit controls and their target, the panel, the meter, the overlay,
 * the readout, Copy, Home, the remembered camera. Unmount: the loop stops, the bench's parts go, the scene's, then the
 * renderer (the reference's order).
 *
 * ⛔ HOME (note v1.3, "HOME"): the camera is REMEMBERED in this browser (its own key; Carl, 27 October, of the camera bench:
 * *"It shouldnt move"*) and on load the remembered view BEATS `HOME`. The panel's Camera readout and COPY give Carl the
 * numbers to paste; the Builder writes them into `HOME` in code; the HOME BUTTON goes there (Home is checked through it).
 * ⚠ DEV: `window.__heroBench` (development only).
 */

/** the remembered camera — position, orbit target, lens; its OWN key (never the camera bench's) */
const CAMERA_KEY = "c2b-hero-bench-camera-v1";
type Pose = { position: [number, number, number]; target: [number, number, number]; fov: number };

function readPose(): Pose | null {
  try {
    const o = JSON.parse(window.localStorage.getItem(CAMERA_KEY) ?? "null") as Pose | null;
    const v3 = (a: unknown) => Array.isArray(a) && a.length === 3 && a.every((n) => Number.isFinite(n));
    return o && v3(o.position) && v3(o.target) && Number.isFinite(o.fov) ? o : null;
  } catch {
    return null; // unreadable storage: Home
  }
}
/**
 * ⛔ THE PANEL's FOLDERS RELOAD AS CARL LEFT THEM (Carl, 16 December 2026: *"i have closed several sections in the Control
 * Panel. When it Reloads it opens them again. It takes a while for me to scroll to find the dial i want. Have it so that what
 * is open now reloads."*). Each folder's open/closed state in this browser, keyed by its PATH of titles ("Cloth / material");
 * a folder never toggled keeps its default (open). Saved on every title click or key (lil-gui 0.17 has no open/close event:
 * one listener on the panel, after the title's own, reads every folder). ⚠ A renamed folder is a new key: it opens once.
 */
const FOLDERS_KEY = "c2b-hero-bench-folders-v1";
const folderPath = (g: GUI): string => (g.parent ? `${folderPath(g.parent)} / ${g._title}` : "");
function restoreFolders(gui: GUI) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(FOLDERS_KEY) ?? "{}") as Record<string, boolean>;
    for (const g of gui.foldersRecursive()) {
      const closed = saved[folderPath(g)];
      if (closed === true) g.close();
      else if (closed === false) g.open();
    }
  } catch {
    // unreadable storage: the defaults
  }
}
/**
 * ⛔ NEW DIALS OPEN THEIR FOLDER — ONCE (Carl, 16 December 2026, session 2: *"Before i reload and if youve included new dials,
 * open the section they are in."*). A folder listed here, with a tag this browser has not yet seen, opens on the next load
 * (its parents and the panel with it) and scrolls its first new dial into view; the tag is then remembered, and Carl's own
 * open/closed state (above) rules again. ⛔ WHEN DIALS ARE ADDED: list the folder's path (as `folderPath` gives it) with a NEW
 * tag and the first new dial's name.
 */
const NEW_DIALS: Record<string, { tag: string; first: string }> = {
  " / Marble (spotlight example)": { tag: "16-dec-s2-plinth-edge", first: "plinth: edge softness (its coat's roughness)" },
  " / Gold's studio (dark moments)": { tag: "18-dec-gold-studio", first: "tilt (°)" },
};
const NEW_DIALS_KEY = "c2b-hero-bench-new-dials-v1";
function openNewDials(gui: GUI) {
  try {
    const seen = JSON.parse(window.localStorage.getItem(NEW_DIALS_KEY) ?? "{}") as Record<string, string>;
    for (const g of gui.foldersRecursive()) {
      const path = folderPath(g);
      const entry = NEW_DIALS[path];
      if (!entry || seen[path] === entry.tag) continue;
      for (let q: GUI | undefined = g; q; q = q.parent) q.open();
      seen[path] = entry.tag;
      const first = g.controllers.find((c) => c._name === entry.first);
      if (first) requestAnimationFrame(() => first.domElement.scrollIntoView({ block: "center" }));
    }
    window.localStorage.setItem(NEW_DIALS_KEY, JSON.stringify(seen));
    saveFolders(gui);
  } catch {
    // unreadable storage: the folders as remembered
  }
}
function saveFolders(gui: GUI) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(FOLDERS_KEY) ?? "{}") as Record<string, boolean>;
    for (const g of gui.foldersRecursive()) saved[folderPath(g)] = g._closed;
    window.localStorage.setItem(FOLDERS_KEY, JSON.stringify(saved));
  } catch {
    // a per-viewer convenience: a failed write is said nowhere
  }
}

function writePose(p: Pose) {
  try {
    window.localStorage.setItem(CAMERA_KEY, JSON.stringify(p));
  } catch {
    // a per-viewer convenience: a failed write is said nowhere
  }
}
/** ⛔ THE HERO RELOADS WHERE CARL LEFT IT (10 December 2026; Carl: *"i need to reload and to fine tune the postion, not to go
 *  back Home every reload"*; D-101) — his 27 October rule for the benches restored: the remembered view BEATS `HOME`, the
 *  flowing opening included. AWAY from HOME (any position or target coordinate more than `AWAY_TOL` scene units off, or
 *  another lens) the flowing opening starts THERE WITHOUT ITS 2D LAYER (it registers with the 3D at HOME only): the 3D
 *  headline grows alone. HOME (the button, or the pad's View) is remembered too, so the opening is seen from HOME again by
 *  pressing it and reloading. ONE rule, twice: `awayFromHome` (the scene) and `AWAY_JS` (the same test as text, for
 *  `FLOW_SCRIPT`, which runs as the HTML is parsed, before React) */
const AWAY_TOL = 1;
function awayFromHome(p: Pose | null): boolean {
  if (!p) return false;
  const off = (a: readonly number[], b: readonly number[]) => a.some((v, i) => Math.abs(v - b[i]) > AWAY_TOL);
  return off(p.position, HOME.position) || off(p.target, HOME.target) || Math.abs(p.fov - HOME.fov) > 0.01;
}
const AWAY_JS = `try{var P=JSON.parse(localStorage.getItem(${JSON.stringify(CAMERA_KEY)})||"null"),H=${JSON.stringify(HOME)},F=function(a,b){for(var i=0;i<3;i++)if(Math.abs(a[i]-b[i])>${AWAY_TOL})return true;return false;};if(P&&P.position&&P.target&&(F(P.position,H.position)||F(P.target,H.target)||Math.abs(P.fov-H.fov)>0.01))return;}catch(e){}`;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** ⛔ ONE RULER ON BOTH PAGES (Carl, 9 December 2026: *"why are the numbers different. i know how high from the ground the
 *  camera is. 2 different numbers are telling me the same thing"*). The Camera panel reads in the CAMERA BENCH's ruler —
 *  metres, x from the centre line · y above the floor · z out from the origin — and the TURN / TILT the bench's rig holds
 *  (degrees, YXZ: turn + = left, tilt + = up), so the two pages' numbers match by eye. The scale is `hero-frame.ts`'s, the
 *  one the bench converts by. Copy still gives the scene's raw units (and the bench reading beside them). */
/** metres, two decimals, a plain hyphen for minus (the 26 October bench harness parses it), never "-0.00" — ⚠ THE SAME FORMAT as the camera bench's HUD (`signedM`) */
const metres = (units: number) => {
  const v = Math.round((units / HERO_UNITS_PER_CM / 100) * 100) / 100;
  return `${v < 0 ? "-" : ""}${Math.abs(v).toFixed(2)}`;
};
// ⚠ THE SAME FORMAT as the camera bench's HUD (`camera-bench.tsx`'s `signedDeg`): change both together
const signedDeg = (d: number) => {
  const v = Math.round((((((d + 180) % 360) + 360) % 360) - 180) * 10) / 10;
  return `${v < 0 ? "-" : "+"}${Math.abs(v).toFixed(1)}°`;
};
/** the camera's turn and tilt (degrees) from where it faces */
const aimOf = (camera: THREE.Camera) => {
  const d = camera.getWorldDirection(new THREE.Vector3());
  return { turn: THREE.MathUtils.radToDeg(Math.atan2(-d.x, -d.z)), tilt: THREE.MathUtils.radToDeg(Math.atan2(d.y, Math.hypot(d.x, d.z))) };
};
const benchReading = (p: THREE.Vector3) => `${metres(p.x)} · ${metres(p.y - FLOOR_Y)} · ${metres(p.z)} m`;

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
 */
const FLOW_INK = "#bed3ea";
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
 */
const FLOW_TRACK_EM = -0.007;
/** the reference's root zoom: the 2D is laid out AT IT at every window (`hero-flow-zoomed`), so its lines round to the same
 *  pixels as where it was registered — laid out at each window's own zoom (1.0–1.34), the subtext sat 2–4 px high */
const FLOW_REF_ZOOM = 1.343;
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
const FLOW_FADE_OUT_MS = FLOW_OPENING.textOutS * 1000;
/** ⛔ the headline's 2D → 3D hand-over (10 December 2026, `animate`): from this 3D depth, over this long — a take */
// ⛔ TAKE 2, the same day (Carl: *"its still there"*): MEASURED at his window (1896 × 946 device px; `live-work/scripts/hero-2d-
// 3d-registration-10-december.mjs`, the 3D frozen): the 2D and 3D REGISTER (best shift 0, 0 px) but differ in SHADING — the
// 3D face's bevelled edges darker than the 2D's flat fill (the 2D's bright area +7.6% at weight 625; other weights worse:
// its tracking was fitted at 625). No 2D setting copies shading, so the change is spread across the growth with the
// extrusion's own change, not made a moment. ⚰️ Take 1: { depth: 0.6, ms: 500 }
const HEAD_HANDOVER = { depth: 0.1, ms: 1400 } as const;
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
const ENV_STILL = { src: "/hero-bench/opening-environment.webp", inS: 2.0, outS: 0.6, waitMs: 1500, textAfterS: 1.0 } as const;
const FLOW_SCRIPT = `(function(){var o=new URLSearchParams(location.search).get("open")||"";if(o==="a")return;${AWAY_JS}var L=document.getElementById("hero-flow-2d");if(!L)return;L.style.display="block";var z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;var S=document.getElementById("hero-flow-stage");S.style.width=(1896/z)+"px";S.style.height=(946/z)+"px";S.style.setProperty("--flow-s",String(L.getBoundingClientRect().height/946));document.getElementById("hero-flow-zoomed").style.zoom=String(${FLOW_REF_ZOOM}/z);var h=document.getElementById("hero-flow-head");var go=function(d){h.style.animation="heroFlowIn ${FLOW_OPENING.headFadeS}s cubic-bezier(0.37,0,0.63,1) "+d+"s both";${!SUBTEXT_2D ? "" : `[1,2].forEach(function(n){var sp=document.getElementById("hero-flow-sub"+n).querySelectorAll("span");for(var i=0;i<sp.length;i++){sp[i].style.animation="heroFlowIn ${FLOW_OPENING.subFadeS}s linear "+(${FLOW_TIMES.sub[0]}+d)+"s both";}});`}};var E=null;if(new URLSearchParams(location.search).get("still")!=="off"){E=document.createElement("img");E.id="hero-env-still";E.alt="";E.setAttribute("aria-hidden","true");E.style.cssText="display:none;position:fixed;top:0;left:50%;height:100%;width:auto;max-width:none;transform:translateX(-50%);opacity:0;z-index:0;pointer-events:none;will-change:opacity";E.src="${ENV_STILL.src}";document.body.appendChild(E);}var went=false;var goOnce=function(d){if(went)return;went=true;go(d);};if(!E){goOnce(0);}else{var done=false;var start=function(ok){if(done)return;done=true;if(ok){E.style.display="block";E.style.animation="heroFlowIn ${ENV_STILL.inS}s cubic-bezier(0.37,0,0.63,1) 0s both";L.dataset.heroStill="1";goOnce(${ENV_STILL.inS + ENV_STILL.textAfterS});}else{E.remove();goOnce(0);}};var dec=function(){(E.decode?E.decode():Promise.resolve()).then(function(){start(true)},function(){start(true)})};if(E.complete&&E.naturalWidth)dec();else{E.addEventListener("load",dec);E.addEventListener("error",function(){start(false)});}setTimeout(function(){start(false)},${ENV_STILL.waitMs});}})();`;

export default function HeroBench() {
  const box = useRef<HTMLDivElement>(null);
  const homeText = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const container: HTMLDivElement = host;
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const size = () => ({ w: container.clientWidth, h: container.clientHeight });
    let live = true;
    let gui: GUI | null = null;
    let stats: Stats | null = null;
    // ⛔ THE VISITOR VIEW, `?visitor=1` (19 December 2026; D-108; Carl: *"i will take your recommendations"*): no panel, no Stats
    // meter, no read-outs. MEASURED (`live-work/hero-price-and-stalls-19-december.md`): the meter and the panel's `.listen()`
    // read-outs lay the page out every frame (~250 ms a second of layout and paint in a production trace) — the blobs at
    // ~40–45 fps with them, 60 without. A visitor carries neither: this is the bench as the site's hero will run
    const visitor = new URLSearchParams(window.location.search).get("visitor") === "1";
    let controls: OrbitControls | null = null;
    let renderer: WebGPURenderer | null = null;
    let backend = "starting";

    const timer = new THREE.Timer();
    timer.connect(document);

    const { w, h } = size();
    // ⛔ THE OPENING (`FLOW_INK`'s header): the flowing opening, or the old A by `?open=a`
    const optA = new URLSearchParams(window.location.search).get("open") === "a";
    const flowing = !optA;
    const hero = createHeroScene(w / h, { opening: optA ? "a" : "flow" });
    const { scene, camera, settings } = hero;

    // ⛔ THE POST-PROCESSING FOUNDATION (`hero-post.ts`; 14 December 2026, session 2; the structural note APPROVED, D-101):
    // SWITCHED — the plain draw as before, the foundation only in an effect's window. STEP 1, THE PROBE (strength 0, nothing
    // meant to change): OFF unless asked — `?post=shot1` (shot 1's window: the opening's move to the cut to Cam 2) or
    // `?post=always` (every frame: the identity checks at any moment). Built once the renderer exists.
    // ⛔ `?post=glow` (14 December 2026; Carl: *"position the camera next to the text in the approx shot position. Then move
    // the dial"*): the foundation draws whenever either of the Glow folder's two line dials is above 0 — plain at 0
    // ⛔ 14 December 2026 (Carl: *"bake in those values. Start from home = 0 and implement the fix"*): the GLOW is the
    // default — `on` (or `glow`): the text's bloom ramped by nearness (below). `?post=off`: no foundation at all.
    // `?post=shot1` | `?post=always`: the PROBE's modes (strength 0: the identity checks)
    const postMode = new URLSearchParams(window.location.search).get("post") ?? "on";
    const glowMode = postMode === "on" || postMode === "glow";
    // ⛔ THE GLOW's RAMP BY NEARNESS (Carl, 14 December 2026: *"From Home there is just the text. we arc around to it and the
    // closer we get the more bloom, to the set value. While we are next to it, the subtext reveals with its slight bloom."*):
    // the camera's distance to the text's centre, 0 at HOME's distance, 1 at shot 1's END distance (`SHOT1`), clamped —
    // the strength drawn = Carl's ceiling × it, never above. At 0 the frame is drawn PLAIN (HOME and its 2D hand-over untouched)
    const glowCeiling = { ...HERO_GLOW, rampFrom: HERO_GLOW_RAMP_FROM };
    // ⛔ ALL THREE RAMP (Carl, 14 December 2026: *"If the dials are all at 0 when at Home, meaning no effect as you get near
    // those values should gradually go up. That is more bloom the closer you get."*): threshold, strength and radius each =
    // its ceiling × nearness; the panel shows these LIVE values
    const glowNow = { nearness: 0, threshold: 0, strength: 0, radius: 0 };
    let glowRange: { centre: THREE.Vector3; home: number; end: number } | null = null;
    const nearness = () => {
      if (!glowRange) {
        if (!hero.text) return 0;
        const centre = new THREE.Box3().setFromObject(hero.text).getCenter(new THREE.Vector3());
        const e = shot1PoseAt(1);
        const k = HERO_UNITS_PER_CM;
        const end = new THREE.Vector3(e.x * k, e.y * k + FLOOR_Y, e.z * k).distanceTo(centre);
        const home = new THREE.Vector3(...HOME.position).distanceTo(centre);
        glowRange = { centre, home, end };
      }
      const d = camera.position.distanceTo(glowRange.centre);
      const f = Math.max(0, Math.min(1, (glowRange.home - d) / (glowRange.home - glowRange.end)));
      // ⛔ SNAPPED TO 0 BELOW 0.001 (14 December 2026, measured: at HOME the camera's float distance gave 0.0002, so the
      // foundation drew HOME instead of the plain path)
      return f < 0.001 ? 0 : f;
    };
    let post: HeroPost | null = null;
    const postWindow = () => {
      if (postMode === "always") return true;
      // the glow: the foundation draws whenever the ramp gives it any strength (plain at 0 — HOME). Supersedes the 14 December
      // "a dial above 0 opens it in any mode" (the dials and the ramp now live in this one mode)
      if (glowMode) return !!post && post.strength.value > 0;
      if (postMode !== "shot1") return false;
      const d = hero.direction;
      if (!d.storyStarted) return d.moveAt >= 0 && d.openingT >= d.moveAt;
      return d.storyT < d.liftoffS - EDIT.cam2InBeforeLiftoffS;
    };
    // ⛔ THE AFTERIMAGE's BURSTS (`hero-direction.ts` `AFTERIMAGE`; 14 December 2026, session 3; D-101): decided each frame from
    // the story's live clock and the scene's own merges. `lay` while a burst is on; the foundation stays on after it until the
    // longest trail has decayed (`trailTailS`: Carl, *"What ever trails are there would complete"*), then plain again.
    // `?trails=off`: none (the A/B). Only in the default mode (with the glow), not the probe's identity modes
    const trailsMode = glowMode && new URLSearchParams(window.location.search).get("trails") !== "off";
    const trailsNow = { lay: false, active: false, burst: 0, burst1At: NaN, lastLayT: -Infinity, dt: 1 / 60 };
    const trailState = () => {
      const d = hero.direction;
      trailsNow.lay = false;
      trailsNow.burst = 0;
      if (!trailsMode || !d.storyStarted || !Number.isFinite(d.arrivalEndS)) {
        trailsNow.lastLayT = -Infinity;
        trailsNow.burst1At = NaN;
        return (trailsNow.active = false);
      }
      const t = d.storyT;
      // a replay (the clock back to 0): nothing laid in the new story yet
      if (trailsNow.lastLayT > t) trailsNow.lastLayT = -Infinity;
      const h1 = blobsHold1At(d.arrivalEndS);
      const arc = blobsArcAt(d.arrivalEndS);
      // BURST 1: the hold's Nth merge (only one inside the hold counts)
      const inHold = hero.merges.filter((m) => m >= h1 && m < arc);
      const at = inHold[AFTERIMAGE.burst1.mergeInHold - 1];
      trailsNow.burst1At = at ?? NaN;
      if (at !== undefined && t >= at && t < at + AFTERIMAGE.burst1.onS) trailsNow.burst = 1;
      // BURST 2: Carl's window in the mirrored arc
      if (t >= arc + AFTERIMAGE.burst2.fromAfterArcS && t < arc + AFTERIMAGE.burst2.toAfterArcS) trailsNow.burst = 2;
      trailsNow.lay = trailsNow.burst > 0;
      if (trailsNow.lay) trailsNow.lastLayT = t;
      return (trailsNow.active = trailsNow.lay || t - trailsNow.lastLayT < trailTailS());
    };
    // THE FRAME's DRAW — the loop's, and the one a harness judging an effect must call (`__heroBench.draw`)
    const draw = () => {
      if (post && glowMode) {
        // the ramp from Carl's spot (`HERO_GLOW_RAMP_FROM`): 0 below it, the ceiling at nearness 1
        const n = (glowNow.nearness = nearness());
        const from = Math.min(0.999, glowCeiling.rampFrom);
        // ⛔ SHOT 1's ONLY (Carl, 14 December 2026: *"yes, i agree. At this point in the story the blobs are our main
        // character."*): 0 from the cut to Cam 2 (`EDIT.cam2InBeforeLiftoffS` before lift-off) to the story's end — the
        // dance draws plain. Off ON THE CUT (the whole picture changes there: no pop, rule 16)
        const d = hero.direction;
        const inShot1 = !d.storyStarted || d.storyT < d.liftoffS - EDIT.cam2InBeforeLiftoffS;
        const f = inShot1 ? Math.max(0, Math.min(1, (n - from) / (1 - from))) : 0;
        glowNow.threshold = post.threshold.value = glowCeiling.threshold * f;
        glowNow.radius = post.radius.value = glowCeiling.radius * f;
        glowNow.strength = post.strength.value = glowCeiling.strength * f;
      }
      if (!post) return renderer!.render(scene, camera);
      const trails = trailState();
      post.trails.lay.value = trailsNow.lay ? 1 : 0;
      post.trailFrame(trailsNow.dt);
      const glow = postWindow();
      return post.draw(glow || trails, { glow, trails });
    };

    // ⛔ THE GRID FLOOR — a GUIDE, bench only, drawn APART from the field (so nothing puddles into it) at the scene's
    // `FLOOR_Y` (the subtext's y tips). Carl: *"without a floor, everything is floating in space for me, it would be good to
    // have some perspective"*; *"The scale is not inportant to me, though it will be to you."* Spacing in SCENE UNITS until
    // step 2's scale gives them centimetres. Rebuilt when the spacing changes
    // ⛔ OFF BY DEFAULT (16 November 2026, session 2; D-101). Carl: *"The grid lines were for my benefit when putting the page
    // together. To establish relative distance of objects from each other. In the finished scene they wont be there. In fact,
    // theyve served their purpose and are not needed anymore."* … *"you can switch it off now"*. The panel's switch kept.
    // (It also carried the flick at the logo's fade end: this GPU draws the grid dimmer after a LARGE draw — D-101.)
    const floor = { grid: false, spacing: 100 };
    const GRID_EXTENT = 4000;
    let grid: THREE.GridHelper | null = null;
    const buildGrid = () => {
      if (grid) {
        scene.remove(grid);
        grid.geometry.dispose();
        (grid.material as THREE.Material).dispose();
      }
      const divisions = Math.max(1, Math.round(GRID_EXTENT / floor.spacing));
      grid = new THREE.GridHelper(divisions * floor.spacing, divisions, 0x5a5a5a, 0x2c2c2c);
      grid.position.set(0, FLOOR_Y, 0);
      grid.visible = floor.grid;
      scene.add(grid);
    };
    buildGrid();

    // ⛔ THE MOULD's OUTLINE — a GUIDE, bench only (13 November 2026; Carl: *"in the space on the right in the proto hero
    // viewport draw a yellow logo outline, it should be the smae size as the upright logo but facing us in it normal
    // orientation. Im looking for good spacing within the viewport when the blobs are gone."*). The sketch bench's own
    // outline (`hero-logo.tsx`, `FaceOnOutline`: `LOGO_OUTLINE` scaled by the logo mesh's measured height, on its FACE,
    // amber `#ffb84d`, unlit, one closed line) placed by the scene's mould pose (`hero.mould`); built once the logo is in
    // OFF by default (13 November 2026, session 2; Carl: *"take the yellow guide lines away"*): the re-forming fills the
    // mould; the switch stays (Logo → "mould outline") to check its place
    const mouldGuide = { outline: false };
    let mouldLine: THREE.Line | null = null;
    const buildMouldLine = () => {
      const m = hero.mould;
      if (mouldLine || !m) return;
      const hCm = m.bounds.max.y - m.bounds.min.y;
      const pts: number[] = [];
      for (let i = 0; i < LOGO_OUTLINE.length; i += 2) pts.push(LOGO_OUTLINE[i] * hCm, LOGO_OUTLINE[i + 1] * hCm, m.bounds.max.z);
      // closed by repeating the first point: WebGPU draws no `LineLoop`
      pts.push(pts[0], pts[1], pts[2]);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      mouldLine = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffb84d }));
      mouldLine.name = "hero mould outline (guide)";
      mouldLine.matrixAutoUpdate = false;
      mouldLine.matrix.copy(m.matrix);
      mouldLine.visible = mouldGuide.outline;
      scene.add(mouldLine);
    };

    // the readout's values (the panel's Camera folder lists them)
    const readout = { position: "", aim: "", target: "", distance: "", fov: "", window: "", backend: "" };
    const pose = (): Pose => ({
      position: camera.position.toArray().map(r1) as Pose["position"],
      target: (controls ? controls.target.toArray() : HOME.target).map(r1) as Pose["target"],
      fov: r1(camera.fov),
    });
    const refreshReadout = () => {
      const p = pose();
      const { w, h } = size();
      // the bench's ruler (`benchReading`, above): metres, the floor at 0; turn and tilt as the bench's rig holds them
      const tgt = controls ? controls.target : new THREE.Vector3(...HOME.target);
      const a = aimOf(camera);
      readout.position = benchReading(camera.position);
      readout.aim = `turn ${signedDeg(a.turn)} · tilt ${signedDeg(a.tilt)}`;
      readout.target = benchReading(tgt);
      readout.distance = `${metres(camera.position.distanceTo(tgt))} m`;
      readout.fov = `${p.fov}°`;
      readout.window = `${w} × ${h} layout px, zoom ${r1(zoom * 100) / 100}, DPR ${window.devicePixelRatio}`;
      readout.backend = backend;
    };

    function goHome() {
      rig = null;
      directing.on = false; // Carl's camera from here, this load (the player)
      applyPose({ position: HOME.position, target: HOME.target, fov: HOME.fov });
      writePose(pose());
      refreshReadout();
    }
    const applyPose = (p: Pose) => {
      camera.position.set(...p.position);
      camera.fov = p.fov;
      camera.updateProjectionMatrix();
      if (controls) {
        controls.target.set(...p.target);
        controls.update();
      }
    };

    function setupGui() {
      gui = new GUI({ container });
      gui.domElement.style.position = "absolute";
      gui.domElement.style.top = "0";
      gui.domElement.style.right = "0";
      // the panel SCROLLS inside the window: with every folder open it is taller than the window, and Home and Copy at
      // its foot were cut off (seen 11 November 2026 at 1909 × 934; the example's panel never grew a Camera folder)
      gui.domElement.style.maxHeight = "100%";
      gui.domElement.style.overflowY = "auto";
      // ⛔ the folders as Carl left them (`FOLDERS_KEY`, above): saved after any title's own click or key has toggled it
      {
        const g = gui;
        const onTitle = (e: Event) => {
          if ((e.target as HTMLElement | null)?.closest?.(".title")) saveFolders(g);
        };
        g.domElement.addEventListener("click", onTitle);
        g.domElement.addEventListener("keydown", onTitle);
      }

      // material (type) — the example's buttons
      let f = gui.addFolder("Materials");
      // ours: what the metals reflect — the courtyard with the emblem (Carl's env map) or the example's castle
      f.add(settings, "environment", [...HERO_ENVIRONMENTS]).onChange((v: HeroEnvironment) => hero.setEnvironment(v));
      const buttons: Record<string, () => void> = {};
      for (const m in hero.materials) {
        buttons[m] = () => hero.setMaterial(m);
        f.add(buttons, m).name(m);
      }

      // simulation — the example's
      f = gui.addFolder("Simulation");
      f.add(settings, "blobs"); // ours: the liquid on/off (off while the logo's position is worked out)
      f.add(settings, "speed", 0.1, 8.0, 0.05);
      f.add(settings, "numBlobs", 1, 50, 1);
      f.add(settings, "resolution", 14, 100, 1);
      f.add(settings, "isolation", 10, 300, 1);
      f.add(settings, "floor");
      f.add(settings, "wallx");
      f.add(settings, "wallz");

      // the grid floor (above)
      f = gui.addFolder("Floor");
      f.add(floor, "grid").onChange((on: boolean) => {
        if (grid) grid.visible = on;
      });
      f.add(floor, "spacing", 25, 500, 25).name("spacing (units)").onFinishChange(buildGrid);

      // ⛔ THE ARCHES (`hero-scene.ts` `ARCHES`; 15 December 2026, step 1: one bay in the middle): distance and height in
      // metres (the strip rebuilt on release), shown or not (the A/B). Takes, for Carl's eye
      const arch = { distanceM: hero.arches.settings.radiusCm / 100, heightM: hero.arches.settings.heightCm / 100 };
      f = gui.addFolder("Arches (the colonnade, as painted)");
      f.add(hero.arches.mesh, "visible").name("shown");
      f.add(arch, "distanceM", 8, 22, 0.25).name("distance from centre (m)").onFinishChange((v: number) => {
        hero.arches.settings.radiusCm = v * 100;
        hero.arches.place();
      });
      f.add(arch, "heightM", 2, 12, 0.1).name("height to cornice (m)").onFinishChange((v: number) => {
        hero.arches.settings.heightCm = v * 100;
        hero.arches.place();
      });
      f.add(hero.arches.settings, "bays", 1, 17, 2).name("bays (odd: one centred)").onFinishChange(() => hero.arches.place());

      // ⛔ THE NIGHT SKY's STARS (`hero-stars.ts`; 19 December 2026): shown (the A/B), how many, their size and brightness. Takes
      f = gui.addFolder("Night sky (stars)");
      f.add(hero.stars.sprite, "visible").name("shown");
      f.add(hero.stars.settings, "count", 0, 1200, 10).name("stars (whole sky)").onChange(() => hero.stars.apply());
      f.add(hero.stars.settings, "sizePx", 1, 8, 0.1).name("size (px)").onChange(() => hero.stars.apply());
      f.add(hero.stars.settings, "brightness", 0, 4, 0.05).name("brightness").onChange(() => hero.stars.apply());

      // ⛔ THE RESOLUTION GOVERNOR (`governResolution`; 19 December 2026): on/off, and the buffer's pixel ratio now
      f = gui.addFolder("Resolution (adaptive)");
      f.add(res, "on").name("adaptive").onChange((on: boolean) => { if (!on) setRatio(window.devicePixelRatio * zoom, performance.now()); });
      f.add(res, "ratio", 0.5, 3).decimals(2).name("pixel ratio now").listen().disable();

      // ⛔ THE FLOOR's HEAT (`hero-floor.ts`; 18 November 2026; structural note v1.5): chunk 1, the leaning logo's rough
      // circle and webs from its contact edge; a radial mask opens it inside out over 2.5 s from the logo's fade-in and
      // closes it outside in over 2.5 s from the leap (Carl). Values are takes
      const fh = hero.floor;
      f = gui.addFolder("Heat floor");
      f.add(fh, "on").name("floor heat");
      f.add(fh, "strength", 0, 1, 0.01).name("strength (as seen)");
      f.add(fh, "radiusCm", 5, 500, 1).name("radius (cm)");
      f.add(fh, "falloff", 0.3, 5, 0.05).name("fall-off");
      f.add(fh, "roughness", 0, 0.6, 0.01).name("rim roughness");
      f.add(fh, "lobes", 0.2, 6, 0.05).name("rim bumps");
      f.addColor(fh, "colour").name("colour");
      f.add(fh, "maskEdge", 0, 0.6, 0.01).name("mask edge (soft)");
      f.add(fh, "liquidStrength", 0, 2, 0.01).name("liquid: heat at touchdown");
      f.add(fh, "liquidReach", 1, 4, 0.05).name("liquid: reach beyond the disc (×)");
      f.add(fh, "chargedStrength", 0, 2, 0.01).name("liquid: supercharged heat");
      f.add(fh, "chargeS", 0.05, 3, 0.05).name("liquid: supercharge rise (s)");
      f.add(fh, "chargedRadiusCm", 50, 800, 5).name("liquid: supercharged radius (cm)");
      f.addColor(fh, "liquidColour").name("liquid: colour");
      f.addColor(fh, "coldColour").name("rain: cold colour");
      f.add(fh, "rainCoolIn", 0.1, 20, 0.1).name("rain: cooling inside (/s)");
      f.add(fh, "rainCoolOut", 0, 5, 0.05).name("rain: cooling outside (/s)");
      f.add(fh, "rainEdgeCm", 5, 300, 5).name("rain: outside fall-off (cm)");
      f.add(fh, "cellCm", 2, 60, 0.5).name("cell size (cm)");
      f.add(fh, "contrast", 0.5, 4, 0.05).name("web contrast");
      f.add(fh, "webGain", 0.2, 6, 0.05).name("web brightness");
      f.add(fh, "zoomS", 0.5, 15, 0.1).name("outward drift (s)");

      // the home page's hero text over the view (Carl, 10 November 2026: spacing)
      f = gui.addFolder("Home page");
      // ⛔ OFF by default (11 November 2026): the text is BAKED into the world (`hero-scene.ts`); the page's text stays on
      // the screen as the camera flies, so it is now a CHECK at Home (on: it should sit on the 3D text), not the text
      const page = { text: false };
      f.add(page, "text").onChange((on: boolean) => {
        if (homeText.current) homeText.current.style.display = on ? "" : "none";
      });

      // ⛔ THE OPENING (`hero-scene.ts`, `OPENING`; 16 November 2026): the text, then the leaning logo fades in; plays on
      // load, and again from the dark here
      f = gui.addFolder("Opening");
      f.add({ again: () => hero.openingAgain() }, "again").name("Opening again");

      // the logo's arrival (`hero-scene.ts`, `arrivalPlan`; 13 November 2026): played once on load; replayed from the lean here
      f = gui.addFolder("Logo");
      f.add({ jump: () => hero.replayArrival() }, "jump").name("Arrival again");
      f.add(mouldGuide, "outline")
        .name("mould outline")
        .onChange((on: boolean) => {
          if (mouldLine) mouldLine.visible = on;
        });

      // ⛔ PHASE 2, THE RAIN (`hero-rain.ts`; 14 November 2026; Carl: *"build it on the bench and put the controls in the panel.
      // That way i can give tou some ballpark figures on how heavy the rain should be"*). It starts on its own as phase 1's
      // wobble ends; "Rain again" plays the shape from now; "hold" keeps the downpour on to judge the weight
      const rs = hero.rain;
      f = gui.addFolder("Rain");
      f.add(rs, "on");
      f.add(rs, "hold").name("hold (at peak)");
      f.add({ again: () => hero.rainAgain() }, "again").name("Rain again");
      f.add(rs, "peak", 200, RAIN_MAX_DROPS, 100).name("peak drops");
      f.add(rs, "light", 0, 1, 0.01).name("light share");
      f.add(rs, "seconds", 4, 8, 0.1).name("length (s)");
      f.add(rs, "radiusCm", 20, 400, 5).name("area radius (cm)");
      f.add(rs, "heightCm", 150, 800, 10).name("start height (cm)");
      f.add(rs, "speedCmS", 100, 1500, 10).name("fall speed (cm/s)");
      f.add(rs, "lengthCm", 1, 60, 0.5).name("streak length (cm)");
      f.add(rs, "widthMm", 0.5, 10, 0.1).name("streak width (mm)");
      f.add(rs, "opacity", 0, 1, 0.01);
      f.add(rs, "brightness", 0, 20, 0.1);
      f.add(rs, "splashes");
      f.add(rs, "splashCm", 0.5, 15, 0.1).name("splash size (cm)");
      // the wash: the run-off keeps running after the rain (from the first drops landing to the logo all platinum blue)
      f.add(rs, "washSeconds", 3, 15, 0.1).name("wash length (s)");

      // ⛔ PHASE 3's START, THE CODE DROPS (`hero-code-drops.ts`; 20 November 2026; Carl: *"In each run, every drop that is
      // destined to fall on the logo should be code"*): the rain's last band, every drop landing on the logo. Live, no rebuild.
      // "Rain again" plays them again (they are the rain's)
      const cd = hero.code;
      f = gui.addFolder("Code drops");
      f.add(cd, "on");
      f.add({ again: () => hero.rainAgain() }, "again").name("Rain again");
      f.add(cd, "band", 0.25, 4, 0.05).name("band (falls)");
      f.add(cd, "speed", 0.05, 1, 0.01).name("code speed (× rain)");
      f.add(cd, "glyphCm", 1, 30, 0.5).name("character (cm)");
      f.add(cd, "trailMin", 0, 16, 1).name("trail min (cells)");
      f.add(cd, "trailMax", 0, 16, 1).name("trail max (cells)");
      f.add(cd, "turnMinCm", 0, 300, 5).name("turn min (cm above)");
      f.add(cd, "turnMaxCm", 0, 300, 5).name("turn max (cm above)");
      f.add(cd, "brightness", 0, 6, 0.05);
      f.add(cd, "glow", 0, 2, 0.01).name("halo");
      f.add(cd, "flare", 0, 4, 0.05).name("flare burst");
      f.add(cd, "flareOdds", 0, 1, 0.01).name("flare share");
      f.add(cd, "cOdds", 0, 1, 0.01).name("c 2 b share");
      f.add(cd, "flickMinMs", 20, 600, 10).name("flicker min (ms)");
      f.add(cd, "flickMaxMs", 20, 600, 10).name("flicker max (ms)");

      // ⛔ PHASE 3, THE CLOTH, step 1 (`hero-cloth.ts`; 20 November 2026; Carl: *"build it on the page exactly as it is"*):
      // three's `webgpu_compute_cloth` behind the logo; its own GUI's controls (stiffness, wireframe, wind, material; the sphere deleted, Carl),
      // "Cloth again" from flat
      const cl = hero.cloth.settings;
      f = gui.addFolder("Cloth");
      f.add(cl, "on");
      f.add({ again: () => hero.cloth.again() }, "again").name("Cloth again");
      f.add(cl, "stiffness", 0.1, 0.5, 0.01);
      f.add(cl, "wireframe");
      f.add(cl, "wind", 0, 5, 0.1);
      // ⛔ 1 = the gusts scaled to the cloth (the example's look; Carl, 20 November); ~0.27 = the example's world size
      f.add(cl, "gustSize", 0.1, 3, 0.01).name("gust size (× cloth)");
      // ⛔ THE COLLISION with the logo (`hero-cloth.ts`; 20 November 2026, session 2; note
      // `structural-note-cloth-collision-20-november.md`): on/off, the margin (cm), the friction (0 slides, 1 sticks)
      f.add(cl, "collide").name("collide with logo");
      f.add(cl, "marginCm", 0.5, 5, 0.1).name("collision margin (cm)");
      f.add(cl, "friction", 0, 1, 0.01).name("friction");
      const mf = f.addFolder("material");
      mf.addColor(cl, "color");
      mf.add(cl, "roughness", 0, 1, 0.01);
      mf.add(cl, "sheen", 0, 1, 0.01);
      mf.add(cl, "sheenRoughness", 0, 1, 0.01);
      mf.addColor(cl, "sheenColor");
      // ⛔ THE FLOOR (`hero-cloth.ts`, `setFloor`; 22 November 2026): 0 slides freely, 1 sticks where it lies
      f.add(cl, "floorFriction", 0, 1, 0.01).name("floor friction");

      // ⛔ THE CLOTH's ARRIVAL (`hero-scene.ts`, `clothArrival`): it lies flat on the floor, asleep, `back` behind the spot; `delay`
      // after the last code drop it is HUNG over the logo and fades in (phase 3's circle). ⚰️ The rise and the departure folder
      // went with the passes (26 November 2026)
      f = gui.addFolder("Cloth arrival");
      f.add(hero.clothArrival, "auto").name("hang after the code drops");
      f.add(hero.clothArrival, "backCm", 160, 500, 5).name("lies back (cm from the spot)");
      f.add(hero.clothArrival, "delayS", 0, 6, 0.1).name("delay after the last code drop (s)");
      f.add({ go: () => hero.clothRiseNow() }, "go").name("Hang now");
      f.add({ lay: () => hero.clothLayAgain() }, "lay").name("Lay it on the floor again");

      // ⛔ PHASE 4, THE MARBLE, step 1 (`hero-scene.ts`, `hero-marble.ts`; 23 November 2026; Carl: *"Copy the code exactly. We
      // can turn off the rotations and other things, then we will tweak it"*): `webgpu_lights_spotlight`'s own GUI, in its
      // units, + rotate, the scale and the hemisphere. Takes
      {
        const mb = hero.marble.settings;
        f = gui.addFolder("Marble (spotlight example)");
        f.add(mb, "on");
        f.add(mb, "map", ["ours", "gpt", "disturb.jpg", "none"]).name("map (ours, gpt: the floor's)");
        f.addColor(mb, "color");
        f.add(mb, "intensity", 0, 500);
        f.add(mb, "distance", 0, 20);
        f.add(mb, "angle", 0, Math.PI / 3);
        f.add(mb, "penumbra", 0, 1);
        f.add(mb, "decay", 1, 2);
        f.add(mb, "focus", 0, 1);
        f.add(mb, "shadowIntensity", 0, 1);
        f.add(mb, "helpers");
        f.add(mb, "rotate").name("rotate (the light circles)");
        f.add(mb, "metresPerUnit", 0.25, 3, 0.05).name("metres per example unit");
        f.add(mb, "ambient", 0, 1, 0.01).name("hemisphere");
        // its entrance (Carl, 23 November 2026): radiating from the logo as the cloth leaves
        f.add(mb, "story").name("enters with the cloth's departure");
        f.add(mb, "spreadS", 0.5, 10, 0.1).name("spread from the logo (s)");
        f.add(mb, "featherCm", 0, 300, 5).name("spread's soft edge (cm)");
        // the floor's circle and the marble image's size (Carl: no square; the floor's own, static marble)
        f.add(mb, "rimCm", 100, 700, 5).name("circle radius (cm)");
        f.add(mb, "rimFadeCm", 0, 500, 5).name("circle's fading rim (cm)");
        // the slope (Carl, 23 November 2026): an oval wider than deep, the far side faded along a straight line
        f.add(mb, "widthScale", 1, 3, 0.05).name("oval: × wider than deep");
        f.add(mb, "farCm", 0, 500, 5).name("far fade starts (cm behind)");
        f.add(mb, "farFadeCm", 10, 600, 5).name("far fade length (cm)");
        f.add(mb, "tileCm", 50, 1500, 10).name("marble image size (cm)");
        // ⛔ INTO THE BAYS (15 December 2026): the floor out to the arches' circle (on) or the oval as before (off: the A/B)
        f.add(mb, "toArches").name("floor out to the arches");
        // ⛔ THE FLOOR's FALL-OFF (16 December 2026, session 2; Carl: "the futher away from the logo the darker it gets,
        // radially"): the hemisphere × "at the logo" near it, down to × "at the edge" at "dark by"; on/off is the A/B
        f.add(mb, "fallOn").name("fall-off: on");
        f.add(mb, "fallRadiusCm", 100, 3000, 10).name("fall-off: dark by (cm from the logo)");
        f.add(mb, "fallInnerCm", 0, 600, 5).name("fall-off: full light within (cm)");
        f.add(mb, "fallPeak", 0, 6, 0.05).name("fall-off: at the logo (× the hemisphere)");
        f.add(mb, "fallMin", 0, 3, 0.05).name("fall-off: at the edge (× the hemisphere)");
        f.add(mb, "fallCurve", 0.2, 3, 0.05).name("fall-off: curve (1 even, < 1 darker sooner)");
        f.add(mb, "bayGain", 0, 1.5, 0.01).name("bays' light (the floor's yellow)");
        // ⛔ 16 December 2026, session 2: the lamps where the painting's light is (height from the floor, not "above the crown"),
        // and AIMED — a downlight at a point on the floor in front of its arch, its beam's angle and feather
        f.add(mb, "bayLampHeightCm", 50, 600, 5).name("corridor lamps: height (cm above the floor)");
        f.add(mb, "bayLampBackCm", 0, 270, 1).name("corridor lamps: back inside (cm)");
        f.add(mb, "bayLampSizeCm", 1, 200, 1).name("corridor lamps: size (edge softness, cm)");
        f.add(mb, "bayAimCm", -270, 800, 5).name("corridor lamps: aimed at (cm in front of the arch)");
        f.add(mb, "bayAngleDeg", 5, 89, 1).name("corridor lamps: beam angle (°)");
        f.add(mb, "bayFeather", 0, 1, 0.01).name("corridor lamps: beam feather");
        f.add(mb, "bayReflection", 0, 10, 0.05).name("corridor lamps: reflection (1 = matched)");
        // ⛔ THE COLONNADE IN THE MARBLE (16 December 2026 s2, structural note A): the floor reflecting the arches and the lit bays
        f.add(mb, "archReflection", 0, 4, 0.05).name("arches' reflection (1 = the coat's own)");
        f.add(mb, "archReflectionBlur", 0, 0.2, 0.002).name("arches' reflection: blur");
        f.add(mb, "archReflectionStreak", 0, 0.6, 0.01).name("arches' reflection: streak");
        // ⛔ THE LOGO IN THE MARBLE (16 December 2026 s2, structural note option A)
        f.add(mb, "logoReflection", 0, 4, 0.05).name("logo's reflection (1 = the coat's own)");
        f.add(mb, "logoReflectionStreak", 0, 0.03, 0.001).name("logo's reflection: streak");
        // the stone (every map but the example's) and OUR marble's dials (23 November 2026; Carl: "Build it.")
        f.add(mb, "roughness", 0, 1, 0.01).name("stone roughness");
        f.add(mb, "clearcoat", 0, 1, 0.01).name("clear coat");
        f.add(mb, "clearcoatRoughness", 0, 1, 0.01).name("clear coat roughness");
        f.add(mb, "scale", 0.25, 4, 0.05).name("ours: scale");
        f.add(mb, "gold", 0, 2, 0.05).name("ours: gold veins");
        f.add(mb, "web", 0, 2, 0.05).name("ours: hairline web");
        f.add(mb, "teal", 0, 2, 0.05).name("ours: teal");
        // ⛔ THE PLINTH (25 November 2026, route B; Carl: *"the width of the plinth will be important"*): its height is the
        // text's top less the logo's (not a dial); width, depth and the round of its edges are takes; "risen" until its timing
        f.add(mb, "plinth").name("plinth");
        f.add(mb, "plinthWidthCm", 200, 500, 5).name("plinth width (cm)");
        f.add(mb, "plinthDepthCm", 10, 200, 1).name("plinth depth (cm)");
        f.add(mb, "plinthRadiusCm", 0, 15, 0.5).name("plinth edge round (cm)");
        f.add(mb, "plinthRiseS", 0.5, 10, 0.1).name("plinth rise (s)");
        f.add(mb, "plinthRise", 0, 1, 0.01).name("plinth risen (0 → 1)");
        // its own fill (Carl: "The marble plinth should always be visible, the spotlight would only highlight it")
        f.add(mb, "plinthFill", 0, 10, 0.1).name("plinth fill");
        f.add(mb, "plinthFillUpDeg", 0, 80, 1).name("plinth fill: up (°)");
        f.add(mb, "plinthFillLeftDeg", -80, 80, 1).name("plinth fill: from the left (°)");
        // ⛔ the fill's reflection (14 December 2026): off = no pinpoint on the plinth's corners (Carl's option 1); on = the A/B
        f.add(mb, "plinthFillReflection").name("plinth fill: its reflection (A/B)");
        // ⛔ 16 December 2026 s2: the rounded edges' coat (the roving light's line a glow)
        f.add(mb, "plinthEdgeRoughness", 0, 1, 0.01).name("plinth: edge softness (its coat's roughness)");
      }

      // ⛔ PHASE 3 REDESIGNED — ONE CIRCLE THROUGH THE CLOTH (`hero-scene.ts`, `circle`; Carl, 26 November 2026): the cloth hung
      // and faded in over the logo, the upright circle backwards first, slowed through the cloth, gold behind it, the web floor
      // shrinking to touchdown, the marble from touchdown. Read at the circle's take-off: replay to see a change. APPROVED as
      // take 4 (R-119). ⚰️ The four passes' folders (Pass 1–4, Stage, Passes) deleted with their code (26 November 2026)
      f = gui.addFolder("Phase 3: the circle (approved, R-119)");
      f.add({ back: () => hero.resetPhase3() }, "back").name("Back to phase 3's start");
      f.add(hero.circle, "radiusCm", 40, 120, 1).name("radius (cm; the cloth's centre at the top)");
      f.add(hero.circle, "seconds", 1, 12, 0.1).name("the circle (s)");
      f.add(hero.circle, "slow", 0.05, 1, 0.01).name("speed through the cloth (×)");
      f.add(hero.circle, "slowAtDeg", 150, 230, 1).name("the slow's centre (deg; 180 = top)");
      f.add(hero.circle, "slowHalfDeg", 5, 80, 1).name("the slow's half width (deg)");
      f.add(hero.circle, "easeDeg", 5, 120, 1).name("ease at take-off and landing (deg)");
      f.add(hero.circle, "fadeInS", 0.1, 5, 0.1).name("cloth fade in (s)");
      f.add(hero.circle, "beatS", 0, 4, 0.1).name("beat before the circle (s)");
      f.add(hero.circle, "goldLeadCm", 0, 80, 1).name("gold starts: face behind the cloth (cm)");
      f.add(hero.circle, "goldS", 0.05, 2, 0.05).name("gold change (s)");
      f.add(hero.circle, "letGo").name("cloth lets go (takes 1–2; off = drapes)");
      f.add(hero.circle, "releaseCm", 0, 60, 1).name("lets go: past its plane (cm)");
      f.add(hero.circle, "fadeOutLeadS", -3, 3, 0.05).name("cloth lifted out: before touchdown (s; − = after)");
      // ⚰️ 11 December 2026 s2: the cloth is LIFTED OUT (`CLOTH_EXIT`, hero-scene.ts), not faded: the "cloth fade out (s)" dial
      // (`fadeOutS`) removed from the panel

      // ⛔ DRIED TO GOLD (`hero-dry.ts`): since 26 November 2026 the whole logo at once (phase 3's circle), so the regions below
      // (built 22 November for the passes: 1 the top third, 2 where the c meets the 2, 3 where the b meets the 2, 4 what's left)
      // all fill together; the blotch, the border and the regions' soft, wandering edges still shape it
      f = gui.addFolder("Drying (gold)");
      const dr = hero.dry.settings;
      f.add(dr, "topThird", 0, 1, 0.01).name("pass 1: above (height share)");
      f.add(dr, "cMeets2", 0, 1, 0.01).name("pass 2: left of (width share)");
      f.add(dr, "bMeets2", 0, 1, 0.01).name("pass 3: right of (width share)");
      f.add(dr, "pass4Below", 0, 1, 0.01).name("pass 3: the 2 above (height share)");
      f.add(dr, "regionEdge", 0, 0.3, 0.005).name("region edge softness");
      f.add(dr, "regionWander", 0, 0.3, 0.005).name("region edge wander");
      f.add(dr, "wanderCm", 2, 60, 0.5).name("region wander size (cm)");
      f.add(dr, "blotch", 0, 2, 0.01).name("fills unevenly");
      f.add(dr, "blueBelow", 0, 1, 0.01).name("all blue below");
      f.add(dr, "goldAbove", 0, 1, 0.01).name("all gold above");
      f.add(dr, "ragged", 0, 1, 0.01).name("edge wander");
      f.add(dr, "raggedCm", 1, 40, 0.5).name("edge wander size (cm)");
      // ⛔ THE GOLD's STUDIO TURNED AT THE DARK MOMENTS (18 December 2026; `GOLD_TURN`, `hero-direction.ts`): the studio's tilt
      // about the world's x, BLENDED in and out through the arc and the descent (short names: long ones hide the slider)
      const gs = hero.goldStudio;
      f = gui.addFolder("Gold's studio (dark moments)");
      f.add(gs, "tiltDeg", -90, 90, 0.5).name("tilt (°)");
      f.add(gs, "hold").name("hold the tilt on");
      f.add(gs, "off").name("off (the approved gold)");
      f.add(gs, "nowDeg", -90, 90).decimals(1).name("tilt now (°)").listen().disable();
      f.add(gs, "nowMix", 0, 1).decimals(2).name("blend now").listen().disable();

      // ⛔ PHASE 2, THE TEMPERATURE (`hero-heat.ts`; 16 November 2026, session 3): the logo cools as an object during the
      // wash — off = the run-off front drives the colour directly, as before (an A/B). The rates act on the heat left
      const hs = hero.heat;
      f = gui.addFolder("Heat");
      f.add(hs, "on").name("temperature drives colour");
      f.add(hs, "airPerS", 0, 0.5, 0.005).name("air cooling (/s)");
      f.add(hs, "wetPerS", 0.1, 10, 0.05).name("wet cooling (/s)");
      f.add(hs, "diffCm2S", 0, 7, 0.05).name("conduction (cm²/s)");
      // ⛔ 12 December 2026: EDGES COOL FIRST (`EDGE_CM`, `hero-heat.ts`) — 0 = as before
      f.add(hs, "edgePerS", 0, 3, 0.05).name("edge cooling (/s)");
      f.add(hs, "redBelow", 0, 0.9, 0.01).name("red until (cold)");
      f.add(hs, "blueAbove", 0.1, 1, 0.01).name("blue from (cold)");

      // ⛔ THE WET LOOK's DIALS (`WET`, `hero-scene.ts`; 16 November 2026, session 3; Carl: "we can tweak if needed"): the
      // clear coat where the water is, its running streaks while the wash runs, its beads after. Live, no rebuild
      const ws = hero.wet;
      f = gui.addFolder("Wet");
      f.add(ws, "coat", 0, 1, 0.01).name("coat strength");
      f.add(ws, "coatRoughness", 0, 0.5, 0.005).name("coat roughness");
      f.add(ws, "streakCm", 0.2, 6, 0.05).name("streak width (cm)");
      f.add(ws, "lengthCm", 2, 40, 0.5).name("streak length (cm)");
      f.add(ws, "runCmS", 0, 80, 0.5).name("run speed (cm/s)");
      f.add(ws, "flowTilt", 0, 1, 0.01).name("streak ripple");
      f.add(ws, "beadCm", 0.2, 5, 0.05).name("bead size (cm)");
      f.add(ws, "beadTilt", 0, 0.6, 0.01).name("bead ripple");

      // ⛔ PHASE 2, THE STEAM (`hero-steam.ts`; 16 November 2026; Carl: *"build it on the proto hero and we will take
      // measurements"*): a short burst as the first drops land; "hold" keeps it emitting to judge and measure; it plays on
      // the rain's clock, so "Steam again" plays the rain again; the cell size is the cost's main dial
      const ss = hero.steam;
      f = gui.addFolder("Steam");
      f.add(ss, "on");
      f.add(ss, "hold").name("hold (emitting)");
      // ⛔ 16 November 2026, session 3: each puff × the heat left under it (the logo's temperature); off = one number for all
      f.add(ss, "localHeat").name("local heat");
      f.add({ again: () => hero.rainAgain() }, "again").name("Steam again (rain again)");
      f.add(ss, "burstS", 0.3, 4, 0.05).name("burst (s)");
      f.add(ss, "lifeS", 0.2, 5, 0.05).name("life (s)");
      f.add(ss, "coolS", 0.1, 4, 0.05).name("heat life (s)");
      f.add(ss, "amount", 0, 40, 0.5);
      f.add(ss, "heat", 0, 20, 0.1);
      f.add(ss, "rise", 0, 1500, 10).name("rise (cm/s²)");
      f.add(ss, "weight", 0, 200, 1);
      f.add(ss, "turbulence", 0, 1500, 10);
      f.add(ss, "cellCm", [1.5, 2, 2.5, 3, 4, 5]).name("cell (cm)");
      f.add(ss, "steps", 8, 128, 1).name("ray steps");
      f.add(ss, "thickness", 0.002, 0.2, 0.001);
      f.add(ss, "brightness", 0, 3, 0.01);

      // ⛔ THE CAMERA — the readout, Copy and Home (note v1.3, "HOME")
      f = gui.addFolder("Camera");
      for (const k of Object.keys(readout) as (keyof typeof readout)[]) f.add(readout, k).disable().listen();
      const actions = {
        home: goHome,
        copy: () => {
          refreshReadout();
          const { w, h } = size();
          // the scene's RAW units (what the Builder builds from), and the bench's reading beside them (what Carl matches)
          const bench = { position: readout.position, aim: readout.aim, target: readout.target };
          const text = `HOME ${JSON.stringify({ ...pose(), bench, window: { w, h }, zoom, dpr: window.devicePixelRatio, backend })}`;
          navigator.clipboard.writeText(text).then(
            () => copyCtl.name("Copied"),
            () => copyCtl.name("Copy failed"),
          );
          window.setTimeout(() => copyCtl.name("Copy"), 2000);
        },
      };
      f.add(actions, "home").name("Home");
      const copyCtl = f.add(actions, "copy").name("Copy");
    }

    function onWindowResize() {
      const { w, h } = size();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer?.setSize(w, h);
      refreshReadout();
    }

    // ⛔ FLYING (11 November 2026, session 1; Carl: *"put in camera motion and i will fly in and look from the side"*; earlier
    // *"The WASD doesnt work or the pad"*). The camera bench's OWN controller, imported (`camera-pad.ts`, read, not changed):
    // the same pad mapping and feel Carl co-designed — the LEFT STICK forward / back, the RIGHT STICK's x a truck, B + the
    // right stick the look, the TRIGGERS up / down, the D-PAD a movement pad at 2×, the BUMPERS the lens, VIEW = Home; the
    // keys W S A D, E Q (up / down), the arrows (look), [ ] (lens), Shift ×3, Alt ×0.25. At WALKING PACE in metres: the
    // scene's centimetre is the baked text's (`unitsPerCm`). The lens stops 10 cm above the floor. The orbit's mouse still
    // works: a fly input takes the camera from wherever the mouse left it; after a flight the orbit's target is set ahead of
    // the lens, so a drag turns about what it faces. Not the recorder (step 4).
    const keys = new Set<string>();
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      keys.add(e.code);
      if (e.code.startsWith("Arrow") || e.code === "AltLeft") e.preventDefault();
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const edges = new Edges();
    let rig: Rig | null = null;
    /**
     * ⛔ THE PLAYER — THE DIRECTED EDIT, PLAYED ON THE HERO (Carl, 10 December 2026: *"Put the moves on the Hero."*; D-101;
     * `hero-direction.ts`, its one source). On a load that STARTS AT HOME in the flowing opening (away from HOME, Carl is
     * fine-tuning a position: no player), each frame, on the scene's OWN live clock (`hero.direction`, unrounded):
     * - HOME until the move's start (the 3D headline fully grown, `beatsAt`); then SHOT 1's ARC over `SHOT1.moveS`, eased;
     *   then the END held (through the reveal's slot and the logo's appearance — its back, Cam 1);
     * - CAM 2 (static) from `EDIT.cam2InBeforeLiftoffS` before LIFT-OFF until `EDIT.cam2OutBeforeEndS` before the arrival's
     *   END (the wobble done) — the scene's own live times; then back to CAM 1's END (take 2, 10 December), and from that cut
     *   THE BLOBS' SHOT: the push that arcs round the front to Carl's END over `BLOBS_SHOT.moveS`, eased, then held (take 1,
     *   11 December; `blobsPoseAt`); a 2 s hold, the MIRRORED ARC that climbs, held (`BLOBS_MOVE`); then (cut as the blobs become one, `SOLID_SHOT`) the solidifying close-up, still through the
     *   fall, tilted down to the rain close-up, held (`solidPoseAt`, on the scene's live events).
     * Any fly input, a mouse drag or Home hands the camera to Carl for the rest of the load. The player never writes the
     * remembered pose. Structural (the hero's camera owned by the edit while it plays): Carl's word (*"Put the moves on the
     * Hero"*, files authorised), no Architect (his override, 10 December).
     */
    const directing = { on: false };
    const directTarget = new THREE.Vector3();
    // the story time the wash first shows (`RAIN_MOVE.washStart`), latched once per load
    let washAt = Number.NaN;
    function direct() {
      const d = hero.direction;
      let p: Shot1Pose | null = null;
      if (d.storyStarted) {
        // ⛔ take 2 (10 December 2026): from just before LIFT-OFF to just before the ARRIVAL's END (the wobble done) — `EDIT`
        const cut2 = d.storyT >= d.liftoffS - EDIT.cam2InBeforeLiftoffS && d.storyT < d.arrivalEndS - EDIT.cam2OutBeforeEndS;
        // ⛔ 11 December 2026: from the cut back to Cam 1, the blobs' shot (before the arrival's end is known: NaN, shot 1's END)
        const backAt = d.arrivalEndS - EDIT.cam2OutBeforeEndS;
        // (the arc after a BEAT on the cut back: `BLOBS_SHOT.beatS`, shot 1's END held)
        const arcAt = backAt + BLOBS_SHOT.beatS;
        p = cut2 ? cam2Pose() : d.storyT >= backAt ? blobsPoseAt(shot1Ease((d.storyT - arcAt) / BLOBS_SHOT.moveS)) : shot1PoseAt(1);
        // ⛔ 11 December 2026: the hold, the mirrored arc that climbs, the hold (`BLOBS_MOVE`)
        const moveAt = arcAt + BLOBS_SHOT.moveS + BLOBS_MOVE.holdS;
        if (d.storyT >= moveAt) p = blobsMovePoseAt(shot1Ease((d.storyT - moveAt) / BLOBS_MOVE.moveS));
        // ⛔ 11 December 2026: the solidifying close-up (the aim raised by the fall, still through it, then tilted down to the
        // rain close-up), cut to as the blobs become one (`SOLID_SHOT`); NaN until the re-forming is planned (no cut)
        if (d.storyT >= d.mergeS - SOLID_SHOT.cutBeforeMergeS) p = solidPoseAt(d.storyT, d.hardS, d.landS, d.dropCm);
        // ⛔ 11 December 2026: from the wash's first showing, the close-up's subtle push and pan right (`RAIN_MOVE`), cut mid-move
        if (Number.isNaN(washAt) && (hero.rainInfo?.wash ?? 0) >= RAIN_MOVE.washStart) washAt = d.storyT;
        if (d.storyT >= washAt) p = rainMovePoseAt(d.storyT - washAt);
        // ⛔ THE DRYING SHOT, STATIC FROM THE RIGHT (Carl, 17 December 2026: *"Keep the camera static"*; `DRY_SHOT`): cut to as
        // the cloth starts to fade in, HELD STILL TO THE CUT TO THE HIGH VIEW — the landing, the plinth's rise and the gold all
        // in it (Carl: *"it will be there for a while before it cuts to the high shot. We will know where we are and where we
        // have to be. There is something in the middle."*: a later addition, not yet given). ⚰️ Was (11 December s2): STILL
        // until the shape showed in the cloth, then IN AND DOWN on Carl's diagonal keyed to the circle (`DRY_PATH`,
        // `dryPathPoseAt`); after the landing THE TEASE, a dolly toward the gold cut on the move (`dryTeasePoseAt`); then SHOT 6,
        // the plinth's rise (`PLINTH_SHOT`) and its truck right to left (`plinthMovePoseAt`) — Carl, 17 December 2026: *"the next
        // shot, tracking R to L - delete it."* All unused now, kept in `hero-direction.ts` as the record
        if (d.storyT >= d.clothInS) p = dryPose();
        // ⛔ THE CLOTH CLOSE-UP (Carl, 17 December 2026; `CLOTH_CLOSE`): cut in as the outline first shows in the cloth, cut back
        // to the static shot when it is fully legible — the cuts at the circle's angles (NaN before the circle is planned: none)
        const closeIn = d.arrivalEndS + hero.circleTimeOfDeg(CLOTH_CLOSE.inDeg);
        const closeOut = d.arrivalEndS + hero.circleTimeOfDeg(CLOTH_CLOSE.outDeg);
        if (d.storyT >= closeIn && d.storyT < closeOut) p = clothClosePose();
        // ⛔ 11 December 2026 s2: SHOT 7 — the high view, held, then down the orbit onto HOME (`HIGH_SHOT`): the bookend; since
        // 17 December ARRIVED AT by the arc and rise below, not cut to.
        // ⛔ ITS TIME UNCHANGED by shot 6's deletion (17 December 2026): `highCutAfterLandS()` still sums the old tease, truck and
        // beat (8.6 s after the landing) — ONE SOURCE with the marble's spotlight (`hero-scene.ts`), which is timed to stand
        // out of the high view at this cut; moving the cut means re-timing the light. The landing on the scene's own clock
        // (story = the arrival's end + it; NaN before take-off: no cut)
        const landS = d.arrivalEndS + hero.circleInfo.landAt;
        const highAt = landS + highCutAfterLandS();
        // ⛔ THE ARC AND RISE (Carl, 17 December 2026: *"When the Logo is wobbling. i want you to arc and rise at the same time to
        // the high shot position."*; `arcToHighPoseAt`): from the touchdown out of the static shot, arriving ON the high view
        // where its cut came — no cut
        if (d.storyT >= landS) p = arcToHighPoseAt(shot1Ease((d.storyT - landS) / (highAt - landS)));
        if (d.storyT >= highAt) p = highPoseAt(shot1Ease((d.storyT - highAt - HIGH_SHOT.holdS) / HIGH_SHOT.moveS));
      } else if (d.moveAt >= 0 && d.openingT >= d.moveAt) {
        p = shot1PoseAt(shot1Ease((d.openingT - d.moveAt) / SHOT1.moveS));
      }
      if (!p) return; // HOME: where the load put it
      const k = HERO_UNITS_PER_CM;
      camera.position.set(p.x * k, p.y * k + FLOOR_Y, p.z * k);
      directTarget.set(p.target[0] * k, p.target[1] * k + FLOOR_Y, p.target[2] * k);
      camera.lookAt(directTarget);
      if (camera.fov !== p.fov) {
        camera.fov = p.fov;
        camera.updateProjectionMatrix();
      }
      if (controls) controls.target.copy(directTarget);
      refreshReadout();
    }
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    function fly(dt: number) {
      const pad = readPad();
      const hit = edges.pressed(pad.buttons);
      if (pad.connected && hit(BTN.VIEW)) goHome();
      const key = (c: string) => (keys.has(c) ? 1 : 0);
      const btn = (i: number) => (pad.buttons[i] ? 1 : 0);
      const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? FEEL.fast : 1) * (keys.has("AltLeft") ? FEEL.slow : 1);
      const look = !!pad.buttons[BTN.B];
      const lookX = look && Math.abs(pad.rx) >= Math.abs(pad.ry) ? pad.rx : 0;
      const lookY = look && Math.abs(pad.ry) > Math.abs(pad.rx) ? pad.ry : 0;
      const dpad = (v: number) => Math.max(-FEEL.dpad, Math.min(FEEL.dpad, v));
      const intent: Intent = {
        forward: dpad(clamp(pad.ly + key("KeyW") - key("KeyS")) + FEEL.dpad * (btn(BTN.UP) - btn(BTN.DOWN))),
        right: dpad(clamp((look ? 0 : pad.rx) + key("KeyD") - key("KeyA")) + FEEL.dpad * (btn(BTN.RIGHT) - btn(BTN.LEFT))),
        up: clamp(pad.rt - pad.lt + key("KeyE") - key("KeyQ")),
        turn: clamp(lookX + key("ArrowRight") - key("ArrowLeft")),
        tilt: clamp(lookY + key("ArrowUp") - key("ArrowDown")),
        lens: clamp(btn(BTN.RB) - btn(BTN.LB) + key("BracketRight") - key("BracketLeft")),
        speed,
      };
      const active = intent.forward !== 0 || intent.right !== 0 || intent.up !== 0 || intent.turn !== 0 || intent.tilt !== 0 || intent.lens !== 0;
      if (active) directing.on = false; // any fly input: Carl's camera from here, this load (the player)
      if (!active && !rig) return;
      if (!rig) {
        const e = new THREE.Euler().setFromQuaternion(camera.quaternion, "YXZ");
        rig = rigAt(camera.position.x, camera.position.y, camera.position.z, THREE.MathUtils.radToDeg(e.y), THREE.MathUtils.radToDeg(e.x), camera.fov);
      }
      const cm = hero.unitsPerCm ?? 1 / 0.2207;
      stepRig(rig, intent, dt, 100 * cm, FLOOR_Y + 10 * cm);
      camera.position.set(rig.x, rig.y, rig.z);
      camera.rotation.set(THREE.MathUtils.degToRad(rig.pitch), THREE.MathUtils.degToRad(rig.yaw), 0, "YXZ");
      if (camera.fov !== rig.fov) {
        camera.fov = rig.fov;
        camera.updateProjectionMatrix();
      }
      if (controls) {
        const d = Math.max(controls.minDistance, Math.min(controls.maxDistance, camera.position.distanceTo(controls.target)));
        controls.target.copy(camera.position).add(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(d));
      }
      refreshReadout();
      const still = !active && Math.abs(rig.vx) + Math.abs(rig.vy) + Math.abs(rig.vz) + Math.abs(rig.vyaw) + Math.abs(rig.vpitch) + Math.abs(rig.vfov) < 1e-3;
      if (still) {
        rig = null;
        writePose(pose());
      }
    }

    // ⛔ THE FLOWING OPENING's HAND-OVER (`FLOW_INK`'s header): the scene's clock from the HTML headline's, at its first frame;
    // then each HTML part dissolved once the 3D has taken it over
    let flowSynced = false;
    let flowScaled = false;
    /** ⛔ THE HOLD ON THE PICTURE (`ENV_STILL`): resolves once the still is fully in — or at once, without one */
    const stillFadedIn = () =>
      new Promise<void>((resolve) => {
        const check = () => {
          const E = document.getElementById("hero-env-still");
          if (!live || !E) return resolve();
          if (E.style.display === "block") {
            const a = E.getAnimations()[0];
            if (!a || a.playState === "finished") return resolve();
          }
          requestAnimationFrame(check);
        };
        check();
      });
    /** ⛔ THE STILL's HAND-OVER (`ENV_STILL`): "covering" while it may show; "handing" while it fades out; "none" */
    const stillHand = { state: "none" as "covering" | "handing" | "none" };
    function stepStill() {
      const E = document.getElementById("hero-env-still") as HTMLImageElement | null;
      const canvas = renderer?.domElement;
      if (stillHand.state !== "covering" || !canvas) return;
      // the script gave up on it (not decoded in time, or failed): the opening as before
      if (!E) {
        canvas.style.opacity = "";
        hero.holdOpening(false);
        stillHand.state = "none";
        return;
      }
      if (E.style.display !== "block") return;
      const fadeIn = E.getAnimations()[0];
      const stillIn = !fadeIn || fadeIn.playState === "finished";
      if (!stillIn) return;
      // the live canvas under the opaque still
      if (canvas.style.opacity === "0") canvas.style.opacity = "";
      if (!hero.environmentReady || hero.openingInfo.t < FLOW_OPENING.headFadeS) return;
      stillHand.state = "handing";
      const device = (renderer?.backend as { device?: { queue: { onSubmittedWorkDone(): Promise<unknown> } } } | undefined)?.device;
      // this frame (drawn with the colonnade's pictures) done on the GPU, then a frame boundary: then the still goes
      (device ? device.queue.onSubmittedWorkDone() : Promise.resolve()).then(() =>
        requestAnimationFrame(() => {
          E.getAnimations().forEach((x) => x.cancel());
          E.style.opacity = "1";
          const out = E.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ENV_STILL.outS * 1000, easing: "linear", fill: "forwards" });
          out.finished.then(() => {
            E.remove();
            hero.holdOpening(false);
            stillHand.state = "none";
            performance.mark("hero:StillGone");
          });
        }),
      );
    }
    // the stage on the CANVAS's own box once it exists (`FLOW_REF`): centred on it, scaled by its height — the 3D's picture is
    // the canvas's; before it exists, the script used the layer's box (the same box, unless the page's gutter differs)
    const flowScale = () => {
      const L = document.getElementById("hero-flow-2d");
      const st = document.getElementById("hero-flow-stage");
      const c = renderer?.domElement.getBoundingClientRect();
      if (!L || !st || !c) return;
      const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
      const l = L.getBoundingClientRect();
      st.style.left = `${(c.left - l.left + c.width / 2) / z}px`;
      st.style.top = `${(c.top - l.top + c.height / 2) / z}px`;
      st.style.width = `${1896 / z}px`;
      st.style.height = `${946 / z}px`;
      st.style.setProperty("--flow-s", String(c.height / 946));
      const zz = document.getElementById("hero-flow-zoomed");
      if (zz) zz.style.zoom = String(FLOW_REF_ZOOM / z);
      performance.mark("hero:FlowScale");
      // the still on the same box: centred on the canvas, its height the canvas's (`ENV_STILL`)
      const E = document.getElementById("hero-env-still");
      if (E) {
        E.style.left = `${(c.left + c.width / 2) / z}px`;
        E.style.top = `${c.top / z}px`;
        E.style.height = `${c.height / z}px`;
      }
    };
    window.addEventListener("resize", flowScale);
    const flowOut = { head: false, sub: [false, false] };
    const dissolve = (id: string, ms = FLOW_FADE_OUT_MS) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.transition = `opacity ${ms}ms linear`;
      el.style.opacity = "0";
    };
    /**
     * ⛔ THE RESOLUTION GOVERNOR (19 December 2026; D-108, D-097 amended; Carl: *"i will take your recommendations"* … *"big
     * screens go softer is acceptable"* … the rain: *"Try to get it as high as you can"*). MEASURED
     * (`live-work/hero-price-and-stalls-19-december.md`): the canvas draws at DPR × the site's zoom (1.36 above 1412 px: 1.85×
     * the pixels of Carl's 1401 window) and the GPU-heavy shots fall — at 1920 wide the rain close-up 25–27 fps, the gold
     * 38–45, HOME ~50. THE RULE: the drawing buffer's pixel ratio falls when the GPU's frame runs over budget and climbs back
     * when there is room; the layout (CSS size) never changes, only the buffer's.
     * - STEERED BY THE GPU's OWN TIME (`trackTimestamp`: three's timestamp queries on every pass; `resolveTimestampsAsync`
     *   gives the last frame's render and compute ms). ⚰️ Take 1 steered by the rAF interval: quantised to the vsync (33.3 ms
     *   at 40 ms of work and at 34), it could not see a partial gain — it reverted its own step in the rain close-up and
     *   pumped up and down at the gold and HOME (`hero-playthrough-19-december.mjs`, 1920 wide: 25 changes).
     * - THE MODEL: the render passes scale with the pixels (ratio²), the compute passes (the steam's simulation, the cloth,
     *   the heat) do not. DOWN when the mean of the last `downFrames` GPU frames is over `overMs`: straight to the ratio whose
     *   prediction meets `targetMs`, never below `minRatio` (or the device's own, if lower). UP by `upStep` only when the
     *   prediction there, over the last `frames`, stays under `upMs` — a climb that cannot hold is never taken (no pumping).
     *   ⚰️ Take 2 decided both on 20 frames: a GPU-bound frame's times arrive only every few frames (the read waits for the
     *   GPU), so the rain close-up's drop came ~4 s late; and at 13.5 / 13 ms HOME still missed a frame in ~20. ⚰️ Take 3 went
     *   down on the MEAN of 6: at the cut into the rain the window still held frames from before it — the first step too small
     *   (1.36 → 1.18, then 0.75 1.2 s later, ~1.5 s near 40 fps). Take 4: down when EACH of the last 3 is over (a single
     *   spike never), sized from those 3 alone. After a change, the
     *   samples restart (`settleFrames` dropped: the old frames still in flight).
     * - A frame held by the CPU (a compile, the bench's own panel) has a short GPU time: it never lowers the resolution.
     * - NO TIMESTAMPS (a GPU without the feature): the rAF interval instead, down only (mean over `fallbackMs` past
     *   single stalls), up after `fallbackUpS` steady.
     * Measured on the real loop only (`animate`), never on a stepped film (`step`). Each change is marked (`hero:Res
     * <ratio>`) for the production harness. `?res=fixed` = off (DPR × zoom always, as before). With `?inspector=1` the
     * Inspector resolves the timestamps; the governor reads them from `renderer.info`.
     */
    const RES = { targetMs: 12.5, overMs: 14, upMs: 11.5, downFrames: 3, frames: 30, settleFrames: 3, minRatio: 0.7, upStep: 1.08, fallbackMs: 18.5, fallbackUpS: 4, stallMs: 50 } as const;
    const res = {
      on: new URLSearchParams(window.location.search).get("res") !== "fixed",
      ratio: window.devicePixelRatio * zoom,
      /** the last GPU frames since the change: render and compute ms */
      gpu: [] as { r: number; c: number }[],
      skip: 0,
      resolving: false,
      lastChange: 0,
      intervals: [] as number[],
      lastT: -1,
    };
    const setRatio = (ratio: number, now: number) => {
      const q = Math.round(ratio * 100) / 100;
      if (Math.abs(q - res.ratio) < 0.01) return;
      res.ratio = q;
      res.lastChange = now;
      res.gpu.length = 0;
      res.intervals.length = 0;
      res.skip = RES.settleFrames;
      renderer?.setPixelRatio(q);
      performance.mark(`hero:Res ${q.toFixed(2)}`);
    };
    const inspecting = new URLSearchParams(window.location.search).get("inspector") === "1";
    const timed = () => !!(renderer?.backend as { trackTimestamp?: boolean } | undefined)?.trackTimestamp;
    /** after the frame's draw: ask the GPU for its times (not awaited; one request at a time) */
    function readGpu() {
      const r = renderer;
      // (resolved even with the governor off: an unresolved pool overflows — three warns "Maximum number of queries exceeded")
      if (!r || !timed()) return;
      const take = (rv: number, cv: number) => {
        if (res.skip > 0) res.skip--;
        else {
          res.gpu.push({ r: rv, c: cv });
          if (res.gpu.length > RES.frames) res.gpu.shift();
        }
      };
      if (inspecting) {
        take(r.info.render.timestamp || 0, r.info.compute.timestamp || 0);
        return;
      }
      if (res.resolving) return;
      // a pool with no queries this frame answers with its LAST value (three r185): read only the pools that recorded
      const pools = (r.backend as { timestampQueryPool?: Record<string, { currentQueryIndex: number } | undefined> }).timestampQueryPool ?? {};
      const hasR = (pools.render?.currentQueryIndex ?? 0) > 0, hasC = (pools.compute?.currentQueryIndex ?? 0) > 0;
      if (!hasR) return;
      res.resolving = true;
      Promise.all([r.resolveTimestampsAsync("render"), hasC ? r.resolveTimestampsAsync("compute") : Promise.resolve(0)])
        .then(([rv, cv]) => take(Number(rv) || 0, Number(cv) || 0))
        .catch(() => {})
        .finally(() => (res.resolving = false));
    }
    function governResolution(now: number) {
      const dt = res.lastT < 0 ? -1 : now - res.lastT;
      res.lastT = now;
      if (!renderer || !res.on || dt < 0) return;
      if (document.hidden || dt > 500) {
        res.gpu.length = 0;
        res.intervals.length = 0;
        return;
      }
      const top = window.devicePixelRatio * zoom;
      const floor = Math.min(top, RES.minRatio);
      if (timed()) {
        if (res.gpu.length < RES.downFrames) return;
        const last = res.gpu.slice(-RES.downFrames);
        const rDown = last.reduce((x, g) => x + g.r, 0) / last.length;
        const cDown = last.reduce((x, g) => x + g.c, 0) / last.length;
        const rMs = res.gpu.reduce((x, g) => x + g.r, 0) / res.gpu.length;
        const cMs = res.gpu.reduce((x, g) => x + g.c, 0) / res.gpu.length;
        // the render passes at another ratio: × (ratio' / ratio)²; the compute passes unchanged
        const at = (ratio: number) => rMs * (ratio / res.ratio) ** 2 + cMs;
        if (last.every((g) => g.r + g.c > RES.overMs) && res.ratio > floor + 0.005) {
          const room = RES.targetMs - cDown;
          const fit = room > 0 ? res.ratio * Math.sqrt(room / rDown) : floor;
          setRatio(Math.max(floor, Math.min(res.ratio * 0.97, fit)), now);
        } else if (res.gpu.length >= RES.frames && res.ratio < top - 0.005 && at(Math.min(top, res.ratio * RES.upStep)) < RES.upMs) {
          setRatio(Math.min(top, res.ratio * RES.upStep), now);
        }
        return;
      }
      // the fallback: the rAF interval (no timestamps on this GPU)
      res.intervals.push(dt);
      if (res.intervals.length > 240) res.intervals.shift();
      const recent = res.intervals.slice(-30).filter((d) => d < RES.stallMs);
      if (recent.length < 24) return;
      const m = recent.reduce((x, y) => x + y, 0) / recent.length;
      if (m > RES.fallbackMs && res.ratio > floor + 0.005) setRatio(Math.max(floor, res.ratio * Math.max(0.75, Math.sqrt(16 / m))), now);
      else if (res.ratio < top - 0.005 && now - res.lastChange > RES.fallbackUpS * 1000 && res.intervals.length >= 240 && res.intervals.every((d) => d < 17.5)) setRatio(Math.min(top, res.ratio * RES.upStep), now);
    }
    function animate() {
      governResolution(performance.now());
      timer.update();
      frame(Math.min(timer.getDelta(), 0.1));
      readGpu();
    }
    // ⛔ ONE FRAME OF THE BENCH (14 December 2026): the loop's body, by itself, so a film can STEP it (`__heroBench.step`,
    // dev only — `live-work/scripts/hero-glow-film-14-december.mjs`): the scene, the director, the glow's ramp, the draw
    function frame(dt: number) {
      if (flowing && !flowSynced) {
        // the first frame: the opening's clock from the HTML headline's fade (0 = the page's first paint) — the time SINCE ITS
        // START on the document's timeline, not its `currentTime`, which stops at the fade's end (MEASURED: a scene arriving at
        // 1.6 s was handed 1.5 − dt = 1.17 s, `live-work/scripts/hero-flow-timeline-26-november.mjs`)
        const a = document.getElementById("hero-flow-head")?.getAnimations()[0];
        const now = document.timeline.currentTime;
        if (!flowScaled) {
          flowScaled = true;
          flowScale();
        }
        // ⛔ THE STILL FIRST (`ENV_STILL`): the headline's fade waits `inS` (its animation's delay, counted in its start time);
        // while the script has not started it yet (the still decoding), the scene's clock is parked far below 0
        const delay = Number(a?.effect?.getTiming().delay ?? 0) / 1000;
        if (a && typeof a.startTime === "number" && typeof now === "number") {
          hero.startOpeningAt((now - a.startTime) / 1000 - delay - dt);
          flowSynced = true;
        } else if (stillHand.state !== "none") {
          hero.startOpeningAt(-60);
        } else {
          hero.startOpeningAt(-dt);
          flowSynced = true;
        }
      }
      trailsNow.dt = dt;
      fly(dt);
      hero.update(dt);
      if (directing.on) direct(); // ⛔ THE PLAYER (10 December 2026): the edit on the scene's clock, this frame
      // ⛔ PHASE 2, THE RAIN: the scene's GPU step before the draw (D-101, 14 November 2026 — the one new call)
      hero.compute(renderer!);
      buildMouldLine();
      draw();
      stepStill();
      stats?.update();
      // ⛔ THE FLOWING OPENING: the HTML headline goes as the 3D starts growing back from under it; each line once its 3D letters are all in
      if (flowing) {
        const o = hero.openingInfo;
        // ⛔ THE HAND-OVER ONCE THE 3D's GLOW HAS GROWN (10 December 2026; Carl: *"A slight jump in intensity that gives the
        // illusion of movement."*; D-101). MEASURED (`live-work/scripts/hero-growth-brightness-10-december.mjs`): the 3D face
        // starts DARKER than the 2D (its edge glow grows with the depth): dissolved at the growth's start, the headline's text
        // dimmed 196.6 → 186.4 (at 20–30% depth) and came back to 193.6 — a pulse, hidden inside the 2D's own fade-in until the
        // settle gate (`SETTLE`) held the 2D still. NOW the 2D stays over the growing 3D (registered at HOME; the move waits
        // for the growth's end) and dissolves from `HEAD_HANDOVER.depth` over `HEAD_HANDOVER.ms` — done before the move.
        // ⚰️ Was: at the growth's start, over `FLOW_FADE_OUT_MS` (250 ms)
        if (!flowOut.head && o.growAt >= 0 && o.headDepth >= HEAD_HANDOVER.depth) {
          flowOut.head = true;
          dissolve("hero-flow-headwrap", HEAD_HANDOVER.ms);
        }
        for (const k of [0, 1] as const) {
          if (!flowOut.sub[k] && o.subDone[k]) {
            flowOut.sub[k] = true;
            dissolve(`hero-flow-sub${k + 1}`);
          }
        }
      }
    }

    const start = async () => {
      // ⛔ THREE's INSPECTOR, ON `?inspector=1` ONLY (14 December 2026; Carl's list, item 3: *"Add three.js's Inspector to the
      // bench, for per-call GPU timings"* … *"yes, proceed"*; D-101). Each `render` and `compute` call's CPU and GPU time (GPU
      // timestamp queries) in its own panel: how each post-processing pass will be priced (D-108). It times PASSES, not the
      // objects inside one (the logo, the steam and the rest share the main pass: `live-work/scripts/hero-layer-gpu-14-december.mjs`
      // splits those). OFF by default: it turns on timestamp queries (a cost every frame) and takes three's console messages
      // into its own tab (`setConsoleFunction`; the probes listen to the browser's console), so without the flag the bench
      // and every measurement are as they were. Loaded only when asked (a dynamic import).
      // ⚠ LOADED BEFORE THE RENDERER, ATTACHED AT ONCE (MEASURED 14 December 2026, `live-work/scripts/hero-inspector-debug-
      // 14-december.mjs`): three calls the Inspector's `init` (which puts its panel beside the canvas) only from the renderer's
      // own start-up; attached after it (the import took longer than the start-up), the timings ran and the panel never showed.
      // ⚠ THE IMPORT ORDER IS LOAD-BEARING (MEASURED the same day): three r185's Inspector has an import CYCLE (`Inspector.js`
      // → `tabs/Settings.js` → `Inspector.js`) and `Settings.js` reads its saved state AT MODULE LOAD (`_loadState()` →
      // `getItem()` → `REVISION`). In the browser's own modules the binding is live; under Turbopack each module's `three`
      // reference is set in import order, and `Inspector.js` imports `Settings.js` BEFORE `three/webgpu`: `getItem` read
      // `REVISION` of undefined and the bench never started. Importing `Settings.js` FIRST lets `Inspector.js` finish (its
      // `three` set) before `_loadState` runs. A failure is caught: the bench runs on without it (`data-hero-inspector="failed"`)
      let InspectorClass: (new () => InstanceType<typeof import("three/examples/jsm/inspector/Inspector.js").Inspector>) | null = null;
      if (new URLSearchParams(window.location.search).get("inspector") === "1") {
        try {
          await import("three/examples/jsm/inspector/tabs/Settings.js");
          InspectorClass = (await import("three/examples/jsm/inspector/Inspector.js")).Inspector;
        } catch (e) {
          container.dataset.heroInspector = "failed";
          console.error("[hero bench] the Inspector did not load; the bench runs without it", e);
        }
        if (!live) return;
      }
      // ⛔ ANTIALIASED (11 November 2026, session 1; Carl: *"i can see some aliasing on the edge of the text"*): the example
      // creates its renderer without it; MSAA (4 samples) on. ⚠ A cost per frame on every device (D-108: priced, below the
      // site's own record)
      // `trackTimestamp`: the GPU's own time per pass, for THE RESOLUTION GOVERNOR (`governResolution`; 19 December 2026)
      const r = new WebGPURenderer({ antialias: true, trackTimestamp: true });
      // the Inspector (above), attached before anything can start the renderer
      if (InspectorClass) {
        r.inspector = new InspectorClass();
        container.dataset.heroInspector = "on";
      }
      // a lost device STOPS the loop at once: a hang must not repeat within the run
      r.onDeviceLost = (info: { message?: string }) => {
        r.setAnimationLoop(null);
        container.dataset.heroError = `device lost: ${info?.message ?? ""}`.slice(0, 300);
      };
      await r.init();
      if (!live) {
        r.dispose();
        return;
      }
      renderer = r;
      // ⛔ THE MARBLE (`hero-marble.ts`; 23 November 2026): the example's shadows — on, PCF soft (`webgpu_lights_spotlight`)
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
      backend = (r.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? "webgpu" : "webgl2 (fallback)";
      container.dataset.heroBackend = backend;
      // the root zoom above 1412 px (D-097): sized from the container in layout px, drawn at DPR × zoom
      renderer.setPixelRatio(window.devicePixelRatio * zoom);
      renderer.setSize(w, h);
      container.appendChild(renderer.domElement);
      // ⛔ THE STILL (`ENV_STILL`): while it may show (the flowing opening at HOME, not `?still=off`), the canvas is hidden
      // and the growth held — `stepStill` hands over
      if (flowing && !awayFromHome(readPose()) && document.getElementById("hero-env-still") && new URLSearchParams(window.location.search).get("still") !== "off") {
        stillHand.state = "covering";
        renderer.domElement.style.opacity = "0";
        hero.holdOpening(true);
      }

      // CONTROLS — the example's limits; the target from the remembered camera, else HOME
      controls = new OrbitControls(camera, renderer.domElement);
      controls.minDistance = 500;
      controls.maxDistance = 5000;
      // ⛔ 10 December 2026 (`awayFromHome`): the remembered pose in BOTH openings — away from HOME the flowing opening's 2D
      // layer is never shown (`AWAY_JS`). ⚰️ Was: the flowing opening always from HOME, the remembered pose ignored
      applyPose(readPose() ?? { position: HOME.position, target: HOME.target, fov: HOME.fov });
      container.dataset.heroStartedAway = String(awayFromHome(readPose()));
      directing.on = flowing && !awayFromHome(readPose());
      container.dataset.heroDirecting = String(directing.on);
      controls.addEventListener("change", refreshReadout);
      controls.addEventListener("start", () => {
        rig = null; // the mouse takes the camera; the next fly input starts from where it leaves it
        directing.on = false; // and the player hands it over, this load
      });
      controls.addEventListener("end", () => writePose(pose()));

      // STATS
      if (!visitor) {
        stats = new Stats();
        stats.dom.style.position = "absolute";
        container.appendChild(stats.dom);
        setupGui();
      }
      if (gui) {
        restoreFolders(gui);
        openNewDials(gui);
      }
      refreshReadout();
      window.addEventListener("resize", onWindowResize);

      if (process.env.NODE_ENV !== "production") {
        // `draw`: the frame as the loop draws it (plain, or through the post foundation in its window) — a harness judging an
        // effect calls THIS, not `renderer.render` (14 December 2026)
        (window as unknown as { __heroBench?: unknown }).__heroBench = { backend, hero, settings, renderer: r, scene, camera, controls, pose, draw, postMode, step: frame, glow: glowNow, trails: trailsNow, res };
      }
      await hero.ready;
      if (!live) return;
      // ⛔ THE FIRST FRAME's PROGRAMS BUILT ASYNCHRONOUSLY BEFORE IT IS DRAWN (28 November 2026; Carl: *"Proceed with Option
      // A"*; D-101). MEASURED (`live-work/scripts/hero-opening-gpu-work-16-november.mjs`, a reload): the first draw's submit
      // held the GPU ~1 s — three r185 builds a render pipeline SYNCHRONOUSLY at its first draw, and the GPU process stops
      // making frames for the whole page meanwhile (the 2D headline's fade froze, then jumped). `compileAsync` builds the
      // same pipelines off the frame (three's own path; the draw then finds them cached). The loop starts once they are
      // built: the 3D's growth may start later on a slow device (it starts at the scene's first frame, if later)
      // (the reflection maps' prefilter pipelines FIRST, the same way: `primePrefilter`, `hero-scene.ts`, which puts the
      // primer in the scene and lets the warm-up start. ⚰️ Tried 28 November 2026 on a production build, the 3D's first
      // frame ~2.3–2.5 s after the paint this way: ALONGSIDE the first frame's builds — the two slowed each other (first frame
      // ~2.0 s, the subtext's holds 233–300 ms); AFTER them — the text's builds alone took 1.0–1.5 s (0.6 s after this: the
      // first builds on a cold page carry a start-up cost, whoever pays it), so no earlier. This order measured best)
      // ⛔ THE HOLD ON THE PICTURE (`ENV_STILL`): the heavy GPU work after the still is fully in
      await stillFadedIn();
      if (!live) return;
      await hero.primePrefilter(renderer);
      if (!live) return;
      // ⚠ ONE `compileAsync` PER TOP-LEVEL OBJECT, side by side: one call over the scene builds its pipelines ONE AT A TIME
      // (three r185 awaits each before the next) — MEASURED 4.7 s cold on the dev bench, the 3D's first frame at opening
      // 6.8 s. Each object is gathered against the scene (its lights, its background), so the keys match the draw's
      performance.mark("hero:FirstCompile");
      await Promise.all(scene.children.filter((o) => o.visible).map((o) => renderer!.compileAsync(o, camera, scene)));
      performance.mark("hero:FirstCompileDone");
      if (!live) return;

      renderer.setAnimationLoop(animate);

      // ⛔ THE FOUNDATION's WARM-UP IN THE BACKGROUND, the loop running (`hero-post.ts`'s header: safe while drawing; the
      // window stays plain until it is done, the skips counted). Only when asked for (`?post=`)
      if (postMode !== "off") {
        const p = createHeroPost(renderer, scene, camera, () => hero.text, () => hero.blobsView, FLOOR_Y);
        post = p;
        if (process.env.NODE_ENV !== "production") Object.assign((window as unknown as { __heroBench: object }).__heroBench, { post });
        // ⛔ THE GLOW's DIALS: the example's (`webgl_postprocessing_unreal_bloom`: threshold 0–1, strength 0–3, radius 0–1),
        // now holding CARL's values (`HERO_GLOW`, his settings of 14 December) — the CEILING; the strength drawn is the ceiling
        // × nearness (the read-out). No exposure: the hero has no tone mapping. The probe's modes: strength 0 (the identity)
        if (!glowMode) {
          p.headLevel.value = 0;
          p.subLevel.value = 0;
        } else if (gui) {
          // (Carl, 16 December 2026: the long title ran into the dials below — *"it should only say Glow"*; its meaning: here)
          // the text's bloom, live: 0 at HOME, rising with nearness
          const g = gui.addFolder("Glow");
          g.add(glowNow, "threshold", 0.0, 1.0).decimals(3).listen().disable();
          g.add(glowNow, "strength", 0.0, 3.0).decimals(3).listen().disable();
          g.add(glowNow, "radius", 0.0, 1.0).decimals(3).listen().disable();
          g.add(glowNow, "nearness", 0, 1).decimals(3).name("nearness (0 HOME, 1 shot 1 end)").listen().disable();
          const c = g.addFolder("ceiling (Carl's set values: never exceeded)");
          c.add(glowCeiling, "threshold", 0.0, 1.0);
          c.add(glowCeiling, "strength", 0.0, 3.0);
          c.add(glowCeiling, "radius", 0.0, 1.0).step(0.01);
          c.add(glowCeiling, "rampFrom", 0, 0.99, 0.001).name("ramp starts at (nearness)");
        }
        // ⛔ THE AFTERIMAGE's DIALS (the Builder's takes, delegated by Carl; `HERO_TRAILS`): per 1/60 s
        if (trailsMode && gui) {
          const a = gui.addFolder("Afterimage (the blobs' trails, two bursts)");
          a.add(HERO_TRAILS, "damp", 0.5, 0.99, 0.001).name("damp (kept a frame)");
          a.add(HERO_TRAILS, "fade", 0, 0.02, 0.0005).name("fade (lost a frame)");
          a.add(trailsNow, "burst").name("burst now (0 none)").listen().disable();
          a.add(trailsNow, "active").name("trails drawing").listen().disable();
        }
        // the Glow and Afterimage folders are made here, after `setupGui`: restored as Carl left them too
        if (gui) {
          restoreFolders(gui);
          openNewDials(gui);
        }
        post.warm().then(() => void performance.mark("hero:PostWarmDone"));
      }
    };
    start().catch((e: unknown) => {
      container.dataset.heroError = String(e);
      console.error("[hero bench] the renderer did not start", e);
    });

    return () => {
      live = false;
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("resize", flowScale);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      renderer?.setAnimationLoop(null);
      // the Inspector's panel (`?inspector=1`), appended beside the canvas by three
      (renderer?.inspector as { domElement?: HTMLElement } | undefined)?.domElement?.remove();
      controls?.dispose();
      gui?.destroy();
      stats?.dom.remove();
      timer.dispose();
      grid?.geometry.dispose();
      (grid?.material as THREE.Material | undefined)?.dispose();
      mouldLine?.geometry.dispose();
      (mouldLine?.material as THREE.Material | undefined)?.dispose();
      post?.dispose();
      hero.dispose();
      renderer?.domElement.remove();
      renderer?.dispose();
    };
  }, []);
  return (
    <>
      <div ref={box} data-hero-bench="" className="fixed inset-0 overflow-hidden bg-[#050505]" />
      {/* ⛔ THE STILL OF THE COLONNADE (`ENV_STILL`): fetched from the first byte; the <img> itself is made by the script, a
          child of <body> (React 19's hydration skips unexpected tags there; above the canvas, under the 2D's z-index 1) — not in
          JSX, so no lint suppression (`@next/next/no-img-element`) */}
      <link rel="preload" as="image" href={ENV_STILL.src} fetchPriority="high" />
      {/* ⛔ THE FLOWING OPENING's 2D (`FLOW_INK`'s header): the home page's hero markup, hidden; shown and started by the script
          as the HTML is parsed (not for `?open=a`; hydration leaves the script's styles: `suppressHydrationWarning`) */}
      <style>{FLOW_KEYFRAMES}</style>
      {/* (no kerning: the 3D text's typeface has none — `three`'s typeface JSON carries advances only — so a kerned 2D would
          drift from its face letter by letter; measured: line 1 9 px wider in 3D, line 2 2 px narrower) */}
      <div id="hero-flow-2d" suppressHydrationWarning className="pointer-events-none fixed inset-0 overflow-hidden" style={{ display: "none", zIndex: 1, color: FLOW_INK, fontKerning: "none", fontVariantLigatures: "none" }}>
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
      <script dangerouslySetInnerHTML={{ __html: FLOW_SCRIPT }} />
      {/* ⛔ THE HOME PAGE's HERO TEXT, OVER THE VIEW — a GUIDE (Carl: *"The text will be the size it is now"*), the home
          page's own markup and classes (`app/page.tsx`'s hero section). ⚠ The THIRD copy (with `marching-bench.tsx`): if
          the home page's text changes, this does not follow. Replaced by the three.js text in step 3. Clicks pass through */}
      <div ref={homeText} className="pointer-events-none fixed inset-0 text-white" style={{ display: "none" }}>
        <div className="h-[81px]" />
        <section className="min-h-[calc(100*var(--vh)-81px)] flex items-center [&>div]:w-full">
          <Container>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] max-w-2xl">
              Websites built <br />
              to be seen.
            </h1>
            <p className="mt-8 text-base text-neutral-400 max-w-lg leading-relaxed">
              We show you what your website could be, <br className="hidden sm:block" />
              then we build you a site for sore eyes.
            </p>
          </Container>
        </section>
      </div>
    </>
  );
}
