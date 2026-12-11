// WHERE THE BLOBS ARE during the blobs' shot's hold and move (11 December 2026; D-101): their centre (the mean of the live
// balls, `hero.blobs`, world units → bench cm) every 0.5 s of STORY from 8.5 to 19 s, and their spread (the farthest from the
// centre). A FRESH headless Chrome, /proto/hero from HOME.
import { chromium } from "playwright";
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction?.storyStarted, null, { timeout: 240000, polling: 200 });
const rows = [];
for (let T = 8.5; T <= 19.01; T += 0.5) {
  await p.waitForFunction((T) => window.__heroBench.hero.direction.storyT >= T, T, { timeout: 60000, polling: 16 });
  const r = await p.evaluate(({ K, FLOOR }) => {
    const h = window.__heroBench.hero; const bs = h.blobs;
    if (!bs.length) return null;
    const c = [0, 0, 0]; for (const q of bs) for (let k = 0; k < 3; k++) c[k] += q[k + 1] / bs.length;
    const spread = Math.max(...bs.map((q) => Math.hypot(q[1] - c[0], q[2] - c[1], q[3] - c[2])));
    return { T: h.direction.storyT, n: bs.length, c: [c[0] / K, (c[1] - FLOOR) / K, c[2] / K].map((v) => Math.round(v)), spread: Math.round(spread / K) };
  }, { K, FLOOR });
  rows.push(r);
  console.log(JSON.stringify(r));
}
await b.close();
