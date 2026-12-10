// THE DIRECTED EDIT ON THE BENCH — shot 1 on Cam 1, Cam 2's first cut (10 December 2026; D-101). (First: shot 1 alone.) A FRESH headless Chrome (Carl's timeline untouched): /proto/camera
// ?idea=story, `__benchPlaceShot1()`, then a RELOAD (the stored chain must parse back); then the stored clip played through
// the bench's OWN `poseAtT` (bench-chain.ts, transpiled) at 0.0137 s steps (off the 60 Hz grid), converted to the world by the chain's units, against
// `shot1BenchPoseAt` (hero-direction.ts): worst position (cm) and angle (°) differences. And the HUD read at T 0.
// Then a second placement: one shot1 clip, not two.
// ⚠ NOT WATCHED: the picture drawn (only the poses); Carl's own browser; any idea but ?idea=story.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => {
  const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", "require", src)(m, m.exports, () => ({}));
  return m.exports;
};
const chainLib = load("components/showcase/bench-chain.ts");
const dir = load("components/hero/hero-direction.ts");

const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/camera?idea=story", { waitUntil: "load" });
await p.waitForFunction(() => typeof window.__benchPlaceEdit === "function" && window.__cameraBench?.chainUnits, null, { timeout: 180000 });
const r1 = await p.evaluate(() => window.__benchPlaceEdit());
console.log("placed:", JSON.stringify(r1));
await p.waitForTimeout(1500);
const hud0 = await p.evaluate(() => document.querySelector("[data-hud]")?.innerText.replace(/\n/g, " | ") ?? null);
console.log("HUD at T 0:", hud0);
await p.reload({ waitUntil: "load" });
await p.waitForFunction(() => window.__cameraBench?.chainUnits, null, { timeout: 180000 });
await p.waitForTimeout(1500);
const stored = await p.evaluate(() => {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i), v = localStorage.getItem(k);
    if (v && v.includes("c2b-camera-chain") && !k.endsWith("-refused")) return { k, v };
  }
  return null;
});
const chain = JSON.parse(stored.v);
const mine = chain.clips.filter((c) => c.id.startsWith("dir-shot1-"));
console.log(`after reload: key ${stored.k}; clips ${chain.clips.length}, shot1 clips ${mine.length}; cam ${mine[0]?.cam}, start ${mine[0]?.start}, length ${(mine[0]?.out - mine[0]?.in).toFixed(3)} s, samples ${mine[0]?.samples?.length}`);
const u = chain.units;
let dp = 0, da = 0, atP = 0, atA = 0;
for (let T = 0; T <= 30 + 1e-9; T += 0.0137) { // off the 60 Hz grid: between recorded frames too
  const got = chainLib.clipPoseAt(mine[0], Math.min(T, 30 - 1e-4)); // the Cam 1 clip itself (the chain plays Cam 2 over it in the cut)
  const w = { x: got.x * u.d, y: u.up + got.y * u.d, z: u.zc + got.z * u.d };
  const want = dir.shot1BenchPoseAt(T);
  const d = Math.hypot(w.x - want.x, w.y - want.y, w.z - want.z);
  const a = Math.max(Math.abs(got.yaw - want.yaw), Math.abs(got.pitch - want.pitch), Math.abs(got.fov - want.fov));
  if (d > dp) { dp = d; atP = T; }
  if (a > da) { da = a; atA = T; }
}
console.log(`the Cam 1 clip played back (clipPoseAt) vs the move: worst position ${dp.toFixed(3)} cm at ${atP.toFixed(2)} s; worst angle ${da.toFixed(4)}° at ${atA.toFixed(2)} s -> ${dp < 0.5 && da < 0.05 ? "PASS" : "FAIL"}`);
const r2 = await p.evaluate(() => window.__benchPlaceEdit());
await p.waitForTimeout(500);
const stored2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).clips.filter((c) => c.id.startsWith("dir-")).length, stored.k);
// THE CUT: Cam 2 over Cam 1 from EDIT.cam2InS to EDIT.cam2OutS, its pose static = cam2Pose; Cam 1 either side
const c2 = dir.cam2Pose(), E = dir.EDIT;
const cam2Clips = chain.clips.filter((c) => c.id.startsWith("dir-cam2a-"));
const at = (T) => { const r = chainLib.poseAtT(chain, T); return { cam: r.clip?.cam, p: r.pose }; };
const probes = [E.cam2InS - 0.02, E.cam2InS + 0.02, (E.cam2InS + E.cam2OutS) / 2, E.cam2OutS - 0.02, E.cam2OutS + 0.02].map((T) => ({ T: +T.toFixed(3), ...at(T) }));
const cam2ok = probes.slice(1, 4).every((q) => q.cam === 2 && Math.hypot(q.p.x * u.d - c2.x, u.up + q.p.y * u.d - c2.y, u.zc + q.p.z * u.d - c2.z) < 0.01 && Math.abs(q.p.yaw - c2.yaw) < 1e-6);
const cam1ok = [probes[0], probes[4]].every((q) => q.cam === 1);
const cuts = chainLib.joinsOf(chain).filter((j) => j.kind === "cut").map((j) => `${j.t.toFixed(3)} s Cam ${j.fromCam} -> Cam ${j.toCam}`);
console.log(`Cam 2 clips ${cam2Clips.length} (start ${cam2Clips[0]?.start}, length ${(cam2Clips[0]?.out - cam2Clips[0]?.in).toFixed(3)} s); cuts: ${cuts.join("; ")}`);
console.log(`probes ${JSON.stringify(probes.map((q) => [q.T, q.cam]))} -> ${cam2ok && cam1ok && cuts.length === 2 ? "PASS (Cam 1, Cam 2 static at its pose, Cam 1)" : "FAIL"}`);
console.log(`placed again: ${JSON.stringify(r2)}; directed clips stored now ${stored2} -> ${stored2 === 2 ? "PASS (2: replaced, not doubled)" : "FAIL"}`);
console.log("⚠ NOT WATCHED: the picture drawn (only the poses); Carl's own browser; any idea but ?idea=story.");
if (errors.length) console.log("page errors:", errors);
await b.close();
