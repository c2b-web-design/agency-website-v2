// THE BLOBS' SHOT, PART 2 — HOLD, MIRRORED ARC, HOLD — PLAYED ON THE HERO (11 December 2026; D-101). A FRESH headless Chrome at
// Carl's window, from HOME, the panel hidden. Recorded each rAF from the arc's landing to the cut: the camera vs the edit
// (`blobsPoseAt(1)` in the first hold, `blobsMovePoseAt` after; worst error, cm), the holds' lengths, the camera's height;
// frames at the hold, the move's ¼ ½ ¾, its end, just before the cut → argv[2].
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const hu = (p) => [p.x * K, p.y * K + FLOOR, p.z * K];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction?.storyStarted, null, { timeout: 240000, polling: 200 });
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
const { holdS, moveS } = dir.BLOBS_MOVE, arcS = dir.BLOBS_SHOT.moveS, back = dir.EDIT.cam2OutBeforeEndS, cutB = dir.SOLID_SHOT.cutBeforeMergeS;
await p.evaluate(() => {
  const h = window.__heroBench; window.__rec = [];
  const step = (now) => { const d = h.hero.direction; window.__rec.push({ now, T: d.storyT, end: d.arrivalEndS, merge: d.mergeS, cam: h.camera.position.toArray() }); if (!(d.storyT > d.mergeS)) requestAnimationFrame(step); };
  requestAnimationFrame(step);
});
const at = (r) => { const land = r.end - back + dir.BLOBS_SHOT.beatS + arcS; return { land, moveAt: land + holdS, cut: r.merge - cutB }; };
const marks = [["hold", (r, a) => r.T >= a.land + 1], ["q1", (r, a) => r.T >= a.moveAt + moveS / 4], ["half", (r, a) => r.T >= a.moveAt + moveS / 2], ["q3", (r, a) => r.T >= a.moveAt + (3 * moveS) / 4], ["end", (r, a) => r.T >= a.moveAt + moveS + 0.05], ["pre-cut", (r, a) => r.T >= a.cut - 0.1]];
let mi = 0; const t0 = Date.now();
while (mi < marks.length && Date.now() - t0 < 180000) {
  const r = await p.evaluate(() => window.__rec.at(-1));
  if (r && Number.isFinite(r.end) && marks[mi][1](r, at(r))) { await p.screenshot({ path: `${out}/${mi + 1}-${marks[mi][0]}.png` }); mi++; } else await p.waitForTimeout(10);
}
await p.waitForTimeout(800);
const rec = await p.evaluate(() => window.__rec);
let worst = 0, maxY = -1e9;
for (const r of rec) {
  if (!Number.isFinite(r.end)) continue;
  const a = at(r);
  if (r.T < a.land || (Number.isFinite(a.cut) && r.T >= a.cut)) continue;
  const w = hu(r.T < a.moveAt ? dir.blobsPoseAt(1) : dir.blobsMovePoseAt(dir.shot1Ease((r.T - a.moveAt) / moveS)));
  worst = Math.max(worst, Math.hypot(r.cam[0] - w[0], r.cam[1] - w[1], r.cam[2] - w[2]) / K);
  maxY = Math.max(maxY, (r.cam[1] - FLOOR) / K);
}
const a = at(rec.at(-1));
console.log(`landed ${a.land.toFixed(2)}; move ${a.moveAt.toFixed(2)}–${(a.moveAt + moveS).toFixed(2)}; cut ${a.cut.toFixed(2)}; end hold ${(a.cut - a.moveAt - moveS).toFixed(2)} s; top height ${maxY.toFixed(1)} cm; worst camera error ${worst.toFixed(2)} cm; shots ${mi}; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
