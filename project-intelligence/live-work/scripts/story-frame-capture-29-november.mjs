// THE HERO's FRAME AND HOME, PRINTED FROM THE SCENE into `components/hero/hero-frame.ts` (29 November 2026; D-101; the note
// `live-work/structural-note-story-outlines-29-november.md`, step 1). Carl: *"so whats important is the size and position
// and location of objects relative to each other. If i can make camera moves in the camera bench they be be mapped on to
// the hero."*
// One FRESH profile (no remembered view, so the hero's camera is at HOME), /proto/hero; once the text is built, read:
// - `hero.sketchToWorld`: the text's similarity (`buildText`): the camera bench's cm → the hero's world;
// - `hero.unitsPerCm`;
// - HOME as the bench holds it: the camera's position, the controls' target, the camera's vertical fov.
// Writes the numbers, never typed, into hero-frame.ts (overwritten each run; its header says so).
// ⚠ NOT WATCHED: anything but these numbers. Re-run if the text's layout, `TEXT_TIPS`, `FLOOR_Y` or `HOME` change.
import { chromium } from "playwright";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = process.argv[2] ?? "components/hero/hero-frame.ts";
const ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"];
const dir = mkdtempSync(join(tmpdir(), "hero-frame-"));
const ctx = await chromium.launchPersistentContext(dir, { channel: "chrome", headless: true, viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1, args: ARGS });
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto(`${BASE}/proto/hero`, { waitUntil: "load" });
await page.waitForFunction(() => window.__heroBench?.hero?.sketchToWorld && window.__heroBench?.hero?.unitsPerCm && Number.isFinite(window.__heroBench?.hero?.floorY), null, { timeout: 120000, polling: 50 });
const r = await page.evaluate(() => {
  const { hero, camera, controls } = window.__heroBench;
  return {
    m: hero.sketchToWorld,
    s: hero.unitsPerCm,
    floorY: hero.floorY,
    home: { position: camera.position.toArray(), target: controls ? controls.target.toArray() : null, fov: camera.fov },
  };
});
// ⛔ STEP 2 (29 November 2026; Carl: *"Give me 4 logos. leaning. At the height of the jump. Landing position and hovering
// position."*): THE LOGO's POSES, from the scene's own clock. Caught before the story begins (the logo built, the opening not
// done), the bench's loop stopped, the opening replayed (`openingAgain`) and frame-stepped at 1/30 s to story 26.5 s, the
// logo's WORLD matrix read each frame. Chosen from the scene's own plan (its read-outs, never typed): LEANING at story 1.0;
// the JUMP's HEIGHT = the frame whose logo centre is highest between lift-off (`arrival.holdS`) and touchdown
// (`arrival.touchdownS`); LANDED at `arrival.durationS` (settled); HOVERING = the re-formed logo HARD in the mould
// (`reform.hardS`), before its fall (`reform.landS`).
await page.waitForFunction(() => window.__heroBench?.hero?.logo && window.__heroBench.hero.openingInfo?.t > 0, null, { timeout: 120000, polling: 10 });
const caught = await page.evaluate(() => {
  const { hero, renderer } = window.__heroBench;
  renderer.setAnimationLoop(null);
  return { done: hero.openingInfo.done, t: hero.arrival?.t ?? 0 };
});
if (caught.done && caught.t > 1) throw new Error(`caught too late: the story already at ${caught.t} s`);
// ⛔ STEP 3 (30 November 2026; Carl: *"The cloth doesnt rise anymore, thats the old Phase 3. It fade into position now."* …
// *"colour it blue"*): THE CLOTH HUNG — phase 3 is the CIRCLE (R-118, R-119; the passes and the rise DELETED 26 November). The
// stepping runs on to the frame the circle is PLANNED (`circleInfo.at` set; the logo not yet moved): the cloth faded in, hung
// over the logo. Its points read back from the GPU (`hero.cloth.points`, the example's units; the cloth group's world matrix),
// sampled every `CLOTH_EVERY`th column and row (+ the last): a lattice ~10 cm apart, not the 2 cm fabric.
// ⚠ The wind is RANDOM: each run hangs it a little differently. NOT WATCHED: the cloth after this frame (the drape).
// ⛔ STEP 4 (30 November 2026; Carl: *"in yellow, put in the plinth that has risen and the logo sitting on it."*): stepping on
// to the FIRST frame the plinth is fully risen (`marble.info.plinthCm`: risen = height; the film's log: STORY 45.4 s): the
// plinth's world box (its vertices × its world matrix; its sunk part cut at the floor) and the logo's world matrix there.
// NOT WATCHED: the plinth's rounded edges (`plinthRadiusCm`, recorded beside the box, not drawn as curves).
const CLOTH_EVERY = 5;
const run = await page.evaluate(async (CLOTH_EVERY) => {
  const { hero, renderer, scene, camera } = window.__heroBench;
  const clothGroup = scene.getObjectByName("hero cloth (the example)");
  if (!clothGroup) throw new Error("the cloth's group not found");
  let hung = null;
  let risen = null;
  const plinth = scene.getObjectByName("hero marble plinth");
  if (!plinth) throw new Error("the plinth not found");
  hero.openingAgain();
  const logo = hero.logo;
  logo.geometry.computeBoundingBox();
  const c = logo.geometry.boundingBox.getCenter(logo.position.clone().set(0, 0, 0));
  const out = [];
  for (let f = 0; f < 75 * 30; f++) {
    hero.update(1 / 30);
    hero.compute(renderer);
    renderer.render(scene, camera);
    // a frame's wait: the builds' promises and the workers' messages need the event loop (without it the fade never built)
    await new Promise((res) => requestAnimationFrame(() => res()));
    logo.updateMatrixWorld(true);
    const a = hero.arrival;
    if (!hero.openingInfo.done) continue;
    const w = c.clone().applyMatrix4(logo.matrixWorld);
    const rf = hero.reform;
    out.push({ t: a ? a.t : -1, e: Array.from(logo.matrixWorld.elements), cy: w.y, arrival: a ? { holdS: a.holdS, touchdownS: a.touchdownS, durationS: a.durationS } : null, reform: rf ? { hardS: rf.hardS, landS: rf.landS, endS: rf.endS } : null });
    const ci = hero.circleInfo;
    if (!hung && Number.isFinite(ci.at)) {
      if (ci.thetaDeg !== 0) throw new Error(`the circle already moving (${ci.thetaDeg}°) when first planned`);
      const posA = hero.cloth.points;
      const [nx, ny] = hero.cloth.info.grid;
      const buf = new Float32Array(await renderer.getArrayBufferAsync(posA));
      const st = buf.length / posA.count;
      if (posA.count !== nx * ny) throw new Error(`points ${posA.count} != grid ${nx} x ${ny}`);
      clothGroup.updateMatrixWorld(true);
      const e = clothGroup.matrixWorld.elements;
      const pick = (n) => { const r = []; for (let i = 0; i < n; i += CLOTH_EVERY) r.push(i); if (r[r.length - 1] !== n - 1) r.push(n - 1); return r; };
      const xs = pick(nx), ys = pick(ny);
      const pts = [];
      for (const x of xs) for (const y of ys) {
        const i = (x * ny + y) * st, px = buf[i], py = buf[i + 1], pz = buf[i + 2];
        pts.push(e[0] * px + e[4] * py + e[8] * pz + e[12], e[1] * px + e[5] * py + e[9] * pz + e[13], e[2] * px + e[6] * py + e[10] * pz + e[14]);
      }
      hung = { t: a.t, opacity: ci.opacity, cols: xs.length, rows: ys.length, grid: [nx, ny], pts };
    }
    const pc = hero.marble?.info?.plinthCm;
    if (!risen && pc && pc.height > 0 && pc.risen >= pc.height) {
      plinth.updateMatrixWorld(true);
      const box = new logo.geometry.boundingBox.constructor().setFromObject(plinth, true);
      risen = { t: a.t, min: box.min.toArray(), max: box.max.toArray(), cm: { ...pc }, radiusCm: hero.marble.settings.plinthRadiusCm, logo: Array.from(logo.matrixWorld.elements) };
    }
    if (hung && risen) break;
  }
  return { out, hung, risen };
}, CLOTH_EVERY);
const frames = run.out;
const hung = run.hung;
const risen = run.risen;
if (!risen) throw new Error("the plinth never fully rose in the stepped run");
if (!hung) throw new Error("the circle was never planned: no hung cloth read");
if (hung.opacity < 1) throw new Error(`the cloth not fully faded in when read (${hung.opacity})`);
await ctx.close();
rmSync(dir, { recursive: true, force: true });
const plan = frames.find((f) => f.arrival)?.arrival;
const rplan = frames.findLast((f) => f.reform)?.reform;
if (!plan || !rplan) throw new Error("no arrival or re-forming plan read");
const at = (T) => frames.reduce((b, f) => (Math.abs(f.t - T) < Math.abs(b.t - T) ? f : b));
const flight = frames.filter((f) => f.t >= plan.holdS && f.t <= plan.touchdownS);
const apex = flight.reduce((b, f) => (f.cy > b.cy ? f : b));
// + (Carl: *"now the logo landed in purple"*) the re-formed logo LANDED from its fall, settled (`reform.endS`): it turns blue in
// the rain where it stands — red + blue in one place
// ⚠ THE RE-FORMING's TIMES RUN ON THE EMISSION's CLOCK (`emitT` = story − `arrival.durationS`): first read as story time,
// both the hovering and the landed outlines were taken with the logo still LIQUID in the mould (Carl: *"no, its still hovering"*)
const E = plan.durationS;
const poses = { lean: at(1.0), apex, landed: at(plan.durationS), hover: at(E + rplan.hardS), fallLanded: at(E + rplan.endS) };
if (poses.hover.t >= E + rplan.landS) throw new Error("the hovering frame is not before the fall");
console.log("poses (story s):", Object.fromEntries(Object.entries(poses).map(([k, v]) => [k, v.t])), "plan", plan, rplan);
if (!r.home.target) throw new Error("no controls target: HOME's aim cannot be read");
const n = (v) => Number(v.toPrecision(12));
// the hung cloth into the bench's cm (as `HERO_TO_BENCH`: lift by the floor, then to cm), to 0.01 cm
const benchPts = hung.pts.map((v, i) => Math.round(((i % 3 === 1 ? v - r.floorY : v) / r.s) * 100) / 100);
const toBench = (v) => [v[0] / r.s, (v[1] - r.floorY) / r.s, v[2] / r.s].map((x) => Math.round(x * 100) / 100);
const pMin = toBench(risen.min), pMax = toBench(risen.max);
pMin[1] = Math.max(0, pMin[1]); // its sunk part cut at the floor
console.log(`the plinth risen at story ${risen.t.toFixed(2)} s: ${JSON.stringify(risen.cm)}; bench box ${pMin} .. ${pMax}`);
console.log(`the cloth hung at story ${hung.t.toFixed(2)} s, opacity ${hung.opacity}, ${hung.cols} x ${hung.rows} of ${hung.grid.join(" x ")}`);
const src = `/**
 * ⛔ GENERATED — DO NOT EDIT BY HAND. Printed from the running hero (\`/proto/hero\`, a fresh profile, so its camera at HOME)
 * by \`project-intelligence/live-work/scripts/story-frame-capture-29-november.mjs\` on ${new Date().toISOString().slice(0, 10)}.
 * Re-run it if the text's layout, \`TEXT_TIPS\`, \`FLOOR_Y\` or \`HOME\` change (\`hero-scene.ts\`).
 *
 * THE ONE CONVERSION between the hero and the camera bench (29 November 2026; D-101; \`live-work/structural-note-story-
 * outlines-29-november.md\`). ⛔ Carl: *"put the text on the x axis, just to the left of 0.0.0 ... Try to mimic the hero scene
 * exactly"*: THE CAMERA BENCH's WORLD IS THE HERO's, IN CENTIMETRES, ITS FLOOR AT 0 — the hero's origin is the bench's origin
 * (x, z), the hero's floor (\`FLOOR_Y\`) the bench's floor (y 0), one uniform scale (\`HERO_UNITS_PER_CM\`), no rotation. So
 * angles and lens are the same in both: a camera move made on the bench maps onto the hero by its POSITIONS alone. Carl:
 * *"whats important is the size and position and location of objects relative to each other."*
 * The text: both benches share ONE layout (\`heroTextLayout\`, in its own cm); the hero places it by one similarity
 * (\`buildText\`, \`HERO_SKETCH_TO_WORLD\`); on the bench it goes through \`SKETCH_TO_BENCH\` (that, then into the bench's cm).
 */
import * as THREE from "three";

/** the text layout's cm → the hero's world (\`buildText\`'s similarity; column-major, three's \`Matrix4.elements\`) */
export const HERO_SKETCH_TO_WORLD: readonly number[] = [${r.m.map(n).join(", ")}];
/** the hero's units per cm */
export const HERO_UNITS_PER_CM = ${n(r.s)};
/** the hero's floor, world y (\`FLOOR_Y\`) */
export const HERO_FLOOR_Y = ${n(r.floorY)};
/** HOME as the hero holds it: its world position, the point it looks at, its vertical fov (degrees) */
export const HERO_HOME_WORLD = { position: [${r.home.position.map(n).join(", ")}], target: [${r.home.target.map(n).join(", ")}], fov: ${n(r.home.fov)} } as const;

/** ⛔ THE LOGO's KEY POSES (step 2; Carl: *"Give me 4 logos. leaning. At the height of the jump. Landing position and hovering
 *  position."*): each the logo's WORLD matrix in the hero (its geometry in cm: \`buildLogoMarkGeometry\` at
 *  \`HERO_LOGO_PLACE.heightCm\`), and the story time it was read at (s, zero at the lean) */
export const HERO_LOGO_POSES = {
${Object.entries(poses).map(([k, v]) => `  ${k}: { storyS: ${n(v.t)}, matrix: [${v.e.map(n).join(", ")}] },`).join(String.fromCharCode(10))}
} as const;

/** ⛔ THE CLOTH HUNG (step 3, 30 November 2026; Carl: *"The cloth doesnt rise anymore, thats the old Phase 3. It fade into
 *  position now."*): phase 3 is the CIRCLE (R-118, R-119). The cloth as it hangs over the logo, faded in, at the frame the
 *  circle is planned (the logo not yet moved): its points read back from the GPU, every ${CLOTH_EVERY}th column and row of its
 *  ${hung.grid[0]} × ${hung.grid[1]} grid (+ the last) — \`cols\` columns of \`rows\` points, top to bottom — IN THE BENCH's CM
 *  (already converted). ⚠ The wind is random: one run's hang. */
export const HERO_CLOTH_HUNG = {
  storyS: ${n(hung.t)},
  cols: ${hung.cols},
  rows: ${hung.rows},
  points: [${benchPts.join(", ")}],
} as const;

/** ⛔ THE PLINTH RISEN AND THE LOGO ON IT (step 4, 30 November 2026; Carl: *"in yellow, put in the plinth that has risen and
 *  the logo sitting on it."*): at the FIRST frame the plinth is fully risen (the marble's read-out: risen = height). The
 *  plinth's box IN THE BENCH's CM (its world box, its sunk part cut at the floor; its edges rounded \`radiusCm\` in the hero,
 *  not drawn); the logo's WORLD matrix, as \`HERO_LOGO_POSES\` */
export const HERO_PLINTH_RISEN = {
  storyS: ${n(risen.t)},
  min: [${pMin.join(", ")}],
  max: [${pMax.join(", ")}],
  radiusCm: ${n(risen.radiusCm)},
  logo: [${risen.logo.map(n).join(", ")}],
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
 *  bench's \`camera.rotation\` order: yaw about the vertical, then pitch, up positive), its lens (vertical fov), its target */
export const HERO_HOME_BENCH = (() => {
  const p = heroToBench(new THREE.Vector3(...HERO_HOME_WORLD.position));
  const t = heroToBench(new THREE.Vector3(...HERO_HOME_WORLD.target));
  const d = t.clone().sub(p);
  const yaw = (Math.atan2(-d.x, -d.z) * 180) / Math.PI;
  const pitch = (Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180) / Math.PI;
  return { x: p.x, y: p.y, z: p.z, yaw, pitch, fov: HERO_HOME_WORLD.fov, target: { x: t.x, y: t.y, z: t.z } };
})();
`;
writeFileSync(OUT, src);
console.log(`wrote ${OUT}: S ${r.s}; HOME ${JSON.stringify(r.home)}`);
