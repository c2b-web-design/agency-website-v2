// THE BLOBS' GRID IN REAL TIME (12 December 2026; D-101; `BLOB_GRID` in `hero-scene.ts`). A FRESH headless Chrome per run at
// Carl's window (1920 x 945), NO remembered camera (HOME: the edit plays — Cam 2, the blobs' arcs), the grid set before the
// blobs; rAF intervals from the cut back to Cam 1 (`arrivalEndS` - 0.4) for 12 s. argv: grid, runs. ⚠ NOT WATCHED: Carl's
// Chrome; the rest of the story.
import { chromium } from "playwright";
const [GRID = "56", RUNS = "2"] = process.argv.slice(2);
for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 240000 });
  const r = await p.evaluate((G) => new Promise((res) => {
    const h = window.__heroBench.hero;
    h.settings.resolution = G;
    const dts = [];
    let last = 0;
    const step = (now) => {
      const d = h.direction;
      const a = d.arrivalEndS - 0.4;
      if (last && d.storyStarted && d.storyT >= a && d.storyT < a + 12) dts.push(now - last);
      last = now;
      if (d.storyStarted && d.storyT >= a + 12) {
        dts.sort((x, y) => x - y);
        res({ n: dts.length, median: +dts[dts.length >> 1].toFixed(1), p95: +dts[Math.floor(dts.length * 0.95)].toFixed(1), worst: +dts.at(-1).toFixed(1), over20: dts.filter((x) => x > 20).length });
      } else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), Number(GRID));
  console.log(JSON.stringify({ grid: GRID, run, ...r }));
  await b.close();
}
