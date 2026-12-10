// THE PLAYER — THE DIRECTED EDIT ON THE HERO (10 December 2026; D-101). A FRESH headless Chrome (Carl's untouched), his
// window 1401 x 695, /proto/hero from HOME. Polled every frame-ish (rAF in the page) from load to STORY 4 s:
//   the camera's position vs what the edit says for that moment (hero-direction.ts, on the scene's own `hero.direction`):
//   HOME before the move; the arc during it; the END; CAM 2 from STORY 0 until 0.2 s before touchdown; the END after.
//   The beats: the move from the headline grown; the logo's fade after the move + the reveal's 3.8 s.
//   Frames saved at: mid-move, Cam 2 (mid-cut), back on Cam 1 — to the folder given as argv[2].
// Then: (b) a mouse drag mid-move hands the camera over (it does not snap back); (c) a load away from HOME plays nothing.
// ⚠ NOT WATCHED: the pad (the same hand-over path as the keys); any window but 1401 x 695; a cold vs warm load's frame cost.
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
if (out) fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const hu = (p) => [p.x * K, p.y * K + FLOOR, p.z * K];
const ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"];
const b = await chromium.launch({ channel: "chrome", args: ARGS });

// (a) the edit, played
{
  const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 180000 });
  // a recorder IN the page: each rAF, the clock and the camera (after the frame's own update has run)
  await p.evaluate(() => {
    const h = window.__heroBench;
    window.__rec = [];
    const step = () => {
      const d = h.hero.direction;
      window.__rec.push({ ...d, cam: h.camera.position.toArray(), fade: h.hero.openingInfo.fadeAtS, directing: document.querySelector("[data-hero-directing]")?.dataset.heroDirecting });
      if (!(d.storyStarted && d.storyT > 5.5)) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  const shots = { move: false, cam2: false, back: false };
  const t0 = Date.now();
  while (Date.now() - t0 < 150000) {
    const last = await p.evaluate(() => window.__rec.at(-1));
    if (out && last) {
      if (!shots.move && last.moveAt >= 0 && last.openingT >= last.moveAt + 2.2 && !last.storyStarted) { shots.move = true; await p.screenshot({ path: `${out}/1-mid-move.png` }); }
      if (!shots.cam2 && last.storyStarted && last.storyT >= 3.2 && last.storyT < 3.6) { shots.cam2 = true; await p.screenshot({ path: `${out}/2-cam2.png` }); }
      if (!shots.back && last.storyStarted && last.storyT >= 4.8) { shots.back = true; await p.screenshot({ path: `${out}/3-back-on-cam1.png` }); }
    }
    if (last?.storyStarted && last.storyT > 5.5) break;
    await p.waitForTimeout(40);
  }
  const rec = await p.evaluate(() => window.__rec);
  // what the edit says for each recorded moment
  const want = (r) => {
    if (r.storyStarted) {
      const c2 = r.storyT >= r.liftoffS - dir.EDIT.cam2InBeforeLiftoffS && r.storyT < r.arrivalEndS - dir.EDIT.cam2OutBeforeEndS;
      return { seg: c2 ? "cam2" : "end", pos: hu(c2 ? dir.cam2Pose() : dir.shot1PoseAt(1)) };
    }
    if (r.moveAt >= 0 && r.openingT >= r.moveAt) return { seg: r.openingT < r.moveAt + dir.SHOT1.moveS ? "move" : "end", pos: hu(dir.shot1PoseAt(dir.shot1Ease((r.openingT - r.moveAt) / dir.SHOT1.moveS))) };
    return { seg: "home", pos: [0, -49.2, 2566.2] };
  };
  const segs = {};
  let worst = 0, worstAt = null;
  for (const r of rec) {
    const w = want(r);
    const d = Math.hypot(r.cam[0] - w.pos[0], r.cam[1] - w.pos[1], r.cam[2] - w.pos[2]) / K; // cm
    segs[w.seg] = (segs[w.seg] ?? 0) + 1;
    if (d > worst) { worst = d; worstAt = { seg: w.seg, openingT: +r.openingT.toFixed(3), storyT: +r.storyT.toFixed(3) }; }
  }
  const first = rec.find((r) => r.moveAt >= 0);
  const fadeAt = rec.at(-1).fade;
  const moveAt = first?.moveAt;
  const cutIn = rec.find((r) => r.storyStarted && want(r).seg === "cam2");
  const cutOut = rec.find((r, i) => i > 0 && r.storyStarted && want(rec[i - 1]).seg === "cam2" && want(r).seg === "end");
  console.log(`(a) frames recorded ${rec.length}; per segment ${JSON.stringify(segs)}; directing ${rec[0]?.directing}`);
  console.log(`    the move from opening ${moveAt?.toFixed(3)} s (the headline grown); the logo's fade began ${fadeAt} s (expected ≥ ${(moveAt + dir.SHOT1.moveS + dir.EDIT.revealS).toFixed(2)})`);
  console.log(`    Cam 2 in at story ${cutIn?.storyT.toFixed(3)} s (lift-off ${rec.at(-1).liftoffS} − 0.4), out at story ${cutOut?.storyT.toFixed(3)} s (the arrival's end ${rec.at(-1).arrivalEndS.toFixed(3)} − 0.4)`);
  console.log(`    worst camera vs the edit: ${worst.toFixed(3)} cm at ${JSON.stringify(worstAt)} -> ${worst < 0.5 && segs.home && segs.move && segs.cam2 && segs.end && fadeAt >= moveAt + dir.SHOT1.moveS + dir.EDIT.revealS - 0.02 ? "PASS" : "FAIL"}`);
  if (errs.length) console.log("    page errors:", errs);
  await ctx.close();
}

// (b) a drag mid-move hands the camera over
{
  const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => { const d = window.__heroBench?.hero?.direction; return d && d.moveAt >= 0 && d.openingT > d.moveAt + 1.0; }, null, { timeout: 180000, polling: 30 });
  await p.mouse.move(700, 350);
  await p.mouse.down();
  await p.mouse.move(640, 340, { steps: 6 });
  await p.mouse.up();
  const a = await p.evaluate(() => window.__heroBench.camera.position.toArray());
  await p.waitForTimeout(2000);
  const c = await p.evaluate(() => window.__heroBench.camera.position.toArray());
  const moved = Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) / K;
  console.log(`(b) after a drag mid-move: the camera moved ${moved.toFixed(2)} cm in the next 2 s -> ${moved < 0.5 ? "PASS (handed over, no snap back)" : "FAIL"}`);
  await ctx.close();
}

// (c) a load away from HOME: no player
{
  const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify({ position: [988, 21.2, 807.2], target: [0, -14.1, 0], fov: 45 })));
  const p = await ctx.newPage();
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => { const d = window.__heroBench?.hero?.direction; return d && d.moveAt >= 0 && d.openingT > d.moveAt + 2.0; }, null, { timeout: 180000, polling: 30 });
  const c = await p.evaluate(() => ({ pos: window.__heroBench.camera.position.toArray().map((v) => Math.round(v * 10) / 10), directing: document.querySelector("[data-hero-directing]")?.dataset.heroDirecting }));
  console.log(`(c) loaded away from HOME: camera ${JSON.stringify(c.pos)}, directing ${c.directing} -> ${c.directing === "false" && Math.abs(c.pos[0] - 988) < 1 ? "PASS (no player)" : "FAIL"}`);
  await ctx.close();
}
console.log("⚠ NOT WATCHED: the pad (the same hand-over path as the keys); any window but 1401 x 695; frame cost.");
await b.close();
