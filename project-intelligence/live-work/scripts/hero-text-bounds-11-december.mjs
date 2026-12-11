// THE TEXT's BOUNDS, in the bench's cm (x from the centre line, y above the floor, z out) — for the blobs' arc (11 December
// 2026; D-101): the path must pass the text, not through it. A fresh headless Chrome at Carl's window, /proto/hero.
import { chromium } from "playwright";
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => {
  const h = window.__heroBench; if (!h?.scene) return false;
  let n = 0; h.scene.traverse((o) => { if (o.isMesh && String(o.material?.name ?? "").startsWith("hero text")) n++; });
  return n >= 2;
}, null, { timeout: 240000 });
await p.waitForTimeout(2000);
const out = await p.evaluate(({ K, FLOOR }) => {
  const { scene, camera } = window.__heroBench;
  const r = {};
  scene.traverse((o) => {
    if (!(o.isMesh && String(o.material?.name ?? "").startsWith("hero text"))) return;
    o.updateMatrixWorld(true);
    const key = String(o.material.name);
    const a = o.geometry.getAttribute("position");
    const v = camera.position.clone();
    const bb = r[key] ?? (r[key] = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] });
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
      const c = [v.x / K, (v.y - FLOOR) / K, v.z / K];
      for (let k = 0; k < 3; k++) { bb.min[k] = Math.min(bb.min[k], c[k]); bb.max[k] = Math.max(bb.max[k], c[k]); }
    }
  });
  for (const k in r) { r[k].min = r[k].min.map((x) => Math.round(x)); r[k].max = r[k].max.map((x) => Math.round(x)); }
  return r;
}, { K, FLOOR });
console.log(JSON.stringify(out, null, 1));
await b.close();
