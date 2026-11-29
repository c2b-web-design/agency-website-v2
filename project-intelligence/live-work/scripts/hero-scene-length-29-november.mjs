// THE SCENE's LENGTH TO THE PLINTH's END (29 November 2026; D-101). Carl: *"before we made the changes to Phase 3 the scene
// ran for 86s. That is yo the completion of the plinth rise. How long does it last now?"* (86 s: the 25 November film,
// FILM 00:01:26:07, STORY 1:17:23 after an 8.5 s opening — `hero-storyboard-25-november.md`).
// One load of /proto/hero (fresh profile = a first visit); polled every 100 ms: the time since navigation, the opening's
// end, the STORY's own clock (`arrival.t`) and the plinth's rise. The story's clock is what a visitor sees at full frame
// rate (each frame's step is capped at 0.1 s: a slow frame here slows the clock, not the result).
// ⚠ NOT WATCHED: how anything looks; Carl's Chrome (Playwright's, headless, dev): the OPENING's length here is not his.
import { chromium } from "playwright";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3000";
const ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"];
const dir = mkdtempSync(join(tmpdir(), "hero-length-"));
const ctx = await chromium.launchPersistentContext(dir, { channel: "chrome", headless: true, viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1, args: ARGS });
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto(`${BASE}/proto/hero`, { waitUntil: "load" });
await page.waitForFunction(() => window.__heroBench?.hero, null, { timeout: 60000, polling: 50 });
const res = await page.evaluate(
  () =>
    new Promise((resolve) => {
      const h = window.__heroBench.hero;
      let openEnd = -1;
      let lastRisen = -1;
      let maxH = 0;
      let doneAt = null;
      const iv = setInterval(() => {
        const now = performance.now() / 1000;
        const o = h.openingInfo;
        if (o?.done && openEnd < 0) openEnd = now;
        const story = h.arrival?.t ?? -1;
        const p = h.marbleInfo?.plinthCm ?? h.marble?.info?.plinthCm;
        if (p) {
          maxH = Math.max(maxH, p.height);
          if (p.risen > 0 && p.height > 0 && p.risen >= p.height - 0.05 && !doneAt) doneAt = { navS: now, story, risen: p.risen, height: p.height };
          lastRisen = p.risen;
        }
        if (doneAt || now > 200) {
          clearInterval(iv);
          resolve({ openEnd, doneAt, lastRisen, maxH, story, now });
        }
      }, 100);
    }),
);
console.log(JSON.stringify(res, null, 1));
await ctx.close();
rmSync(dir, { recursive: true, force: true });
console.log("⚠ NOT WATCHED: the look; Carl's Chrome (headless dev: the opening's length is not his).");
