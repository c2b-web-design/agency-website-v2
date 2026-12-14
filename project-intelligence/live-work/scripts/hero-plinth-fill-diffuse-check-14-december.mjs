// DOES THE PLINTH FILL's DIFFUSE TERM ADD LIGHT? (14 December 2026; D-101). In the reflection-OFF mode, frozen at STORY
// 47.5: the fill at its strength (B) against the fill at 0 (C), and the reflection-ON light at its strength (A) against
// the reflection-ON light at 0 (D, = C up to the light list). Mean brightness of the plinth's front face (a fixed box) per
// frame: B − C is what the new diffuse term adds; A − D what the old light (diffuse + its reflection) added.
import { chromium } from "playwright";
import sharp from "sharp";
const box = { left: 400, top: 640, width: 500, height: 120 }; // the plinth's front face at STORY 47.5 (headless, 1920 x 945)
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.marble && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
await p.waitForFunction(() => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= 47.5; }, null, { timeout: 240000, polling: 5 });
await p.evaluate(async () => { const { renderer } = window.__heroBench; window.__loop = renderer._animation._animationLoop; await renderer.setAnimationLoop(null); window.__fill = window.__heroBench.hero.marble.settings.plinthFill; });
const mean = async (refl, fill) => {
  await p.evaluate(async ({ refl, fill }) => {
    const { renderer, scene, camera, hero } = window.__heroBench;
    hero.marble.settings.plinthFillReflection = refl;
    hero.marble.settings.plinthFill = fill ? window.__fill : 0;
    hero.update(0);
    let plinth = null; scene.traverse((o) => { if (o.name === "hero marble plinth") plinth = o; });
    await renderer.compileAsync(plinth, camera, scene);
    for (let k = 0; k < 4; k++) { renderer.render(scene, camera); await renderer.backend.device.queue.onSubmittedWorkDone(); }
  }, { refl, fill });
  const raw = await sharp(await p.screenshot({ clip: { x: box.left, y: box.top, width: box.width, height: box.height } })).raw().toBuffer();
  let s = 0; for (let i = 0; i < raw.length; i++) s += raw[i];
  return s / raw.length;
};
const A = await mean(true, true), D = await mean(true, false), B = await mean(false, true), C = await mean(false, false);
await p.evaluate(async () => { const { hero, renderer } = window.__heroBench; hero.marble.settings.plinthFillReflection = false; hero.marble.settings.plinthFill = window.__fill; hero.update(0); await renderer.setAnimationLoop(window.__loop); });
await b.close();
console.log(`the front face's mean level (0–255): A reflection ON + fill ${A.toFixed(2)} · D reflection ON, fill 0 ${D.toFixed(2)} · B reflection OFF + fill ${B.toFixed(2)} · C reflection OFF, fill 0 ${C.toFixed(2)}`);
console.log(`the old light added ${(A - D).toFixed(2)}; the new diffuse term adds ${(B - C).toFixed(2)}; D − C (the light lists at fill 0) ${(D - C).toFixed(2)}`);
