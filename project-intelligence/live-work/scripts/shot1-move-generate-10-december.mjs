// SHOT 1's MOVE — THE GENERATOR (10 December 2026; D-101): the held-aim solve of `shot1-arc-text-in-frame-10-december.mjs`,
// HOME read from the hero's own camera at load (exact, not via cm), the pan table written as JSON for `hero-direction.ts`.
// (was: SHOT 1's ARC — IS THE TEXT IN SHOT THE WHOLE WAY?, chunk 2)
// Carl: "The movement should be an arc ... The text subtext should never be out of shot." "the path and the aim happen at the
// same time continually keeping the text/subtext in shot."
// A FRESH headless Chrome (Carl's untouched) at HIS window (1401 x 695 layout px), /proto/hero. The hero's own camera and
// text meshes; the camera stepped along the arc in 101 steps, the aim moving WITH it (both interpolated by the same s):
//   path: round the world y axis through the origin, azimuth, horizontal radius and height each linear in s, HOME -> the END
//   aim:  the look-at point linear in s, HOME's target -> the END's target
// Every vertex of the headline and subtext meshes projected; reported per step: the text's extent in NDC (x, y in [-1, 1]
// is the frame) and the worst margin. ⚠ NOT WATCHED: the timing curve (s is not time; any ease visits the same poses, so the
// verdict holds for every ease of THIS path); the logo, the floor, anything but the two text meshes; any window but 1401 x 695.
import { chromium } from "playwright";

const K = 4.41087572266, FLOOR = -437.5;
const HOME = { pos: [0, 88.0, 581.8], tgt: [0, -FLOOR / K, 0] };
const END = { pos: [-552, 58, 184], tgt: [-3, 85, -11] }; // Carl's panel, 10 December (to the cm)
// MODE (argv[2]): "straight" = the aim's point interpolated straight (default); "held" = then a pan solved each step so the text's
// horizontal centre moves smoothly from where it sits at HOME to where it sits at the END (Carl: "continually adjusted")
const MODE = "held";
const END_CX = -0.4755; // the text's horizontal centre at the END: (min x + max x) / 2 over head+sub at the straight run's s 1.00 = (-0.856 + -0.095) / 2

const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => {
  const h = window.__heroBench;
  if (!h?.scene) return false;
  let n = 0;
  h.scene.traverse((o) => { if (o.isMesh && String(o.material?.name ?? "").startsWith("hero text")) n++; });
  return n >= 2;
}, null, { timeout: 240000 });
await p.waitForTimeout(3000);

