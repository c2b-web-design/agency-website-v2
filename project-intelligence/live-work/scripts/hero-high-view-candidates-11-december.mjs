// SHOT 7's HIGH VIEW: CANDIDATE ELEVATIONS (11 December 2026, session 2; D-101). Carl: "i started from Home and tilted the
// camera. i did it with a mouse so its not accurate. Feel free to tweak it so text and logo are on a stright line." (the hero's
// mouse orbits about HOME's aim point; his view was not saved — he was back at HOME). Frame-stepped, the story done (6 s after
// the circle's landing), Carl's window 1401 x 695: HOME's orbit raised STRAIGHT UP (no turn: the text and the logo level) to
// each elevation in argv[3] (degrees above HOME's line of sight), the same distance and aim point → argv[2]/e<deg>.png.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const elev = (process.argv[3] ?? "30,40,50,60").split(",").map(Number);
const HOME = { position: [0, -49.2, 2566.2], target: [0, 0, 0] };
const R = Math.hypot(...HOME.position), base = Math.atan2(HOME.position[1], HOME.position[2]);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify({ position: [0, 800, 2400], target: [0, 0, 0], fov: 45 })));
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(() => { const { hero, renderer, controls, scene } = window.__heroBench; renderer.setAnimationLoop(null); if (controls) controls.enabled = false; scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false)); hero.replayArrival(); hero.update(0); let n = 0, after = -1; while (n++ < 30 * 150) { hero.update(1 / 30); hero.compute(renderer); if (after < 0 && hero.circleInfo.thetaDeg >= 360) after = 0; if (after >= 0 && after++ >= 30 * 6) break; } });
for (const e of elev) {
  const a = base + (e * Math.PI) / 180;
  const pos = [0, R * Math.sin(a), R * Math.cos(a)];
  await p.evaluate(async (pos) => { const { renderer, scene, camera } = window.__heroBench; camera.position.set(...pos); camera.lookAt(0, 0, 0); camera.fov = 45; camera.updateProjectionMatrix(); renderer.render(scene, camera); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, pos);
  await p.screenshot({ path: `${out}/e${e}.png` });
}
await b.close();
console.log("written", out);
