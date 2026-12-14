// THE LIQUID DRAWN WITH ITS UPLOAD RANGED (14 December 2026; D-101): frames at the landing (STORY 4.2) and in the dance
// (STORY 12.5), headless, 1920 x 945, DPR 1, saved to argv[2]. For the Builder's check that the shape draws whole.
// ⚠ NOT WATCHED: Carl's Chrome; a comparison against the version before (the story's randomness differs run to run).
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
for (const at of [4.2, 12.5]) {
  await p.waitForFunction((t) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= t; }, at, { timeout: 240000, polling: 5 });
  await p.screenshot({ path: `${OUT}/liquid-story-${at}.png` });
}
await b.close();