const res = await p.evaluate(({ HOME, END, K, FLOOR, MODE, END_CX }) => {
  const hu = ([x, y, z]) => [x * K, y * K + FLOOR, z * K];
  const { scene, camera, controls } = window.__heroBench;
  const homeHU = { pos: camera.position.toArray(), tgt: controls.target.toArray() };
  HOME.pos = [homeHU.pos[0] / K, (homeHU.pos[1] - FLOOR) / K, homeHU.pos[2] / K];
  HOME.tgt = [homeHU.tgt[0] / K, (homeHU.tgt[1] - FLOOR) / K, homeHU.tgt[2] / K];
  if (controls) controls.enabled = false;
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh && String(o.material?.name ?? "").startsWith("hero text")) meshes.push(o); });
  const pts = { head: [], sub: [] };
  meshes.forEach((m) => {
    m.updateMatrixWorld(true);
    const key = String(m.material.name).includes("subtext") ? "sub" : "head";
    const a = m.geometry.getAttribute("position");
    for (let i = 0; i < a.count; i += 3) pts[key].push(camera.position.clone().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld));
  });
  const az = (p) => Math.atan2(p[0], p[2]), rh = (p) => Math.hypot(p[0], p[2]);
  const L = (a, b, s) => a + (b - a) * s;
  const rows = []; const panDeg = [];
  for (let i = 0; i <= 100; i++) {
    const s = i / 100;
    const A = L(az(HOME.pos), az(END.pos), s), R = L(rh(HOME.pos), rh(END.pos), s), Y = L(HOME.pos[1], END.pos[1], s);
    camera.position.set(...hu([R * Math.sin(A), Y, R * Math.cos(A)]));
    const t = hu([0, 1, 2].map((k) => L(HOME.tgt[k], END.tgt[k], s)));
    camera.up.set(0, 1, 0);
    camera.lookAt(t[0], t[1], t[2]);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    if (MODE === "held") {
      const all = pts.head.concat(pts.sub);
      const cx = () => { let a = 9, b = -9; for (let j = 0; j < all.length; j += 7) { const q = all[j].clone().project(camera); a = Math.min(a, q.x); b = Math.max(b, q.x); } return (a + b) / 2; };
      if (i === 0) window.__cx0 = cx();
      const want = L(window.__cx0, END_CX, s);
      const q0 = camera.quaternion.clone();
      let lo = -0.6, hi = 0.6; // radians of pan
      for (let it = 0; it < 30; it++) {
        const mid = (lo + hi) / 2;
        camera.quaternion.copy(q0); camera.rotateOnWorldAxis(camera.up, mid); camera.updateMatrixWorld(true);
        if (cx() < want) lo = mid; else hi = mid; // a pan LEFT (+) moves the text RIGHT on screen
      }
      const d = (lo + hi) / 2;
      camera.quaternion.copy(q0); camera.rotateOnWorldAxis(camera.up, d); camera.updateMatrixWorld(true);
      panDeg[i] = (d * 180) / Math.PI;
    }
    const ext = {};
    for (const key of ["head", "sub"]) {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0;
      for (const v of pts[key]) {
        const q = v.clone().project(camera);
        if (q.z > 1) { behind++; continue; }
        x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
      }
      ext[key] = { x0, x1, y0, y1, behind };
    }
    rows.push({ s, turnDeg: (A * 180) / Math.PI, pan: panDeg[i] ?? 0, ext });
  }
  return { n: { head: pts.head.length, sub: pts.sub.length }, aspect: camera.aspect, fov: camera.fov, rows, homeHU, panDeg };
}, { HOME, END, K, FLOOR, MODE, END_CX });

const f = (v) => v.toFixed(3).padStart(7);
console.log(`vertices sampled: headline ${res.n.head}, subtext ${res.n.sub}; aspect ${res.aspect.toFixed(4)}, fov ${res.fov}`);
let worst = { m: 9 };
for (const r of res.rows) {
  const e = [r.ext.head, r.ext.sub];
  const m = Math.min(...e.flatMap((x) => [x.x0 + 1, 1 - x.x1, x.y0 + 1, 1 - x.y1]));
  if (m < worst.m) worst = { m, s: r.s };
  if (Math.round(r.s * 100) % 10 === 0 || (m < 0 && MODE !== "straight")) console.log(`s ${r.s.toFixed(2)} pan ${r.pan.toFixed(1).padStart(5)}° az ${r.turnDeg.toFixed(1).padStart(6)}°  head x[${f(r.ext.head.x0)},${f(r.ext.head.x1)}] y[${f(r.ext.head.y0)},${f(r.ext.head.y1)}]  sub x[${f(r.ext.sub.x0)},${f(r.ext.sub.x1)}] y[${f(r.ext.sub.y0)},${f(r.ext.sub.y1)}]  margin ${f(m)}${m < 0 ? "  ⛔ OUT" : ""}`);
}
console.log(`\nVERDICT: worst margin ${worst.m.toFixed(3)} (NDC; 0 = touching the frame's edge) at s ${worst.s.toFixed(2)} -> ${worst.m >= 0 ? "the headline and subtext IN SHOT at every step" : "OUT OF SHOT somewhere"}`);
console.log("⚠ NOT WATCHED: the timing curve; anything but the two text meshes; any window but 1401 x 695.");
const fs = await import("node:fs");
const out = { homeHU: res.homeHU, endCm: END, panDeg: res.panDeg.map((v) => Math.round(v * 1e4) / 1e4), worstMargin: worst.m, aspect: res.aspect };
fs.writeFileSync(process.argv[2] ?? "shot1-move.json", JSON.stringify(out));
console.log("written", process.argv[2] ?? "shot1-move.json", "home", JSON.stringify(res.homeHU));
if (errors.length) console.log("page errors:", errors);
await b.close();
