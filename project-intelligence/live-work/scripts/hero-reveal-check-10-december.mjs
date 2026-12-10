// THE SUBTEXT REVEAL UP CLOSE (10 December 2026; D-101; Carl: "Cam 1 is in position - reveal - then logo"). A FRESH headless
// Chrome at 1401 x 695, /proto/hero from HOME (the player on). Reads the scene's clock: the move's start, its arrival, the
// reveal's start (subExtrudeAt) and end (subDone), the logo's fade. Frames to argv[2] at the arrival + 0.3, 1.5, 3.0 s and
// after the reveal (+4.0 s); the 2D subtext's opacity watched throughout (it must stay 0: dropped).
// ⚠ NOT WATCHED: letter-by-letter order (seen in the frames only); any window but 1401 x 695.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
if (out) fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.openingInfo?.beats?.arriveAt >= 0, null, { timeout: 180000, polling: 30 });
// collapse the panel so the frames show the whole picture
await p.evaluate(() => document.querySelector(".lil-gui.root > .title")?.click());
const marks = [0.3, 1.5, 3.0, 4.0];
let k = 0, sub2d = 0;
const t0 = Date.now();
while (Date.now() - t0 < 120000 && k < marks.length) {
  const s = await p.evaluate(() => {
    const o = window.__heroBench.hero.openingInfo;
    const op = [...document.querySelectorAll("#hero-flow-sub1 span, #hero-flow-sub2 span")].reduce((m, e) => Math.max(m, parseFloat(getComputedStyle(e).opacity) || 0), 0);
    return { t: window.__heroBench.hero.direction.openingT, arrive: o.beats.arriveAt, op };
  });
  sub2d = Math.max(sub2d, s.op);
  if (s.t >= s.arrive + marks[k]) {
    if (out) await p.screenshot({ path: `${out}/reveal-${String(marks[k]).replace(".", "_")}s.png` });
    k++;
  }
  await p.waitForTimeout(15);
}
await p.waitForFunction(() => window.__heroBench.hero.openingInfo.fadeAtS >= 0, null, { timeout: 120000 });
const o = await p.evaluate(() => window.__heroBench.hero.openingInfo);
console.log(`beats: move ${o.beats.moveAt} s, arrive ${o.beats.arriveAt} s, reveal end ${o.beats.revealEnd} s; the reveal started (subExtrudeAt) ${JSON.stringify(o.subExtrudeAt)}; the logo's fade began ${o.fadeAtS} s`);
const ok = Math.abs(o.subExtrudeAt[0] - o.beats.arriveAt) < 0.02 && o.fadeAtS >= o.beats.revealEnd - 0.02 && sub2d === 0;
console.log(`the reveal at the arrival, the logo after its end, the 2D subtext never above 0 (${sub2d}) -> ${ok ? "PASS" : "FAIL"}`);
console.log("⚠ NOT WATCHED: letter-by-letter order (the frames only); any window but 1401 x 695.");
if (errs.length) console.log("page errors:", errs);
await b.close();
