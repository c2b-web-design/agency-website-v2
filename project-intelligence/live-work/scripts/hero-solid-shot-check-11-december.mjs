// THE SOLIDIFYING SHOT, CAUGHT ON THE FALL — PLAYED ON THE HERO (11 December 2026; D-101). A FRESH headless Chrome at Carl's
// window (1401 x 695), /proto/hero from HOME (the edit plays). Recorded each rAF from the placeholder cut to 1.5 s after the
// landing: the camera vs `solidPoseAt` on the scene's own live fall (worst error, cm); frames at the cut, 1 s before HARD,
// the fall's start, mid-fall, the landing, mid-tilt, the rain → argv[2]. ⚠ NOT WATCHED: Carl's GPU; a cold vs warm load.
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
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const hu = (p) => [p.x * K, p.y * K + FLOOR, p.z * K];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench?.hero?.direction?.hardS), null, { timeout: 240000, polling: 200 });
const C = dir.SOLID_SHOT.cutBeforeMergeS; // the cut: C before the second-to-last blob's reach (`mergeS`)
await p.evaluate((C) => {
  const h = window.__heroBench; window.__rec = [];
  const step = (now) => {
    const d = h.hero.direction;
    if (d.storyT >= d.mergeS - C - 0.2) window.__rec.push({ now, T: d.storyT, cutS: d.mergeS - C, hardS: d.hardS, landS: d.landS, dropCm: d.dropCm, cam: h.camera.position.toArray() });
    if (!(d.storyT > d.landS + 2.5)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, C);
const marks = [["just-before-cut", (r) => r.T >= r.cutS - 0.1], ["cut", (r) => r.T >= r.cutS + 0.05], ["hard-1s", (r) => r.T >= r.hardS - 1], ["fall-start", (r) => r.T >= r.hardS + 0.02], ["mid-fall", (r) => r.T >= (r.hardS + r.landS) / 2], ["landed", (r) => r.T >= r.landS + 0.02], ["mid-tilt", (r) => r.T >= r.landS + 0.55], ["rain", (r) => r.T >= r.landS + 2.3]];
let mi = 0; const t0 = Date.now();
while (mi < marks.length && Date.now() - t0 < 120000) {
  const last = await p.evaluate(() => window.__rec.at(-1));
  if (last && marks[mi][1](last)) { await p.screenshot({ path: `${out}/${mi + 1}-${marks[mi][0]}.png` }); mi++; }
  else await p.waitForTimeout(10);
}
await p.waitForTimeout(500);
const rec = await p.evaluate(() => window.__rec);
let worst = 0;
for (const r of rec) {
  if (r.T < r.cutS) continue;
  const w = hu(dir.solidPoseAt(r.T, r.hardS, r.landS, r.dropCm));
  worst = Math.max(worst, Math.hypot(r.cam[0] - w[0], r.cam[1] - w[1], r.cam[2] - w[2]) / K);
}
const r0 = rec.at(-1);
console.log(`frames ${rec.length}; cut ${r0.cutS.toFixed(2)}; hard ${r0.hardS.toFixed(2)} land ${r0.landS.toFixed(2)} drop ${r0.dropCm.toFixed(1)} cm; worst camera error ${worst.toFixed(2)} cm; shots ${mi}; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
