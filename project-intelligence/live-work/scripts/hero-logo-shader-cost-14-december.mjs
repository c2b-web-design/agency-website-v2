// THE LOGO's GPU COST: COVERAGE OR SHADER? (14 December 2026; D-101). `hero-layer-gpu-14-december.mjs`: the logo is the
// largest layer (13.5 ms at the jump, 28.5–33.8 ms in the rain close-up, headless). Frozen as there; the logo's material
// SWAPPED (in the page only, restored after) for: flat (MeshBasicNodeMaterial), lit (MeshStandardNodeMaterial, its env map),
// lit + clear coat (MeshPhysicalNodeMaterial, clearcoat 1) — each compiled (`compileAsync`) before it is timed. The gap
// between the story's material and "lit + clear coat" is what the story's own nodes (the noises, the wet coat's ripples,
// the dissolve, the heat) cost at that coverage. Also the logo's share of the screen (pixels it covers, by an ID draw:
// the logo white on black, read back).
// ⚠ NOT WATCHED: Carl's Chrome; production; which node inside the story's material costs what.
import { chromium } from "playwright";
const AT = [["the jump: in the air", 3.6], ["the rain close-up: the wash", 29.5], ["the rain close-up: late", 31.8]];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
for (const [label, t] of AT) {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
  const out = await p.evaluate(async () => {
    const { renderer, scene, camera, hero } = window.__heroBench;
    const device = renderer.backend.device;
    const loop = renderer._animation._animationLoop;
    await renderer.setAnimationLoop(null);
    const storyAt = hero.direction.storyT;
    const logo = hero.logo;
    const story = logo.material;
    // the material classes from the story's own (same three build): its constructor's siblings are not exported here, so
    // take them from the scene: any MeshBasic / MeshStandard node material in use, else clone-and-strip the story's
    const ctorOf = (type) => { let c = null; scene.traverse((o) => { if (!c && o.material && o.material.type === type) c = o.material.constructor; }); return c; };
    const Phys = story.constructor;
    const make = {
      "lit + clear coat (MeshPhysicalNodeMaterial)": () => { const m = new Phys(); m.color.set(0xcc1010); m.metalness = 1; m.roughness = 0.2; m.clearcoat = 1; m.envMap = story.envMap; return m; },
      "lit (MeshPhysicalNodeMaterial, no coat)": () => { const m = new Phys(); m.color.set(0xcc1010); m.metalness = 1; m.roughness = 0.2; m.envMap = story.envMap; return m; },
    };
    const Basic = ctorOf("MeshBasicNodeMaterial");
    if (Basic) make["flat (MeshBasicNodeMaterial)"] = () => { const m = new Basic(); m.color.set(0xcc1010); return m; };
    const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
    const frame = async () => {
      const tot = [];
      for (let i = 0; i < 19; i++) { const t0 = performance.now(); renderer.render(scene, camera); await device.queue.onSubmittedWorkDone(); if (i >= 4) tot.push(performance.now() - t0); }
      return med(tot);
    };
    const rows = { "THE STORY's material": await frame() };
    for (const [k, f] of Object.entries(make)) {
      const m = f();
      logo.material = m;
      await renderer.compileAsync(logo, camera, scene);
      rows[k] = await frame();
      logo.material = story;
      m.dispose();
    }
    logo.visible = false;
    rows["the logo HIDDEN"] = await frame();
    logo.visible = true;
    // coverage: the logo alone, flat white, everything else hidden; read the canvas back
    const keep = [];
    scene.traverse((o) => { if (o !== scene && o !== logo && !o.isLight) { keep.push([o, o.visible]); } });
    for (const [o] of keep) { let anc = false; for (let x = logo.parent; x; x = x.parent) if (x === o) anc = true; if (!anc && !logo.getObjectById?.(o.id)) o.visible = false; }
    let cover = NaN;
    if (Basic) {
      const m = new Basic(); m.color.set(0xffffff);
      logo.material = m;
      await renderer.compileAsync(logo, camera, scene);
      const bg = scene.background; scene.background = null;
      renderer.render(scene, camera); await device.queue.onSubmittedWorkDone();
      const c = renderer.domElement;
      const cv = document.createElement("canvas"); cv.width = 480; cv.height = Math.round((480 * c.height) / c.width);
      const g = cv.getContext("2d"); g.drawImage(c, 0, 0, cv.width, cv.height);
      const d = g.getImageData(0, 0, cv.width, cv.height).data;
      let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) n++;
      cover = n / (cv.width * cv.height);
      scene.background = bg;
      logo.material = story; m.dispose();
    }
    for (const [o, v] of keep) o.visible = v;
    await renderer.setAnimationLoop(loop);
    return { storyAt, rows, cover };
  });
  console.log(`\n${label} — frozen at STORY ${out.storyAt.toFixed(2)}; the logo covers ${(out.cover * 100).toFixed(0)}% of the frame (the readback ⚠ approximate: its own pixels, any child hidden)`);
  for (const [k, v] of Object.entries(out.rows)) console.log(`   ${v.toFixed(1).padStart(6)} ms  ${k}`);
}
await b.close();
console.log("\n⚠ NOT WATCHED: Carl's Chrome; production; which of the story material's nodes costs what.");
