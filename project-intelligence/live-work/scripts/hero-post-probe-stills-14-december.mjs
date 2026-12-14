// THE POST FOUNDATION's PICTURE, A/B, AND THE TEXT's OCCLUSION (14 December 2026, session 2; D-101; `components/hero/hero-post.ts`;
// `live-work/structural-note-hero-post-foundation-14-december.md`, step 1, the probe). Does drawing through the foundation
// (scene target → mask → blur → composite, glow strength 0) change the picture? ONE page on `?post=always`, the edit playing
// from HOME until shot 1 is MID-ARC (the director's own camera), then the loop STOPPED and the scene frame-stepped at 1/30 s
// (each step drawn plain; the camera held where the arc left it, or Carl's close-up pose for the rain). At each moment the
// SAME frozen state drawn three ways, no step between: `plain` (renderer.render), `plain2` (again: the NULL CONTROL — any
// difference there is the instrument's, not the foundation's), `post` (post.draw(true)). Moments from the scene's own clocks:
// shot 1 mid-arc; the logo's fade half in (alpha-to-coverage); the blobs mid-dance; the steam (rain 1.5 s) and the rain (6 s)
// from the close-up. THE OCCLUSION (shot 1 mid-arc and the fade): the text's mask read back (`mask-*.bin`, half floats) and
// the frame drawn plain with the text HIDDEN (`notext-*.png`): mask pixels where hiding the text changes nothing = text
// hidden behind something. Diffs: `hero-post-probe-diff-14-december.py`.
// ⚠ NOT WATCHED: the edit's camera after mid-arc (one held pose, one close-up); phases 3–5; the 2D headline (hidden here);
// the SWITCH in the live loop (`hero-post-warm-miss-14-december.mjs` does the builds; the eye does the rest). argv: out dir.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT] = process.argv.slice(2);
if (!OUT) throw new Error("usage: node hero-post-probe-stills-14-december.mjs <out dir>");
fs.mkdirSync(OUT, { recursive: true });
const CLOSE = { position: [380.5, -236, 611.8], target: [553.4, -226.4, 142], fov: 45 };
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero?post=always", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.post && window.__heroBench.hero?.logo, null, { timeout: 240000, polling: 10 });
await p.addStyleTag({ content: ".lil-gui, nextjs-portal, #hero-flow-2d { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
// shot 1 MID-ARC, live: the director's own camera
await p.waitForFunction(() => { const d = window.__heroBench.hero.direction; return d.moveAt >= 0 && d.openingT >= d.moveAt + 2; }, null, { timeout: 240000, polling: 5 });
const state = await p.evaluate(() => {
  const { renderer, controls, post, hero } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  window.__heroBench.scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  return { info: post.info, openingT: hero.direction.openingT, moveAt: hero.direction.moveAt, directing: document.querySelector("[data-hero-bench]")?.dataset.heroDirecting };
});
console.log("frozen mid-arc:", JSON.stringify(state));
if (!state.info.warmed) {
  await p.waitForFunction(() => window.__heroBench.post.info.warmed, null, { timeout: 120000 });
  console.log("post warmed after the freeze:", JSON.stringify(await p.evaluate(() => window.__heroBench.post.info)));
}
await p.evaluate(() => { const c = window.__heroBench.camera; window.__arc = { p: c.position.toArray(), q: c.quaternion.toArray(), fov: c.fov }; });

const stepTo = (until) => p.evaluate(async (until) => {
  const { hero, renderer, scene, camera } = window.__heroBench;
  const test = new Function("h", `return (${until});`);
  for (let f = 0; f < 120 * 30; f++) {
    if (test(hero)) return { ok: true, f };
    hero.update(1 / 30);
    hero.compute(renderer);
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => r()));
  }
  return { ok: false };
}, until);

