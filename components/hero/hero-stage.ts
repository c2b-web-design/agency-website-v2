import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import { canvasOnScreen } from "@/lib/canvas-on-screen";
import { createHeroScene, FLOOR_Y, FLOW_OPENING, HOME } from "./hero-scene";
import { HERO_UNITS_PER_CM } from "./hero-frame";
import { AFTERIMAGE, blobsArcAt, blobsHold1At, BLOBS_MOVE, blobsMovePoseAt, blobsPoseAt, BLOBS_SHOT, cam2Pose, HIGH_SHOT, highCutAfterLandS, highPoseAt, arcToHighPoseAt, dryPose, CLOTH_CLOSE, clothClosePose, EDIT, RAIN_MOVE, rainMovePoseAt, shot1Ease, shot1PoseAt, SHOT1, SOLID_SHOT, solidPoseAt, type Shot1Pose } from "./hero-direction";
import { createHeroPost, HERO_GLOW, HERO_GLOW_RAMP_FROM, trailTailS, type HeroPost } from "./hero-post";
import { ENV_STILL, FLOW_FADE_OUT_MS, FLOW_REF_ZOOM, HEAD_HANDOVER } from "./hero-opening";

/**
 * ⛔ THE HERO's STAGE — ONE SOURCE FOR THE BENCH AND THE SITE (19 December 2026, session 2; D-101;
 * `live-work/structural-note-hero-on-the-site-19-december.md`, Decision 2; Carl: *"Proceed and put it on the page."*).
 * MOVED VERBATIM from `hero-bench.tsx` (its comments with it): the renderer and its start-up order, the clock, THE
 * RESOLUTION GOVERNOR, the still's hand-over, the opening's 2D dissolves, THE PLAYER (the directed edit), the glow's ramp,
 * the afterimage's bursts, the frame, the disposal. What the bench adds (the panel, the meter, the orbit, flying, the
 * remembered camera, the guides, the readout, the Inspector) it plugs in through `hooks`; NONE of it is imported here, so
 * the site carries none of it (the bench note v1.3: "not on the site is a fact of the imports, not a switch").
 * PROVEN UNCHANGED on the bench by the move (`live-work/scripts/hero-bench-move-check-19-december.mjs`: stepped frames,
 * before and after, against a null control).
 * ⛔ THE SITE (`site: true`) differs in ONE behaviour, Carl's (D-101, 23 November 2026): *"If vistors scroll or navigate away
 * it should stop."* → the hero FREEZES when no part of its canvas is in the window or the tab is hidden — no step, no
 * draw, no governor sample, AND THE STORY's CLOCK STOPPED (the timer's delta dropped while frozen) — and resumes exactly
 * where it stopped (the note's Decision 3).
 */

export type HeroStageOptions = {
  /** the page's hero: the freeze off screen (above); the bench: never frozen, as before */
  site: boolean;
  /** the flowing opening, or the old A (`?open=a`, the bench only) */
  opening: "flow" | "a";
  /** the bench's remembered camera away from HOME (`awayFromHome`): no still, no player. The site: always false */
  startAway: boolean;
  /** `?still=off` (the bench only) */
  stillOff: boolean;
  /** `?post=` (the bench only; the site "on": the glow and the trails as approved) */
  postMode: string;
  /** `?trails=off` (the bench only) */
  trailsOff: boolean;
  /** `?res=fixed` (the bench only) */
  resFixed: boolean;
  /** `?inspector=1` (the bench only): the governor reads the Inspector's timings */
  inspecting: boolean;
  /** the development handle's name on `window` (dev only): `__heroBench` (the harnesses' name) or `__heroSite` */
  devName: "__heroBench" | "__heroSite";
  /** the bench's error text's prefix (the console) */
  label: string;
  hooks?: HeroStageHooks;
};

