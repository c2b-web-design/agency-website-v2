// WHEN IS THE GLOW ON AFTER SHOT 1? (14 December 2026, session 2; D-101). Default page, the edit playing: story time,
// nearness and the strength drawn every ~0.25 s from the story's start to story 20. NOT WATCHED: the picture.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1896, height: 946 } })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
const rows = [];
for (;;) {
  const r = await p.evaluate(() => { const B = window.__heroBench; return [+B.hero.direction.storyT.toFixed(2), +B.glow.nearness.toFixed(3), +B.glow.strength.toFixed(3)]; });
  rows.push(r.join(" "));
  if (r[0] >= 20) break;
  await p.waitForTimeout(250);
}
console.log(rows.filter((_, i) => i % 2 === 0).join(" | "));
await b.close();
