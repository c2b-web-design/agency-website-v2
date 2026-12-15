// THE POINT FLOWN THROUGH (15 December 2026; D-101; `structural-note-hero-fly-through-15-december.md` item 5). The
// fly-through scales the logo's silhouette about one point until it covers the frame: the point must lie IN A STROKE
// (a point in a counter would end in the tease's picture). Here: the logo's FRONT faces (local +z normals) rasterised into
// a grid in its own XY (the letter plane), written as a mask for the python, which picks the cell deepest inside a stroke
// near the centre (`hero-fly-point-15-december.py`). Its local coordinates become the constant in `hero-direction.ts`.
// NOT WATCHED: faces not pointing +z (the bevels are included only where their normal leans front). argv: out dir.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto("http://localhost:3000/proto/hero?post=off", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.logo?.geometry, null, { timeout: 300000, polling: 50 });
const r = await p.evaluate(() => {
  const g = window.__heroBench.hero.logo.geometry;
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const pos = g.attributes.position.array;
  const idx = g.index ? g.index.array : null;
  const nTri = (idx ? idx.length : pos.length / 3) / 3;
  const W = 400, H = Math.round((W * (bb.max.y - bb.min.y)) / (bb.max.x - bb.min.x));
  const sx = (bb.max.x - bb.min.x) / W, sy = (bb.max.y - bb.min.y) / H;
  const grid = new Uint8Array(W * H);
  const v = (i) => { const k = (idx ? idx[i] : i) * 3; return [pos[k], pos[k + 1], pos[k + 2]]; };
  let front = 0;
  for (let t = 0; t < nTri; t++) {
    const a = v(3 * t), c = v(3 * t + 1), d = v(3 * t + 2);
    const nz = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]);
    if (nz <= 0) continue; // front faces only (counter-clockwise seen from +z)
    front++;
    const x0 = Math.max(0, Math.floor((Math.min(a[0], c[0], d[0]) - bb.min.x) / sx)), x1 = Math.min(W - 1, Math.ceil((Math.max(a[0], c[0], d[0]) - bb.min.x) / sx));
    const y0 = Math.max(0, Math.floor((Math.min(a[1], c[1], d[1]) - bb.min.y) / sy)), y1 = Math.min(H - 1, Math.ceil((Math.max(a[1], c[1], d[1]) - bb.min.y) / sy));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = bb.min.x + (x + 0.5) * sx, py = bb.min.y + (y + 0.5) * sy;
      const e = (p0, p1) => (p1[0] - p0[0]) * (py - p0[1]) - (p1[1] - p0[1]) * (px - p0[0]);
      if (e(a, c) >= 0 && e(c, d) >= 0 && e(d, a) >= 0) grid[y * W + x] = 1;
    }
  }
  return { W, H, min: [bb.min.x, bb.min.y, bb.min.z], max: [bb.max.x, bb.max.y, bb.max.z], nTri, front, grid: Array.from(grid) };
});
await b.close();
fs.writeFileSync(`${OUT}/fly-point.json`, JSON.stringify(r));
console.log(JSON.stringify({ W: r.W, H: r.H, min: r.min, max: r.max, nTri: r.nTri, front: r.front, filled: r.grid.reduce((a, x) => a + x, 0) }));
