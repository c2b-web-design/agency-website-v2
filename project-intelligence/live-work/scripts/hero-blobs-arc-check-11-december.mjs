// THE BLOBS' SHOT, TAKE 1 — PLAYED ON THE HERO (11 December 2026; D-101). A FRESH headless Chrome (Carl's untouched), his
// window 1401 x 695, /proto/hero from HOME. Recorded each rAF from the cut back to Cam 1 to 1 s past the arc's end: the
// camera vs `blobsPoseAt` on the scene's own clock (worst error, cm); frames at arc progress 0 / 0.25 / 0.5 / 0.75 / 1 and
// +1 s, to the folder given as argv[2]. Frame times over the arc (rAF intervals). ⚠ NOT WATCHED: Carl's GPU and Chrome
// (headless here); any window but 1401 x 695; a cold vs warm load.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => {
  const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", "require", src)(m, m.exports, () => ({}));
  return m.exports;
};
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const hu = (p) => [p.x * K, p.y * K + FLOOR, p.z * K];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 180000 });
const M = dir.BLOBS_SHOT.moveS;
await p.evaluate((M) => {
  const h = window.__heroBench;
  window.__rec = [];
  const step = (now) => {
    const d = h.hero.direction;
    const back = d.arrivalEndS - 0.4;
    if (d.storyStarted && d.storyT >= back - 0.2) window.__rec.push({ now, storyT: d.storyT, back, cam: h.camera.position.toArray() });
    if (!(d.storyStarted && d.storyT > back + M + 1.2)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, M);
const marks = [0, 0.25, 0.5, 0.75, 1, 1 + 1 / M];
let mi = 0;
const t0 = Date.now();
while (Date.now() - t0 < 240000 && mi < marks.length) {
  const last = await p.evaluate(() => window.__rec.at(-1));
  if (last && (last.storyT - last.back) / M >= marks[mi]) {
    await p.screenshot({ path: `${out}/${mi + 1}-t${marks[mi].toFixed(2)}.png` });
    mi++;
  } else await p.waitForTimeout(20);
}
await p.waitForTimeout(1300);
const rec = await p.evaluate(() => window.__rec);
let worst = 0;
const dts = [];
for (let i = 0; i < rec.length; i++) {
  const r = rec[i];
  const u = (r.storyT - r.back) / M;
  if (u < 0) continue;
  const w = hu(dir.blobsPoseAt(dir.shot1Ease(u)));
  worst = Math.max(worst, Math.hypot(r.cam[0] - w[0], r.cam[1] - w[1], r.cam[2] - w[2]) / K);
  if (i > 0 && u <= 1) dts.push(r.now - rec[i - 1].now);
}
dts.sort((a, b) => a - b);
console.log(`frames ${rec.length}; worst camera error ${worst.toFixed(2)} cm; frame ms over the arc: median ${dts[dts.length >> 1]?.toFixed(1)}, worst ${dts.at(-1)?.toFixed(1)}, >25 ms ${dts.filter((d) => d > 25).length}; shots ${mi}; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
