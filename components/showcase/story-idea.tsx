"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { BenchIdea, IdeaSceneProps } from "./bench-ideas";
import { useHeroTextBuild } from "./hero-text";
import { useDisposeOnUnmount } from "@/lib/use-dispose-on-unmount";
import { HERO_CLOTH_HUNG, HERO_HOME_BENCH, HERO_LOGO_POSES, HERO_PLINTH_RISEN, HERO_TO_BENCH, SKETCH_TO_BENCH } from "@/components/hero/hero-frame";
import { buildLogoMarkGeometry, LOGO_MARK_DEFAULTS } from "@/components/about/logo-mark-geometry";
import type { DeskMarkResult } from "@/components/about/desk-mark.worker";
import { HERO_LOGO_PLACE } from "./hero-logo";
import { dryPose } from "@/components/hero/hero-direction";

/**
 * ⛔ THE HERO's ASSETS AS OUTLINES — an idea brought to the camera bench (`?idea=story`; 29 November 2026; D-101; the note
 * `live-work/structural-note-story-outlines-29-november.md`). Carl: *"where the camera bench will be useful is the precise
 * location of assets. They do not have to be fully built out. A 3d outline will suffice. All the assets can be put in there
 * all at once and be colour coordinated."* … *"do it sequentially. Text first. From there you can work out the heros Home.
 * Then logo, then jump etc"* … *"whats important is the size and position and location of objects relative to each other.
 * If i can make camera moves in the camera bench they be be mapped on to the hero."*
 * - ⛔ THE BENCH's WORLD IS THE HERO's, IN CM, ITS FLOOR AT 0 (`hero-frame.ts`; Carl: *"put the text on the x axis, just to
 *   the left of 0.0.0 and use the whole viewport not just inside a yellow box. That way when it loads the camera will be at
 *   the heros Home position. Try to mimic the hero scene exactly"*): the text stands where the hero has it — its front on
 *   the bench's x axis, left of the origin — and the bench opens at the hero's HOME (its Home button).
 * - STATIC: every asset at its key places, all at once, told apart by COLOUR (additive: where two coincide, they mix). The
 *   WHEN is the storyboard's (`…\03 The hero\2026-11-29_whole-scene_home\events.md`).
 * - STEP 1: the text (white) and HOME (yellow, the Builder's colour: a small cross at its eye and its line of sight to the
 *   point it looks at — ⚰️ the frame box REMOVED, Carl: "use the whole viewport").
 * - ⛔ THE TWO PERSPECTIVES MATCH (Carl: *"both perspectives must match perfectly"*): the bench's picture is the whole window
 *   (`fullView`), as the hero's, and its Home carries the hero's tilt (up 1.10°, `IdeaHome.pitch`).
 * - STEP 2: the LOGO at four poses, RED (Carl's colour): leaning (story 1.0 s), the jump's height (2.37), landed (4.7),
 *   hovering re-formed in the mould (18.7) — every pose read from the running hero (`HERO_LOGO_POSES`); + the re-formed logo
 *   LANDED from its fall, settled, in PURPLE (Carl: *"now the logo landed in purple"*: red, then blue in the rain, one place).
 * - STEP 3 (30 November 2026): THE CLOTH, BLUE (Carl: *"colour it blue"*), as it HANGS over the logo once faded in, at the
 *   frame the circle is planned (story 34.73 s) — read from the running hero (`HERO_CLOTH_HUNG`). ⛔ Phase 3 is the CIRCLE
 *   (R-118, R-119; Carl: *"The cloth doesnt rise anymore, thats the old Phase 3. It fade into position now."*): the cloth
 *   FADES IN where it hangs; ⚰️ the four passes and the rise from the floor were deleted on 26 November. No outline for the
 *   logo as it meets the cloth (Carl: *"Theres no need ... i know the animation well and the square frame helps."*).
 * - STEP 4 (30 November 2026): THE PLINTH RISEN AND THE LOGO ON IT, YELLOW (Carl: *"in yellow, put in the plinth that has
 *   risen and the logo sitting on it."*) — at the first frame the plinth is fully risen (story 45.4 s), read from the
 *   running hero (`HERO_PLINTH_RISEN`). The plinth drawn as a plain box: its 4 cm rounded edges are not drawn.
 * ⛔ FURNITURE: it leaves with the C2B site; the bench never imports it (`bench-ideas.ts` lists it, lazily).
 */

