// SHOT 6 IN THE EDIT (11 December 2026, session 2; D-101; `PLINTH_SHOT`). A FRESH headless Chrome at Carl's window,
// /proto/hero from HOME (the edit playing, real time), the panel hidden: around the circle's landing, per frame the story time,
// the circle's angle and the camera; the cut's frame vs the landing (θ reaching 360°); the camera vs `plinthPose` after it
// (worst, cm) and vs `dryPoseAt(1)` before it; frames just before the cut, just after, +2 s, the plinth risen → argv[2].
// ⚠ NOT WATCHED: real-time smoothness; anything before the drying; the frame-stepped film is the look, this is the edit.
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
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.circleInfo.landAt), null, { timeout: 120000, polling: 16 });
await p.evaluate(() => { const h = window.__heroBench; window.__rec = []; const step = () => { const d = h.hero.direction, c = h.hero.circleInfo; window.__rec.push({ T: d.storyT, land: d.arrivalEndS + c.landAt, th: c.thetaDeg, cam: h.camera.position.toArray() }); if (d.storyT < d.arrivalEndS + c.landAt + 6) requestAnimationFrame(step); }; requestAnimationFrame(step); });
const at = async (dt, name) => { await p.waitForFunction((dt) => { const h = window.__heroBench.hero, d = h.direction; return d.storyT >= d.arrivalEndS + h.circleInfo.landAt + dt; }, dt, { timeout: 60000, polling: 8 }); await p.screenshot({ path: `${out}/${name}.png` }); };
await at(-0.15, "1-before"); await at(0.05, "2-after"); await at(2, "3-plus2"); await at(5.5, "4-risen");
await p.waitForFunction(() => { const h = window.__heroBench.hero, d = h.direction; return d.storyT >= d.arrivalEndS + h.circleInfo.landAt + 6; }, null, { timeout: 60000, polling: 50 });
const rec = await p.evaluate(() => window.__rec);
const six = W(dir.plinthPose()), five = W(dir.dryPoseAt(1));
const near = (cam, w) => Math.hypot(...cam.map((v, i) => v - w[i])) / K;
const land = rec[rec.length - 1].land;
let cutT = null, landT = null, worstAfter = 0, worstBefore = 0;
for (const r of rec) {
  if (landT === null && r.th >= 359.99) landT = r.T;
  const is6 = near(r.cam, six) < 1;
  if (is6 && cutT === null) cutT = r.T;
  if (r.T >= land) worstAfter = Math.max(worstAfter, near(r.cam, six));
  else if (r.T >= land - 1.5) worstBefore = Math.max(worstBefore, near(r.cam, five));
}
console.log(`landing (planned) ${land.toFixed(3)}; θ first 360 at ${landT?.toFixed(3)}; first frame on shot 6 ${cutT?.toFixed(3)}; after the landing worst vs shot 6 ${worstAfter.toFixed(3)} cm; the 1.5 s before vs shot 5's end ${worstBefore.toFixed(3)} cm; frames ${rec.length}; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
