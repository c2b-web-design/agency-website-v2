// SHOT 6 IN THE EDIT (11 December 2026, session 2; D-101; `PLINTH_SHOT`). A FRESH headless Chrome at Carl's window,
// /proto/hero from HOME (the edit playing, real time), the panel hidden: around the circle's landing, per frame the story time,
// the circle's angle and the camera; the cut's frame vs the landing (θ reaching 360°); the camera vs `plinthPose` after it
// (worst, cm) and vs `dryPoseAt(1)` before it; frames just before the cut, just after, +2 s, the plinth risen → argv[2].
// ⛔ AMENDED the same session for THE TEASE (`DRY_ZOOM`): from the landing the drying wide zooms onto the gold and shot 6 cuts
// in `DRY_ZOOM.cutAfterLandS` after it, on the move — compared to `dryZoomPoseAt` (pose AND lens) before that cut.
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
await p.evaluate(() => { const h = window.__heroBench; window.__rec = []; const step = () => { const d = h.hero.direction, c = h.hero.circleInfo; window.__rec.push({ T: d.storyT, land: d.arrivalEndS + c.landAt, th: c.thetaDeg, cam: h.camera.position.toArray(), fov: h.camera.fov }); if (d.storyT < d.arrivalEndS + c.landAt + 6) requestAnimationFrame(step); }; requestAnimationFrame(step); });
const at = async (dt, name) => { await p.waitForFunction((dt) => { const h = window.__heroBench.hero, d = h.direction; return d.storyT >= d.arrivalEndS + h.circleInfo.landAt + dt; }, dt, { timeout: 60000, polling: 8 }); await p.screenshot({ path: `${out}/${name}.png` }); };
const cutAt = dir.DRY_ZOOM.cutAfterLandS;
await at(0.05, "1-landed"); await at(1.3, "2-zooming"); await at(cutAt - 0.06, "3-before-cut"); await at(cutAt + 0.05, "4-after-cut"); await at(5.5, "5-risen");
await p.waitForFunction(() => { const h = window.__heroBench.hero, d = h.direction; return d.storyT >= d.arrivalEndS + h.circleInfo.landAt + 6; }, null, { timeout: 60000, polling: 50 });
const rec = await p.evaluate(() => window.__rec);
const six = W(dir.plinthPose());
const near = (cam, w) => Math.hypot(...cam.map((v, i) => v - w[i])) / K;
const land = rec[rec.length - 1].land;
let cutT = null, landT = null, worstAfter = 0, worstZoom = 0, worstFov = 0, fovAtCut = null;
for (const r of rec) {
  if (landT === null && r.th >= 359.99) landT = r.T;
  const is6 = near(r.cam, six) < 1;
  if (is6 && cutT === null) { cutT = r.T; }
  if (!is6) fovAtCut = r.fov;
  if (r.T >= land + cutAt) worstAfter = Math.max(worstAfter, near(r.cam, six));
  else if (r.T >= land) { const z = dir.dryZoomPoseAt(r.T - land - dir.DRY_ZOOM.afterLandS); worstZoom = Math.max(worstZoom, near(r.cam, W(z))); worstFov = Math.max(worstFov, Math.abs(r.fov - z.fov)); }
}
console.log(`landing ${land.toFixed(3)} (θ 360 at ${landT?.toFixed(3)}); first frame on shot 6 ${cutT?.toFixed(3)} = landing + ${(cutT - land).toFixed(3)} s (planned ${cutAt}); the lens on the last frame before it ${fovAtCut?.toFixed(2)}°; the zoom vs dryZoomPoseAt worst ${worstZoom.toFixed(3)} cm, lens ${worstFov.toFixed(3)}°; shot 6 after the cut worst ${worstAfter.toFixed(3)} cm; frames ${rec.length}; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