/**
 * ⛔ ONLY THE CLOTH AND THE GOLD LOGO (Carl, 11 December 2026, session 2; D-101): after the measure of the shape in the cloth to
 * the logo's bottom leaving it (2,400 ms), *"Thats longer than i thought. Hide everything on the camera bench except the cloth
 * and gold logo"* → while true, the story view draws ONLY the hung cloth (blue) and the logo on the risen plinth (yellow: the
 * gold logo); the text, HOME's marker, the plinth's box and the logo's red / purple poses are HIDDEN, not deleted — false
 * restores them. The bench's own floor and grid stay (`camera-bench.tsx`; the world's scale). Then: the gold logo ON THE
 * FLOOR (`LOGO_ON_FLOOR`) while true.
 */
const ONLY_CLOTH_AND_GOLD = true;

const WHITE = "#ffffff";
const LOGO_RED = "#ff2020";
/** the re-formed logo LANDED from its fall: red, then blue in the rain, in one place (Carl: *"Landing= purple( red+blue logo
 *  occupy same space)"*) */
const LOGO_PURPLE = "#b030ff";
const HOME_YELLOW = "#ffd400";
/** the plinth risen and the logo on it (Carl: *"in yellow"*): HOME's yellow — the same colour, by Carl's word */
const PLINTH_YELLOW = HOME_YELLOW;
/** the cloth (Carl: *"colour it blue"*); brighter than its ultramarine #2E3FC8, which barely reads as a line on black */
const CLOTH_BLUE = "#2f6bff";
/** the cloth's lattice: its edge, and every `CLOTH_LINE_EVERY`th captured line between (captured ~10 cm apart: ~20 cm) */
const CLOTH_LINE_EVERY = 2;
/** the HOME mark's size (cm): a cross this wide at the eye */
const MARK_CM = 40;
/** the outlines draw AFTER the bench's floor and grid: they do not write depth, so anything drawn later would paint over
 *  them (measured: the far floor hid "to be seen." from HOME) */
const OUTLINE_ORDER = 10;
const FRAME_ASPECT = 1896 / 946;

/** an outline's material: additive, so coincident outlines MIX (red + blue = purple); depth tested, not written */
function outlineMaterial(colour: string) {
  return new THREE.LineBasicMaterial({ color: colour, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
}

/** HOME: a small 3D cross at its eye (`MARK_CM` each way) and its line of sight to the point it looks at. ⚰️ A pyramid in
 *  the film's frame shape was tried and REMOVED: seen from HOME itself it draws exactly the film's frame — the "yellow
 *  box" (Carl: "use the whole viewport"). Standing at HOME, the cross and the line fall behind the lens */
function homeMark() {
  const h = HERO_HOME_BENCH;
  const eye = new THREE.Vector3(h.x, h.y, h.z);
  const pts: THREE.Vector3[] = [];
  for (const d of [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)]) pts.push(eye.clone().addScaledVector(d, -MARK_CM / 2), eye.clone().addScaledVector(d, MARK_CM / 2));
  pts.push(eye, new THREE.Vector3(h.target.x, h.target.y, h.target.z));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** ⛔ STEP 2 (Carl: *"Give me 4 logos. leaning. At the height of the jump. Landing position and hovering position."*): the
 *  hero's OWN logo shape — `buildLogoMarkGeometry` at `HERO_LOGO_PLACE.heightCm`, as the hero builds it (`hero-scene.ts`,
 *  `logoGeometry`), off the main thread in the desk mark's worker (inline if it cannot start) — at each pose the scene
 *  reported (`HERO_LOGO_POSES`: its world matrices, read from the running hero), brought into the bench by `HERO_TO_BENCH` */
function useLogoGeometry() {
  const [g, setG] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => {
    let live = true;
    const done = (geometry: THREE.BufferGeometry) => (live ? setG(geometry) : geometry.dispose());
    const inline = () => window.setTimeout(() => done(buildLogoMarkGeometry({ ...LOGO_MARK_DEFAULTS, scale: HERO_LOGO_PLACE.heightCm }).geometry), 0);
    let worker: Worker | null = null;
    try {
      worker = new Worker(new URL("../about/desk-mark.worker.ts", import.meta.url), { type: "module" });
    } catch {
      inline();
      return () => void (live = false);
    }
    worker.onmessage = (e: MessageEvent<DeskMarkResult>) => {
      worker?.terminate();
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(e.data.position, 3));
      geometry.setIndex(new THREE.BufferAttribute(e.data.index, 1));
      done(geometry);
    };
    worker.onerror = () => {
      worker?.terminate();
      inline();
    };
    worker.postMessage({ scale: HERO_LOGO_PLACE.heightCm });
    return () => {
      live = false;
      worker?.terminate();
    };
  }, []);
  return g;
}
/** ⛔ STEP 3: the hung cloth as a lattice — its four edges and every `CLOTH_LINE_EVERY`th column and row between — from the
 *  points the hero reported (`HERO_CLOTH_HUNG`, already in the bench's cm: `cols` columns of `rows` points, top to bottom) */
