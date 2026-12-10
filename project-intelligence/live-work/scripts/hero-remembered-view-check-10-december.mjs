// /proto/hero RELOADS WHERE CARL LEFT IT (10 December 2026; D-101). A FRESH headless Chrome (Carl's untouched), 1401 x 695:
//   1. a first load (nothing saved)          -> the camera at HOME, the 2D layer SHOWN
//   2. a mouse drag on the canvas (an orbit), then a RELOAD -> the camera where the drag left it, the 2D layer NEVER shown,
//      the opening still runs to its end (the logo faded in)
//   3. the panel's Home, then a RELOAD       -> HOME again, the 2D layer SHOWN
// ⚠ NOT WATCHED: the pad's flying (it saves by the same writePose once still — not driven here); ?open=a.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
const ready = () => p.waitForFunction(() => window.__heroBench?.camera && window.__heroBench.hero.openingInfo.t > 0, null, { timeout: 180000 });
const cam = () => p.evaluate(() => window.__heroBench.camera.position.toArray().map((v) => Math.round(v * 10) / 10));
// the 2D layer: its display, polled from the very start of the load (the inline script decides it as the HTML is parsed)
const watch2d = async () => {
  let shown = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 4000) {
    const d = await p.evaluate(() => document.getElementById("hero-flow-2d")?.style.display ?? null).catch(() => null);
    if (d === "block") shown = true;
    await p.waitForTimeout(50);
  }
  return shown;
};
const HOME = [0, -49.2, 2566.2];
const near = (a, b2, tol = 1) => a.every((v, i) => Math.abs(v - b2[i]) <= tol);

await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
const s1 = await watch2d();
await ready();
const c1 = await cam();
console.log(`1. first load: camera ${JSON.stringify(c1)}, 2D shown ${s1} -> ${near(c1, HOME) && s1 ? "PASS" : "FAIL"}`);

await p.waitForTimeout(2000);
await p.mouse.move(500, 350);
await p.mouse.down();
await p.mouse.move(380, 330, { steps: 12 });
await p.mouse.up();
await p.waitForTimeout(500);
const left = await cam();
await p.reload({ waitUntil: "commit" });
const s2 = await watch2d();
await ready();
const c2 = await cam();
const away = await p.evaluate(() => document.querySelector("[data-hero-started-away]")?.dataset.heroStartedAway ?? null);
await p.waitForFunction(() => window.__heroBench.hero.openingInfo.done, null, { timeout: 120000 }).catch(() => {});
const done = await p.evaluate(() => window.__heroBench.hero.openingInfo.done);
console.log(`2. dragged to ${JSON.stringify(left)}; after reload ${JSON.stringify(c2)} (started away: ${away}), 2D shown ${s2}, opening done ${done} -> ${near(c2, left) && !near(c2, HOME) && !s2 && done ? "PASS" : "FAIL"}`);

await p.evaluate(() => {
  const btn = [...document.querySelectorAll(".lil-gui .controller.function")].find((e) => e.textContent.trim() === "Home");
  (btn?.querySelector("button") ?? btn)?.click();
});
await p.waitForTimeout(500);
await p.reload({ waitUntil: "commit" });
const s3 = await watch2d();
await ready();
const c3 = await cam();
console.log(`3. Home then reload: camera ${JSON.stringify(c3)}, 2D shown ${s3} -> ${near(c3, HOME) && s3 ? "PASS" : "FAIL"}`);
console.log("⚠ NOT WATCHED: the pad's flying (saved by the same writePose once still — not driven here); ?open=a.");
if (errs.length) console.log("page errors:", errs);
await b.close();
