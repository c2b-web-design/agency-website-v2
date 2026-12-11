// THE DRYING WIDE's CRANE: CANDIDATE HEIGHTS ON RENDERED FRAMES (11 December 2026, session 2; D-101). Frame-stepped (the
// bench's loop stopped, the scene stepped 1/30 s), Carl's window 1401 x 695, panel and meters hidden: at three moments of the
// circle (the outline at its top θ 186°, the fall θ 300°, the landing θ 360°) each candidate end pose (`DRY_SHOT` risen
// `rise` cm and pushed `push` of the way to its look-at point) is rendered → argv[2]/<moment>-<candidate>.png, and the TEXT
// in frame is counted: bright pale-blue pixels (the ice acrylic) in the frame's left third. ⚠ NOT WATCHED: anything outside
// the three moments; the text test is a colour test (blue-white, bright), not geometry.
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const CANDS = [[0, 0], [30, 0], [50, 0], [70, 0], [90, 0], [70, 0.05]];
const { position: P0, target: T0 } = dir.DRY_SHOT;
const poses = CANDS.map(([rise, push]) => { const c = P0.map((v, i) => v + (T0[i] - v) * push); c[1] += rise; return { name: `r${rise}p${push}`, position: [c[0] * K, c[1] * K + FLOOR, c[2] * K], target: [T0[0] * K, T0[1] * K + FLOOR, T0[2] * K] }; });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify({ position: p.position, target: p.target, fov: 45 })), poses[0]);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(() => { const { hero, renderer, controls, scene } = window.__heroBench; renderer.setAnimationLoop(null); if (controls) controls.enabled = false; scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false)); hero.replayArrival(); hero.update(0); });
for (const [moment, deg] of [["outline", 186], ["fall", 300], ["landing", 359.99]]) {
  await p.evaluate((deg) => { const { hero, renderer } = window.__heroBench; let n = 0; while (!(Number.isFinite(hero.circleInfo.at) && hero.circleInfo.thetaDeg >= deg) && n++ < 30 * 120) { hero.update(1 / 30); hero.compute(renderer); } }, deg);
  for (const ps of poses) {
    await p.evaluate(async (ps) => { const { renderer, scene, camera } = window.__heroBench; camera.position.set(...ps.position); camera.lookAt(...ps.target); if (camera.fov !== 45) { camera.fov = 45; camera.updateProjectionMatrix(); } renderer.render(scene, camera); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, ps);
    const f = `${out}/${moment}-${ps.name}.png`;
    await p.screenshot({ path: f });
  }
}
await b.close();
console.log("written", out);