/** what the bench plugs in — each called where the bench's own code ran before the move */
export type HeroStageHooks = {
  /** before the renderer: three's Inspector class, or null (the bench's `?inspector=1`) */
  loadInspector?: () => Promise<(new () => unknown) | null>;
  /** the renderer started, its canvas in the box, the still covering: the bench's controls, the camera's first pose, the
   *  meter and the panel. The SITE (no hook) faces HOME's target */
  rendererReady?: (stage: HeroStage) => Record<string, unknown> | void;
  /** before the scene steps (the bench's flying) */
  beforeUpdate?: (dt: number) => void;
  /** after the player has placed the camera (the bench's readout) */
  afterDirect?: () => void;
  /** after the scene's compute, before the draw (the bench's mould guide) */
  beforeDraw?: () => void;
  /** after the frame's draw and the still's step (the bench's meter) */
  afterFrame?: () => void;
  /** the window resized, the renderer sized (the bench's readout) */
  resized?: () => void;
  /** the post foundation made, before its warm-up (the bench's Glow and Afterimage folders) */
  postReady?: (stage: HeroStage, post: HeroPost) => void;
  /** the renderer failed to start, or its device was lost (the site brings its 2D words back) */
  failed?: () => void;
  /** unmount: the bench's parts go first (the reference's order: the loop, the bench's parts, the scene's, the renderer) */
  dispose?: () => void;
};

export type HeroStage = ReturnType<typeof createHeroStage>;

