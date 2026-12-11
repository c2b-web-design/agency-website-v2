// SHOT 6's TRUCK → SHOT 7 (THE HIGH VIEW) → DOWN ONTO HOME (11 December 2026, session 2; D-101; `PLINTH_MOVE`, `HIGH_SHOT`). A
// FRESH headless Chrome at Carl's window 1401 x 695, /proto/hero from HOME (the edit playing, real time), the panel and meters
// hidden: per frame the camera vs the edit (the truck, then `highPoseAt`) — the worst error (cm), and how far the LAST frames
// sit from HOME (cm, degrees of tilt); frames at the truck's start / middle / end, the cut, the hold's end, the descent's
// middle, HOME → argv[2]. ⛔ AMENDED the same session (the spotlight's clock tied to the landing, `HIGH_SHOT.lightAtCutDeg`): the
// cut's time from `highCutAfterLandS` (one source); the light's angle round the logo's spot at the cut (0° = +x, 90° = toward
// HOME) and the GLOW test — near-white pixels (all channels > 235) in the high view's frames.
// ⚠ One load, this PC; not watched: smoothness.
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
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.circleInfo.landAt), null, { timeout: 180000, polling: 50 });
// ⛔ (the same session, later) the truck FROM THE CUT INTO SHOT 6, no hold
const panAt = await p.evaluate((c) => { const h = window.__heroBench.hero; return h.direction.arrivalEndS + h.circleInfo.landAt + c; }, dir.DRY_TEASE.cutAfterLandS);
const landAt = await p.evaluate(() => { const h = window.__heroBench.hero; return h.direction.arrivalEndS + h.circleInfo.landAt; });
const rise = await p.evaluate(() => window.__heroBench.hero.marble.settings.plinthRiseS);
const M = dir.PLINTH_MOVE.moveS, H = dir.HIGH_SHOT, highAt = landAt + dir.highCutAfterLandS(), homeAt = highAt + H.holdS + H.moveS;
await p.evaluate((end) => { const h = window.__heroBench; window.__rec = []; const step = () => { const d = h.hero.direction; window.__rec.push({ T: d.storyT, cam: h.camera.position.toArray(), q: h.camera.quaternion.toArray() }); if (d.storyT < end) requestAnimationFrame(step); }; requestAnimationFrame(step); }, homeAt + 1.5);
const at = async (T, name) => { await p.waitForFunction((T) => window.__heroBench.hero.direction.storyT >= T, T, { timeout: 180000, polling: 8 }); await p.screenshot({ path: `${out}/${name}.png` }); };
await at(panAt, "1-truck-start"); await at(panAt + M / 2, "2-truck-middle"); await at(panAt + M + 0.5, "3-truck-end"); await at(highAt + 0.05, "4-cut-high");
const lightDeg = await p.evaluate(({ K }) => { const a = window.__heroBench.hero.marble.info.lightAt; return (((Math.atan2(a[2] / K + 3.8, a[0] / K - 162.9) * 180) / Math.PI) + 360) % 360; }, { K }); await at(highAt + H.holdS, "5-hold-end"); await at(highAt + H.holdS + H.moveS / 2, "6-descent-middle"); await at(homeAt + 1, "7-home");
const rec = await p.evaluate(() => window.__rec);
await b.close();
let worst = 0;
for (const r of rec) {
  if (r.T < panAt) continue; // (before it: the tease, shot 5)
  const want = r.T >= highAt ? dir.highPoseAt(dir.shot1Ease((r.T - highAt - H.holdS) / H.moveS)) : dir.plinthMovePoseAt(dir.shot1Ease((r.T - panAt) / M));
  worst = Math.max(worst, Math.hypot(...r.cam.map((v, i) => v - W(want)[i])) / K);
}
const home = W(dir.poseLooking(dir.SHOT1.home.position, dir.SHOT1.home.target, 45));
const last = rec[rec.length - 1];
const { createRequire } = await import("node:module");
console.log(`the light at the cut ${lightDeg.toFixed(1)}° (wanted ${H.lightAtCutDeg}°)`);
console.log(`truck ${panAt.toFixed(2)}–${(panAt + M).toFixed(2)}, cut to high ${highAt.toFixed(2)}, down ${(highAt + H.holdS).toFixed(2)}–${homeAt.toFixed(2)} (story); worst camera vs the edit ${worst.toFixed(3)} cm over ${rec.length} frames; the last frame from HOME ${(Math.hypot(...last.cam.map((v, i) => v - home[i])) / K).toFixed(3)} cm; errors ${errs.length ? errs.join(" | ") : "none"}`);
