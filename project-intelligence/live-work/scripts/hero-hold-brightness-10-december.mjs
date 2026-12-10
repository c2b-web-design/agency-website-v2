// BEFORE THE EXTRUSION — "its still there. its just before the extrusion." (Carl, 10 December 2026; D-101). His window as his
// screen draws it (1896 x 946 device px, DPR 1). From the first paint to 0.3 s into the growth: screenshots as fast as they
// come, each with the opening's clock, the growth's start, the 3D's first frame (has the scene drawn?), the 2D's opacity.
// Read by the Python beside it: the headline region and a BACKGROUND region (no text) separately.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
const rows = [];
const t0 = Date.now();
for (let n = 0; n < 300; n++) {
  const s = await p.evaluate(() => {
    const h = window.__heroBench;
    const o = h?.hero?.openingInfo;
    const head = document.getElementById("hero-flow-head");
    const wrap = document.getElementById("hero-flow-headwrap");
    const op = head && wrap ? parseFloat(getComputedStyle(head).opacity) * parseFloat(getComputedStyle(wrap).opacity) : null;
    document.querySelector(".lil-gui.root:not(.closed) > .title")?.click();
    return { nav: performance.now() / 1000, t: o ? h.hero.direction.openingT : null, growAt: o ? o.growAt : null, first: performance.getEntriesByName("hero:FirstCompileDone").length > 0, depth: o ? o.headDepth : null, op2d: op };
  }).catch(() => null);
  if (!s) { await p.waitForTimeout(50); continue; }
  const name = `${String(n).padStart(3, "0")}.png`;
  await p.screenshot({ path: `${out}/${name}`, clip: { x: 0, y: 150, width: 1100, height: 600 } }).catch(() => {});
  rows.push({ name, ...s });
  if (s.growAt !== null && s.growAt >= 0 && s.t > s.growAt + 0.3) break;
  if (Date.now() - t0 > 60000) break;
}
fs.writeFileSync(`${out}/rows.json`, JSON.stringify(rows));
console.log(`${rows.length} frames`);
await b.close();
