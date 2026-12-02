// Film 3, 01G: three.js's webgl_loader_vdb filmed again, FRAME-STEPPED (Carl, 2 December 2026: "image freezes here ... the smoke is
// from the threejs.org website. See if the clip is still on my pc and if it stalls. go to the website and film it again if you have to.")
// The 8 November recording (vdb.mjs, Playwright's recordVideo) stalls: the example's motion is OrbitControls.autoRotate with NO delta,
// a fixed angle per RENDERED frame (it assumes 60 fps), so while the page rendered slowly during the recording the orbit slowed with it.
// Here the page's requestAnimationFrame is taken over before the page runs: each captured frame calls the loop TWICE (60 fps motion,
// captured at 30), then screenshots. Nothing the GPU or the machine does can change the result.
//   node film03-vdb-smoke-2-december.mjs OUTDIR [seconds=10]
// Writes OUTDIR/f00000.png ... ; the film is made from them with ffmpeg at 30 fps.
// NOT WATCHED: that the first captured frame already shows the smoke (the load is waited for by the canvas's own pixels: see below).
import { chromium } from "file:///C:/Users/Carl%20Buckley/agency-website-v2/node_modules/playwright/index.mjs";
import fs from "node:fs";

const OUT = process.argv[2];
const SECONDS = Number(process.argv[3] || 10);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ headless: false, args: ["--enable-gpu", "--use-angle=default", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  const queue = [];
  let t = 0;
  window.requestAnimationFrame = (cb) => { queue.push(cb); return queue.length; };
  window.cancelAnimationFrame = () => {};
  // run n frames of the page's loop, 1/60 s apart
  window.__step = (n) => {
    for (let i = 0; i < n; i++) {
      t += 1000 / 60;
      const cbs = queue.splice(0);
      for (const cb of cbs) cb(t);
    }
  };
});
const p = await ctx.newPage();
await p.mouse.move(1900, 1060); // the pointer out of the way
await p.goto("https://threejs.org/examples/webgl_loader_vdb.html", { waitUntil: "networkidle", timeout: 120000 });
// the page awaits the VDB download inside init(), so by networkidle the smoke is in: seen on the first stepped frame (2 Dec; a
// compressed-size test for "the smoke has appeared" never fired because the smoke was already there for its baseline)
await p.evaluate(() => window.__step(1));
await p.waitForTimeout(1000);
const N = SECONDS * 30;
for (let f = 0; f < N; f++) {
  await p.evaluate(() => window.__step(2));
  await p.screenshot({ path: `${OUT}/f${String(f).padStart(5, "0")}.png` });
  if (f % 60 === 0) console.log("frame", f, "of", N);
}
await ctx.close();
await b.close();
console.log("done:", N, "frames in", OUT);
