"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import Stats from "three/examples/jsm/libs/stats.module.js";
import { GUI } from "three/examples/jsm/libs/lil-gui.module.min.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import Container from "@/components/layout/container";
import { BTN, Edges, FEEL, readPad, rigAt, stepRig, type Intent, type Rig } from "@/components/showcase/camera-pad";
import { FLOOR_Y, HERO_ENVIRONMENTS, HOME, type HeroEnvironment } from "./hero-scene";
import { HERO_UNITS_PER_CM } from "./hero-frame";
import { RAIN_MAX_DROPS } from "./hero-rain";
import { HERO_TRAILS } from "./hero-post";
import { LOGO_OUTLINE } from "@/components/about/logo-mark-outline";
// ⛔ 19 December 2026, session 2: THE STAGE AND THE OPENING MOVED OUT, ONE SOURCE WITH THE SITE (below)
import { createHeroStage, type HeroStage } from "./hero-stage";
import HeroOpening from "./hero-opening";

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
 * ⛔ MOVED 19 December 2026, session 2 (`live-work/structural-note-hero-on-the-site-19-december.md`, Decision 2; Carl:
 * *"Proceed and put it on the page."*): THE FLOWING OPENING's 2D, THE STILL and THEIR INLINE SCRIPT (`FLOW_INK`, `FLOW_REF`,
 * `ENV_STILL`, `HEAD_HANDOVER`, the script) are in `hero-opening.tsx`; THE STAGE (the renderer and its start-up order, the
 * clock, the resolution governor, the still's hand-over, the player, the glow's ramp, the afterimage's bursts, the frame) is
 * in `hero-stage.ts` — verbatim, their comments with them, ONE SOURCE for this bench and the home page. What stays here is
 * the bench's own: the remembered camera, the panel, the meter, the orbit, flying, the guides, the readout, the Inspector.
 * PROVEN UNCHANGED by the move: `live-work/scripts/hero-bench-move-check-19-december.mjs` (stepped frames, before and after,
 * against a null control).
 */

export default function HeroBench() {
  const box = useRef<HTMLDivElement>(null);
  const homeText = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const container: HTMLDivElement = host;
    const q = new URLSearchParams(window.location.search);
    let gui: GUI | null = null;
    let stats: Stats | null = null;
    // ⛔ THE VISITOR VIEW, `?visitor=1` (19 December 2026; D-108; Carl: *"i will take your recommendations"*): no panel, no Stats
    // meter, no read-outs. MEASURED (`live-work/hero-price-and-stalls-19-december.md`): the meter and the panel's `.listen()`
    // read-outs lay the page out every frame (~250 ms a second of layout and paint in a production trace) — the blobs at
    // ~40–45 fps with them, 60 without. A visitor carries neither: this is the bench as the site's hero will run
    const visitor = q.get("visitor") === "1";
    let controls: OrbitControls | null = null;
    let backend = "starting";

    /**
     * ⛔ THREE's INSPECTOR, ON `?inspector=1` ONLY (14 December 2026; Carl's list, item 3: *"Add three.js's Inspector to the
     * bench, for per-call GPU timings"* … *"yes, proceed"*; D-101). Each `render` and `compute` call's CPU and GPU time (GPU
     * timestamp queries) in its own panel: how each post-processing pass will be priced (D-108). It times PASSES, not the
     * objects inside one (the logo, the steam and the rest share the main pass: `live-work/scripts/hero-layer-gpu-14-december.mjs`
     * splits those). OFF by default: it turns on timestamp queries (a cost every frame) and takes three's console messages
     * into its own tab (`setConsoleFunction`; the probes listen to the browser's console), so without the flag the bench
     * and every measurement are as they were. Loaded only when asked (a dynamic import).
     * ⚠ LOADED BEFORE THE RENDERER, ATTACHED AT ONCE (MEASURED 14 December 2026, `live-work/scripts/hero-inspector-debug-
     * 14-december.mjs`): three calls the Inspector's `init` (which puts its panel beside the canvas) only from the renderer's
     * own start-up; attached after it (the import took longer than the start-up), the timings ran and the panel never showed.
     * ⚠ THE IMPORT ORDER IS LOAD-BEARING (MEASURED the same day): three r185's Inspector has an import CYCLE (`Inspector.js`
     * → `tabs/Settings.js` → `Inspector.js`) and `Settings.js` reads its saved state AT MODULE LOAD (`_loadState()` →
     * `getItem()` → `REVISION`). In the browser's own modules the binding is live; under Turbopack each module's `three`
     * reference is set in import order, and `Inspector.js` imports `Settings.js` BEFORE `three/webgpu`: `getItem` read
     * `REVISION` of undefined and the bench never started. Importing `Settings.js` FIRST lets `Inspector.js` finish (its
     * `three` set) before `_loadState` runs. A failure is caught: the bench runs on without it (`data-hero-inspector="failed"`)
     */
    const loadInspector = async () => {
      try {
        await import("three/examples/jsm/inspector/tabs/Settings.js");
        return (await import("three/examples/jsm/inspector/Inspector.js")).Inspector as unknown as new () => unknown;
      } catch (e) {
        container.dataset.heroInspector = "failed";
        console.error("[hero bench] the Inspector did not load; the bench runs without it", e);
        return null;
      }
    };

    // ⛔ THE STAGE (`hero-stage.ts`): the bench's tools plugged in where its own code ran before the move
    const startAway = awayFromHome(readPose());
    const stage: HeroStage = createHeroStage(container, {
      site: false,
      opening: q.get("open") === "a" ? "a" : "flow",
      startAway,
      stillOff: q.get("still") === "off",
      postMode: q.get("post") ?? "on",
      trailsOff: q.get("trails") === "off",
      resFixed: q.get("res") === "fixed",
      inspecting: q.get("inspector") === "1",
      devName: "__heroBench",
      label: "hero bench",
      hooks: {
        loadInspector: q.get("inspector") === "1" ? loadInspector : undefined,
        rendererReady: (s) => onRendererReady(s),
        beforeUpdate: (dt) => fly(dt),
        afterDirect: () => {
          if (controls) controls.target.copy(stage.directTarget);
          refreshReadout();
        },
        beforeDraw: () => buildMouldLine(),
        afterFrame: () => stats?.update(),
        resized: () => refreshReadout(),
        postReady: (s) => onPostReady(s),
        dispose: () => disposeBench(),
      },
    });
    const { hero, scene, camera, settings, zoom, size, res, setRatio, directing } = stage;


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
    // ⛔ THE PLAYER (the directed edit) — MOVED to `hero-stage.ts` (19 December 2026, session 2); `directing` is the stage's:
    // any fly input, a mouse drag or Home still hands the camera to Carl for the rest of the load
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

    /** the renderer started (`hero-stage.ts`): the orbit, the camera's first pose, the meter and the panel */
    function onRendererReady(s: HeroStage) {
      backend = s.backend;
      // CONTROLS — the example's limits; the target from the remembered camera, else HOME
      controls = new OrbitControls(camera, s.renderer!.domElement);
      controls.minDistance = 500;
      controls.maxDistance = 5000;
      // ⛔ 10 December 2026 (`awayFromHome`): the remembered pose in BOTH openings — away from HOME the flowing opening's 2D
      // layer is never shown (`AWAY_JS`). ⚰️ Was: the flowing opening always from HOME, the remembered pose ignored
      applyPose(readPose() ?? { position: HOME.position, target: HOME.target, fov: HOME.fov });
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
      // the development handle's bench-only parts (`__heroBench`, dev only; the stage adds the rest)
      return { controls, pose };
    }

    /** the post foundation made (`hero-stage.ts`): the Glow and Afterimage folders */
    function onPostReady(s: HeroStage) {
      const { glowNow, glowCeiling, trailsNow } = s;
      if (s.glowMode && gui) {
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
      if (s.trailsMode && gui) {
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
    }

    /** unmount (`hero-stage.ts` calls it after the loop stops, before the scene and the renderer go) */
    function disposeBench() {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      controls?.dispose();
      gui?.destroy();
      stats?.dom.remove();
      grid?.geometry.dispose();
      (grid?.material as THREE.Material | undefined)?.dispose();
      mouldLine?.geometry.dispose();
      (mouldLine?.material as THREE.Material | undefined)?.dispose();
    }

    return () => stage.dispose();
  }, []);
  return (
    <>
      <div ref={box} data-hero-bench="" className="fixed inset-0 overflow-hidden bg-[#050505]" />
      {/* ⛔ THE STILL, THE FLOWING OPENING's 2D AND THEIR SCRIPT: `hero-opening.tsx` (moved 19 December 2026, session 2) — the
          bench's variant: the whole fixed window, `?open=a` / `?still=off`, the remembered camera's `away` test */}
      <HeroOpening variant="bench" away={AWAY_JS} />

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