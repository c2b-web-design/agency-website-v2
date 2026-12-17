// SHOT 6 PULLED BACK: THE FRAME's COST BY DISTANCE, COAT ON AND OFF (17 December 2026; D-101, D-108). Carl: "yes, proceed"
// (to timing the pull-back before choosing; the values in hero-shot6-pullback-values-17-december.mjs: ×1.25 = the unpushed
// tease's 17%). MEASUREMENT ONLY (no code changed).
// METHOD (the 14 December frozen-frame method): the edit played to each moment of shot 6's truck (start, middle, end), the
// loop stopped, the camera pulled straight back along its line of sight by ×s (s = 1, 1.25, 1.5), the SAME frame drawn 19
// times (`renderer.render` → `onSubmittedWorkDone`), the median of the last 15. COAT OFF: the logo's `clearcoatNode` and
// `clearcoatNormalNode` set to null under their own program key (compiled first; restored after) — what a fully dried coat
// behind a switch would cost. (The `coat` DIAL at 0 saves nothing: the material computes the coat whatever its value.)
// YARDSTICK: HOME (STORY 58), the same method, which plays at 60 fps headless with ~2 ms to spare (the Inspector, this
// morning): a shot 6 frame at or under HOME's reads as 60-capable here.
// ⚠ This method's ms include ~4–6 ms the Inspector does not (the submit, the wait): compare with HOME, not with 16.7.
// NOT WATCHED: Carl's Chrome; production; motion (frozen frames); post-processing (renderer.render draws the scene only).
import { chromium } from "playwright";
const S = [1, 1.25, 1.5];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
const at = (target, fromLanding) => p.waitForFunction(({ s, fromLanding }) => {
  const d = window.__heroBench.hero.direction;
  if (!d.storyStarted) return false;
  if (!fromLanding) return d.storyT >= s;
  const land = d.arrivalEndS + window.__heroBench.hero.circleInfo.landAt;
  return Number.isFinite(land) && d.storyT >= land + s;
}, { s: target, fromLanding }, { timeout: 240000, polling: 5 });
const measure = (scales) => p.evaluate(async (scales) => {
  const B = window.__heroBench, { renderer, scene, camera, controls, hero } = B, d = hero.direction;
  const device = renderer.backend.device;
  const loop = renderer._animation._animationLoop;
  await renderer.setAnimationLoop(null);
  const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  const frame = async () => { const t = []; for (let i = 0; i < 19; i++) { const t0 = performance.now(); renderer.render(scene, camera); await device.queue.onSubmittedWorkDone(); if (i >= 4) t.push(performance.now() - t0); } return med(t); };
  const pos = camera.position.clone(), aim = controls.target.clone();
  const place = (s) => { camera.position.copy(aim).add(pos.clone().sub(aim).multiplyScalar(s)); camera.lookAt(aim); camera.updateMatrixWorld(true); };
  const logo = hero.logo, m = logo.material, keyFn = m.customProgramCacheKey;
  const on = [], off = [];
  for (const s of scales) { place(s); on.push(await frame()); }
  const keep = [m.clearcoatNode, m.clearcoatNormalNode];
  try {
    m.clearcoatNode = null; m.clearcoatNormalNode = null;
    m.customProgramCacheKey = () => `${keyFn()}|probe:coat-off`;
    m.needsUpdate = true;
    await renderer.compileAsync(logo, camera, scene);
    for (const s of scales) { place(s); off.push(await frame()); }
  } finally {
    m.clearcoatNode = keep[0]; m.clearcoatNormalNode = keep[1];
    m.customProgramCacheKey = keyFn; m.needsUpdate = true;
  }
  place(1);
  await renderer.compileAsync(logo, camera, scene);
  const after = await frame();
  await renderer.setAnimationLoop(loop);
  return { story: d.storyT, on, off, after };
}, scales);
const f1 = (v) => v.toFixed(1);
console.log(`(headless, 1896 x 946, dev; ms = render → GPU done, median of 15; the scene only)`);
console.log(`${"".padEnd(30)}${S.map((s) => `×${s} coat on / off`.padEnd(22)).join("")}`);
for (const [label, t] of [["truck start", 2.62], ["truck middle", 5.1], ["truck end", 7.6]]) {
  await at(t, true);
  const r = await measure(S);
  console.log(`${(`${label} (STORY ${r.story.toFixed(2)})`).padEnd(30)}${S.map((_, i) => `${f1(r.on[i])} / ${f1(r.off[i])}`.padEnd(22)).join("")}(restored ×1: ${f1(r.after)})`);
}
await at(58, false);
const h = await measure([1]);
console.log(`${(`HOME, the yardstick (STORY ${h.story.toFixed(2)})`).padEnd(30)}${f1(h.on[0])} / ${f1(h.off[0])}  (restored: ${f1(h.after)})`);
await b.close();
console.log(`page errors: ${errs.length}`, errs.slice(0, 2));
console.log("⚠ Compare with HOME (60 fps headless), not with 16.7 ms. NOT WATCHED: Carl's Chrome; production; motion; post-processing.");
