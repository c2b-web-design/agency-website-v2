// THE PLINTH FILL WITHOUT ITS REFLECTION: A/B (14 December 2026; D-101). `hero-marble.ts`: the fill's diffuse light now
// computed in the plinth's material (no pinpoint on the rounded corners); `plinthFillReflection` = true puts the light back.
// At each STORY time (shot 6) the scene is FROZEN; A (reflection ON, the old light), B (OFF, the new), A′ (ON again: the
// control) — each after `hero.update(0)` (the dial is applied in the scene's update; a zero step moves no clock), the
// plinth compiled, drawn, screenshotted. Prints the pixels that differ A–B (> 2 levels and any), the largest difference,
// the bounding box of the > 8-level differences, and A–A′; writes a difference mask and zooms of the plinth's corners to
// argv[2]. ⚠ NOT WATCHED: other moments; Carl's Chrome.
import { chromium } from "playwright";
import sharp from "sharp";
const OUT = process.argv[2];
const AT = [45.0, 47.5];
const W = 1560, H = 945;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.marble && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
const shot = async () => sharp(await p.screenshot({ clip: { x: 0, y: 0, width: W, height: H } })).raw().toBuffer();
const state = (on) => p.evaluate(async (on) => {
  const { renderer, scene, camera, hero } = window.__heroBench;
  hero.marble.settings.plinthFillReflection = on;
  hero.update(0);
  let plinth = null;
  scene.traverse((o) => { if (o.name === "hero marble plinth") plinth = o; });
  if (plinth) await renderer.compileAsync(plinth, camera, scene);
  for (let k = 0; k < 4; k++) { renderer.render(scene, camera); await renderer.backend.device.queue.onSubmittedWorkDone(); }
}, on);
for (const t of AT) {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
  const story = await p.evaluate(async () => { const { renderer, hero } = window.__heroBench; window.__loop = renderer._animation._animationLoop; await renderer.setAnimationLoop(null); return hero.direction.storyT; });
  await state(true); const A = await shot();
  await state(false); const B = await shot();
  await state(true); const A2 = await shot();
  await state(false);
  await p.evaluate(async () => { const { renderer } = window.__heroBench; await renderer.setAnimationLoop(window.__loop); });
  let n2 = 0, n0 = 0, n8 = 0, max = 0, x0 = W, y0 = H, x1 = 0, y1 = 0, nc = 0;
  const mask = Buffer.alloc(W * H * 3);
  for (let i = 0, px = 0; i < A.length; i += 3, px++) {
    const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
    const dc = Math.max(Math.abs(A[i] - A2[i]), Math.abs(A[i + 1] - A2[i + 1]), Math.abs(A[i + 2] - A2[i + 2]));
    if (dc > 0) nc++;
    if (d > 0) n0++;
    if (d > 2) n2++;
    if (d > max) max = d;
    if (d > 8) { n8++; const x = px % W, y = (px / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const v = Math.min(255, d * 16);
    mask[i] = v; mask[i + 1] = v; mask[i + 2] = v;
  }
  await sharp(mask, { raw: { width: W, height: H, channels: 3 } }).png().toFile(`${OUT}/plinth-fill-diff-${t}.png`);
  await sharp(A, { raw: { width: W, height: H, channels: 3 } }).png().toFile(`${OUT}/plinth-fill-A-${t}.png`);
  await sharp(B, { raw: { width: W, height: H, channels: 3 } }).png().toFile(`${OUT}/plinth-fill-B-${t}.png`);
  console.log(`STORY ${story.toFixed(2)}: A–B pixels differing ${n0} (> 2 levels ${n2}, > 8 levels ${n8}), largest ${max}; > 8 in x ${x0}–${x1}, y ${y0}–${y1} | control A–A′ ${nc}`);
}
await b.close();
console.log(`page errors ${errs.length}${errs.length ? " " + errs.slice(0, 2) : ""}`);
