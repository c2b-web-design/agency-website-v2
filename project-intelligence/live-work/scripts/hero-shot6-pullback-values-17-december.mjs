// THE TEASE WITHOUT ITS PUSH-IN, AND SHOT 6's TRUCK FURTHER BACK: THE LOGO BOX AND THE TEXT (17 December 2026; D-101). Carl:
// "on the first shot we can discard the push in. Because we have not pushed in the R to L tracking shot wont be as close. Can
// you calculate those values?" CALCULATION ONLY (no code changed): the edit played in real time to each moment, the loop
// stopped, the camera placed by hand, the logo's and the text's world boxes projected (no draw needed), the loop restored.
// - THE TEASE: the director's camera read just before the cut into shot 6; the push (`DRY_TEASE`: pos = from + (L − from) ×
//   pushFrac × c, c = 1 − cos(min(1, u/3) × π/2), u = s since the tease began) UNDONE exactly → `from`, the aim unchanged.
// - SHOT 6: the truck's start, middle and end read (camera and aim); pulled straight BACK along the line of sight by ×s
//   (pos' = aim + (pos − aim) × s: the same angle and aim, s × the distance) for s = 1 (as now) … 2.
// LOGO BOX: its world box's 8 corners projected, the screen rectangle holding them, clamped, as a share of the screen (larger
// than the letters' pixels). TEXT: the headline and subtext meshes' box the same way; "on screen" = the clamped share of its
// own rectangle (100% whole, 0% out). Carl's window 1896 × 946.
// NOT WATCHED: the actual pixels; the arches/back wall clipping (the far plane, 12.5 m from the centre); the frame cost.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
// the shared measuring code, installed once
await p.evaluate(() => {
  window.__measure = () => {
    const { scene, camera, hero } = window.__heroBench;
    camera.updateMatrixWorld(true);
    const rect = (box) => {
      const V = box.min.constructor;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        const v = new V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      const cl = (v) => Math.max(-1, Math.min(1, v));
      const whole = (x1 - x0) * (y1 - y0);
      const clamped = (cl(x1) - cl(x0)) * (cl(y1) - cl(y0));
      return { screen: clamped / 4, onScreen: whole > 0 ? clamped / whole : 0 };
    };
    const logo = hero.logo;
    if (!logo.geometry.boundingBox) logo.geometry.computeBoundingBox();
    const Box = logo.geometry.boundingBox.constructor;
    const lb = new Box().setFromObject(logo, true);
    const tb = new Box();
    scene.traverse((o) => { if (o.isMesh && /hero text/.test(o.material?.name ?? "") && o.visible) tb.union(new Box().setFromObject(o, true)); });
    const l = rect(lb), t = tb.isEmpty() ? { screen: 0, onScreen: NaN } : rect(tb);
    return { logo: l.screen, textOn: t.onScreen };
  };
});
const at = async (target) => {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; const land = d.arrivalEndS + window.__heroBench.hero.circleInfo.landAt; return d.storyStarted && Number.isFinite(land) && d.storyT >= land + s; }, target, { timeout: 240000, polling: 5 });
};
const K = 4.41087572266, FLOOR = -437.5;
// 1. THE TEASE, just before the cut (landing + 2.55)
await at(2.55);
const tease = await p.evaluate(async ({ K, FLOOR }) => {
  const B = window.__heroBench, { camera, controls, hero } = B, d = hero.direction;
  const loop = B.renderer._animation._animationLoop;
  await B.renderer.setAnimationLoop(null);
  const land = d.arrivalEndS + hero.circleInfo.landAt;
  const u = d.storyT - land - 0.3;
  const c = 1 - Math.cos((Math.min(1, Math.max(0, u / 3)) * Math.PI) / 2);
  const f = 0.15 * c;
  const L = [162.9 * K, 66 * K + FLOOR, -4 * K];
  const pos = camera.position.clone(), aim = controls.target.clone();
  const withPush = window.__measure();
  const from = [pos.x, pos.y, pos.z].map((v, i) => (v - f * L[i]) / (1 - f));
  camera.position.set(...from);
  camera.lookAt(aim);
  const noPush = window.__measure();
  camera.position.copy(pos);
  camera.lookAt(aim);
  const back = Math.hypot(...from.map((v, i) => v - [pos.x, pos.y, pos.z][i])) / K;
  await B.renderer.setAnimationLoop(loop);
  return { story: d.storyT, f, withPush, noPush, backCm: back, distCm: pos.distanceTo(aim) / K };
}, { K, FLOOR });
console.log(`\nTHE TEASE at the cut (STORY ${tease.story.toFixed(2)}; the push there ${(tease.f * 100).toFixed(1)}% of the way to the gold):`);
console.log(`  with the push (as now):  logo box ${(tease.withPush.logo * 100).toFixed(1)}%, text on screen ${(tease.withPush.textOn * 100).toFixed(0)}%`);
console.log(`  WITHOUT the push:        logo box ${(tease.noPush.logo * 100).toFixed(1)}%, text on screen ${(tease.noPush.textOn * 100).toFixed(0)}%  (the camera ${tease.backCm.toFixed(0)} cm further back)`);
// 2. SHOT 6's TRUCK: start, middle, end (the truck from landing + 2.6 over 5 s, eased)
const S = [1, 1.25, 1.5, 1.75, 2];
const rows = [];
for (const [label, t] of [["start", 2.62], ["middle", 5.1], ["end", 7.6]]) {
  await at(t);
  const r = await p.evaluate(async ({ S, K }) => {
    const B = window.__heroBench, { camera, controls, hero } = B, d = hero.direction;
    const loop = B.renderer._animation._animationLoop;
    await B.renderer.setAnimationLoop(null);
    const pos = camera.position.clone(), aim = controls.target.clone();
    const out = [];
    for (const s of S) {
      camera.position.copy(aim).add(pos.clone().sub(aim).multiplyScalar(s));
      camera.lookAt(aim);
      out.push({ s, ...window.__measure(), distCm: camera.position.distanceTo(aim) / K });
    }
    camera.position.copy(pos);
    camera.lookAt(aim);
    await B.renderer.setAnimationLoop(loop);
    return { story: d.storyT, out };
  }, { S, K });
  rows.push([label, r]);
}
console.log(`\nSHOT 6's TRUCK pulled back along its line of sight (× the distance to its aim point; logo box % / text on screen %):`);
console.log(`  ${"".padEnd(26)}${S.map((s) => `×${s}`.padEnd(14)).join("")}`);
for (const [label, r] of rows) console.log(`  ${(label + ` (STORY ${r.story.toFixed(2)})`).padEnd(26)}${r.out.map((o) => `${(o.logo * 100).toFixed(0)}% / ${(o.textOn * 100).toFixed(0)}%`.padEnd(14)).join("")}`);
console.log(`  distance to the aim, start: ${rows[0][1].out.map((o) => `${(o.distCm / 100).toFixed(2)} m`).join(", ")}`);
await b.close();
console.log(`\npage errors: ${errs.length}`, errs.slice(0, 2));
console.log("NOT WATCHED: the letters' actual pixels; the back wall's far-plane limit (12.5 m from the centre); the frame cost.");
