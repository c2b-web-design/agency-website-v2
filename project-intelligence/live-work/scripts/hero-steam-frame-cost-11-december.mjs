// THE STEAM's FRAME COST AT CARL's RAIN CLOSE-UP (11 December 2026; D-101): real time, a FRESH headless Chrome at his window
// (1401 x 695), his pose in the remembered camera; rAF intervals over the steam's burst (the rain's first landing + 0.3 s →
// + 3.3 s). Run once per build to compare. ⚠ Headless on this PC, not Carl's Chrome.
import { chromium } from "playwright";
const POSE = { position: [261.7, -247.6, 594.3], target: [594.6, -214.2, -21.1], fov: 45 };
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify(p)), POSE);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.rainInfo, null, { timeout: 240000 });
const r = await p.evaluate(() => new Promise((res) => {
  const h = window.__heroBench.hero;
  const dts = []; let last = 0;
  const step = (now) => {
    const ri = h.rainInfo; const t = ri ? ri.t - ri.leadS : -1;
    if (t >= 0.3 && t < 3.3) { if (last) dts.push(now - last); }
    last = now;
    if (t >= 3.3) { dts.sort((a, b) => a - b); res({ n: dts.length, median: dts[dts.length >> 1], p95: dts[Math.floor(dts.length * 0.95)], worst: dts.at(-1), over20: dts.filter((d) => d > 20).length }); }
    else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}));
console.log(JSON.stringify(r));
await b.close();
