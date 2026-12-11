// THE MARBLE's SQUARE WIDENED TO ITS OVAL — A / B (11 December 2026, session 2; D-101). Frame-stepped (the loop stopped, the
// scene stepped 1/30 s) at Carl's window 1401 x 695, panel and meters hidden, the story played to 6 s after the circle's
// landing (the marble's reveal and the plinth done). From three poses — HOME, a high oblique from the front left (as Carl's
// tilted screenshot), straight down over the logo — the floor drawn at the NEW width and at the OLD (10 units: `scale.x` set
// back after the step, before the draw) → argv[2]/<pose>-new|old.png; prints the mean pixel difference per pose (HOME must
// be ~0). ⚠ The poses are the Builder's approximations of Carl's views, not his saved camera (he was back at HOME).
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const H = (c) => [c[0] * K, c[1] * K + FLOOR, c[2] * K];
const POSES = {
  home: { position: [0, -49.2, 2566.2], target: [0, 0, 0] },
  oblique: { position: H([-250, 650, 650]), target: H([120, 0, -80]) },
  overhead: { position: H([150, 1100, 60]), target: H([150, 0, 0]) },
};
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify({ ...p, fov: 45 })), POSES.oblique);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
const info = await p.evaluate(() => {
  const { hero, renderer, controls, scene } = window.__heroBench; renderer.setAnimationLoop(null); if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.replayArrival(); hero.update(0); let n = 0, after = -1;
  while (n++ < 30 * 150) { hero.update(1 / 30); hero.compute(renderer); if (after < 0 && hero.circleInfo.thetaDeg >= 360) after = 0; if (after >= 0 && after++ >= 30 * 6) break; }
  let floor = null; scene.traverse((o) => o.name === "hero marble floor" && (floor = o));
  return { steps: n, scaleX: floor?.scale.x, scaleY: floor?.scale.y };
});
console.log("stepped", JSON.stringify(info));
const { PNG } = await import("pngjs").catch(() => ({ PNG: null }));
for (const [name, pose] of Object.entries(POSES)) {
  for (const which of ["new", "old"]) {
    await p.evaluate(async ({ pose, which }) => {
      const { renderer, scene, camera } = window.__heroBench; let floor = null; scene.traverse((o) => o.name === "hero marble floor" && (floor = o));
      if (!window.__newX) window.__newX = floor.scale.x;
      floor.scale.x = which === "old" ? floor.scale.y : window.__newX; floor.updateMatrixWorld();
      camera.position.set(...pose.position); camera.lookAt(...pose.target); camera.fov = 45; camera.updateProjectionMatrix();
      renderer.render(scene, camera); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, { pose, which });
    await p.screenshot({ path: `${out}/${name}-${which}.png` });
  }
}
await b.close();
console.log("written", out, PNG ? "" : "(diff in python)");
