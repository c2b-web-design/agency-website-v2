// THE HEADLINE's TWO LINES, THEIR HEIGHTS (bench cm above the floor) — 11 December 2026; D-101 (Carl: the blobs' move to climb
// "to about the height of the top line of the text"). A FRESH headless Chrome, /proto/hero; the headline mesh's vertices,
// a 1 cm histogram of their height; the lines are the two runs split by the empty band between them.
import { chromium } from "playwright";
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => { const h = window.__heroBench; if (!h?.scene) return false; let n = 0; h.scene.traverse((o) => { if (o.isMesh && String(o.material?.name ?? "") === "hero text: edge-lit acrylic") n++; }); return n >= 1; }, null, { timeout: 240000 });
const out = await p.evaluate(({ K, FLOOR }) => {
  const { scene, camera } = window.__heroBench;
  const hist = new Map();
  scene.traverse((o) => {
    if (!(o.isMesh && String(o.material?.name ?? "") === "hero text: edge-lit acrylic")) return;
    o.updateMatrixWorld(true);
    const a = o.geometry.getAttribute("position"); const v = camera.position.clone();
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); const y = Math.floor((v.y - FLOOR) / K); hist.set(y, (hist.get(y) ?? 0) + 1); }
  });
  const ys = [...hist.keys()].sort((a, b) => a - b);
  const runs = []; let s = ys[0], prev = ys[0];
  for (const y of ys.slice(1)) { if (y > prev + 1) { runs.push([s, prev + 1]); s = y; } prev = y; }
  runs.push([s, prev + 1]);
  return runs;
}, { K, FLOOR });
console.log("headline height runs (cm):", JSON.stringify(out));
await b.close();
