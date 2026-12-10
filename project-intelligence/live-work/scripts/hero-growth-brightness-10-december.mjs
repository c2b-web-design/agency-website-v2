// THE HEADLINE's BRIGHTNESS THROUGH THE EXTRUSION — "a slight jump in intensity that gives the illusion of movement" (Carl,
// 10 December 2026; D-101). A headless Chrome at 1401 x 695, /proto/hero from HOME: screenshots of the headline's region as
// fast as they come, from 0.6 s before the growth's start to 2.4 s after, each named by the opening's clock relative to the
// growth (`growAt`) with the 3D's depth and the 2D layer's opacity; the brightness is read by the Python beside it.
// ⚠ Screenshots slow the page (each ~30-80 ms): the curve's TIMES are approximate; its LEVELS are what is drawn.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.evaluate(() => document.querySelector(".lil-gui.root > .title")?.click());
await p.waitForFunction(() => { const o = window.__heroBench?.hero?.openingInfo; return o && o.t > 0.5; }, null, { timeout: 120000, polling: 20 });
const rows = [];
let n = 0;
for (;;) {
  const s = await p.evaluate(() => {
    const o = window.__heroBench.hero.openingInfo;
    const w = document.getElementById("hero-flow-headwrap");
    return { t: window.__heroBench.hero.direction.openingT, growAt: o.growAt, depth: o.headDepth, op2d: w ? parseFloat(getComputedStyle(w).opacity) * parseFloat(getComputedStyle(document.getElementById("hero-flow-head")).opacity) : null };
  });
  const rel = s.growAt >= 0 ? s.t - s.growAt : null;
  if (rel !== null && rel > 2.4) break;
  const name = `${String(n).padStart(3, "0")}.png`;
  await p.screenshot({ path: `${out}/${name}`, clip: { x: 0, y: 150, width: 720, height: 320 } });
  rows.push({ name, ...s, rel });
  n++;
  if (n > 400) break;
}
fs.writeFileSync(`${out}/rows.json`, JSON.stringify(rows));
console.log(`${rows.length} frames`);
await b.close();