const drawAs = (mode, pose, hideText = false) => p.evaluate(async ({ mode, pose, hideText }) => {
  const { hero, renderer, scene, camera, post } = window.__heroBench;
  const A = window.__arc;
  if (pose) {
    camera.position.set(...pose.position);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(...pose.target);
  } else {
    camera.position.fromArray(A.p);
    camera.quaternion.fromArray(A.q);
    camera.fov = A.fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld(true);
  const keep = hero.text?.visible;
  if (hideText && hero.text) hero.text.visible = false;
  if (mode === "post") post.draw(true);
  else renderer.render(scene, camera);
  if (hero.text) hero.text.visible = keep;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  let mask = null;
  if (mode === "post" && window.__readMask) {
    const t = post.targets.mask;
    window.__maskPx = await renderer.readRenderTargetPixelsAsync(t, 0, 0, t.width, t.height);
    mask = { w: t.width, h: t.height, len: window.__maskPx.length };
  }
  camera.position.fromArray(A.p);
  camera.quaternion.fromArray(A.q);
  camera.fov = A.fov;
  camera.updateProjectionMatrix();
  const d = hero.direction;
  return { openingT: +d.openingT.toFixed(2), storyT: +d.storyT.toFixed(2), rain: hero.rainInfo ? +(hero.rainInfo.t - hero.rainInfo.leadS).toFixed(2) : null, logoOpacity: hero.openingInfo.logoOpacity, mask };
}, { mode, pose, hideText });

// the mask's half floats out of the page in chunks (a big array through evaluate in one piece is slow)
const saveMask = async (name) => {
  const meta = await p.evaluate(() => { const t = window.__heroBench.post.targets.mask; return { w: t.width, h: t.height, n: window.__maskPx.length, ctor: window.__maskPx.constructor.name }; });
  const parts = [];
  const CH = 1 << 20;
  for (let i = 0; i < meta.n; i += CH) {
    const s = await p.evaluate(({ i, CH }) => { const a = window.__maskPx.subarray(i, i + CH); const u8 = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ""; for (let k = 0; k < u8.length; k += 0x8000) s += String.fromCharCode(...u8.subarray(k, k + 0x8000)); return btoa(s); }, { i, CH });
    parts.push(Buffer.from(s, "base64"));
  }
  fs.writeFileSync(`${OUT}/mask-${name}.bin`, Buffer.concat(parts));
  fs.writeFileSync(`${OUT}/mask-${name}.json`, JSON.stringify(meta));
  console.log(name, "mask", JSON.stringify(meta));
};

const moment = async (name, pose, occlusion = false) => {
  await p.evaluate((on) => (window.__readMask = on), occlusion);
  for (const mode of ["plain", "plain2", "post"]) {
    const info = await drawAs(mode === "plain2" ? "plain" : mode, pose);
    await p.screenshot({ path: `${OUT}/${name}-${mode}.png` });
    console.log(name, mode, JSON.stringify({ ...info, mask: undefined }));
  }
  if (occlusion) {
    await saveMask(name);
    await drawAs("plain", pose, true);
    await p.screenshot({ path: `${OUT}/notext-${name}.png` });
  }
};

await moment("1-shot1-midarc", null, true);
let r = await stepTo("h.openingInfo.logoOpacity >= 0.5 || h.direction.storyStarted");
console.log("fade:", JSON.stringify(r));
await moment("2-logo-fade-half", null, true);
r = await stepTo("h.direction.storyStarted && h.direction.storyT >= 10");
console.log("dance:", JSON.stringify(r));
await moment("3-blobs-dance", null);
r = await stepTo("h.rainInfo && h.rainInfo.t - h.rainInfo.leadS >= 1.5");
console.log("steam:", JSON.stringify(r));
await moment("4-steam-closeup", CLOSE);
r = await stepTo("h.rainInfo && h.rainInfo.t - h.rainInfo.leadS >= 6");
console.log("rain:", JSON.stringify(r));
await moment("5-rain-closeup", CLOSE);
console.log("post info at the end:", JSON.stringify(await p.evaluate(() => window.__heroBench.post.info)));
console.log("page errors:", errors.length ? errors : "none");
console.log("⚠ NOT WATCHED: the edit's camera after mid-arc; phases 3–5; the 2D headline; the live switch's builds (the warm-miss script).");
await b.close();
