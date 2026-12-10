// THE 3D's FIRST FRAME, the cloth's map in the dark or not (10 December 2026; D-101; 29 November's measured cost). N FRESH
// headless browsers (a cold shader cache each), /proto/hero at 1401 x 695: `hero:FirstCompileDone` from navigation (the first
// frame's builds done: the frame follows) and `hero:Primer` (the reflection maps' preparation done). Prints each and the median.
// ⚠ NOT WATCHED: Carl's machine; production (the dev server here); the 2D headline's own paint.
import { chromium } from "playwright";
const N = Number(process.argv[2] ?? 4);
const first = [], prim = [];
for (let i = 0; i < N; i++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => performance.getEntriesByName("hero:FirstCompileDone").length > 0, null, { timeout: 120000, polling: 50 });
  const m = await p.evaluate(() => ({ f: performance.getEntriesByName("hero:FirstCompileDone")[0].startTime, pr: performance.getEntriesByName("hero:Primer")[0]?.startTime ?? NaN }));
  first.push(m.f / 1000); prim.push(m.pr / 1000);
  await b.close();
}
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
console.log(`first frame's builds done: ${first.map((v) => v.toFixed(2)).join(", ")} s (median ${med(first).toFixed(2)}); the maps prepared: ${prim.map((v) => v.toFixed(2)).join(", ")} s (median ${med(prim).toFixed(2)})`);
