// THE INNER WALLS' COLD, PROBED (12 December 2026; Carl: "this effect is not consitent" — the 2's inner wall black-blue while the b's is red). A copy of `hero-closeup-cut-ab-12-december.mjs`: the same moment rendered (a) as built, (d) the temperature's thresholds 0.15 – 0.17, just above the air's share at ~3 s (blue = cooled BEYOND the air: where the water's cold has reached; take 1 at 0 – 0.02 showed all blue, the air alone), (c) coat 0. Was: THE CLOSE-UP CUT, A/B (12 December 2026; D-101; `hero-closeup-fixes-11-december.md` §A). Carl: the red band on the
// counters' inner walls "suddenly cuts off" (the b's bowl, the 2). Which layer makes the cut: the TEMPERATURE (`hero-heat.ts`,
// the colour) or the WET COAT (`wet`, the clear coat)? Frame-stepped as `hero-closeup-faults-film-12-december.mjs` to rain
// 3.0 s, then THE SAME MOMENT rendered three ways (no step between): as built; heat off (the colour from the run-off front);
// wet coat 0. NOT WATCHED: other moments; the steam's contribution (left on, as in the film).
import { chromium } from "playwright";
const [OUT_DIR, AT = "3.0"] = process.argv.slice(2);
const POSE = { position: [380.5, -236, 611.8], target: [553.4, -226.4, 142], fov: 45 };
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify(p)), POSE);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(({ POSE, AT }) => {
  const { hero, renderer, scene, camera, controls } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  camera.position.set(...POSE.position);
  camera.lookAt(...POSE.target);
  hero.replayArrival();
  hero.update(0);
  let n = 0;
  while (!(hero.rainInfo && hero.rainInfo.t >= Number(AT)) && n++ < 30 * 120) {
    hero.update(1 / 30);
    hero.compute(renderer);
  }
}, { POSE, AT });
const shot = async (name, set) => {
  const t = await p.evaluate(async (set) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    hero.heat.on = set.heat;
    hero.wet.coat = set.coat;
    hero.heat.redBelow = set.red ?? 0.1;
    hero.heat.blueAbove = set.blue ?? 0.8;
    hero.update(0);
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return hero.rainInfo.t;
  }, set);
  await p.screenshot({ path: `${OUT_DIR}/${name}.png` });
  console.log(name, "rain", t.toFixed(2));
};
const coat0 = await p.evaluate(() => window.__heroBench.hero.wet.coat);
await shot("a-as-built", { heat: true, coat: coat0 });
await shot("d-any-cold", { heat: true, coat: coat0, red: 0.15, blue: 0.17 });
await shot("c-coat-0", { heat: true, coat: 0 });
await b.close();
