// STEP 1's CHECK — THE CONVERSION, MEASURED (29 November 2026; D-101; `structural-note-story-outlines-29-november.md`).
// ⛔ MODE `SCREEN=1` (Carl: *"both perspectives must match perfectly"*): the two PAGES as Carl sees them — the hero at its
// true HOME (its tilt included), the camera bench as it opens (`?idea=story`, the whole window, its Home tilted) — compared in
// SCREEN PIXELS, no normalising: every letter must sit on the same pixel.
// The camera bench's view from its Home (`?idea=story`: the hero's HOME converted by `hero-frame.ts`, SQUARE ON — the
// bench's Home holds no tilt) against the hero's own picture from HOME's position, also square on (the hero's camera set
// to look along −z from HOME). Two different renderers, two different benches; nothing shared but `hero-frame.ts`'s
// numbers, which the bench uses and the hero does NOT (the hero places its text itself) — so a wrong conversion shows.
// MEASURED: the headline's ink box in each picture, in units of the picture's HEIGHT from its centre (the same vertical
// lens in both, no lens shift: the boxes must agree whatever the canvases' widths), then as px at the film's 946 px.
// ⚠ NOT WATCHED: the subtext (its box is checked too, below the headline: printed); the 1.1° tilt (a rotation, the same
// on both sides); depth (a square-on view cannot see it — the frustum's distance and the lens are what agree here).
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = process.env.OUT ?? tmpdir();
const ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"];
const SCREEN = process.env.SCREEN === "1";
const HIDE = ".lil-gui, nextjs-portal { display: none !important; } #hero-flow-2d { display: none !important; }";

async function inkBoxes(buf, pick) {
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const rows = new Array(H).fill(0);
  const hit = (x, y) => {
    const i = (y * W + x) * C;
    return pick(data[i], data[i + 1], data[i + 2], x, y);
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hit(x, y)) rows[y]++;
  // the text's bands: runs of rows with ink, the gaps between the headline and the subtext
  const bands = [];
  let s = -1;
  // rows with ink; gaps of up to 6 rows inside a line are bridged (the outlines' strokes break)
  for (let y = 0; y < H; y++) if (rows[y] <= 2) {
    let a = y - 1, b = y + 1;
    while (b < H && rows[b] <= 2 && b - y < 12) b++;
    if (a >= 0 && rows[a] > 2 && b < H && rows[b] > 2 && b - a <= 12) for (let k = a + 1; k < b; k++) rows[k] = 3;
  }
  for (let y = 0; y <= H; y++) {
    const on = y < H && rows[y] > 2;
    if (on && s < 0) s = y;
    if (!on && s >= 0) {
      if (y - s > 3) bands.push([s, y - 1]);
      s = -1;
    }
  }
  const box = ([y0, y1]) => {
    let x0 = W, x1 = -1;
    for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) if (hit(x, y)) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
    return { x0, x1, y0, y1 };
  };
  const norm = (b) => ({ l: (b.x0 - W / 2) / H, r: (b.x1 - W / 2) / H, t: (b.y0 - H / 2) / H, b: (b.y1 - H / 2) / H });
  return { W, H, bands: bands.map((b) => norm(box(b))), raw: bands.map(box) };
}

const launch = async () => {
  const dir = mkdtempSync(join(tmpdir(), "story-check-"));
  const ctx = await chromium.launchPersistentContext(dir, { channel: "chrome", headless: true, viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1, args: ARGS });
  return { ctx, dir, page: ctx.pages()[0] ?? (await ctx.newPage()) };
};

// THE HERO: HOME's position, looking square on (along −z), once the text is fully 3D
const h = await launch();
await h.page.goto(`${BASE}/proto/hero`, { waitUntil: "load" });
await h.page.waitForFunction(() => window.__heroBench?.hero?.openingInfo?.done, null, { timeout: 120000, polling: 100 });
await h.page.addStyleTag({ content: HIDE });
if (!SCREEN) await h.page.evaluate(() => {
  const { camera, controls } = window.__heroBench;
  camera.position.set(0, -49.2, 2566.2);
  if (controls) {
    controls.target.set(0, -49.2, 0);
    controls.update();
  } else camera.lookAt(0, -49.2, 0);
  camera.fov = 45;
  camera.updateProjectionMatrix();
});
await h.page.waitForTimeout(800);
const heroShot = SCREEN ? await h.page.screenshot() : await h.page.locator("canvas").first().screenshot();
await h.ctx.close();
rmSync(h.dir, { recursive: true, force: true });

// THE CAMERA BENCH: `?idea=story`, opening on its Home
const c = await launch();
await c.page.goto(`${BASE}/proto/camera?idea=story`, { waitUntil: "load" });
await c.page.waitForFunction(() => window.__cameraBench && Math.abs(window.__cameraBench.fov - 45) < 0.01, null, { timeout: 120000, polling: 100 });
await c.page.waitForTimeout(1500);
const cam = await c.page.evaluate(() => ({ at: window.__cameraBench.at, fov: window.__cameraBench.fov, full: document.querySelector("[data-full-view]") !== null }));
const benchShot = SCREEN ? await c.page.screenshot() : await c.page.locator("canvas").first().screenshot();
await c.ctx.close();
rmSync(c.dir, { recursive: true, force: true });

await sharp(heroShot).toFile(join(OUT, "story-check-hero.png"));
await sharp(benchShot).toFile(join(OUT, "story-check-bench.png"));
// the hero's lit ice text (bluish white, not the red logo or floor); the bench's white outlines (not the yellow frustum)
// SCREEN: one region for both, clear of every panel (the hero's stats top left; the bench's readout top right, its transport
// and timeline at the foot): x 0–1300, y 130–700
const inRegion = (x, y) => !SCREEN || (x < 1300 && y > 130 && y < 700);
const hb = await inkBoxes(heroShot, (r, g, b, x, y) => inRegion(x, y) && y > 80 && b > 140 && b >= r + 10 && g > 120);
// (the bench's panels kept out: the readout top right, the transport bottom left)
const bb = await inkBoxes(benchShot, (r, g, b, x, y) => inRegion(x, y) && (SCREEN || (!(x > 1450 && y < 130) && y < 520)) && r > 170 && g > 170 && b > 170);
console.log("bench camera:", JSON.stringify(cam));
console.log(`hero  ${hb.W}×${hb.H}: bands`, JSON.stringify(hb.raw));
console.log(`bench ${bb.W}×${bb.H}: bands`, JSON.stringify(bb.raw));
const n = Math.min(hb.bands.length, bb.bands.length);
for (let i = 0; i < n; i++) {
  const a = hb.bands[i], b = bb.bands[i];
  const px = (k) => (SCREEN ? (b[k] - a[k]) * hb.H : (b[k] - a[k]) * 946).toFixed(1);
  console.log(`band ${i}: Δ at 946 px — left ${px("l")}, right ${px("r")}, top ${px("t")}, bottom ${px("b")}`);
}
console.log("saved:", join(OUT, "story-check-hero.png"), join(OUT, "story-check-bench.png"));
console.log("⚠ NOT WATCHED: depth (square on); the 1.1° tilt; Carl's Chrome (headless).");
