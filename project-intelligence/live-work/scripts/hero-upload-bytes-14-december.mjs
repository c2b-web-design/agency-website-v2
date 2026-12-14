// WHAT IS SENT TO THE GPU EACH FRAME (14 December 2026; D-101). `hero-landing-hotspots-14-december.mjs`: `writeBuffer` the
// top CPU cost at the landing (8.3 ms a frame; 4.0 after). This wraps `GPUQueue.writeBuffer` (no code changed) and sums
// the BYTES written per frame, by the target buffer's size (the liquid's position / normal buffers are 100,000 polys x 3
// vertices x 3 floats = 3,600,000 bytes each), over STORY windows; also the liquid's drawn vertices.
// ⚠ NOT WATCHED: texture uploads (writeTexture), the GPU's own time; Carl's Chrome; production.
import { chromium } from "playwright";
const W = [["shot 1 END held", 0.5, 1.8], ["the jump", 1.8, 3.2], ["the landing", 3.2, 4.8], ["the wobble", 4.8, 6.4], ["the dance", 11, 14]];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  const orig = GPUQueue.prototype.writeBuffer;
  window.__wb = { bytes: new Map(), ms: 0 };
  GPUQueue.prototype.writeBuffer = function (buffer, offset, data, dataOffset, size) {
    const t = performance.now();
    const r = orig.apply(this, arguments);
    const el = data.BYTES_PER_ELEMENT ?? 1;
    const n = size !== undefined ? size * (ArrayBuffer.isView(data) ? el : 1) : data.byteLength - (dataOffset ?? 0) * (ArrayBuffer.isView(data) ? el : 1);
    const k = buffer.size;
    window.__wb.bytes.set(k, (window.__wb.bytes.get(k) ?? 0) + n);
    window.__wb.ms += performance.now() - t;
    return r;
  };
});
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
await p.evaluate(() => {
  const { hero, scene } = window.__heroBench;
  let liquid = null;
  scene.traverse((o) => { if (!liquid && o.isMesh && (o.geometry?.attributes?.position?.count ?? 0) >= 300000) liquid = o; });
  window.__n = 0; window.__verts = 0;
  const o = hero.update.bind(hero);
  hero.update = (...a) => { window.__n++; const r = o(...a); const c = liquid?.geometry.drawRange.count; if (liquid?.visible && Number.isFinite(c)) window.__verts += c; return r; };
});
const story = () => p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyStarted ? d.storyT : -1; });
for (const [name, a, z] of W) {
  while ((await story()) < a) await p.waitForTimeout(20);
  await p.evaluate(() => { window.__wb.bytes.clear(); window.__wb.ms = 0; window.__n = 0; window.__verts = 0; });
  while ((await story()) < z) await p.waitForTimeout(20);
  const r = await p.evaluate(() => ({ n: window.__n, ms: window.__wb.ms, verts: window.__verts, bytes: [...window.__wb.bytes] }));
  const tot = r.bytes.reduce((s, [, v]) => s + v, 0);
  const top = r.bytes.sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, v]) => `buffer ${(k / 1e6).toFixed(2)} MB: ${(v / r.n / 1e6).toFixed(2)} MB/frame`).join(" · ");
  console.log(`${name.padEnd(16)} STORY ${a}–${z}, ${r.n} frames: ${(tot / r.n / 1e6).toFixed(2)} MB written a frame, writeBuffer ${(r.ms / r.n).toFixed(2)} ms a frame (CPU); the liquid ${Math.round(r.verts / r.n)} vertices a frame (= ${((r.verts / r.n) * 24 / 1e6).toFixed(3)} MB of position + normal)\n      ${top}`);
}
await b.close();
console.log("⚠ NOT WATCHED: texture uploads; GPU time; Carl's Chrome; production.");
