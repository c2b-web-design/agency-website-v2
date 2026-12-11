// THE MERGE MOMENT (11 December 2026; D-101). Carl: "There is a moment when the blobs come together and they are one. As the
// second to last blob enters the main blob- thats when the cut should happen." A FRESH headless Chrome at his window, from
// HOME (the edit plays: the blobs' held END). The re-forming's plan (`hero.reform`: each blob's reach, s after the arrival's
// end); frames from the held END (the panel hidden) at the second-to-last REACH − 1.2 … + 0.2 s → argv[2].
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.reform, null, { timeout: 240000, polling: 200 });
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
const plan = await p.evaluate(() => window.__heroBench.hero.reform);
const reaches = plan.blobs.map((x) => x.reachS).sort((a, b) => a - b);
const second = reaches.at(-2), last = reaches.at(-1);
console.log(`reaches (s after the arrival's end): ${reaches.join(", ")}; second-to-last ${second}, last ${last}`);
const marks = [second - 1.2, second - 0.9, second - 0.6, second - 0.3, second, second + 0.2];
let i = 0; const t0 = Date.now();
while (i < marks.length && Date.now() - t0 < 120000) {
  const t = await p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyT - d.arrivalEndS; });
  if (t >= marks[i]) { await p.screenshot({ path: `${out}/${i + 1}-t${marks[i].toFixed(2)}.png` }); i++; } else await p.waitForTimeout(10);
}
await b.close();
