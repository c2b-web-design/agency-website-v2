// THE HEADLINE's 2D OVER ITS 3D — DO THEY LINE UP? (10 December 2026; D-101; Carl: "its still there" — a jump at the hand-over).
// Carl's window as his screen draws it: 1896 x 946 device px at DPR 1 (the root zoom makes it 1401 layout px, his panel's).
// /proto/hero from HOME; once the growth has begun but BEFORE the 2D's hand-over (depth 0.3-0.5, the camera at HOME), the
// scene's clock PAUSED (the page's own animation loop stopped) and two screenshots of the headline: the 2D shown, then hidden.
// Written to argv[2]; the Python beside it finds the best shift between them and the brightness of each.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.evaluate(() => document.querySelector(".lil-gui.root > .title")?.click());
await p.waitForFunction(() => { const o = window.__heroBench?.hero?.openingInfo; return o && o.headDepth >= 0.3; }, null, { timeout: 120000, polling: 10 });
const state = await p.evaluate(() => {
  const h = window.__heroBench;
  h.renderer.setAnimationLoop(null); // freeze: the same 3D frame for both shots
  return { depth: h.hero.openingInfo.headDepth, cam: h.camera.position.toArray(), zoom: getComputedStyle(document.documentElement).zoom };
});
const clip = { x: 0, y: 180, width: 1000, height: 420 };
await p.screenshot({ path: `${out}/with-2d.png`, clip });
// the 2D's weight swept over the same frozen 3D frame (argv[3]: a comma list), each shot named by its weight
for (const w of (process.argv[3] ?? "").split(",").filter(Boolean)) {
  await p.evaluate((w) => { document.getElementById("hero-flow-head").style.fontWeight = w; }, w);
  await p.waitForTimeout(100);
  await p.screenshot({ path: `${out}/with-2d-w${w}.png`, clip });
}
await p.evaluate(() => { document.getElementById("hero-flow-2d").style.visibility = "hidden"; });
await p.waitForTimeout(100);
await p.screenshot({ path: `${out}/3d-only.png`, clip });
console.log(JSON.stringify(state));
await b.close();
