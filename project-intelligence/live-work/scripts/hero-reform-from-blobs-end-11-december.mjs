// THE RE-FORMING, SEEN FROM THE BLOBS' SHOT's HELD END (11 December 2026; D-101). A FRESH headless Chrome at Carl's window
// (1401 x 695), /proto/hero from HOME (the edit plays). Reads: the mould's world bounds (bench cm; the logo's pose there) and
// its distance from the held END; the re-forming's times (`hero.reform`, s after the arrival's END, and on the bench's clock);
// frames at the re-forming's start, full, hard, landed and the wobble's end → argv[2].
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.reform && window.__heroBench.hero.mould, null, { timeout: 240000 });
const info = await p.evaluate(({ K, FLOOR }) => {
  const { hero } = window.__heroBench;
  const { matrix, bounds } = hero.mould;
  const box = bounds.clone().applyMatrix4(matrix);
  const cm = (v) => [v.x / K, (v.y - FLOOR) / K, v.z / K].map((x) => Math.round(x));
  return { mouldMin: cm(box.min), mouldMax: cm(box.max), reform: hero.reform, dir: hero.direction };
}, { K, FLOOR });
console.log(JSON.stringify(info));
const marks = [["start", "startS"], ["full", "fullS"], ["hard", "hardS"], ["landed", "landS"], ["wobble-end", "endS"]];
let i = 0; const t0 = Date.now();
while (i < marks.length && Date.now() - t0 < 120000) {
  const s = await p.evaluate(() => { const h = window.__heroBench.hero; return { t: h.direction.storyT - h.direction.arrivalEndS, r: h.reform }; });
  if (s.t >= s.r[marks[i][1]]) { await p.screenshot({ path: `${out}/${i + 1}-${marks[i][0]}.png` }); console.log(marks[i][0], s.t.toFixed(2)); i++; }
  else await p.waitForTimeout(20);
}
console.log(JSON.stringify(await p.evaluate(() => window.__heroBench.hero.reform)));
await b.close();
