// THE LOGO's SWITCHES: THE SAME PICTURE? (14 December 2026; D-101). Carl: *"So only the way its constucted changes."*
// `logoMaterial` now computes each effect only while it can show (its header). This proves the picture unchanged: at each
// STORY time the scene is FROZEN (the loop stopped, then restored) and the same frame drawn with
//   A  the material AS IT WAS (`hero.probeOldLogoMaterial()`: a TEMPORARY copy, the same inputs and fade — present only in
//      the build of 14 December that proved the switches: 11 of 11 frames identical; REMOVED after. Without it, A is
//      skipped and the check is B against C, the old maths in the same program),
//   B  the material SWITCHED (as the page runs), drawn TWICE (B, B′: the control — a frozen frame must repeat exactly),
//   C  the material with every switch forced ON (`hero.logoGates.ungated = 1`),
// each screenshotted (1920 x 945, DPR 1) and compared pixel by pixel (sharp, raw RGBA): the pixels that differ and the
// largest channel difference; and each timed (median of 15 draws, render → GPU done). Also which switches were on.
// ⚠ Where the control is NOT exact (the steam's volume varies from draw to draw), the frame is compared again with the
// steam and the rain HIDDEN ("logo world": they do not feed the logo's material) — that row is the proof there.
// ⚠ NOT WATCHED: moments between those sampled; Carl's Chrome; production; the logo's other programs (the depth / shadow
// passes are compared only through the picture they make).
import { chromium } from "playwright";
import sharp from "sharp";
const AT = [1.0, 3.6, 5.0, 8.0, 16.0, 18.5, 26.6, 29.5, 31.8, 41.0, 45.0];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") { const t = m.text(); if (/wgsl|shader|pipeline|THREE|Node/i.test(t)) errs.push(`console ${m.type()}: ${t.slice(0, 200)}`); } });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
const raw = async () => {
  const png = await p.screenshot({ clip: { x: 0, y: 0, width: 1560, height: 945 } }); // the canvas, left of the bench's panel
  return (await sharp(png).ensureAlpha().raw().toBuffer());
};
const diff = (a, c) => {
  let n = 0, max = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2]));
    if (d > 0) { n++; if (d > max) max = d; }
  }
  return { n, max };
};
let fail = 0;
for (const t of AT) {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
  const info = await p.evaluate(async () => {
    const { renderer, hero } = window.__heroBench;
    window.__loop = renderer._animation._animationLoop;
    await renderer.setAnimationLoop(null);
    const logo = hero.logo;
    window.__newMat = logo.material;
    window.__oldMat = typeof hero.probeOldLogoMaterial === "function" ? hero.probeOldLogoMaterial() : null;
    return { story: hero.direction.storyT, logoVisible: !!logo?.visible, dry: hero.logoGates.dry.value };
  });
  // each state: set it, compile, draw (warm), time, screenshot
  const state = async (which) => p.evaluate(async (which) => {
    const { renderer, scene, camera, hero } = window.__heroBench;
    const device = renderer.backend.device;
    const logo = hero.logo;
    logo.material = which === "A" && window.__oldMat ? window.__oldMat : window.__newMat;
    if (which === "A" && !window.__oldMat) hero.logoGates.ungated.value = 1;
    if (which !== "A" || window.__oldMat) hero.logoGates.ungated.value = which === "C" ? 1 : 0;
    if (logo.visible) await renderer.compileAsync(logo, camera, scene);
    const tot = [];
    for (let i = 0; i < 19; i++) { const t0 = performance.now(); renderer.render(scene, camera); await device.queue.onSubmittedWorkDone(); if (i >= 4) tot.push(performance.now() - t0); }
    renderer.render(scene, camera);
    await device.queue.onSubmittedWorkDone();
    return [...tot].sort((x, y) => x - y)[tot.length >> 1];
  }, which);
  const msA = await state("A"); const A = await raw();
  const msB = await state("B"); const B = await raw();
  await state("B"); const B2 = await raw();
  const msC = await state("C"); const C = await raw();
  // the same with the steam and the rain hidden, when the control is not exact
  let hid = null;
  if (diff(B, B2).n > 0) {
    await p.evaluate(() => { const { scene } = window.__heroBench; window.__hid = scene.children.filter((o) => o.visible && /^hero (steam|rain)/.test(o.name)); window.__hid.forEach((o) => (o.visible = false)); return window.__hid.map((o) => o.name); });
    await state("A"); const hA = await raw();
    await state("B"); const hB = await raw();
    await state("B"); const hB2 = await raw();
    await state("C"); const hC = await raw();
    const names = await p.evaluate(() => { window.__hid.forEach((o) => (o.visible = true)); return window.__hid.map((o) => o.name); });
    hid = { names, ab: diff(hA, hB), ac: diff(hA, hC), bb: diff(hB, hB2) };
  }
  await p.evaluate(async () => {
    const { renderer, hero } = window.__heroBench;
    hero.logo.material = window.__newMat;
    hero.logoGates.ungated.value = 0;
    window.__oldMat?.dispose();
    await renderer.setAnimationLoop(window.__loop);
  });
  const ab = diff(A, B), ac = diff(A, C), bb = diff(B, B2);
  const ok = (ab.n === 0 && ac.n === 0 && bb.n === 0) || (hid !== null && hid.ab.n === 0 && hid.ac.n === 0 && hid.bb.n === 0);
  if (!ok) fail++;
  console.log(`STORY ${info.story.toFixed(2)} (logo ${info.logoVisible ? "drawn" : "hidden"}, gold switch ${info.dry}): A old ${msA.toFixed(1)} ms · B switched ${msB.toFixed(1)} ms · C forced on ${msC.toFixed(1)} ms | pixels differing A–B ${ab.n} (max ${ab.max}) · A–C ${ac.n} (max ${ac.max}) · control B–B′ ${bb.n} (max ${bb.max})${hid ? `\n      with ${hid.names.join(", ")} HIDDEN: A–B ${hid.ab.n} (max ${hid.ab.max}) · A–C ${hid.ac.n} (max ${hid.ac.max}) · control ${hid.bb.n} (max ${hid.bb.max})` : ""}  ${ok ? "✅ identical" : "⛔ DIFFERS"}`);
}
await b.close();
console.log(`\n${fail === 0 ? "✅ every sampled frame identical (old = switched = forced on)" : `⛔ ${fail} frame(s) differ`}; page errors / shader warnings: ${errs.length}`);
for (const e of errs.slice(0, 8)) console.log("   " + e);
console.log("⚠ NOT WATCHED: moments between those sampled; Carl's Chrome; production. The canvas only (x < 1560).");