export function createHeroStage(container: HTMLDivElement, opts: HeroStageOptions) {
  const hooks = opts.hooks ?? {};
  const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
  const size = () => ({ w: container.clientWidth, h: container.clientHeight });
  let live = true;
  let renderer: WebGPURenderer | null = null;
  let backend = "starting";

  const timer = new THREE.Timer();
  timer.connect(document);

  const { w, h } = size();
  // ⛔ THE OPENING (`FLOW_INK`'s header, `hero-opening.tsx`): the flowing opening, or the old A by `?open=a`
  const optA = opts.opening === "a";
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
  const postMode = opts.postMode;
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
  const trailsMode = glowMode && !opts.trailsOff;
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

  function onWindowResize() {
    const { w, h } = size();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer?.setSize(w, h);
    hooks.resized?.();
  }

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
   * ⛔ ON THE SITE (19 December 2026, session 2) nothing hands the camera over: the edit plays the whole story.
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
    hooks.afterDirect?.();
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
      if (opts.site) {
        // ⛔ THE SITE (19 December 2026, session 2): the still is ABSOLUTE on the page (the script's `page` variant), the
        // layer at the page's top-left — so the box is taken RELATIVE TO THE LAYER, not the window: right at any scroll
        // (and the page's own width, the picture cropped inside it: `object-fit: cover` — the still widened the page before,
        // `hero-opening.tsx`)
        E.style.left = `${(c.left - l.left) / z}px`;
        E.style.top = `${(c.top - l.top) / z}px`;
        E.style.width = `${c.width / z}px`;
      } else {
        E.style.left = `${(c.left + c.width / 2) / z}px`;
        E.style.top = `${c.top / z}px`;
      }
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
    on: !opts.resFixed,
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
  const inspecting = opts.inspecting;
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
  /** ⛔ THE SITE's FREEZE (the header; the note's Decision 3): true while the hero is off screen, the tab hidden included */
  const frozen = { on: false };
  function animate() {
    // ⛔ THE SITE: SCROLLED AWAY, NOTHING HAPPENS — no governor sample (its interval restarts), no step, no draw. The timer is
    // still updated each tick, so its delta stays one frame: on return the story resumes where it stopped, with no jump
    if (opts.site && renderer && !canvasOnScreen(renderer.domElement)) {
      if (!frozen.on) performance.mark("hero:Frozen");
      frozen.on = true;
      timer.update();
      res.lastT = -1;
      return;
    }
    if (frozen.on) {
      frozen.on = false;
      performance.mark("hero:Resumed");
    }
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
    hooks.beforeUpdate?.(dt);
    hero.update(dt);
    if (directing.on) direct(); // ⛔ THE PLAYER (10 December 2026): the edit on the scene's clock, this frame
    // ⛔ PHASE 2, THE RAIN: the scene's GPU step before the draw (D-101, 14 November 2026 — the one new call)
    hero.compute(renderer!);
    hooks.beforeDraw?.();
    draw();
    stepStill();
    hooks.afterFrame?.();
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

  const stage = {
    hero,
    scene,
    camera,
    settings,
    zoom,
    size,
    flowing,
    glowMode,
    trailsMode,
    glowNow,
    glowCeiling,
    trailsNow,
    res,
    setRatio,
    directing,
    /** where the player aims this frame (the bench's orbit follows it: `afterDirect`) */
    directTarget,
    frozen,
    draw,
    frame,
    get renderer() {
      return renderer;
    },
    get backend() {
      return backend;
    },
    get post() {
      return post;
    },
    dispose,
  };

  const start = async () => {
    // (the bench's Inspector, `?inspector=1`, loaded BEFORE the renderer and attached at once: `hero-bench.tsx`)
    const InspectorClass = hooks.loadInspector ? await hooks.loadInspector() : null;
    if (!live) return;
    // ⛔ ANTIALIASED (11 November 2026, session 1; Carl: *"i can see some aliasing on the edge of the text"*): the example
    // creates its renderer without it; MSAA (4 samples) on. ⚠ A cost per frame on every device (D-108: priced, below the
    // site's own record)
    // `trackTimestamp`: the GPU's own time per pass, for THE RESOLUTION GOVERNOR (`governResolution`; 19 December 2026)
    const r = new WebGPURenderer({ antialias: true, trackTimestamp: true });
    // the Inspector (above), attached before anything can start the renderer
    if (InspectorClass) {
      (r as unknown as { inspector: unknown }).inspector = new InspectorClass();
      container.dataset.heroInspector = "on";
    }
    // a lost device STOPS the loop at once: a hang must not repeat within the run
    r.onDeviceLost = (info: { message?: string }) => {
      r.setAnimationLoop(null);
      container.dataset.heroError = `device lost: ${info?.message ?? ""}`.slice(0, 300);
      hooks.failed?.();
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
    if (flowing && !opts.startAway && document.getElementById("hero-env-still") && !opts.stillOff) {
      stillHand.state = "covering";
      renderer.domElement.style.opacity = "0";
      hero.holdOpening(true);
    }

    // the bench's controls, the camera's first pose (its remembered view, else HOME), the meter and the panel; the SITE
    // faces HOME's target (the bench's orbit does the same through `controls.update`)
    let devExtras: Record<string, unknown> | void = undefined;
    if (hooks.rendererReady) devExtras = hooks.rendererReady(stage);
    else camera.lookAt(...HOME.target);
    container.dataset.heroStartedAway = String(opts.startAway);
    // ⛔ 10 December 2026 (`awayFromHome`): the remembered pose in BOTH openings — away from HOME the flowing opening's 2D
    // layer is never shown (`AWAY_JS`) and the player does not direct
    directing.on = flowing && !opts.startAway;
    container.dataset.heroDirecting = String(directing.on);
    window.addEventListener("resize", onWindowResize);

    if (process.env.NODE_ENV !== "production") {
      // `draw`: the frame as the loop draws it (plain, or through the post foundation in its window) — a harness judging an
      // effect calls THIS, not `renderer.render` (14 December 2026)
      // (one fresh object each mount, the bench's extras — its `controls`, `pose` — in it, as the bench's own was)
      (window as unknown as Record<string, unknown>)[opts.devName] = { backend, hero, settings, renderer: r, scene, camera, ...(devExtras ?? {}), draw, postMode, step: frame, glow: glowNow, trails: trailsNow, res, frozen };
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
      if (process.env.NODE_ENV !== "production") Object.assign((window as unknown as Record<string, object>)[opts.devName], { post });
      // ⛔ THE GLOW's DIALS: the example's (`webgl_postprocessing_unreal_bloom`: threshold 0–1, strength 0–3, radius 0–1),
      // now holding CARL's values (`HERO_GLOW`, his settings of 14 December) — the CEILING; the strength drawn is the ceiling
      // × nearness (the read-out). No exposure: the hero has no tone mapping. The probe's modes: strength 0 (the identity)
      if (!glowMode) {
        p.headLevel.value = 0;
        p.subLevel.value = 0;
      }
      // the bench's Glow and Afterimage folders
      hooks.postReady?.(stage, p);
      post.warm().then(() => void performance.mark("hero:PostWarmDone"));
    }
  };
  start().catch((e: unknown) => {
    container.dataset.heroError = String(e);
    console.error(`[${opts.label}] the renderer did not start`, e);
    hooks.failed?.();
  });

  function dispose() {
    live = false;
    window.removeEventListener("resize", onWindowResize);
    window.removeEventListener("resize", flowScale);
    renderer?.setAnimationLoop(null);
    // the Inspector's panel (`?inspector=1`), appended beside the canvas by three
    (renderer?.inspector as { domElement?: HTMLElement } | undefined)?.domElement?.remove();
    hooks.dispose?.();
    timer.dispose();
    post?.dispose();
    hero.dispose();
    renderer?.domElement.remove();
    renderer?.dispose();
  }

  return stage;
}
