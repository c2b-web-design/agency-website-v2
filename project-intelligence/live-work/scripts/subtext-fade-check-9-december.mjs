// THE SUBTEXT FADES IN AS A BLOCK (9 December 2026; Carl: "have the subtext fade in and not reveal"). A FRESH profile, LIVE
// (not frame-stepped), /proto/hero at 1896 x 946. Polls every ~50 ms on the opening's clock (`openingInfo.t`):
//   - the FIRST and LAST letter of each 2D line: their opacities must be EQUAL at every poll (a block, not a reveal)
//   - `subDone` (the scene: the 3D subtext fully in) and the 2D line's own opacity (its 250 ms dissolve) -> "the 2D gone"
//   - the logo's fade start (`fadeAtS`)
// Frames into argv[2] at opening ~1.0 / 1.6 / 2.2 / 2.8 / 3.6 s.
// ⚠ NOT WATCHED: a cold first visit's shader build (Playwright's profile is fresh, but this is ONE load on THIS machine);
// the registration of 2D on 3D (by eye); the frame-stepped film's clock (this is live time).
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => window.__heroBench?.hero?.openingInfo, null, { timeout: 240000 });
const shots = [1.0, 1.6, 2.2, 2.8, 3.6];
const rows = [];
let blockFaults = 0, subDoneAt = null, goneAt = null, fadeAt = null;
const t0 = Date.now();
while (Date.now() - t0 < 20000) {
  const r = await p.evaluate(() => {
    const o = window.__heroBench.hero.openingInfo;
    const line = (n) => {
      const el = document.getElementById("hero-flow-sub" + n);
      const sp = el.querySelectorAll("span");
      return { line: +getComputedStyle(el).opacity, first: +getComputedStyle(sp[0]).opacity, last: +getComputedStyle(sp[sp.length - 1]).opacity };
    };
    return { t: o.t, subDone: o.subDone, fadeAtS: o.fadeAtS, done: o.done, l1: line(1), l2: line(2) };
  });
  rows.push(r);
  for (const l of [r.l1, r.l2]) if (Math.abs(l.first - l.last) > 0.02) blockFaults++;
  if (subDoneAt === null && r.subDone?.[0] && r.subDone?.[1]) subDoneAt = r.t;
  if (goneAt === null && subDoneAt !== null && r.l1.line === 0 && r.l2.line === 0) goneAt = r.t;
  if (fadeAt === null && r.fadeAtS >= 0) fadeAt = r.fadeAtS;
  while (shots.length && r.t >= shots[0]) await p.screenshot({ path: `${OUT}/opening-${shots.shift().toFixed(1)}s.png` });
  if (goneAt !== null && fadeAt !== null && r.done) break;
  await p.waitForTimeout(40);
}
const peak = (k) => Math.max(...rows.map((r) => r[k].first));
console.log(`polls ${rows.length}; letters out of step (first vs last, > 0.02): ${blockFaults}`);
console.log(`2D peak opacity: line 1 ${peak("l1").toFixed(2)}, line 2 ${peak("l2").toFixed(2)}`);
console.log(`subDone (3D in) at opening ${subDoneAt}; the 2D GONE (both lines at 0) by opening ${goneAt}; the logo's fade at opening ${fadeAt}`);
console.log(goneAt !== null && fadeAt !== null ? (goneAt <= fadeAt ? "the 2D is gone BEFORE the logo's fade" : "the 2D is gone AFTER the logo's fade") : "INCOMPLETE");
console.log("page errors:", errors.length ? errors : "none");
await b.close();
