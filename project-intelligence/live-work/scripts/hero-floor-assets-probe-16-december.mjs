// WHERE THE ASSETS STAND ON THE FLOOR (16 December 2026, session 2; D-101): for the floor's fall-off from the logo and the text —
// the logo's spot, the text's meshes' world boxes, HOME's camera, in cm from the arches' centre. NOT WATCHED: motion.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 } });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.camera && window.__heroBench.hero.marble.info.placed, null, { timeout: 300000, polling: 200 });
await p.waitForTimeout(3000);
const r = await p.evaluate(() => {
  const B = window.__heroBench, K = 4.41087572266, FY = -437.5, T = B.scene.constructor; const out = { meshes: [] };
  const c = B.camera.position; out.camera = [c.x / K, (c.y - FY) / K, c.z / K].map(Math.round);
  out.marble = B.hero.marble.info;
  B.scene.traverse((o) => {
    if (!o.isMesh || !o.visible || !o.geometry) return;
    o.geometry.computeBoundingBox?.(); const bb = o.geometry.boundingBox; if (!bb) return;
    const v = bb.clone().applyMatrix4(o.matrixWorld);
    const s = [v.max.x - v.min.x, v.max.z - v.min.z].map((q) => q / K);
    if (s[0] > 3000 || s[1] > 3000) return;
    out.meshes.push({ name: o.name, x: [v.min.x / K, v.max.x / K].map(Math.round), y: [(v.min.y - FY) / K, (v.max.y - FY) / K].map(Math.round), z: [v.min.z / K, v.max.z / K].map(Math.round) });
  });
  return out;
});
console.log(JSON.stringify(r, null, 1));
await b.close();
