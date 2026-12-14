// THE AFTERIMAGE's TRIGGER: WHICH MERGES FALL IN THE TWO HOLDS AFTER THE PANS? (14 December 2026, session 3; D-101).
// Carl: "seeing as the merges are choreographed that would be better rather than the clock. Place to do it would be the 2
// holds after the pan." The bench STEPPED at 1/60 s (`__heroBench.step`, the loop's own frame) from the story's start to
// STORY 21. Each step: story time, the camera's movement that step (still = the holds, MEASURED, not derived), and every
// pair of blobs whose SURFACES JOIN, from the scene's own read-out (`hero.blobs`, the centres the field is built from).
// A MERGE = a pair's join on its rising edge.
// THE JOIN (three's MarchingCubes `addBall`: field = strength / d² − subtract within reach): two equal balls' surfaces meet
// when the field at their midpoint reaches the isolation: 2 · (4s / D² − subtract) ≥ iso → D ≤ 2 √(s / (iso / 2 + sub)).
// s = the full-grown base strength for `numBlobs` (`fieldParams`, copied here: re-check if it moves).
// ⚠ NOT WATCHED: the squash (a blob pressing the floor is an ellipsoid, wider; a join near the floor may come earlier than
// computed); a blob merging with the floor's pool (blob-to-blob only); the picture (no screenshots); live playback's frame
// rate. The join is a PROXY from centres, to be checked by eye on one event before a trigger is built on it.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
const info = await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  const n = B.settings.numBlobs, iso = B.settings.isolation, sub = 12;
  const s = 1.2 / ((Math.sqrt(n) - 1) / 4 + 1);
  window.__mj = { join: 2 * Math.sqrt(s / (iso / 2 + sub)) * 1400, radius: Math.sqrt(s / (iso + sub)) * 1400, was: new Set() };
  return { n, iso, storyT: B.hero.direction.storyT, joinWorld: window.__mj.join, radiusWorld: window.__mj.radius };
});
console.log("start:", JSON.stringify(info));
const rows = [];
for (let f = 0; f < 60 * 25; f++) {
  const r = await p.evaluate(() => {
    const B = window.__heroBench, M = window.__mj;
    const before = B.camera.position.clone();
    const q0 = B.camera.quaternion.clone();
    B.step(1 / 60);
    const move = B.camera.position.distanceTo(before) + 1000 * q0.angleTo(B.camera.quaternion);
    const bl = B.hero.blobs, now = new Set(), joins = [];
    for (let a = 0; a < bl.length; a++) for (let c = a + 1; c < bl.length; c++) {
      const D = Math.hypot(bl[a][1] - bl[c][1], bl[a][2] - bl[c][2], bl[a][3] - bl[c][3]);
      const key = `${bl[a][0]}-${bl[c][0]}`;
      if (D <= M.join) { now.add(key); if (!M.was.has(key)) joins.push(key); }
    }
    M.was = now;
    return { t: B.hero.direction.storyT, move, joins, n: bl.length, joined: now.size };
  });
  rows.push(r);
  if (r.t >= 21) break;
}
// the still stretches (camera moved < 0.01 a step), from STORY 4
const still = [];
let s0 = null;
for (const r of rows) {
  const isStill = r.move < 0.01;
  if (isStill && s0 === null) s0 = r.t;
  if (!isStill && s0 !== null) { still.push([s0, r.t]); s0 = null; }
}
if (s0 !== null) still.push([s0, rows.at(-1).t]);
console.log("STILL CAMERA (story s, >= 0.3 s long):", still.filter(([a, z]) => z - a >= 0.3 && z > 4).map(([a, z]) => `${a.toFixed(2)}–${z.toFixed(2)} (${(z - a).toFixed(2)} s)`).join(" | "));
console.log("MERGES (story s: pair; * = camera still):");
for (const r of rows) if (r.joins.length && r.t > 4) console.log(`  ${r.t.toFixed(2)}${r.move < 0.01 ? " *" : "  "} ${r.joins.join(", ")}   (blobs ${r.n}, pairs joined ${r.joined})`);
console.log(`page errors: ${errors.length}`, errors);
console.log("⚠ NOT WATCHED: the squash, blob-to-pool merges, the picture, live frame rate. The join is a proxy from centres.");
await b.close();
