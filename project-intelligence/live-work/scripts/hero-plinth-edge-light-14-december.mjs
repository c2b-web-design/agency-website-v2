// THE PLINTH's EDGE LINE: WHICH LIGHT MAKES IT? (14 December 2026; D-101). Carl, with stills of the thin bright line on
// the plinth's rounded top edge and of the marble's circling spotlight: *"This. it probably comes from this light"*.
// At each STORY time (shot 6, the gold and the plinth) the scene is FROZEN (the loop stopped, then restored), every light
// listed, a screenshot taken with all lights, then each light in turn at INTENSITY 0 (not `visible`: a changed light count
// rebuilds every lit material) and a screenshot; the pixels each light changes counted (whole canvas), and the images
// written to argv[2] for the Builder to look at the plinth's edge. Restored after each.
// ⚠ NOT WATCHED: other moments; Carl's Chrome; which edge pixels are "the line" (judged by eye from the images).
import { chromium } from "playwright";
import sharp from "sharp";
const OUT = process.argv[2];
const AT = [45.0, 47.5];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
const shot = async (name) => {
  const png = await p.screenshot({ clip: { x: 0, y: 0, width: 1560, height: 945 } });
  await sharp(png).toFile(`${OUT}/${name}.png`);
  return sharp(png).raw().toBuffer();
};
const diff = (a, c) => { let n = 0; for (let i = 0; i < a.length; i += 3) if (Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2])) > 8) n++; return n; };
for (const t of AT) {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
  const lights = await p.evaluate(async () => {
    const { renderer, scene } = window.__heroBench;
    window.__loop = renderer._animation._animationLoop;
    await renderer.setAnimationLoop(null);
    window.__lights = [];
    scene.traverse((o) => { if (o.isLight) window.__lights.push(o); });
    return window.__lights.map((l, i) => ({ i, name: l.name || "(unnamed)", type: l.type, intensity: +l.intensity.toFixed(3), visible: l.visible, pos: l.position.toArray().map((v) => Math.round(v)) }));
  });
  const draw = (i) => p.evaluate(async (i) => {
    const { renderer, scene, camera } = window.__heroBench;
    const L = window.__lights;
    const keep = L.map((l) => l.intensity);
    if (i >= 0) L[i].intensity = 0;
    for (let k = 0; k < 3; k++) { renderer.render(scene, camera); await renderer.backend.device.queue.onSubmittedWorkDone(); }
    L.forEach((l, k) => (l.intensity = keep[k]));
  }, i);
  await draw(-1);
  const base = await shot(`plinth-${t}-all`);
  console.log(`\nSTORY ${t}: ${lights.length} lights`);
  for (const l of lights) {
    if (!(l.intensity > 0) || !l.visible) { console.log(`   [${l.i}] ${l.type} "${l.name}" intensity ${l.intensity} visible ${l.visible} — skipped (off)`); continue; }
    await draw(l.i);
    const img = await shot(`plinth-${t}-off-${l.i}`);
    console.log(`   [${l.i}] ${l.type} "${l.name}" intensity ${l.intensity} at ${l.pos.join(",")} — OFF changes ${diff(base, img)} pixels (> 8 levels)`);
  }
  await draw(-1);
  await p.evaluate(async () => { const { renderer } = window.__heroBench; await renderer.setAnimationLoop(window.__loop); });
}
await b.close();
