"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { BenchIdea, IdeaSceneProps } from "./bench-ideas";
import { useHeroTextBuild } from "./hero-text";
import { useDisposeOnUnmount } from "@/lib/use-dispose-on-unmount";
import { HERO_HOME_BENCH, HERO_LOGO_POSES, HERO_TO_BENCH, SKETCH_TO_BENCH } from "@/components/hero/hero-frame";
import { buildLogoMarkGeometry, LOGO_MARK_DEFAULTS } from "@/components/about/logo-mark-geometry";
import type { DeskMarkResult } from "@/components/about/desk-mark.worker";
import { HERO_LOGO_PLACE } from "./hero-logo";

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
 * ⛔ FURNITURE: it leaves with the C2B site; the bench never imports it (`bench-ideas.ts` lists it, lazily).
 */

const WHITE = "#ffffff";
const LOGO_RED = "#ff2020";
/** the re-formed logo LANDED from its fall: red, then blue in the rain, in one place (Carl: *"Landing= purple( red+blue logo
 *  occupy same space)"*) */
const LOGO_PURPLE = "#b030ff";
const HOME_YELLOW = "#ffd400";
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
  const logoGeometry = useLogoGeometry();
  const logoOutline = useMemo(() => {
    if (!logoGeometry) return null;
    const geometry = new THREE.EdgesGeometry(logoGeometry, 10);
    const material = outlineMaterial(LOGO_RED);
    const purple = outlineMaterial(LOGO_PURPLE);
    return { geometry, material, purple, dispose: () => (geometry.dispose(), material.dispose(), purple.dispose(), logoGeometry.dispose()) };
  }, [logoGeometry]);
  useDisposeOnUnmount(logoOutline ?? NOTHING);
  useEffect(() => {
    if (textOutline) onReady();
  }, [textOutline, onReady]);
  return (
    <group name="story outlines">
      {textOutline && (
        <group name="story: the text (white)" matrixAutoUpdate={false} matrix={SKETCH_TO_BENCH}>
          {textOutline.geometries.map((g, i) => (
            <lineSegments key={i} geometry={g} material={textOutline.material} renderOrder={OUTLINE_ORDER} />
          ))}
        </group>
      )}
      <lineSegments name="story: the hero's HOME (yellow)" geometry={home.geometry} material={home.material} renderOrder={OUTLINE_ORDER} />
      {logoOutline &&
        LOGO_POSES.map((p) => (
          <lineSegments key={p.name} name={`story: the logo, ${p.name} (story ${p.storyS} s)`} geometry={logoOutline.geometry} material={p.name === "fallLanded" ? logoOutline.purple : logoOutline.material} matrixAutoUpdate={false} matrix={p.matrix} renderOrder={OUTLINE_ORDER} />
        ))}
    </group>
  );
}
const NOTHING = { dispose() {} };

export const STORY_IDEA: BenchIdea = {
  name: "story",
  // the bench's Home button: the hero's HOME exactly — its tilt (up 1.10°) included (`IdeaHome.pitch`, 29 November 2026)
  home: { x: HERO_HOME_BENCH.x, y: HERO_HOME_BENCH.y, z: HERO_HOME_BENCH.z, yaw: HERO_HOME_BENCH.yaw, pitch: HERO_HOME_BENCH.pitch, fov: HERO_HOME_BENCH.fov, shift: 0, frameAspect: FRAME_ASPECT },
  // the bench's picture the whole window, as the hero's: the same canvas, so Cam 1 at HOME draws the hero's HOME
  fullView: true,
  Scene: StoryScene,
};
