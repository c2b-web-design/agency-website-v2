// THE STAND-IN's LUSTRE (29 November 2026; D-101). Carl, of the fade material standing in after the opening: *"it is still
// metal but seems to have lost some of its lustre."* Measured: the SAME frame (the lean's still hold) drawn with the
// opaque logo, then with the fade material forced on (opacity 1, its depth pass, renderOrder 2) — one frame apart.
// A warm reload (the shaders cached), so the opaque is built before the opening ends. The logo's screen box is cropped
// from each; luminance statistics printed; both crops saved for inspection.
// ⚠ NOT WATCHED: anything outside the logo's box; other moments in the story; Carl's Chrome (Playwright's, headless).
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = process.env.OUT ?? tmpdir();
const ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"];
const dir = mkdtempSync(join(tmpdir(), "hero-lustre-"));
const ctx = await chromium.launchPersistentContext(dir, { channel: "chrome", headless: true, viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1, args: ARGS });
const page = ctx.pages()[0] ?? (await ctx.newPage());
// load 1: cold, to fill the shader cache
await page.goto(`${BASE}/proto/hero`, { waitUntil: "load" });
await page.waitForFunction(() => window.__heroBench?.hero?.warmParts?.warmed === true, null, { timeout: 90000 });
// load 2: warm
await page.goto(`${BASE}/proto/hero`, { waitUntil: "load" });
await page.waitForFunction(() => window.__heroBench?.hero, null, { timeout: 60000, polling: 5 });
await page.evaluate(() => {
  const b = window.__heroBench;
  const h = b.hero;
  const st = (window.__lustre = { fade: null, force: false });
  const orig = h.update.bind(h);
  h.update = (dt) => {
    orig(dt);
    const logo = h.logo;
    if (!logo) return;
    if (!st.fade && /opening's fade/.test(logo.material?.name ?? "")) st.fade = logo.material;
    if (st.force && st.fade) {
      logo.material = st.fade;
      logo.renderOrder = 2;
      const d = logo.children.find((c) => /fade's depth/.test(c.name));
      if (d) d.visible = true;
    }
  };
});
// the lean's still hold: the opening done, the opaque built, story 0.4–1.6 s
await page.waitForFunction((w) => {
  const h = window.__heroBench.hero;
  const a = h.arrival;
  return h.openingInfo?.done && h.warmParts.opaqueBuilt && a && a.t >= w[0] && a.t <= w[1] && window.__lustre.fade;
}, [Number(process.env.TMIN ?? 0.4), Number(process.env.TMAX ?? 1.6)], { timeout: 90000, polling: 16 });
const box = await page.evaluate(() => {
  const b = window.__heroBench;
  const logo = b.hero.logo;
  const V = b.camera.position.constructor;
  logo.geometry.computeBoundingBox();
  const bb = logo.geometry.boundingBox;
  const c = b.renderer.domElement.getBoundingClientRect();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
    const v = new V(x, y, z).applyMatrix4(logo.matrixWorld).project(b.camera);
    const px = c.left + ((v.x + 1) / 2) * c.width, py = c.top + ((1 - v.y) / 2) * c.height;
    x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  return { x: Math.max(0, Math.floor(x0)), y: Math.max(0, Math.floor(y0)), width: Math.ceil(x1 - x0), height: Math.ceil(y1 - y0), storyT: b.hero.arrival.t };
});
const shotA = await page.screenshot({ clip: box });
await page.evaluate(() => (window.__lustre.force = true));
await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const shotB = await page.screenshot({ clip: box });
const t2 = await page.evaluate(() => window.__heroBench.hero.arrival.t);
async function stats(buf) {
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const L = [];
  for (let i = 0; i < data.length; i += info.channels) L.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  L.sort((a, b) => a - b);
  const q = (p) => L[Math.min(L.length - 1, Math.floor(p * L.length))].toFixed(1);
  const mean = (L.reduce((s, v) => s + v, 0) / L.length).toFixed(1);
  return { mean, p50: q(0.5), p90: q(0.9), p99: q(0.99), p999: q(0.999), max: L[L.length - 1].toFixed(1), n: L.length };
}
async function diff(a, b) {
  const A = await sharp(a).raw().toBuffer(), B = await sharp(b).raw().toBuffer();
  let n = 0, mx = 0;
  for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i] - B[i]); if (d > 2) n++; mx = Math.max(mx, d); }
  return { channelsOver2: n, max: mx };
}
console.log("box (px):", JSON.stringify(box), "story t:", box.storyT, "→", t2);
console.log("OPAQUE luminance:", JSON.stringify(await stats(shotA)));
console.log("FADE @1 luminance:", JSON.stringify(await stats(shotB)));
console.log("diff:", JSON.stringify(await diff(shotA, shotB)));
await sharp(shotA).toFile(join(OUT, "lustre-opaque.png"));
await sharp(shotB).toFile(join(OUT, "lustre-fade.png"));
console.log("saved:", join(OUT, "lustre-opaque.png"), join(OUT, "lustre-fade.png"));
await ctx.close();
rmSync(dir, { recursive: true, force: true });
console.log("⚠ NOT WATCHED: outside the logo's box; other moments; Carl's Chrome. Headless, dev.");
