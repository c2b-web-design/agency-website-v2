// THE CLOTH CLOSE-UP's CUTS AS THE CIRCLE's ANGLES (17 December 2026; D-101). Carl: cut to a close-up of the cloth when the
// outline is first seen (the 11 December record: 176°), cut back when it is fully legible (his frame: STORY 38.72). From the
// scene's own plan (`hero.circleTimeOfDeg`, story = `direction.arrivalEndS` + it): the time of 176°, and the ANGLE whose time is
// 38.72 (bisection). Real time, headless; read once the circle is planned (at take-off). No code changed.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 } });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => { const h = window.__heroBench?.hero; return h && Number.isFinite(h.circleTimeOfDeg(176)); }, null, { timeout: 300000, polling: 50 });
const r = await p.evaluate(() => {
  const { hero } = window.__heroBench, d = hero.direction;
  const at = (deg) => d.arrivalEndS + hero.circleTimeOfDeg(deg);
  let lo = 176, hi = 360;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (at(m) < 38.72) lo = m; else hi = m; }
  return { t176: at(176), t200: at(200), degAt3872: lo, t262: at(262), land: at(360), ci: hero.circleInfo };
});
await b.close();
console.log(`176° at STORY ${r.t176.toFixed(3)}; 200° at ${r.t200.toFixed(3)}; 262° at ${r.t262.toFixed(3)}; landing at ${r.land.toFixed(3)}`);
console.log(`STORY 38.72 = ${r.degAt3872.toFixed(2)}°`);
