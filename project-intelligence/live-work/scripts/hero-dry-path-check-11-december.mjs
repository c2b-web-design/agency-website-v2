// THE DRYING WIDE's PATH, KEYED TO THE CIRCLE (11 December 2026, session 2; D-101; `DRY_PATH`, `DRY_TEASE`). A FRESH headless
// Chrome at Carl's window 1401 x 695, /proto/hero from HOME (the edit playing, real time), the panel and meters hidden. Per frame
// from the cloth's fade-in to the cut into shot 6: the story time, the circle's angle, the camera vs the edit
// (`dryPathPoseAt` with the scene's own key times / `dryTeasePoseAt`), and the LOGO's box projected through the ACTUAL camera
// (min / max of its 8 corners in the frame's −1 … 1). Frames at the events → argv[2]. Prints the worst camera error and, per
// stretch, how far the logo's box reaches past the frame's edges, and the text test (bright pixels in the left 120 columns).
// ⚠ The box is the logo's BOUNDING box (its corners reach past the letters); one load, this PC.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const W = (q) => [q.x * K, q.y * K + FLOOR, q.z * K];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench?.hero?.direction?.landS), null, { timeout: 240000, polling: 200 });
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.direction.clothInS), null, { timeout: 120000, polling: 16 });
await p.evaluate(() => {
  const h = window.__heroBench; window.__rec = [];
  const step = () => {
    const d = h.hero.direction, c = h.hero.circleInfo, L = h.hero.logo, cam = h.camera;
    cam.updateMatrixWorld(); L.updateMatrixWorld(true);
    if (!L.geometry.boundingBox) L.geometry.computeBoundingBox();
    const bb = L.geometry.boundingBox; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
      const v = cam.position.clone().set(x, y, z).applyMatrix4(L.matrixWorld).project(cam);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    const keyT = [176, 200, 262].map((g) => d.arrivalEndS + h.hero.circleTimeOfDeg(g));
    window.__rec.push({ T: d.storyT, th: c.thetaDeg, land: d.arrivalEndS + c.landAt, keyT, cam: cam.position.toArray(), ndc: [x0, x1, y0, y1] });
    if (!(d.storyT >= d.arrivalEndS + c.landAt + 2.7)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});
const atDeg = async (deg, name) => { await p.waitForFunction((deg) => window.__heroBench.hero.circleInfo.thetaDeg >= deg, deg, { timeout: 90000, polling: 8 }); await p.screenshot({ path: `${out}/${name}.png` }); };
const afterLand = async (dt, name) => { await p.waitForFunction((dt) => { const h = window.__heroBench.hero, d = h.direction; return d.storyT >= d.arrivalEndS + h.circleInfo.landAt + dt; }, dt, { timeout: 60000, polling: 8 }); await p.screenshot({ path: `${out}/${name}.png` }); };
await atDeg(150, "0-rise"); await atDeg(176, "1-shape"); await atDeg(190, "2-outline"); await atDeg(200, "3-outline-end"); await atDeg(235, "4-draped"); await atDeg(264, "5-exit"); await atDeg(310, "6-fall");
await afterLand(0.05, "7-landed"); await afterLand(1.5, "8-tease"); await afterLand(2.55, "9-before-cut");
await p.waitForFunction(() => { const h = window.__heroBench.hero, d = h.direction; return d.storyT >= d.arrivalEndS + h.circleInfo.landAt + 2.7; }, null, { timeout: 60000, polling: 50 });
const rec = await p.evaluate(() => window.__rec);
await b.close();
let worst = 0;
const stretch = { "rise <176": [], "outline 176–200": [], "draped 200–262": [], "fall 262–landing": [], "tease": [] };
for (const r of rec) {
  const land = r.land; let want = null, key = null;
  if (r.T >= land + dir.DRY_TEASE.cutAfterLandS) continue;
  if (r.T >= land) { want = dir.dryTeasePoseAt(r.T - land - dir.DRY_TEASE.afterLandS); key = "tease"; }
  else if (r.keyT.every(Number.isFinite)) { want = dir.dryPathPoseAt(r.T, r.keyT); key = r.th < 176 ? "rise <176" : r.th < 200 ? "outline 176–200" : r.th < 262 ? "draped 200–262" : "fall 262–landing"; }
  if (!want) continue;
  worst = Math.max(worst, Math.hypot(...r.cam.map((v, i) => v - W(want)[i])) / K);
  stretch[key].push(r.ndc);
}
const kt = rec.find((r) => r.keyT.every(Number.isFinite)).keyT;
console.log(`keys (story): 176° ${kt[0].toFixed(2)}, 200° ${kt[1].toFixed(2)}, 262° ${kt[2].toFixed(2)}; landing ${rec[rec.length - 1].land.toFixed(2)}; worst camera vs the edit ${worst.toFixed(3)} cm; errors ${errs.length ? errs.join(" | ") : "none"}`);
for (const [k, v] of Object.entries(stretch)) { if (!v.length) continue; const m = (i, f) => v.reduce((a, q) => f(a, q[i]), i % 2 ? -9 : 9); console.log(`  ${k}: logo box x ${m(0, Math.min).toFixed(2)}…${m(1, Math.max).toFixed(2)}, y ${m(2, Math.min).toFixed(2)}…${m(3, Math.max).toFixed(2)} (${v.length} frames)`); }