function clothLattice() {
  const { cols, rows, points } = HERO_CLOTH_HUNG;
  const at = (c: number, r: number) => new THREE.Vector3(points[(c * rows + r) * 3], points[(c * rows + r) * 3 + 1], points[(c * rows + r) * 3 + 2]);
  const drawn = (i: number, n: number) => i === 0 || i === n - 1 || i % CLOTH_LINE_EVERY === 0;
  const pts: THREE.Vector3[] = [];
  for (let c = 0; c < cols; c++) if (drawn(c, cols)) for (let r = 1; r < rows; r++) pts.push(at(c, r - 1), at(c, r));
  for (let r = 0; r < rows; r++) if (drawn(r, rows)) for (let c = 1; c < cols; c++) pts.push(at(c - 1, r), at(c, r));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** ⛔ STEP 4: the risen plinth's box (`HERO_PLINTH_RISEN`, already in the bench's cm) — its twelve edges */
function plinthBox() {
  const { min, max } = HERO_PLINTH_RISEN;
  const size = new THREE.Vector3(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const box = new THREE.BoxGeometry(size.x, size.y, size.z);
  box.translate((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  const edges = new THREE.EdgesGeometry(box);
  box.dispose();
  return edges;
}
/** the logo on the risen plinth, on the bench (as `LOGO_POSES`) */
const LOGO_ON_PLINTH = HERO_TO_BENCH.clone().multiply(new THREE.Matrix4().fromArray(HERO_PLINTH_RISEN.logo as unknown as number[]));
/** ⛔ THE GOLD LOGO ON THE FLOOR (Carl, 11 December 2026 s2: *"put the logo on the floor and the camera in the same location as
 *  the shot"*): the logo on the plinth lowered by the plinth's height (`HERO_PLINTH_RISEN.max[1]`, 31.55 cm: the logo is
 *  lifted by exactly that, measured on the running hero — 0–103.9 cm at the circle's start, 31.6–135.4 risen) — where it
 *  stands under the cloth before the circle and lands after it. Drawn there while `ONLY_CLOTH_AND_GOLD` */
const LOGO_ON_FLOOR = new THREE.Matrix4().makeTranslation(0, -HERO_PLINTH_RISEN.max[1], 0).multiply(LOGO_ON_PLINTH);

/** each pose's matrix on the bench: the hero's world matrix, then into the bench's cm */
const LOGO_POSES = Object.entries(HERO_LOGO_POSES).map(([name, p]) => ({
  name,
  storyS: p.storyS,
  matrix: HERO_TO_BENCH.clone().multiply(new THREE.Matrix4().fromArray(p.matrix as unknown as number[])),
}));

function StoryScene({ onReady }: IdeaSceneProps) {
  // the text: the hero's own layout, its edges past 10° (the bevel's loops: at 30° the bevelled letters lost most of their
  // outline, measured), placed where the hero places it (`SKETCH_TO_BENCH`)
  const text = useHeroTextBuild();
  const textOutline = useMemo(() => {
    if (!text) return null;
    const material = outlineMaterial(WHITE);
    const geometries = text.geometries.map((g) => new THREE.EdgesGeometry(g, 10));
    return { geometries, material, dispose: () => (geometries.forEach((g) => g.dispose()), material.dispose()) };
  }, [text]);
  useDisposeOnUnmount(textOutline ?? NOTHING);
  const home = useMemo(() => {
    const geometry = homeMark();
    const material = outlineMaterial(HOME_YELLOW);
    return { geometry, material, dispose: () => (geometry.dispose(), material.dispose()) };
  }, []);
  useDisposeOnUnmount(home);
  const cloth = useMemo(() => {
    const geometry = clothLattice();
    const material = outlineMaterial(CLOTH_BLUE);
    return { geometry, material, dispose: () => (geometry.dispose(), material.dispose()) };
  }, []);
  useDisposeOnUnmount(cloth);
  const plinth = useMemo(() => {
    const geometry = plinthBox();
    const material = outlineMaterial(PLINTH_YELLOW);
    return { geometry, material, dispose: () => (geometry.dispose(), material.dispose()) };
  }, []);
  useDisposeOnUnmount(plinth);
  const logoGeometry = useLogoGeometry();
  const logoOutline = useMemo(() => {
    if (!logoGeometry) return null;
    const geometry = new THREE.EdgesGeometry(logoGeometry, 10);
    const material = outlineMaterial(LOGO_RED);
    const purple = outlineMaterial(LOGO_PURPLE);
    const yellow = outlineMaterial(PLINTH_YELLOW);
    return { geometry, material, purple, yellow, dispose: () => (geometry.dispose(), material.dispose(), purple.dispose(), yellow.dispose(), logoGeometry.dispose()) };
  }, [logoGeometry]);
  useDisposeOnUnmount(logoOutline ?? NOTHING);
  useEffect(() => {
    if (textOutline) onReady();
  }, [textOutline, onReady]);
  return (
    <group name="story outlines">
      {textOutline && !ONLY_CLOTH_AND_GOLD && (
        <group name="story: the text (white)" matrixAutoUpdate={false} matrix={SKETCH_TO_BENCH}>
          {textOutline.geometries.map((g, i) => (
            <lineSegments key={i} geometry={g} material={textOutline.material} renderOrder={OUTLINE_ORDER} />
          ))}
        </group>
      )}
      {!ONLY_CLOTH_AND_GOLD && (
        <>
          <lineSegments name="story: the hero's HOME (yellow)" geometry={home.geometry} material={home.material} renderOrder={OUTLINE_ORDER} />
          <lineSegments name={`story: the plinth, risen (yellow; story ${HERO_PLINTH_RISEN.storyS} s)`} geometry={plinth.geometry} material={plinth.material} renderOrder={OUTLINE_ORDER} />
        </>
      )}
      {logoOutline && (
        <lineSegments name={ONLY_CLOTH_AND_GOLD ? "story: the gold logo on the floor (yellow)" : `story: the logo on the plinth (yellow; story ${HERO_PLINTH_RISEN.storyS} s)`} geometry={logoOutline.geometry} material={logoOutline.yellow} matrixAutoUpdate={false} matrix={ONLY_CLOTH_AND_GOLD ? LOGO_ON_FLOOR : LOGO_ON_PLINTH} renderOrder={OUTLINE_ORDER} />
      )}
      <lineSegments name={`story: the cloth, hung (blue; story ${HERO_CLOTH_HUNG.storyS} s)`} geometry={cloth.geometry} material={cloth.material} renderOrder={OUTLINE_ORDER} />
      {logoOutline &&
        !ONLY_CLOTH_AND_GOLD &&
        LOGO_POSES.map((p) => (
          <lineSegments key={p.name} name={`story: the logo, ${p.name} (story ${p.storyS} s)`} geometry={logoOutline.geometry} material={p.name === "fallLanded" ? logoOutline.purple : logoOutline.material} matrixAutoUpdate={false} matrix={p.matrix} renderOrder={OUTLINE_ORDER} />
        ))}
    </group>
  );
}
const NOTHING = { dispose() {} };

/** ⛔ THE DRYING WIDE AS THE STORY VIEW's HOME while `ONLY_CLOTH_AND_GOLD` (Carl, 11 December 2026 s2: *"put the logo on the
 *  floor and the camera in the same location as the shot"*): the bench opens an idea at ITS Home, never a saved pose (Carl,
 *  earlier: the pad exact), so the shot's place is given as the Home — the shot 5 camera Carl placed (`DRY_SHOT`, 1.54 ·
 *  1.28 · 3.39 m, turn 0°, tilt +1.1°, 45°; `hero-direction.ts`). The Home button returns there. False: the hero's HOME */
const DRY = dryPose();

export const STORY_IDEA: BenchIdea = {
  name: "story",
  // the bench's Home button: the hero's HOME exactly — its tilt (up 1.10°) included (`IdeaHome.pitch`, 29 November 2026);
  // the drying wide while `ONLY_CLOTH_AND_GOLD` (above)
  home: ONLY_CLOTH_AND_GOLD
    ? { x: DRY.x, y: DRY.y, z: DRY.z, yaw: DRY.yaw, pitch: DRY.pitch, fov: DRY.fov, shift: 0, frameAspect: FRAME_ASPECT }
    : { x: HERO_HOME_BENCH.x, y: HERO_HOME_BENCH.y, z: HERO_HOME_BENCH.z, yaw: HERO_HOME_BENCH.yaw, pitch: HERO_HOME_BENCH.pitch, fov: HERO_HOME_BENCH.fov, shift: 0, frameAspect: FRAME_ASPECT },
  // the bench's picture the whole window, as the hero's: the same canvas, so Cam 1 at HOME draws the hero's HOME
  fullView: true,
  Scene: StoryScene,
};
