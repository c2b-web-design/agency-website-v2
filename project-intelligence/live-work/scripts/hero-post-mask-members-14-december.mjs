// WHAT IS IN THE GLOW's MASK (14 December 2026, session 2; D-101): Carl saw "a square box" in the glow at the example's
// defaults. Lists every mesh under `hero.text` (the mask's source: one stand-in each) with its geometry and material, and
// the stand-ins' names. NOT WATCHED: the picture.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 } })).newPage();
await p.goto("http://localhost:3000/proto/hero?post=glow", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.post?.info.frames > 5 && window.__heroBench.hero.text, null, { timeout: 240000, polling: 50 });
console.log(JSON.stringify(await p.evaluate(() => {
  const out = [];
  window.__heroBench.hero.text.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; out.push({ name: o.name, type: o.type, geo: o.geometry.type, verts: o.geometry.getAttribute("position").count, mat: o.material?.name || o.material?.type, visible: o.visible, size: [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z].map((v) => +v.toFixed(1)) }); } });
  return out;
}), null, 1));
await b.close();
