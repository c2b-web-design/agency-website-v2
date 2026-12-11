// THE END HOLD's LENS — HOW NARROW FOR NO TEXT (11 December 2026; D-101). Carl: "As we cross the z axis, gently zoom in so there
// is no text in the end hold position." A FRESH headless Chrome, /proto/hero: the text meshes' every vertex (world), seen from
// the end hold's pose (`blobsMovePoseAt(1)`), at Carl's window aspect (1401 / 695). A vertex is in frame at vertical field v
// iff |x/-z| <= aspect tan(v/2) and |y/-z| <= tan(v/2): the WIDEST v with every vertex out is 2 atan(min over vertices of
// max(|x/-z| / aspect, |y/-z|)). Also: where the blobs' end-hold centre (the aim) sits — on the axis by construction.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const K = 4.41087572266, FLOOR = -437.5, ASPECT = 1401 / 695;
const pose = dir.blobsMovePoseAt(1);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => { const h = window.__heroBench; if (!h?.scene) return false; let n = 0; h.scene.traverse((o) => { if (o.isMesh && String(o.material?.name ?? "").startsWith("hero text")) n++; }); return n >= 2; }, null, { timeout: 240000 });
const r = await p.evaluate(({ pose, K, FLOOR, ASPECT }) => {
  const { scene, camera } = window.__heroBench;
  const cam = camera.clone();
  cam.position.set(pose.x * K, pose.y * K + FLOOR, pose.z * K);
  cam.lookAt(pose.target[0] * K, pose.target[1] * K + FLOOR, pose.target[2] * K);
  cam.updateMatrixWorld(true);
  const inv = cam.matrixWorldInverse;
  let tMax = Infinity, worst = null, behind = 0, n = 0;
  scene.traverse((o) => {
    if (!(o.isMesh && String(o.material?.name ?? "").startsWith("hero text"))) return;
    o.updateMatrixWorld(true);
    const a = o.geometry.getAttribute("position"); const v = cam.position.clone();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); n++;
      if (v.z >= 0) { behind++; continue; }
      const m = Math.max(Math.abs(v.x / -v.z) / ASPECT, Math.abs(v.y / -v.z));
      if (m < tMax) { tMax = m; worst = [v.x / -v.z, v.y / -v.z]; }
    }
  });
  const vNow = 45, tNow = Math.tan((vNow * Math.PI) / 360);
  return { vertices: n, behind, widestFovDeg: (2 * Math.atan(tMax) * 180) / Math.PI, nearestNdc: worst && [worst[0] / (ASPECT * tNow), worst[1] / tNow] };
}, { pose, K, FLOOR, ASPECT });
console.log(JSON.stringify(r));
await b.close();
