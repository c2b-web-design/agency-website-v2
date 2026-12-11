// THE DRYING WIDE's MOVE (11 December 2026, session 2; D-101; `DRY_MOVE`). A FRESH headless Chrome at Carl's window,
// /proto/hero from HOME (the edit playing), the panel hidden. From the cloth's fade-in: the camera vs `dryPoseAt` on the
// player's own clock (worst error, cm), when it moves (first / last frame off the start / end pose); frames on the cut, mid
// move, EVERY frame of the gold's change (R-113: it must not be seen) and the fall → argv[2].
// ⚠ NOT WATCHED: whether the gold is visible is judged by eye on the frames, not measured; one load, this PC.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench?.hero?.direction?.landS), null, { timeout: 240000, polling: 200 });
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.direction.clothInS), null, { timeout: 120000, polling: 16 });
await p.evaluate(() => { const h = window.__heroBench; window.__rec = []; const step = () => { const d = h.hero.direction; window.__rec.push({ T: d.storyT, cin: d.clothInS, fi: h.hero.circle.fadeInS, bt: h.hero.circle.beatS, cam: h.camera.position.toArray(), gold: h.hero.circleInfo.goldAt + d.arrivalEndS, land: h.hero.circleInfo.landAt + d.arrivalEndS }); if (d.storyT < d.clothInS + 8.2) requestAnimationFrame(step); }; requestAnimationFrame(step); });
const at = async (dt, name) => { await p.waitForFunction((dt) => { const d = window.__heroBench.hero.direction; return d.storyT >= d.clothInS + dt; }, dt, { timeout: 60000, polling: 16 }); await p.screenshot({ path: `${out}/${name}.png` }); };
await at(0.1, "1-cut"); await at(3.3, "2-mid-move");
await p.waitForFunction(() => { const h = window.__heroBench.hero, d = h.direction, g = h.circleInfo.goldAt; return Number.isFinite(g) && d.storyT >= d.arrivalEndS + g - 0.1; }, null, { timeout: 60000, polling: 8 });
for (let i = 0; i < 8; i++) { await p.screenshot({ path: `${out}/3-gold-${i}.png` }); await p.waitForTimeout(60); }
await at(5.9, "4-move-end"); await at(6.9, "5-fall"); await at(7.9, "6-touchdown");
await p.waitForFunction(() => { const d = window.__heroBench.hero.direction; return d.storyT >= d.clothInS + 8.2; }, null, { timeout: 60000, polling: 50 });
const rec = await p.evaluate(() => window.__rec);
const P = (q) => [q.x * K, q.y * K + FLOOR, q.z * K];
let worst = 0, firstMove = null, lastMove = null;
const r0 = rec[0], from = r0.cin + dir.DRY_MOVE.holdS, to = r0.cin + r0.fi + r0.bt + dir.DRY_MOVE.endAfterCircleS;
const start = P(dir.dryPoseAt(0)), end = P(dir.dryPoseAt(1));
// ⛔ 11 December s2: the edit CUTS to shot 6 on the circle's landing (`PLINTH_SHOT`): compared up to the landing only
for (const r of rec) {
  if (Number.isFinite(r.land) && r.T >= r.land) continue;
  const w = P(dir.dryPoseAt(dir.shot1Ease((r.T - from) / (to - from))));
  worst = Math.max(worst, Math.hypot(...r.cam.map((v, i) => v - w[i])) / K);
  const offS = Math.hypot(...r.cam.map((v, i) => v - start[i])) / K, offE = Math.hypot(...r.cam.map((v, i) => v - end[i])) / K;
  if (offS > 0.05 && firstMove === null) firstMove = r.T; if (offE > 0.05) lastMove = r.T;
}
console.log(`cloth in ${r0.cin.toFixed(2)}; planned move ${from.toFixed(2)} → ${to.toFixed(2)}; camera first off the start ${firstMove?.toFixed(2)}, last off the end ${lastMove?.toFixed(2)}; gold at ${rec[rec.length - 1].gold.toFixed(2)}; worst error ${worst.toFixed(3)} cm over ${rec.length} frames; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
