/**
 * ⛔ SHOT 1's MOVE — CAM 1: HOME → the END, an ARC with the aim turned continuously so the headline and the subtext are never
 * out of shot (Carl, 10 December 2026; D-101, `live-work/hero-shot-list.md`, SHOT 1). The ONE SOURCE of the move: the camera
 * bench places it as a Cam 1 clip (Carl: *"Cam 1 movement clip should go on the timeline"*); the hero will play the bench.
 *
 * THE FOUR CHUNKS (Carl: *"First we establish position. Then what sort of movement between positions. Then timing ... Then
 * what does the camera do"*):
 * 1. POSITION — HOME (set in stone) → the END (Carl's Camera panel: *"This is shot 1 end position."*).
 * 2. MOVEMENT — *"The movement should be an arc"*; *"the path and the aim happen at the same time continuallt keeping the
 *    text/subtext in shot"*: round the vertical through the origin, azimuth, horizontal radius and height each linear in the
 *    move's progress s; the look-at point linear from HOME's target to the END's; then a PAN (a turn about the vertical)
 *    from `SHOT1.panDeg`, solved so the text's horizontal centre moves evenly from where HOME shows it to where the END
 *    shows it — 0° at both ends (the two frames exact), 7.4° left at its most (~60%).
 * 3. TIMING — `moveS` 4.4 s (*"4.4s sounds good for momement. Its slower and gentler"*), from the 3D headline FULLY GROWN
 *    (*"Wait while its fully grown"*); eased in and out (a raised cosine) — ⚠ the ease is the Builder's, PROVISIONAL.
 * 4. THE CAMERA — the lens unchanged (45° vertical); no roll.
 *
 * ⛔ GENERATED, the pan table: `project-intelligence/live-work/scripts/shot1-move-generate-10-december.mjs` (the hero's own
 * camera at HOME and its text meshes, Carl's window 1401 × 695; every vertex of both texts in shot at 101 steps, the
 * tightest 0.046 of the half-frame at ~68%). ⚠ RE-RUN IT if the text's layout, HOME or the END changes — nothing checks it.
 * The world is the camera bench's: the hero's, in CENTIMETRES, the floor at 0 (`hero-frame.ts`). Pure: no three, no imports.
 */
export const SHOT1 = {
  /** HOME (the hero's `HOME`, read from its camera: `[0, -49.20000000000013, 2566.2]` → `[0, 0, 0]`, hero units) */
  home: { position: [0.0, 88.0324, 581.7892], target: [0.0, 99.1867, 0.0] },
  /** the END — Carl's Camera panel, 10 December 2026: −5.52 · 0.58 · 1.84 m → −0.03 · 0.85 · −0.11 m (to the cm).
   *  ⛔ RAISED 8 cm, 0.58 → 0.66 m (Carl, 19 December 2026, session 2, the header over the scene on the home page: *"From home
   *  angle the arc so the logo doesnt touch the W then connect the mobes together"* … *"It can be vlose but put some pixels
   *  between them"*). The arc's height runs linearly from HOME, so the whole arc ANGLES UP from HOME (HOME unchanged); the
   *  push starts here by construction (`BLOBS_SHOT.start`): connected. MEASURED (`live-work/scripts/hero-shot1-clear-mark-19-
   *  december.mjs`, 1882 × 945 canvas): the headline's top under the mark and "Web Design" — the mark's bottom y 81 — was 67 at
   *  the END (inside the mark); now 97 (16 px clear), the END the closest of the whole arc; the push never higher than its
   *  start (`pushLiftCm` 50). Both texts still in shot all the way (the subtext's bottom ≤ 903 of 945, the sides 43 … 895):
   *  ⚠ the pan table below was solved for the old END and NOT re-solved — the shot's rule checked by that measurement only.
   *  (+6 cm: 8 px; +20 cm: 62 px but the subtext 5 px out of frame) */
  end: { position: [-552, 66, 184], target: [-3, 85, -11] },
  /** the pan (°, + = LEFT) at s = 0, 0.01 … 1 (the last pinned to 0: the solve's residual there was −0.012°) */
  panDeg: [
    0, 0.1984, 0.3951, 0.5901, 0.7833, 0.9749, 1.1646, 1.3525, 1.5385, 1.7227,
    1.905, 2.0853, 2.2637, 2.44, 2.6143, 2.7866, 2.9567, 3.1247, 3.2905, 3.454,
    3.6153, 3.7713, 3.9245, 4.0753, 4.2236, 4.3694, 4.5127, 4.6534, 4.7915, 4.9269,
    5.0596, 5.1894, 5.3163, 5.4403, 5.5613, 5.6793, 5.7941, 5.9058, 6.0142, 6.1192,
    6.2209, 6.319, 6.4136, 6.5045, 6.5917, 6.6751, 6.7545, 6.8299, 6.9012, 6.9682,
    7.0309, 7.0892, 7.1428, 7.1918, 7.2359, 7.2751, 7.3091, 7.3379, 7.3613, 7.3791,
    7.3912, 7.3973, 7.3974, 7.3911, 7.3784, 7.359, 7.3326, 7.2991, 7.2584, 7.2122,
    7.1581, 7.096, 7.0255, 6.9463, 6.8581, 6.7607, 6.6536, 6.5365, 6.4087, 6.2699,
    6.12, 5.9585, 5.7849, 5.5987, 5.3994, 5.1866, 4.9597, 4.7181, 4.4612, 4.1885,
    3.8993, 3.5929, 3.2687, 2.9259, 2.5639, 2.182, 1.7793, 1.3552, 0.9145, 0.4626,
    0,
  ] as readonly number[],
  /** the move's length, s (Carl) */
  moveS: 4.4,
  /** the vertical field of view, ° (HOME's lens, unchanged) */
  fov: 45,
  /** ⛔ ON THE BENCH's TIMELINE ONLY: HOME held this long before the move — the 3D headline fully grown on a FAST load
   *  (`FLOW_TIMES.growAt` 0.75 + `FLOW_OPENING.growS` 2.0, `hero-scene.ts`; ⚠ a copy, unasserted: the hero starts the move on
   *  its own event, later on a slow load) */
  benchHoldS: 2.75,
  /** ⛔ ON THE BENCH's TIMELINE ONLY: the clip's whole length — the END held past the blobs (Carl: *"a continuous shot up until
   *  the blobs at least"*): on a fast load the move ends 7.15 s, the reveal 10.95 s, the logo's fade to the lean 12.15 s, the
   *  blobs born STORY 5.33 → 7.03 s and dancing to 17.03 s → ~29.2 s. Trim it on the bench */
  benchClipS: 30,
} as const;

