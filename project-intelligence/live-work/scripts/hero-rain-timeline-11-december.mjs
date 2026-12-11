// THE RAIN's CLOSE-UP — WHAT HAPPENS IN IT, ON THE STORY CLOCK (11 December 2026; D-101). A FRESH headless Chrome, /proto/hero
// from HOME (the edit plays). Every 1 s of STORY from the landing: the rain's clock and live drops, the wash, the steam's
// state, the code band, the circle (the cloth's fade-in, the circle's start / gold / landing, the cloth's opacity).
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench?.hero?.direction?.landS), null, { timeout: 240000, polling: 200 });
const land = await p.evaluate(() => window.__heroBench.hero.direction.landS);
for (let T = Math.ceil(land); T <= land + 60; T += 1) {
  await p.waitForFunction((T) => window.__heroBench.hero.direction.storyT >= T, T, { timeout: 90000, polling: 50 });
  const r = await p.evaluate(() => { const h = window.__heroBench.hero; const ri = h.rainInfo, si = h.steamInfo, ci = h.circleInfo; return { T: +h.direction.storyT.toFixed(2), rainT: ri?.t, drops: ri?.active, wash: ri?.wash, code: ri?.codeBand, steam: si ? { live: si.live, t: si.t } : null, circle: { fadeInAt: ci.fadeInAt, at: ci.at, goldAt: ci.goldAt, landAt: ci.landAt, opacity: ci.opacity } }; });
  console.log(JSON.stringify(r));
}
await b.close();
