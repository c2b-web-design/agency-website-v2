// THE CUT INTO SHOT 6, THE PLINTH's RISE, ON FILM (11 December 2026, session 2; D-101). Carl, of the cloth briefly in shot 6 as
// it fades: "We either keep it in or when we cut have it not be there ... go and film it and look." FRAME-STEPPED as
// `hero-rain-closeup-film-11-december.mjs` (the bench's loop stopped; the scene stepped exactly 1/30 s a frame), at Carl's
// window 1401 x 695: SHOT 5 (the drying wide at its move's END, `dryPoseAt(1)`: still through the fall) from ~1.6 s before (the circle at 200°; `PRE`, 2.2 s, was the plan and is gone — 12 December tidy)
// the circle's landing → THE CUT at the landing's frame → SHOT 6 (Carl's position, the hero's remembered camera read from his
// Chrome 11 December s2) to the plinth risen + `TAIL`. argv: frames dir, out .mp4, [cut offset s after the landing, default 0].
// NOT WATCHED: real-time smoothness; the shot 5 move itself (filmed from its end); the edit's player (the camera set here).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, readFileSync } from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const [FRAMES_DIR, OUT, CUT_AFTER = "0"] = process.argv.slice(2);
const TAIL = 1.0, PLINTH_S = 5, FPS = 30, K = 4.41087572266, FLOOR = -437.5;
const s5 = dir.dryPoseAt(1);
const SHOT5 = { position: [s5.x * K, s5.y * K + FLOOR, s5.z * K], target: [s5.target[0] * K, s5.target[1] * K + FLOOR, s5.target[2] * K] };
const SHOT6 = { position: [1242.3, -171.6, 915.6], target: [449.2, -207.2, -193.8] };
rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify({ ...p, fov: 45 })), SHOT6);
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.evaluate((c) => { window.__cutOnLand = Number(c) === 0; }, CUT_AFTER).catch(() => {});
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
// step (unfilmed) from the lean to the circle at 200° (~1.6 s before the landing)
const pre = await p.evaluate(() => {
  const { hero, renderer, controls } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  window.__heroBench.scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.replayArrival();
  hero.update(0);
  let n = 0, emit = 0;
  for (;;) {
    const c = hero.circleInfo;
    if (Number.isFinite(c.at) && c.thetaDeg >= 200) break; // ~1.6 s before the landing (the circle's own angle)
    if (n++ > 30 * 120) return { fail: true, emit, c };
    hero.update(1 / 30); hero.compute(renderer); emit += 1 / 30;
  }
  window.__emit = emit;
  return { emit, landAt: hero.circleInfo.landAt, at: hero.circleInfo.at };
});
console.log("stepped to", pre);
// ⚠ the scene's circle clock is NOT this script's step count (run 1 cut ~5 s early): the landing is read from the circle's
// angle reaching 360°, the cut CUT_AFTER s after it
let seq = 0, cutFrame = -1, landFrame = -1;
for (let i = 0; ; i++, seq++) {
  const cutNow = landFrame >= 0 && seq >= landFrame + Math.round(Number(CUT_AFTER) * FPS);
  const info = await p.evaluate(async ({ i, cutNow, SHOT5, SHOT6 }) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    if (i > 0) { hero.update(1 / 30); hero.compute(renderer); window.__emit += 1 / 30; }
    const landed = hero.circleInfo.thetaDeg >= 359.99;
    const shot = cutNow || (landed && window.__cutOnLand) ? SHOT6 : SHOT5;
    camera.position.set(...shot.position); camera.lookAt(...shot.target);
    if (camera.fov !== 45) { camera.fov = 45; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { emit: window.__emit, six: shot === SHOT6, op: hero.circleInfo.opacity, landed, th: hero.circleInfo.thetaDeg };
  }, { i, cutNow, SHOT5, SHOT6 });
  await p.screenshot({ path: `${FRAMES_DIR}/f${String(seq).padStart(5, "0")}.png` });
  if (info.landed && landFrame < 0) landFrame = seq;
  if (info.six && cutFrame < 0) cutFrame = seq;
  if (seq % 15 === 0) console.log(`frame ${seq} theta ${info.th} landed@${landFrame} shot ${info.six ? 6 : 5} cloth ${info.op}`);
  if (landFrame >= 0 && seq >= landFrame + (PLINTH_S + TAIL) * FPS) break;
}
await b.close();
console.log(`frames ${seq}; the landing at frame ${landFrame}, the cut at frame ${cutFrame}; page/console errors: ${errors.length}`, errors.slice(0, 5));
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", String(FPS), "-i", `${FRAMES_DIR}/f%05d.png`,
  "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-r", String(FPS),
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", OUT]);
console.log(`written ${OUT}`);
