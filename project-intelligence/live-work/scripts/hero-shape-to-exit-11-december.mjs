// FROM THE SHAPE IN THE CLOTH TO THE LOGO's BOTTOM LEAVING IT (11 December 2026, session 2; D-101). Carl: "How many ms from
// when the shape appears on the cloth and the bottom of the logo exiting the cloth?" Frame-stepped (the loop stopped, the
// scene stepped exactly 1/30 s), Carl's window 1401 x 695, panel and meters hidden, from the drying wide's crane END
// (`dryPoseAt(1)`; ⚠ in the edit the crane is ~60% through at the shape — the camera differs by ~20 cm in height): every
// frame from θ 120° to the landing → argv[2]/f#####.png, with the circle's angle and the frame's time. Per frame it prints
// the mean change of the CLOTH region against the θ-120° frame (the shape pressing in) and the count of GOLD pixels (the
// logo out of the cloth). ⚠ The two moments are read off these numbers AND by eye on the frames; the colour tests are not
// geometry.
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const e = dir.dryPoseAt(1);
const POSE = { position: [e.x * K, e.y * K + FLOOR, e.z * K], target: [e.target[0] * K, e.target[1] * K + FLOOR, e.target[2] * K] };
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify({ ...p, fov: 45 })), POSE);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate((POSE) => {
  const { hero, renderer, controls, scene, camera } = window.__heroBench; renderer.setAnimationLoop(null); if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  camera.position.set(...POSE.position); camera.lookAt(...POSE.target);
  hero.replayArrival(); hero.update(0); let n = 0;
  while (!(Number.isFinite(hero.circleInfo.at) && hero.circleInfo.thetaDeg >= 120) && n++ < 30 * 120) { hero.update(1 / 30); hero.compute(renderer); }
}, POSE);
const log = [];
for (let i = 0; ; i++) {
  const info = await p.evaluate(async (i) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    if (i > 0) { hero.update(1 / 30); hero.compute(renderer); }
    renderer.render(scene, camera); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { th: hero.circleInfo.thetaDeg };
  }, i);
  await p.screenshot({ path: `${out}/f${String(i).padStart(5, "0")}.png` });
  log.push({ i, ms: Math.round((i * 1000) / 30), th: info.th });
  if (info.th >= 359.99) break;
  if (i > 30 * 8) break;
}
writeFileSync(`${out}/log.json`, JSON.stringify(log));
await b.close();
console.log(`frames ${log.length}`);
