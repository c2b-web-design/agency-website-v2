/**
 * ⛔ GENERATED — DO NOT EDIT BY HAND. Printed from the running hero (`/proto/hero`, a fresh profile, so its camera at HOME)
 * by `project-intelligence/live-work/scripts/story-frame-capture-29-november.mjs` on 2026-11-29.
 * Re-run it if the text's layout, `TEXT_TIPS`, `FLOOR_Y` or `HOME` change (`hero-scene.ts`).
 *
 * THE ONE CONVERSION between the hero and the camera bench (29 November 2026; D-101; `live-work/structural-note-story-
 * outlines-29-november.md`). ⛔ Carl: *"put the text on the x axis, just to the left of 0.0.0 ... Try to mimic the hero scene
 * exactly"*: THE CAMERA BENCH's WORLD IS THE HERO's, IN CENTIMETRES, ITS FLOOR AT 0 — the hero's origin is the bench's origin
 * (x, z), the hero's floor (`FLOOR_Y`) the bench's floor (y 0), one uniform scale (`HERO_UNITS_PER_CM`), no rotation. So
 * angles and lens are the same in both: a camera move made on the bench maps onto the hero by its POSITIONS alone. Carl:
 * *"whats important is the size and position and location of objects relative to each other."*
 * The text: both benches share ONE layout (`heroTextLayout`, in its own cm); the hero places it by one similarity
 * (`buildText`, `HERO_SKETCH_TO_WORLD`); on the bench it goes through `SKETCH_TO_BENCH` (that, then into the bench's cm).
 */
import * as THREE from "three";

/** the text layout's cm → the hero's world (`buildText`'s similarity; column-major, three's `Matrix4.elements`) */
export const HERO_SKETCH_TO_WORLD: readonly number[] = [4.41087572266, 0, 0, 0, 0, 4.41087572266, 0, 0, 0, 0, 4.41087572266, 0, 136.023235588, -444.407897189, -3537.66232957, 1];
/** the hero's units per cm */
export const HERO_UNITS_PER_CM = 4.41087572266;
/** the hero's floor, world y (`FLOOR_Y`) */
export const HERO_FLOOR_Y = -437.5;
/** HOME as the hero holds it: its world position, the point it looks at, its vertical fov (degrees) */
export const HERO_HOME_WORLD = { position: [0, -49.2, 2566.2], target: [0, 0, 0], fov: 45 } as const;

/** ⛔ THE LOGO's KEY POSES (step 2; Carl: *"Give me 4 logos. leaning. At the height of the jump. Landing position and hovering
 *  position."*): each the logo's WORLD matrix in the hero (its geometry in cm: `buildLogoMarkGeometry` at
 *  `HERO_LOGO_PLACE.heightCm`), and the story time it was read at (s, zero at the lean) */
export const HERO_LOGO_POSES = {
  lean: { storyS: 1, matrix: [-0.954688238541, 4.30632035594, -4.89705578606e-16, 0, 4.89705578606e-16, 0, 4.41087572266, 0, 4.30632035594, 0.954688238541, -9.79411157211e-16, 0, -586.235073982, -6.86573029254, -35.9739543709, 1] },
  apex: { storyS: 2.37, matrix: [-0.460249055872, 4.38679785804, -4.89705578606e-16, 0, 4.89705578606e-16, 0, 4.41087572266, 0, 4.38679785804, 0.460249055872, -9.79411157211e-16, 0, -289.731754809, 266.15722329, -136.565777691, 1] },
  landed: { storyS: 4.7, matrix: [-0.000108129735147, 4.41087572133, 0, 0, 0, 0, 4.41087572266, 0, 4.41087572133, 0.000108129735146, 0, 0, -16.7871768387, 3.5898604906, -229.104261035, 1] },
  hover: { storyS: 23.4, matrix: [4.41087572266, 0, 0, 0, 0, 4.41087572266, 0, 0, 0, 0, 4.41087572266, 0, 718.479374765, -261.064258709, -33.6927276181, 1] },
  fallLanded: { storyS: 25.7, matrix: [4.41087572266, 0, 0, 0, 0, 4.41087572266, 0, 0, 0, 0, 4.41087572266, 0, 718.479374765, -437.5, -33.6927276181, 1] },
} as const;

/** the hero's world → the camera bench's cm: lift by the floor, then to cm */
export const HERO_TO_BENCH = new THREE.Matrix4().makeScale(1 / HERO_UNITS_PER_CM, 1 / HERO_UNITS_PER_CM, 1 / HERO_UNITS_PER_CM).multiply(new THREE.Matrix4().makeTranslation(0, -HERO_FLOOR_Y, 0));
/** the camera bench's cm → the hero's world */
export const BENCH_TO_HERO = HERO_TO_BENCH.clone().invert();
/** the text layout's cm → the camera bench's cm (the text drawn on the bench where the hero draws it) */
export const SKETCH_TO_BENCH = HERO_TO_BENCH.clone().multiply(new THREE.Matrix4().fromArray(HERO_SKETCH_TO_WORLD as number[]));
/** a point in the hero's world → the camera bench's cm */
export const heroToBench = (p: THREE.Vector3) => p.clone().applyMatrix4(HERO_TO_BENCH);
/** a point in the camera bench's cm → the hero's world */
export const benchToHero = (p: THREE.Vector3) => p.clone().applyMatrix4(BENCH_TO_HERO);

/** HOME on the camera bench: where it stands (cm), its turn and tilt as the bench's rig holds them (degrees; YXZ, the
 *  bench's `camera.rotation` order: yaw about the vertical, then pitch, up positive), its lens (vertical fov), its target */
export const HERO_HOME_BENCH = (() => {
  const p = heroToBench(new THREE.Vector3(...HERO_HOME_WORLD.position));
  const t = heroToBench(new THREE.Vector3(...HERO_HOME_WORLD.target));
  const d = t.clone().sub(p);
  const yaw = (Math.atan2(-d.x, -d.z) * 180) / Math.PI;
  const pitch = (Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180) / Math.PI;
  return { x: p.x, y: p.y, z: p.z, yaw, pitch, fov: HERO_HOME_WORLD.fov, target: { x: t.x, y: t.y, z: t.z } };
})();
