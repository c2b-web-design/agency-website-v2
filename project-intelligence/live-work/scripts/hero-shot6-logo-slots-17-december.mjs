// THE LOGO's SLOTS IN SHOT 6 (17 December 2026; D-101, D-108). Carl: "yes, proceed" — the logo is 13-17 ms of shot 6's frame
// against 5-7 at HOME (`live-work/hero-reflection-price-17-december.md`). A COPY of hero-logo-nodes-cost-14-december.mjs (its
// method and caveats, below) at shot 6's times with HOME for comparison, PLUS the logo's SCREEN SHARE: its world bounding box's
// 8 corners projected by the camera, the 2D box clamped to the screen, as a fraction of it (⚠ a BOX: an over-estimate of the
// pixels the letters cover, but comparable between moments).
// THE LOGO's MATERIAL, EFFECT BY EFFECT (14 December 2026; D-101). Carl: "Time the logo's effects" (before item 3).
// `hero-logo-shader-cost-14-december.mjs`: in the rain close-up ~28–30 ms of the frame is the story material's own nodes.
// Frozen as there (the loop stopped, then restored). The LIVE material's node slots, ONE AT A TIME, set to null (three's
// default for that slot), compiled (`compileAsync`) and the same frame timed (median of 15 after 4); then put back.
// ⚠ The material's `customProgramCacheKey` is FIXED (`hero-scene.ts`: the env maps' uuids), so three would reuse the story's
// program for a changed material (`reference_three_program_cache_ignores_texture`): each variant gets its own key; the key
// and the slot restored in `finally`. Shared sub-expressions (the temperature `cooled`, the dry share, the run-off front)
// feed several slots, so a slot's SAVING is what only that slot needs; "ALL story slots null" is the floor.
// ⚠ NOT WATCHED: Carl's Chrome; production; the vertex stage apart from the fragment; interactions between slots.
import { chromium } from "playwright";
const AT = [["shot 6: the plinth rising", 43.0], ["shot 6: the gold", 45.0], ["shot 6: late", 47.0], ["HOME (comparison)", 58.0]];
const SLOTS = [
  ["positionNode", "the liquid's swell (noise, vertex)"],
  ["normalNode", "the liquid's wobble (noise)"],
  ["clearcoatNormalNode", "the wet coat's ripples and beads (2 × noise)"],
  ["clearcoatNode", "the wet coat itself (the coat lobe; its normal goes with it)"],
  ["envNode", "the reflections (4 reflection-map lookups) → the plain env map"],
  ["colorNode", "the colour (red → blue → gold)"],
  ["roughnessNode", "the roughness by state"],
  ["outputNode", "the ACES curve and the no-black lift"],
  ["maskNode", "the dissolve and the fill (cell noise, flow map, noise)"],
];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
for (const [label, t] of AT) {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
  const out = await p.evaluate(async (SLOTS) => {
    const { renderer, scene, camera, hero } = window.__heroBench;
    const device = renderer.backend.device;
    const loop = renderer._animation._animationLoop;
    await renderer.setAnimationLoop(null);
    const storyAt = hero.direction.storyT;
    const logo = hero.logo;
    const m = logo.material;
    const keyFn = m.customProgramCacheKey;
    const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
    const frame = async () => {
      const tot = [];
      for (let i = 0; i < 19; i++) { const t0 = performance.now(); renderer.render(scene, camera); await device.queue.onSubmittedWorkDone(); if (i >= 4) tot.push(performance.now() - t0); }
      return med(tot);
    };
    const rows = [];
    const variant = async (name, slots) => {
      const keep = slots.map((s) => m[s]);
      try {
        slots.forEach((s) => (m[s] = null));
        m.customProgramCacheKey = () => `${keyFn()}|probe:${name}`;
        m.needsUpdate = true;
        await renderer.compileAsync(logo, camera, scene);
        return await frame();
      } finally {
        slots.forEach((s, i) => (m[s] = keep[i]));
        m.customProgramCacheKey = keyFn;
        m.needsUpdate = true;
      }
    };
    // the screen share (the world box projected; see the header)
    if (!logo.geometry.boundingBox) logo.geometry.computeBoundingBox();
    const box = new logo.geometry.boundingBox.constructor().setFromObject(logo, true);
    const V = box.min.constructor;
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
    for (let i = 0; i < 8; i++) {
      const v = new V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    const cl = (v) => Math.max(-1, Math.min(1, v));
    const share = ((cl(x1) - cl(x0)) * (cl(y1) - cl(y0))) / 4;
    const base = await frame();
    for (const [s] of SLOTS) rows.push([s, await variant(s, [s])]);
    const all = await variant("all", SLOTS.map(([s]) => s));
    // back to the story's program, checked
    await renderer.compileAsync(logo, camera, scene);
    const after = await frame();
    logo.visible = false;
    const hidden = await frame();
    logo.visible = true;
    await renderer.setAnimationLoop(loop);
    return { storyAt, base, rows, all, after, hidden, share };
  }, SLOTS);
  const f1 = (v) => v.toFixed(1);
  console.log(`\n${label} — frozen at STORY ${out.storyAt.toFixed(2)}: the frame ${f1(out.base)} ms (after restoring: ${f1(out.after)}); ALL story slots null ${f1(out.all)} (saves ${f1(out.base - out.all)}); the logo hidden ${f1(out.hidden)} (the logo costs ${f1(out.base - out.hidden)}); its screen box ${(out.share * 100).toFixed(1)}% of the screen`);
  for (const [s, v] of [...out.rows].sort((a, b) => a[1] - b[1])) {
    const what = SLOTS.find(([k]) => k === s)[1];
    console.log(`   saves ${f1(out.base - v).padStart(5)} ms   ${s.padEnd(20)} ${what}`);
  }
}
await b.close();
if (errs.length) console.log("page errors:", errs.slice(0, 3));
console.log("\n⚠ A slot's saving is what ONLY that slot needs (shared terms stay while any slot uses them). NOT WATCHED: Carl's Chrome; production.");