/** the raised-cosine ease (in and out) — PROVISIONAL */
export const shot1Ease = (x: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;

/** the pan at progress s (°), Catmull–Rom through the table */
function panAt(s: number): number {
  const p = SHOT1.panDeg;
  const n = p.length - 1;
  const f = Math.min(1, Math.max(0, s)) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const u = f - i;
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}

export type Shot1Pose = { x: number; y: number; z: number; yaw: number; pitch: number; fov: number; target: [number, number, number] };

/** ⛔ THE POSE at the move's progress s (0 = HOME, 1 = the END): position in cm, `target` the look-at point (cm), and the
 *  bench rig's angles — `yaw` (+ = left) and `pitch` (+ = up), degrees, three's YXZ (forward = (−cos p sin y, sin p, −cos p cos y)) */
export function shot1PoseAt(s: number): Shot1Pose {
  const { home, end } = SHOT1;
  const L = (a: number, b: number) => a + (b - a) * s;
  const az = (q: readonly number[]) => Math.atan2(q[0], q[2]);
  const rh = (q: readonly number[]) => Math.hypot(q[0], q[2]);
  const A = L(az(home.position), az(end.position)), R = L(rh(home.position), rh(end.position));
  const x = R * Math.sin(A), y = L(home.position[1], end.position[1]), z = R * Math.cos(A);
  const t = [L(home.target[0], end.target[0]), L(home.target[1], end.target[1]), L(home.target[2], end.target[2])];
  // the look direction, turned about the vertical by the pan (+ = left: −z toward −x)
  const th = (panAt(s) * Math.PI) / 180;
  const dx0 = t[0] - x, dy = t[1] - y, dz0 = t[2] - z;
  const dx = dx0 * Math.cos(th) + dz0 * Math.sin(th), dz = -dx0 * Math.sin(th) + dz0 * Math.cos(th);
  const len = Math.hypot(dx, dy, dz);
  const yaw = (Math.atan2(-dx, -dz) * 180) / Math.PI;
  const pitch = (Math.asin(dy / len) * 180) / Math.PI;
  return { x, y, z, yaw, pitch, fov: SHOT1.fov, target: [x + dx, y + dy, z + dz] };
}

/** the pose on the BENCH's timeline at clip time T (s): HOME held `benchHoldS`, the move over `moveS`, the END held */
export const shot1BenchPoseAt = (T: number) => shot1PoseAt(shot1Ease((T - SHOT1.benchHoldS) / SHOT1.moveS));

/** a pose looking from `position` at `target` (cm), in the bench rig's angles (as `shot1PoseAt`) */
export function poseLooking(position: readonly number[], target: readonly number[], fov: number): Shot1Pose {
  const [x, y, z] = position;
  const dx = target[0] - x, dy = target[1] - y, dz = target[2] - z;
  const len = Math.hypot(dx, dy, dz);
  return {
    x, y, z, fov,
    yaw: (Math.atan2(-dx, -dz) * 180) / Math.PI,
    pitch: (Math.asin(dy / len) * 180) / Math.PI,
    target: [target[0], target[1], target[2]],
  };
}

/**
 * ⛔ CAM 2 — STATIC, its first use: THE FRONT OF THE LOGO, the leap (Carl, 10 December 2026; D-101). Position: Carl's Camera
 * panel (*"this is all from the same static position for Cam 2"*): 2.24 · 1.04 · 1.83 m → 0.00 · 0.96 · 0.00 m, 45° (to the
 * cm; his panel read turn +50.8°, tilt −1.5°). *"close to the plinth, looking left"*, *"not in the middle of the blobs"*.
 * ⚠ Static NOW: *"When the blobs appear and do their dance then its going to move and get funky!"* (a later chunk).
 */
export const CAM2 = { position: [224, 104, 183], target: [0, 96, 0], fov: 45 } as const;
export const cam2Pose = () => poseLooking(CAM2.position, CAM2.target, CAM2.fov);

/**
 * ⛔ THE EDIT — ONE SOURCE, in STORY time (0 = the lean: the logo fully in), each cut ANCHORED TO THE SCENE's EVENTS (the hero
 * reads them live: `hero.direction`, `hero-scene.ts`):
 * - Cam 1 lingers on the leaning logo (its back) until `cam2InBeforeLiftoffS` before LIFT-OFF;
 * - CAM 2 (the front) for the leap, the landing and the wobble, until `cam2OutBeforeEndS` before the ARRIVAL's END (the wobble
 *   done); then back to Cam 1 and THE BLOBS' SHOT (`BLOBS_SHOT`, below: the push that arcs round the front; 11 December).
 * ⛔ TAKE 2 (Carl, 10 December 2026: *"im not happy with the cut. Even though the direction is right it feels to quick, too
 * jarring at this stage in the scene."* … *"We should linger on the logo with Cam 1 for longer. Just before the jump - then
 * switch to Cam 2 and stay there longer. We should get the landing from Cam 2. As we are coming out of the wobble - then back
 * to Cam 1 and the push in for the blobs appearance as the logo transforms."*). The 0.4 s leads are the Builder's, takes.
 * ⚰️ Take 1: in at STORY 0 (then 0.3, Carl: *"300ms later"*), out 0.2 s before touchdown.
 * THE BENCH's TIMELINE is one fixed clock — a FAST load with the beats: the headline grown 2.75 s, the move 4.4 s, the reveal
 * 3.8 s (Carl), the logo's fade 1.2 s (`OPENING.logoFadeS`) → STORY 0 at `benchStory0S` 12.15 s; lift-off STORY 2.0 s
 * (`ARRIVAL.holdS`), the arrival's end STORY 4.7 s (touchdown 2.7 + `LAND_WOBBLE` 2.0). ⚠ The bench's numbers are copies of
 * `hero-scene.ts`'s, UNASSERTED (this file stays pure for the bench): change one there, change it here.
 */
export const EDIT = (() => {
  const ms = (v: number) => Math.round(v * 1000) / 1000; // whole milliseconds: 12.15, not 12.149999…
  const cam2InBeforeLiftoffS = 0.4, cam2OutBeforeEndS = 0.4, revealS = 3.8;
  const benchStory0S = ms(SHOT1.benchHoldS + SHOT1.moveS + revealS + 1.2);
  const benchLiftoff = 2.0, benchArrivalEnd = 2.7 + 2.0;
  return { revealS, cam2InBeforeLiftoffS, cam2OutBeforeEndS, benchStory0S, cam2InS: ms(benchStory0S + benchLiftoff - cam2InBeforeLiftoffS), cam2OutS: ms(benchStory0S + benchArrivalEnd - cam2OutBeforeEndS) };
})();

/**
 * ⛔ THE FLOWING OPENING's BEATS, THE 2D SUBTEXT, THE OPENING's NOMINAL TIMES — MOVED HERE VERBATIM from `hero-scene.ts`
 * (19 December 2026, session 2; `live-work/structural-note-hero-on-the-site-19-december.md`): this file is pure (no three),
 * so the page's light opening (`hero-opening.tsx`, server-rendered, the first paint) reads them without loading the scene.
 * Their reasoning stays where it was written: `hero-scene.ts`, above `SUBTEXT_HIDDEN` (the flowing opening's header).
 */
// `headFadeS` 1.5 → 3.0 (Carl, 19 December 2026: *"Have the 2d text start at 1s after the picture but make the fade in longer.
// As long as something is happening on screen, thats engagement."*; the bench's `ENV_STILL`). ⚠ `FLOW_TIMES.growAt` follows
// (0.75 → 1.5 s): with the still the growth waits for the hand-over anyway; without it (`?still=off`) the growth may start
// 0.75 s later than before
export const FLOW_OPENING = { headFadeS: 3.0, growFrac: 0.5, growS: 2.0, subFrac: 0.28, subLineS: 3.3, subGapS: 2.95, lagFrac: 0, letterGrowS: 0.5, sub3dAt: 0.6, subFadeS: 1.0, textOutS: 0.25, moveS: SHOT1.moveS, revealS: EDIT.revealS } as const;
/** ⛔ THE 2D SUBTEXT DROPPED (Carl's idea, 9 December 2026: revealed in 3D only, up close — the 2D registers at HOME only, and
 *  the reveal comes after the camera has left it; D-101): `hero-bench.tsx` never fades it in */
export const SUBTEXT_2D = false;
/** the flowing opening's nominal times (s on its clock): where the bench's HTML schedules its own reveal (one source) */
export const FLOW_TIMES = (() => {
  const f = FLOW_OPENING;
  const growAt = f.headFadeS * f.growFrac;
  const sub1 = growAt + f.subFrac * f.growS;
  return { growAt, sub: [sub1, sub1 + f.subGapS] as const };
})();

/**
 * ⛔ THE BLOBS' SHOT — CAM 1 AGAIN, THE PUSH THAT ARCS ROUND (Carl, 11 December 2026; D-101). From the cut back to Cam 1
 * (`EDIT.cam2OutBeforeEndS` before the arrival's END, the wobble done) the camera leaves shot 1's END: *"i like the push in
 * past the text and getting closer to the logo coming apart. we can, like screenshot 5, arc around while keeping the blobs as
 * the primary subject of interest"* … *"A moving camera and moving blobs."*
 * 1. POSITION — the START is shot 1's END (where the cut lands); the END Carl's (*"if we cut to about here, we get close to the
 *    blobs and get the tint of the text in"*), read from the bench's remembered camera: 1.92 · 0.83 · 1.95 m → −0.25 · 0.76 ·
 *    0.15 m (to the cm). ⚠ Cam 2's bearing (turn +50.2° vs +50.8°), ~35 cm closer: reached by the MOVE, never by a cut back.
 * 2. MOVEMENT — take 1, the Builder's: round the vertical through the origin (as shot 1), ~116° round the FRONT; the radius
 *    FRONT-LOADED (1 − (1 − s)²: the push in past the text first), the azimuth BACK-LOADED (s²: the swing round the front in the
 *    second half, as the text's blob-lit faces turn to the camera); height linear (⚠ + `pushLiftCm` since 19 December 2026: the
 *    push rises off the header's mark); the aim linear between the two look-at
 *    points (both on the logo: the blobs the subject). The path stays 1.8 – 2.9 m in front of the text (its slab z −8 … 0 cm,
 *    `live-work/scripts/hero-text-bounds-11-december.mjs`); 7.9 m long.
 * 3. TIMING — `moveS` 4.8 s, PLACEHOLDER: shot 1's average pace (7.3 m in 4.4 s, Carl's *"slower and gentler"*); the raised
 *    cosine. Chunk 3 is Carl's.
 * 4. THE CAMERA — the lens unchanged (45°); no roll.
 */
export const BLOBS_SHOT = {
  start: SHOT1.end,
  /** Carl's "about here", 11 December 2026 (raw hero units `[846.4, -70.7, 861]` → `[-108.4, -103, 66.8]`) */
  end: { position: [192, 83, 195], target: [-25, 76, 15] },
  /** ⛔ A BEAT ON THE CUT (11 December 2026; Carl's hold rule, *"We should not cut on a moving camera"*, and the film review: the
   *  shot opened ON the move): shot 1's END held this long after the cut back before the arc starts. Taken from the mirrored
   *  move (`BLOBS_MOVE.moveS` 5.2 → 4.7), so the 2 s holds Carl set stay 2 s */
  beatS: 0.5,
  moveS: 4.8,
  fov: 45,
  /**
   * ⛔ THE PUSH RISES OFF THE HEADER's MARK (Carl, 19 December 2026, session 2; D-101). On the home page the header sits over
   * the scene, and the push carried the headline's "W" up into the gold mark: *"its the push in movement thats the problem as
   * it passes over the text"*; his fix, a height change for the push and then the arc, *"angled downwards"*. MEASURED
   * (`live-work/scripts/hero-push-header-clash-19-december.mjs`, 1896 × 946): the headline is ABOVE the camera's eye line, so
   * pushing closer makes it climb the frame and a LOWER camera makes it climb faster — the W's top under the mark rose from
   * y 67 (the start, *"tolerable"*) to 29 as before; down 20 → 14, down 40 → 0; UP 40 → 60. Carl: *"So i had the right idea,
   * judy in the wrong direction?"* (yes) … *"no, just build it."* → the camera RISES during the push and settles as the
   * arc runs: + `pushLiftCm` × (1 − (1 − fr)³) × (1 − fa) (fr the push's front-loaded progress, fa the arc's back-loaded;
   * the cube makes the rise ARRIVE EARLY — the clash is the push's first tenth) — 0 at both ends (shot 1's END and Carl's
   * END unchanged, the cut and the next shot untouched), ~24 cm at s 0.1, ~40 cm at its most (s ~0.35). MEASURED: the W's
   * highest under the mark y 64 (the start 67; before, 29); below the header band from s 0.05. ⚰️ Take 1 the same day:
   * `fr × (1 − fa)` at 40 cm, the rise too late — y 40. The aim unchanged (on the logo). Was: the height linear, 0.58 → 0.83 m.
   */
  pushLiftCm: 50,
} as const;

/** ⛔ THE POSE at the blobs' shot's progress s (0 = shot 1's END, 1 = Carl's END) — take 1's path (above) */
export function blobsPoseAt(s: number): Shot1Pose {
  const { start, end } = BLOBS_SHOT;
  const c = Math.min(1, Math.max(0, s));
  const L = (a: number, b: number, u: number) => a + (b - a) * u;
  const az = (q: readonly number[]) => Math.atan2(q[0], q[2]);
  const rh = (q: readonly number[]) => Math.hypot(q[0], q[2]);
  const fr = 1 - (1 - c) * (1 - c), fa = c * c;
  const A = L(az(start.position), az(end.position), fa), R = L(rh(start.position), rh(end.position), fr);
  // (the height: linear, + the push's rise off the header's mark, `pushLiftCm`)
  const rise = 1 - (1 - fr) ** 3; // the rise ARRIVES EARLY (the clash is the push's first tenth)
  const position = [R * Math.sin(A), L(start.position[1], end.position[1], c) + BLOBS_SHOT.pushLiftCm * rise * (1 - fa), R * Math.cos(A)];
  const target = [0, 1, 2].map((k) => L(start.target[k], end.target[k], c));
  return poseLooking(position, target, BLOBS_SHOT.fov);
}

/**
 * ⛔ THE BLOBS' SHOT, PART 2 — HOLD, A MIRRORED ARC THAT CLIMBS, HOLD (Carl, 11 December 2026; D-101). The arc above lands at
 * Carl's END and the camera then sat still ~9.2 s to the cut. Carl: *"At the start of the 9.2 seconds it should hold, not
 * move immediately. Then at the end of the movement, hold from that POV. We should not cut on a moving camera. It needs to
 * move left, away from Cam 2."* … *"Lets have the holds at 2s each. That gives us 5.2s to execute the movement. i asked about
 * the angle for mirroring it on the other side, but if we arc it, let it climb in height slowly while keeping the lens on
 * the blobs."* … *"so it will do a mirrored arc and climb just over half a meter?"* (yes) … *"we can leave them in for now.
 * WE can always zoom slightly to keep them out of shot if we have to."* (the text's right end enters the frame's left).
 * - POSITION: from the END (44.6° from the z axis, 2.74 m out, 0.83 m up) round the FRONT to its MIRROR (−44.6°, the same
 *   2.74 m), climbing `climbCm` to the top of the headline's top line (1.36 m; `live-work/scripts/hero-headline-lines-11-
 *   december.mjs`).
 * - THE AIM: from the END's look-at point (unchanged, so the hold carries on) to `endTarget`, where the blobs' centre is in
 *   the end hold (`live-work/scripts/hero-blob-centroid-11-december.mjs`: ~(−0.15, 1.21, 0.02) m dancing → ~(0.65, 1.12,
 *   −0.25) m at STORY ~17.3 s, gathering toward the c).
 * - TIMING: `holdS` after the arc lands, the move over `moveS`, the raised cosine; then held to the cut (as the blobs become
 *   one, live: ~2.0 s on this PC — the end hold is the cut's time less the move's end).
 * - THE LENS: 45° to the z axis's crossing, then zoomed in to `endFovDeg` by the move's end (no text in the end hold).
 */
export const BLOBS_MOVE = {
  holdS: 2,
  /** 5.2 s (the 9.2 s less Carl's two 2 s holds) less the beat on the cut back (`BLOBS_SHOT.beatS`) */
  moveS: 4.7,
  /** the mirror of the END's angle from the z axis (°) */
  endAzDeg: -44.6,
  /** the climb (cm): 0.83 → 1.36 m */
  climbCm: 53,
  /** the look-at point at the move's end (cm) */
  endTarget: [65, 112, -25],
  /** ⛔ THE ZOOM (Carl: *"The speed and the flow are good. the text left in shot as we swing around is not. As we cross the z
   *  axis, gently zoom in so there is no text in the end hold position."*): the vertical field of view at the move's end (°),
   *  from 45° — from crossing the z axis (the azimuth's 0) to the move's end, the raised cosine of that stretch. MEASURED
   *  (`live-work/scripts/hero-end-hold-zoom-11-december.mjs`, every text vertex from the end pose at Carl's window 1401 × 695):
   *  no text at 37.2° or narrower; 35° leaves the nearest letter ~6% past the frame's left edge. ⚠ At Carl's window: a wider
   *  window shows more to the sides */
  endFovDeg: 35,
} as const;

/** ⛔ THE POSE at the move's progress s (0 = the arc's END, 1 = the mirrored, raised end) */
export function blobsMovePoseAt(s: number): Shot1Pose {
  const c = Math.min(1, Math.max(0, s));
  const { end } = BLOBS_SHOT;
  const L = (a: number, b: number) => a + (b - a) * c;
  const a0 = Math.atan2(end.position[0], end.position[2]);
  const A = L(a0, (BLOBS_MOVE.endAzDeg * Math.PI) / 180);
  const R = Math.hypot(end.position[0], end.position[2]);
  const position = [R * Math.sin(A), end.position[1] + BLOBS_MOVE.climbCm * c, R * Math.cos(A)];
  const target = [0, 1, 2].map((k) => L(end.target[k], BLOBS_MOVE.endTarget[k]));
  // the zoom: from the z axis's crossing (the azimuth 0) to the move's end
  const c0 = a0 / (a0 - (BLOBS_MOVE.endAzDeg * Math.PI) / 180);
  const z = shot1Ease((c - c0) / (1 - c0));
  return poseLooking(position, target, BLOBS_SHOT.fov + (BLOBS_MOVE.endFovDeg - BLOBS_SHOT.fov) * z);
}

/**
 * ⛔ THE AFTERIMAGE's TWO BURSTS (Carl, 14 December 2026, session 3; D-101; `live-work/structural-note-hero-afterimage-14-december.md`,
 * APPROVED: *"No, just build it. if you film it i will give you feedback on it."*). PURPOSE: *"the shock of the landing of the
 * logo makes it come apart. The effect of the afterimage are a couple of moments of discombobulation."* / *"the blobs momentary
 * confusion. They merge frequently, trying to get the collective wherewithal to reform the logo"*. The trails are the BLOBS'
 * only (*"no, just the blobs"*); the look (damp, fade) is `hero-post.ts`'s `HERO_TRAILS`. In STORY time, from the live clock:
 * - BURST 1, in HOLD 1 (after the push-arc): ON at the hold's FIFTH merge (Carl: *"on hold 1 pick 5."*; measured STORY 10.27,
 *   blobs 5 and 8; the merges from `hero.merges`, the scene's own blob centres), for `onS` (the Builder's: Carl, *"youre at
 *   liberty to play with the settings ... just male it fit in the time frame we have"*).
 * - BURST 2, in the mirrored arc (the camera moving; masked to the blobs, so only they trail): Carl's two stills from the end
 *   hold's film, STORY 14.83 → 15.92 (*"start it here and keep it on. Not dor single frames, the eyr will miss it ... then end
 *   it here. on and off"*) — kept as offsets from the arc's start (measured 11.62), so it moves with the edit.
 * - ⛔ THE OFF (Carl: *"when the order is given to off, the after image doesnt stop having ab effect. What ever trails are there
 *   would complete."*): at a burst's end no new trail is laid; those there decay at their own rate (rule 16).
 */
export const AFTERIMAGE = {
  burst1: { mergeInHold: 5, onS: 0.9 },
  burst2: { fromAfterArcS: 3.21, toAfterArcS: 4.3 },
} as const;
/** hold 1's start (STORY s): the cut back, the beat, the push-arc — as `hero-bench.tsx`'s `direct` places them (one set of constants) */
export const blobsHold1At = (arrivalEndS: number) => arrivalEndS - EDIT.cam2OutBeforeEndS + BLOBS_SHOT.beatS + BLOBS_SHOT.moveS;
/** the mirrored arc's start (STORY s): hold 1's end */
export const blobsArcAt = (arrivalEndS: number) => blobsHold1At(arrivalEndS) + BLOBS_MOVE.holdS;

/** ⛔ CAM 1's whole clip on the BENCH's timeline at clip time T (s): shot 1 (`shot1BenchPoseAt`), then from `EDIT.cam2OutS`
 *  (the cut back) the blobs' shot over `BLOBS_SHOT.moveS`, a hold, the mirrored arc (`BLOBS_MOVE`), held */
export const cam1BenchPoseAt = (T: number) => {
  const arcAt = EDIT.cam2OutS + BLOBS_SHOT.beatS; // the beat on the cut back
  const moveAt = arcAt + BLOBS_SHOT.moveS + BLOBS_MOVE.holdS; // 11 December: the hold, the mirrored arc, the hold
  if (T >= moveAt) return blobsMovePoseAt(shot1Ease((T - moveAt) / BLOBS_MOVE.moveS));
  return T >= EDIT.cam2OutS ? blobsPoseAt(shot1Ease((T - arcAt) / BLOBS_SHOT.moveS)) : shot1BenchPoseAt(T);
};

/**
 * ⛔ THE SOLIDIFYING AND THE RAIN — ONE ANGLE, CAUGHT ON THE FALL (Carl, 11 December 2026; D-101). His rain close-up (*"Looking
 * right we should be this close"*), and from the same place, the re-forming logo in the mould cut by the frame's top: *"This
 * is a great angle. The only problem is the logo should be centred in the frame before it falls ... So if the logo could be
 * followed down to the rain close up position that would work great."* Of the follow: *"i will go with 2"* (CAUGHT, like an
 * operator: a beat after the drop, settling after the landing — not locked to the logo).
 * 1. POSITION — `rain`: Carl's close-up (read from the bench's remembered camera: 0.59 · 0.43 · 1.35 m → 1.35 · 0.51 · −0.05 m,
 *    to the mm), for the solidifying AND the rain; while the logo is in the mould the AIM is raised by the fall's height
 *    (`dropCm`, the scene's, live) so the logo is centred.
 * 2. MOVEMENT — STILL THROUGH THE FALL (the logo drops through a fixed frame), then the aim TILTED DOWN by `dropCm`, from
 *    `tiltAfterLandS` after the landing over `tiltS`, the raised cosine (inside the 2 s wobble). Then held: the rain.
 *    ⚰️ Take 2 (the tilt following the fall from 0.1 s after the drop): Carl: *"that has the same effect. its Einstein in an
 *    elevator. 2 moving objects cancel each other out, no fall is detected."*
 *    ⚰️ Take 1 (the camera itself raised, then a PEDESTAL down with the aim): Carl: *"No, the fall is lost. Put the camera in
 *    the rain position and tilt the lens up and then follow it down."*
 * 3. TIMING — anchored to the scene's live events: the cut at the blobs becoming one (`cutBeforeMergeS`, `mergeS`); the
 *    fall (`hardS`, `landS`). The connecting shot from the blobs: to come (Carl). The tilt's delay and length: the Builder's.
 * 4. THE CAMERA — 45°, no roll.
 */
export const SOLID_SHOT = {
  /** the rain close-up (cm): raw hero units `[261.7, -247.6, 594.3]` → `[594.6, -214.2, -21.1]` */
  rain: { position: [59.3, 43.1, 134.7], target: [134.8, 50.6, -4.8] },
  /** ⛔ A LONGER LENS, THE SAME FRAME (11 December 2026; the film review, Carl: *"Implement them ... Make it more professional
   *  looking without losing the core ideas behind the shots."*): Carl placed the close-up at 45° (~29 mm full-frame); a
   *  close-up of an object reads truer on a longer lens from further back (the metal and bevels less stretched at the
   *  frame's edges, the background compressed — the product "hero" look). 30° (~45 mm) with the camera moved BACK along its
   *  own line to the look-at point by tan(22.5°) / tan(15°) = 1.55×, so the logo fills the frame as Carl framed it
   *  (`lensPose`). ⚰️ Was: 45° at Carl's position */
  fov: 30,
  /** ⛔ THE CUT from the blobs' held END (Carl: *"There is a moment when the blobs come together and they are one. As the
   *  second to last blob enters the main blob- thats when the cut should happen."*): this long before the second-to-last
   *  blob REACHES the gathering point (`mergeS`, live) — read from frames at the held END
   *  (`live-work/scripts/hero-merge-moment-11-december.mjs`): at −0.6 s a bump still joining, at −0.3 s one round mass, from 0
   *  the c filling. Then Carl: *"make the cut happen 500ms quicker"* → 0.3 + 0.5 = 0.8 s. ⚰️ Was: 0.3 s; before that 4 s before
   *  HARD (a placeholder; *"The cut should be sooner"*) */
  cutBeforeMergeS: 0.8,
  /** ⛔ take 3: the camera is STILL through the fall; the tilt down starts this long after the LANDING and takes `tiltS` */
  tiltAfterLandS: 0.15,
  tiltS: 0.8,
} as const;

/** the close-up's camera (cm): Carl's position moved back along its line to the look-at point so that `SOLID_SHOT.fov` frames
 *  what his 45° framed (the frame's height at the look-at point kept) */
export function solidCameraCm(): number[] {
  const { position: p, target: t } = SOLID_SHOT.rain;
  const k = Math.tan((45 * Math.PI) / 360) / Math.tan((SOLID_SHOT.fov * Math.PI) / 360);
  return [0, 1, 2].map((i) => t[i] + (p[i] - t[i]) * k);
}

/** ⛔ THE POSE at story time T, given the fall's live times (story s) and height (cm): at the rain close-up, the aim raised by
 *  `dropCm` until the follow, then TILTED down to the rain close-up's */
export function solidPoseAt(T: number, hardS: number, landS: number, dropCm: number): Shot1Pose {
  const { rain, tiltAfterLandS, tiltS } = SOLID_SHOT;
  const a = landS + tiltAfterLandS, b = a + tiltS;
  const raise = dropCm * (1 - shot1Ease((T - a) / Math.max(1e-3, b - a)));
  const up = (q: readonly number[]) => [q[0], q[1] + raise, q[2]];
  // ⛔ take 2: the camera STAYS at the rain close-up; only the AIM is raised and comes down (a tilt)
  return poseLooking(solidCameraCm(), up(rain.target), SOLID_SHOT.fov);
}

/**
 * ⛔ THE DRYING's ESTABLISHING SHOT — HIGHER, WIDER, SQUARE ON (Carl, 11 December 2026; D-101). After the run of close-ups
 * (Carl: *"The drying- a higher wider shot"*; the film review: re-establish the geography after close-ups). Carl's still, the
 * cloth hung above the blue logo, both centred: *"here is the establishing shot after the close up."*
 * 1. POSITION — read from the bench's remembered camera: 1.54 · 1.28 · 3.39 m → 1.54 · 1.35 · −0.01 m, turn 0.0°, tilt
 *    +1.1°, 45° (raw `[677.7, 128.2, 1496.9]` → `[677.7, 157, -5.6]`): square on to the logo's face, centred on it.
 * 2. MOVEMENT — ⛔ STATIC (take 3, 17 December 2026, below). ⚰️ Take 2: `DRY_PATH` below (in and down, then the tease); take 1: static.
 * 3. TIMING — the CUT from the rain close-up (still) as the cloth STARTS to fade in (`clothInS`, live; ~STORY 32.7 s on this
 *    PC): the rain, the code drops and the wash told in the close-up, the drying in the wide.
 */
/**
 * ⛔ TAKE 3 — STATIC, FROM THE RIGHT, THE TEXT IN FRAME (Carl, 17 December 2026, with a frame of this shot and a bench still
 * from the right: *"Place the camera to the right and keep the logo and cloth in frame as they are now but angle it so the text
 * is in frame ... make sure everything is frames well, balance, proportion, thats its straight. etc Keep the camera static."*).
 * SOLVED from the world, not placed by eye (`live-work/scripts/hero-dry-static-extents-17-december.mjs` → `-place-`): what the
 * frame holds — the headline and the subtext, the logo's WHOLE flight (the circle: to ~2.5 m up, ~0.8 m behind to ~0.7 m in
 * front), the HUNG cloth (to STORY 41.0: its exit after, up and back at 45°, is its own movement out of shot), the plinth's
 * rise to the cut. The camera LEVEL (no tilt: the arches' verticals stay vertical; no roll), turned 30° toward −x (the
 * Builder's, from 20°…40°: 30° puts the text at −0.63…−0.29 and the logo at −0.05…0.58 across the frame, Carl's still's
 * layout), at the CLOSEST place that holds it all inside margins of 6% across and 8% up and down, the group CENTRED (Carl's
 * 1896 × 946). 4.9 m from the logo, 1.46 m up; the logo at rest ~8% of the screen. ⚠ The cloth's box, not its silhouette.
 * Re-solved the same day for the LONGER hold (shot 6 deleted: to the cut to the high view, the plinth's full rise and the gold
 * on it): the same place within 0.4 cm — the logo's circle and the hung cloth set the frame, not the plinth.
 * ⚰️ Take 1–2 (11 December): `[153.6, 128.3, 339.4]` → `[153.6, 134.8, -1.3]`, square on, the text out of frame.
 */
export const DRY_SHOT = { position: [303.1, 146.2, 457.4], target: [189.8, 146.2, 261.0], fov: 45 } as const;
export const dryPose = () => poseLooking(DRY_SHOT.position, DRY_SHOT.target, DRY_SHOT.fov);

/**
 * ⛔ THE CLOTH CLOSE-UP — THE OUTLINE IN THE CLOTH, CUT INTO THE STATIC SHOT (Carl, 17 December 2026; D-101). Carl: *"We cut to
 * a close up of the cloth when the outline is first seen on it. When it reaches this point, when the outline is fully legible,
 * we cut back. There should be a small gap at the top of the screen and a small gap at the bottom. No actual logo is in
 * view"*; his frame square on, at STORY 38.72.
 * - TIMING, as the CIRCLE's ANGLES (one source with the scene's plan, `hero.circleTimeOfDeg`): IN at `inDeg` 176° — the shape
 *   first shows in the cloth (the 11 December record, `DRY_PATH`); OUT at `outDeg` 212.3° — Carl's frame's moment (38.72 on this
 *   PC; `live-work/scripts/hero-cloth-close-times-17-december.mjs`). ~2.0 s.
 * - POSITION — SOLVED (`hero-cloth-close-place-17-december.mjs`): SQUARE ON (looking −z), LEVEL, on the cloth's centre line;
 *   the cloth's top and hem — every measured box through the close-up, its bulge toward the camera included — 3% of the
 *   frame's height inside the top and bottom (ndc ±0.94), centred. 2.07 m in front of the cloth's nearest point, 1.86 m up.
 */
export const CLOTH_CLOSE = { inDeg: 176, outDeg: 212.3, position: [164.2, 186.3, 250.5], target: [164.2, 186.3, 23.8], fov: 45 } as const;
export const clothClosePose = () => poseLooking(CLOTH_CLOSE.position, CLOTH_CLOSE.target, CLOTH_CLOSE.fov);

/**
 * ⛔ THE DRYING WIDE's MOVE — IN AND DOWN ON A DIAGONAL, KEYED TO THE CIRCLE (Carl, 11 December 2026, session 2; D-101).
 * Carl: *"How it starts with a high wide shot with the cloth and logo visible. Then the backwards, circular rise, the logo as
 * its slows down to interact with the cloth. the visible outline as it pushes through. The sedate shot works well here."* …
 * *"The zoom is too late. An amorphous shape is first seen- thats when the zoom should start ... As soon as the c2b, whether
 * outline or logo, as soon as its there, then thats our main character."* … *"a zoom may not work, we are looking straight on.
 * moving the camera to get the same effect will. Moving the camera closer, while lowering on a diagonal allows us to frame the
 * space where the logo emerges."* — his four bench positions forward and down from the wide (to 1.54 · 0.68 · 2.83 m) are
 * `diagonal`: *"Those 4 positions are the principle ... The position of the camera will be determined whats happening on the
 * cloth and at what time."* … *"break it down into chunks ... Pick significant events and get the shot. Then, join the dots."*
 * … *"the trajectory of the logo is built on a circle. Youll have numbers somewhere that can help you."*
 * - THE EVENTS, as the CIRCLE's ANGLES (the logo: y 75(1 − cos θ), z −75 sin θ cm from where it stands; `hero-scene.ts`): the
 *   shape first shows at 176° (two faint marks, the 2 and the b — read by eye, frame-stepped, `live-work/scripts/hero-shape-to-
 *   exit-11-december.mjs`); the outline through to 200° (the circle slowed to 0.06× within ±45° of 186°); the logo's bottom
 *   out under the hem at 262°; the landing 360°. Their TIMES from the scene's own plan (`hero.circleTimeOfDeg`): one source.
 * - THE SHOTS (`keys`: `u` along the diagonal from `DRY_SHOT`, `pitch` the tilt up, turn 0°, 45°) — MEASURED from the logo's
 *   boxes through the circle (`live-work/scripts/hero-dry-geometry-11-december.mjs`, projected at Carl's 1401 × 695):
 *   176° the wide as Carl placed it; 200° 45% along, tilted up the LEAST that keeps the whole outline in (its top at 0.88 of
 *   the half-frame, the hem in); 262° 70% along (0.86 m up, 3.00 m out), tilted to CENTRE the fall: the logo from leaving the
 *   hem to the landing within ±0.90 — the furthest along that holds it (the whole descent from 200° fits one still frame only
 *   at the wide itself).
 * - JOINED: `u` through the three by a monotone cubic in TIME (still at both ends), the tilt eased key to key; STILL from 262°
 *   (Carl: a fall is seen through a STILL frame) to the landing. ⚠ 200° → 262° is quick (~0.6 s, the logo carried down the
 *   front in the cloth): the camera's last 25% and a 3.5° tilt down land there — the cost of being close for the outline
 *   and still for the fall. Take 1; the Builder's amounts.
 * ⚰️ The crane UP (takes 1–3: still, up 30 then 50 cm with the climb, the aim fixed): *"its hard to detect any camera movement
 * or zoom"*; the TEASE by the LENS after the landing (45° → 32°, cut on the move): *"The zoom is too late"* — their code went;
 * their checks (`hero-dry-move-check`, `hero-plinth-cut-check`) are of those takes.
 */
// ⚰️ UNUSED since 17 December 2026 (take 3: the drying shot static, `DRY_SHOT`): `DRY_PATH`, `dryPathPoseAt` and the tease's
// `dryTeasePoseAt` are kept as the record of take 2; `DRY_TEASE.cutAfterLandS` still times the cut into shot 6
export const DRY_PATH = {
  /** Carl's four positions' line, per unit of `u` (cm): the wide (1.28 · 3.39 m) → his fourth (0.68 · 2.83 m) */
  diagonal: [0, -60, -56],
  keys: [
    { deg: 176, u: 0, pitch: 1.093 },
    { deg: 200, u: 0.45, pitch: 7.2 },
    { deg: 262, u: 0.7, pitch: 3.7 },
  ],
} as const;

/** the drying wide's pose at story time `T`, given the story times of the three keys (`DRY_PATH.keys`) */
export function dryPathPoseAt(T: number, keyT: readonly number[]): Shot1Pose {
  const k = DRY_PATH.keys;
  const n = k.length;
  const t = Math.min(keyT[n - 1], Math.max(keyT[0], T));
  let i = 0;
  while (i < n - 2 && t > keyT[i + 1]) i++;
  const h = Math.max(1e-6, keyT[i + 1] - keyT[i]);
  const s = (t - keyT[i]) / h;
  // u: a monotone cubic (Fritsch–Carlson), still at both ends
  const d = (j: number) => (k[j + 1].u - k[j].u) / Math.max(1e-6, keyT[j + 1] - keyT[j]);
  const m = (j: number) => (j === 0 || j === n - 1 ? 0 : d(j - 1) * d(j) <= 0 ? 0 : (2 * d(j - 1) * d(j)) / (d(j - 1) + d(j)));
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  const u = h00 * k[i].u + h10 * h * m(i) + h01 * k[i + 1].u + h11 * h * m(i + 1);
  // the tilt: eased key to key
  const pitch = k[i].pitch + (k[i + 1].pitch - k[i].pitch) * shot1Ease(s);
  const P = DRY_SHOT.position;
  const pos = [0, 1, 2].map((j) => P[j] + DRY_PATH.diagonal[j] * u);
  const p = (pitch * Math.PI) / 180;
  return poseLooking(pos, [pos[0], pos[1] + 1000 * Math.sin(p), pos[2] - 1000 * Math.cos(p)], DRY_SHOT.fov);
}

/**
 * ⛔ AFTER THE LANDING — THE TEASE BY MOVING THE CAMERA, CUT ON THE MOVE (Carl, 11 December 2026 s2: *"The zoom gets you closer
 * and teases, the next shot is the "money shot"."* … *"It can cut on movement"* … *"moving the camera to get the same effect"*):
 * `afterLandS` after the landing the camera DOLLIES `pushFrac` of the way toward the gold (`logo`: its centre, raised by part
 * of the plinth's lift by the cut), eased in only, while its aim TILTS down from the fall's frame onto it over `tiltS` (the
 * fall is over: the tilt follows nothing that falls); shot 6 cuts in `cutAfterLandS` after the landing, mid-move, the plinth
 * part way up. ⚠ Take 1 pushed ALONG the fall frame's upward aim: the gold sat in the frame's bottom third under empty black
 * (seen on the check's frames) — hence the tilt. Amounts: the Builder's.
 */
export const DRY_TEASE = { afterLandS: 0.3, seconds: 3.0, tiltS: 1.8, pushFrac: 0.15, cutAfterLandS: 2.6, logo: [162.9, 66, -4] } as const;

/** the tease's pose `u` seconds after it starts (u ≤ 0: the path's end, still) */
export function dryTeasePoseAt(u: number): Shot1Pose {
  const end = dryPathPoseAt(Infinity, [0, 1, 2]);
  const c = 1 - Math.cos((Math.min(1, Math.max(0, u / DRY_TEASE.seconds)) * Math.PI) / 2); // ease in only
  const k = shot1Ease(u / DRY_TEASE.tiltS);
  const from = [end.x, end.y, end.z], L = DRY_TEASE.logo;
  const pos = from.map((v, i) => v + (L[i] - v) * DRY_TEASE.pushFrac * c);
  // the aim: from the fall frame's look-at point (at the logo's distance) to the gold
  const dist = Math.hypot(...L.map((v, i) => v - from[i]));
  const look = end.target.map((v, i) => v - from[i]);
  const len = Math.hypot(...look);
  const a0 = from.map((v, i) => v + (look[i] / len) * dist);
  return poseLooking(pos, a0.map((v, i) => v + (L[i] - v) * k), DRY_SHOT.fov);
}

/**
 * ⛔ SHOT 6 — THE PLINTH's RISE: THE NEXT ESTABLISHING SHOT (Carl, 11 December 2026, session 2; D-101). Carl's still: *"The
 * next establishing shot will be this for the plinth rise. Then we can work out whats in between."* — LOW, from the logo's
 * front RIGHT, looking left and slightly up: the gold large, the plinth's edge a diagonal, the text small on the left.
 * 1. POSITION — read from the hero's remembered camera (Carl's Chrome): raw `[1242.3, -171.6, 915.6]` →
 *    `[449.2, -207.2, -193.8]`, 45° · bench 2.82 · 0.60 · 2.08 m → 1.02 · 0.52 · −0.44 m.
 * 2. MOVEMENT — static (take 1).
 * 3. TIMING — the CUT from the drying wide (still through the fall) ON THE CIRCLE's LANDING (live: the scene's
 *    `circleInfo.landAt`): the plinth rises from that touchdown over 5 s, so the cut comes at it; the eye carries the landing
 *    across the cut. Filmed first (`live-work/scripts/hero-plinth-cut-film-11-december.mjs`). The cloth stays in shot and is
 *    LIFTED OUT back at 45° (`hero-scene.ts` `CLOTH_EXIT`; Carl: *"leave it in"*).
 * 4. THE CAMERA — 45°, no roll.
 */
// ⚰️ SHOT 6 DELETED (Carl, 17 December 2026: *"the next shot, tracking R to L - delete it."*): `PLINTH_SHOT`, `plinthPose`,
// `plinthMovePoseAt` unused, kept as the record; `PLINTH_MOVE.moveS` still counts in `highCutAfterLandS` (the high view's cut time)
export const PLINTH_SHOT = { position: [281.6, 60.3, 207.6], target: [101.8, 52.2, -43.9], fov: 45 } as const;
export const plinthPose = () => poseLooking(PLINTH_SHOT.position, PLINTH_SHOT.target, PLINTH_SHOT.fov);

/**
 * ⛔ SHOT 6's MOVE — A SLOW STRAIGHT TRUCK ACROSS THE GOLD TO THE MIRRORED ANGLE (Carl, 11 December 2026, session 2; D-101).
 * Carl, of what is left: *"Theres no more movement in the scene, except for lights. just a couple more shots."*; then: *"A slow
 * pan accross the logo. mirror the angle we are at now. Go in a straight line turning the lens as we go"* (his 9 December
 * candidate: *"look at the subtle way the gold changes because of the camera panning"*).
 * - POSITION: from shot 6 (front RIGHT, looking left) to its MIRROR across the logo's centre plane (`mirrorX`: the logo's and
 *   the plinth's centre line, x 1.63 m) — front LEFT, looking right; the same height and distance out.
 * - MOVEMENT: the camera in a STRAIGHT LINE between the two (a truck across the front, 2.1 m out); the aim TURNS with it — its
 *   look-at point carried from shot 6's to the mirrored one, so the gold slides from the frame's right, through the centre
 *   at the middle, to its left, while the reflections travel across the letters.
 * - TIMING: ⛔ FROM THE CUT INTO SHOT 6 (`DRY_TEASE.cutAfterLandS` after the landing; the plinth still rising), no hold —
 *   Carl: *"When the plinth rises, get rid of the 2s hold. the pan is slow enough, we dont need an establishing shot. in fact
 *   when we cut to the plinth just before the rise is completed, then do the pan. i feel some of the flow is lost the way we
 *   have it now."* — over `moveS` (Carl: *"make it 5s"*; ⚰️ the Builder's 10 s), the raised cosine (it leaves from rest),
 *   then held to the cut to the high view. ⚰️ Was: 2 s after the plinth had risen (Carl: *"hold for 2s, then move"*).
 * - THE CAMERA: 45°, no roll.
 */
export const PLINTH_MOVE = { mirrorX: 162.9, moveS: 5 } as const;

/**
 * ⛔ SHOT 7 — THE HIGH VIEW, THEN DOWN ONTO HOME: THE BOOKEND (Carl, 11 December 2026, session 2; D-101). Carl, a still from
 * the hero after dragging the mouse up from HOME (which ORBITS about HOME's aim point): *"i started from Home and tilted the
 * camera. i did it with a mouse so its not accurate. Feel free to tweak it so text and logo are on a stright line. Cut to here.
 * Hold for 1s and then move to Home."*
 * - POSITION: HOME's orbit raised STRAIGHT UP by `elevDeg` (no turn: the text and the logo level, on one line), the same
 *   distance (5.82 m) and aim point — read against his still by rendering 25°…55° (`live-work/scripts/hero-high-view-
 *   candidates-11-december.mjs`): 55° puts the spotlight's glow low in the frame and the text's size as his.
 * - TIMING: the CUT `cutAfterPanS` after shot 6's truck lands (off a still camera; the Builder's), held `holdS` (Carl's 1 s),
 *   then DOWN the same orbit to HOME over `moveS` (the Builder's), the raised cosine, the aim fixed — landing EXACTLY on HOME
 *   (`SHOT1.home`): the story's first frame again.
 */
export const HIGH_SHOT = { elevDeg: 55, cutAfterPanS: 1.0, holdS: 1.0, moveS: 6, lightAtCutDeg: 60 } as const;

/**
 * ⛔ THE CUT TO THE HIGH VIEW, seconds after the circle's LANDING — ONE SOURCE for the player (`hero-bench.tsx`) and the
 * scene's spotlight (`hero-scene.ts`): the cut into shot 6 (`DRY_TEASE.cutAfterLandS`) + shot 6's truck (from that cut) + the
 * beat. ⚰️ Was: the plinth's rise + a 2 s hold + the truck + the beat.
 * ⛔ THE LIGHT OUT OF SHOT AT THE CUT (Carl, 11 December 2026 s2: *"The light is in shot ... Feel free to alter the timings so
 * the light is not in shot when we cut to it."*; then *"yes, proceed"* to tying the spotlight's clock to the marble): the
 * marble's spotlight circles the logo (2.5 m out, 6 m up, 18.85 s a turn; `hero-marble.ts`); its REFLECTION in the polished
 * floor is OUT of the high view only while the light is on the camera's side, ~30°–160° (0° = +x, 90° = toward HOME; computed,
 * the reflection point projected through the high view; 15°/165° on the edge). The scene now STARTS the light's clock at the
 * landing so that at the cut it stands at `lightAtCutDeg` — 60°: +19° through the 1 s hold and ~+47° a quarter into the
 * descent (by then the reflection is further below the frame) still inside the window.
 */
// ⛔ 17 December 2026: shot 6 and the tease DELETED, this sum KEPT (8.6 s): the drying shot now holds to it, and the spotlight's
// clock stays as timed for this cut
export const highCutAfterLandS = () => DRY_TEASE.cutAfterLandS + PLINTH_MOVE.moveS + HIGH_SHOT.cutAfterPanS;

/** shot 7 at the descent's progress s (0 = the high view, 1 = HOME exactly) */
export function highPoseAt(s: number): Shot1Pose {
  const c = Math.min(1, Math.max(0, s));
  const { position: h, target: t } = SHOT1.home;
  const off = [h[0] - t[0], h[1] - t[1], h[2] - t[2]];
  const R = Math.hypot(off[1], off[2]), base = Math.atan2(off[1], off[2]);
  const a = base + (HIGH_SHOT.elevDeg * (1 - c) * Math.PI) / 180;
  if (c >= 1) return poseLooking(h, t, SHOT1.fov);
  return poseLooking([t[0] + off[0], t[1] + R * Math.sin(a), t[2] + R * Math.cos(a)], t, SHOT1.fov);
}

/**
 * ⛔ THE ARC AND RISE TO THE HIGH VIEW — THE STATIC SHOT's MOVE (Carl, 17 December 2026; D-101). Carl: *"i liked the R to L pan
 * but we can execute it in a different way."* … *"When the Logo is wobbling. i want you to arc and rise at the same time to the
 * high shot position."* — the cut to the high view REPLACED by a move into it.
 * - THE PATH: about the HIGH VIEW's aim point (HOME's, `SHOT1.home.target`), in spherical terms from there: from the static
 *   shot (`DRY_SHOT`: 5.51 m out, 33.5° to the RIGHT, 4.9° up) to the high view (`highPoseAt(0)`: 5.82 m, 0°, 53.9° up) — the
 *   distance, the turn (right to centre: Carl's R to L) and the rise ALL on the one progress, so it arcs and rises at once. The
 *   AIM carried from the static shot's look-at point (on its line, at its distance from the pivot) to the pivot, on the same
 *   progress: the first frame IS the static shot, the last IS the high view (no jump at either end). 45° throughout.
 * - TIMING (the Builder's, take 1): from the TOUCHDOWN (the wobble's start; `LAND_WOBBLE`, 2 s) to the moment the cut to the
 *   high view came (`highCutAfterLandS()`, 8.6 s: one source with the spotlight, timed out of the high view there), the raised
 *   cosine (`shot1Ease`, from rest to rest); then the high view as before — held `holdS`, down onto HOME.
 */
export function arcToHighPoseAt(s: number): Shot1Pose {
  const c = Math.min(1, Math.max(0, s));
  const end = highPoseAt(0), a = dryPose();
  const P = end.target;
  const rel = (q: readonly number[]) => {
    const d = [q[0] - P[0], q[1] - P[1], q[2] - P[2]];
    const r = Math.hypot(d[0], d[1], d[2]);
    return { r, az: Math.atan2(d[0], d[2]), el: Math.asin(d[1] / r) };
  };
  const r0 = rel([a.x, a.y, a.z]), r1 = rel([end.x, end.y, end.z]);
  const r = r0.r + (r1.r - r0.r) * c, az = r0.az + (r1.az - r0.az) * c, el = r0.el + (r1.el - r0.el) * c;
  const pos = [P[0] + r * Math.cos(el) * Math.sin(az), P[1] + r * Math.sin(el), P[2] + r * Math.cos(el) * Math.cos(az)];
  // the static shot's look-at point at its distance from the pivot, carried to the pivot
  const look = [a.target[0] - a.x, a.target[1] - a.y, a.target[2] - a.z];
  const len = Math.hypot(look[0], look[1], look[2]);
  const a0 = [a.x + (look[0] / len) * r0.r, a.y + (look[1] / len) * r0.r, a.z + (look[2] / len) * r0.r];
  return poseLooking(pos, [0, 1, 2].map((i) => a0[i] + (P[i] - a0[i]) * c), DRY_SHOT.fov);
}

// ⚰️ THE LOGO's BURSTS (`LOGO_BURSTS`, `logoBurstAt`; 17 December 2026, the streak version) REMOVED 18 December 2026 on Carl's
// word (*"Remove the streak burst"*; god rays discarded the same day, D-101). The dark moments they spanned stay MEASURED in
// D-101 (`live-work/scripts/hero-gold-dark-moments-17-december.mjs`: the arc +2.2 → +5.5 s after the touchdown, the descent
// +11.4 → +13.5 s); the code is in `34784d9`.

/**
 * ⛔ THE GOLD's STUDIO TURNED AT THE DARK MOMENTS (18 December 2026; D-101). Carl, of the gold going dark on the arc and the
 * descent: *"We should look at other options to solve the issue."* → the corners' route (`CORNER_LIGHT`, home §2/§3: *"the
 * STUDIO drifts, not a lamp — metal is lit by what it reflects"*), recommended and *"build your recommendation"*. The gold
 * mirrors ONLY the judging studio (`LOGO_JUDGING_STUDIO`), whose softboxes leave black gaps; as the camera rises the face
 * mirrors a gap. So through the arc and the descent the STUDIO TILTS about the world's x (across the landed logo's face),
 * bringing a softbox into the face's view, and back; the logo never moves. ONE SOURCE with the camera: seconds after the
 * TOUCHDOWN.
 * - MEASURED, NOT REASONED (`live-work/scripts/hero-gold-studio-tilt-18-december.mjs`: each tilt HELD through the whole move,
 *   the logo's own pixels' mean luminance, 0–255, as shown; 0° = the approved gold): the arc +0.4 → +6.0 s dark at 0° (32–50),
 *   lit at +40° (72–104); the high view 77 at 0° (no tilt better by much); the descent +11.2 → +12.4 s best at +40° (84–96),
 *   +12.6 → +14.0 s best at +20° (91–112); HOME best at 0° (94). The right tilt FOLLOWS THE CAMERA, so no single tilt and
 *   window serves: a TRACK, eased between keys by smoothstep (no pop, rule 16).
 * - ⛔ BLENDED IN AND OUT, NOT TURNED THROUGH (take 2). ⚰️ Take 1 eased the ANGLE from 0 to full and back: MEASURED, the middle
 *   angles (~10–25°) land in ANOTHER gap at those camera positions — new dips leaving the arc (+6.0 → +6.4 s: 52 → 41, where
 *   0° reads 57–71) and entering the descent (+10.8 → +11.0 s: 40–46, 0° 67–74). So the gold's lookup is a BLEND of the
 *   approved studio and the tilted one (`mixKeys`, 0–1: in over the arc's first second, out as the high view arrives; in on
 *   the descent, out before HOME, 0 by +14.6 s), and the ANGLE (`angleKeys`, a share of `tiltDeg`) moves only while the blend
 *   is full: 40° → 20° on the descent (+12.2 → +12.8 s, measured bright throughout, 94–106).
 * - `tiltDeg`: the take's peak (the bench's dial scales the angle track). Take 1: 40°.
 */
export const GOLD_TURN = {
  mixKeys: [
    [0, 0],
    [1.0, 1],
    [5.6, 1],
    [6.8, 0],
    [10.6, 0],
    [11.4, 1],
    [13.8, 1],
    [14.6, 0],
  ] as readonly (readonly [number, number])[],
  angleKeys: [
    [12.2, 1],
    [12.8, 0.5],
  ] as readonly (readonly [number, number])[],
  tiltDeg: 40,
} as const;
/** a key track at `s`: smoothstep between keys, the end values held outside them */
function keysAt(k: readonly (readonly [number, number])[], s: number): number {
  if (!(s > k[0][0])) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (s < k[i][0]) {
      const u = (s - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
      return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * u * u * (3 - 2 * u);
    }
  }
  return k[k.length - 1][1];
}
/** `s` seconds after the touchdown: the blend of the tilted studio into the gold (0–1) and the tilt as a share of `tiltDeg` */
export function goldTurnAt(s: number): { mix: number; angle: number } {
  if (!Number.isFinite(s)) return { mix: 0, angle: 1 };
  return { mix: keysAt(GOLD_TURN.mixKeys, s), angle: keysAt(GOLD_TURN.angleKeys, s) };
}

/** shot 6's move at its progress s (0 = shot 6, 1 = the mirror) */
export function plinthMovePoseAt(s: number): Shot1Pose {
  const c = Math.min(1, Math.max(0, s));
  const m = (q: readonly number[]) => [2 * PLINTH_MOVE.mirrorX - q[0], q[1], q[2]];
  const { position: a, target: t } = PLINTH_SHOT;
  const b = m(a), u = m(t);
  return poseLooking([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * c), [0, 1, 2].map((i) => t[i] + (u[i] - t[i]) * c), PLINTH_SHOT.fov);
}

/**
 * ⛔ THE RAIN CLOSE-UP's MOVE — A SUBTLE PUSH AND PAN RIGHT, CUT ON THE MOVE (Carl, 11 December 2026; D-101). Carl: *"with the
 * rain, washing, drips and the code drops theres movement happening sequentially everywhere. im wondering after the steam
 * has gone to pan and get in a little closer. the top of the logo must syill be visible for the code drops and i think this
 * could be a moment we can cut on movement as the next shot is wider and more sedate"*; the pan RIGHT along the top toward
 * the b: *"yes, i was thinking modest, more subtle. Moving the camera brings out the best in the blue platinum metal because
 * of the reflection."*
 * - HOLD from the tilt's settle to the move's start (take 2: the wash's first showing, below); then over `moveS` the camera DOLLIES `pushFrac` of
 *   the way to its look-at point and PANS `panDeg` right, EASED IN ONLY (a sine ease-in: at speed, not stopping) — the cut
 *   to the drying's wide (`clothInS`) comes MID-MOVE (~¾ through on this PC): Carl's exception to "never cut on a moving
 *   camera", the energy carried into a sedate wide. Amounts: the Builder's, subtle (takes).
 */
/**
 * ⛔ TAKE 2 (Carl: *"the pan should start as soon as the wash happens, so it will be a little bit longer"*): the move starts
 * when the WASH first shows (`washStart` of the logo washed, the player latching the story time it is first reached) — no
 * longer the steam's end; `moveS` 4 → 7.5 s so the cut still lands mid-move (~¾). The amounts unchanged (spread longer:
 * subtler still). ⚰️ Take 1: from the steam's end, 4 s.
 */
export const RAIN_MOVE = { pushFrac: 0.15, panDeg: 4, moveS: 7.5, washStart: 0.02 } as const;

/** the close-up's pose u seconds into its move (u ≤ 0: the hold at the rain close-up) */
export function rainMovePoseAt(u: number): Shot1Pose {
  const c = Math.min(1, Math.max(0, u / RAIN_MOVE.moveS));
  const s = 1 - Math.cos((c * Math.PI) / 2); // ease in only
  const cam = solidCameraCm(), t = SOLID_SHOT.rain.target;
  const pos = [0, 1, 2].map((i) => cam[i] + (t[i] - cam[i]) * RAIN_MOVE.pushFrac * s);
  // the pan: the look direction turned RIGHT about the vertical (three's turn: + = left)
  const th = (-RAIN_MOVE.panDeg * s * Math.PI) / 180;
  const dx0 = t[0] - pos[0], dz0 = t[2] - pos[2];
  const dx = dx0 * Math.cos(th) + dz0 * Math.sin(th), dz = -dx0 * Math.sin(th) + dz0 * Math.cos(th);
  return poseLooking(pos, [pos[0] + dx, t[1], pos[2] + dz], SOLID_SHOT.fov);
}
