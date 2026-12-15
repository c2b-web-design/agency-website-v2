// THE PLINTH's RISE, FILMED FOR CARL TO PLACE THE TRANSITION (15 December 2026; D-101). Carl, on the fly-through's take 1
// (reverted): "this is not the time the transition should happen. A transparent logo against a black background creates a
// mess. Revert it, and film from when the logo is about to rise to the end of the plinth rise." The edit STEPPED at exactly
// 1/60 s through the bench's own frame (`__heroBench.step`), the loop stopped, each frame screenshotted with a stamp:
// STORY, seconds since the landing (the plinth's rise starts there: `marbleAt`, `plinthRiseS` 5 s), the rise's share on
// that clock (linear; the plinth itself eases in and out), and which shot. From PRE s before the landing to the rise's end
// + POST. → argv[1]/f#####.png. argv: out dir, pre s, post s.
// ⛔ Then Carl: "start it much earlier, when the logo rises to meet the cloth" → PRE = `takeoff`: from 0.3 s before the
// circle's take-off (θ 0°: the logo's backwards, circular climb to the cloth); the stamp adds the circle's angle.
// ⛔ Then, the arches' one bay built, Carl: "when the cloth appears theres an amazing effect, Film it and see." → PRE =
// `cloth`: from 0.5 s before the cloth's fade-in (`direction.clothInS`, the cut to the drying wide) to 0.5 s after take-off.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT, PRE = "0.5", POST = "0.3"] = process.argv.slice(2);
const RISE = 5, CUT = 2.6; // `plinthRiseS`, `DRY_TEASE.cutAfterLandS`
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; } #stamp { position: fixed; left: 12px; bottom: 10px; z-index: 99999; font: 14px/1.3 monospace; color: #9a9a9a; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.post?.info.warmed && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => { window.__heroBench.renderer.setAnimationLoop(null); const d = document.createElement("div"); d.id = "stamp"; document.body.appendChild(d); });
const landAt = async () => p.evaluate(() => { const { hero } = window.__heroBench, d = hero.direction; return d.arrivalEndS + hero.circleInfo.landAt; });
// ⚠ CORRECTED (15 December, the first cloth film: 28 frames): the landing's time is known only from TAKE-OFF, after the
// cloth's arrival; in `cloth` mode step to the cloth first and stop on the take-off read each frame
if (PRE === "cloth") {
  await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.direction.clothInS), null, { timeout: 300000, polling: 50 }).catch(() => {});
  let ci = await p.evaluate(() => window.__heroBench.hero.direction.clothInS);
  while (!Number.isFinite(ci)) { await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__heroBench.step(1 / 60); }); ci = await p.evaluate(() => window.__heroBench.hero.direction.clothInS); }
  console.log("cloth in at", ci.toFixed(3), "filming from", (ci - 0.5).toFixed(3));
  await p.evaluate((from) => { const B = window.__heroBench; while (B.hero.direction.storyT < from) B.step(1 / 60); }, ci - 0.5);
  let n = 0;
  for (;;) {
    const r = await p.evaluate(() => {
      const B = window.__heroBench, { hero } = B, d = hero.direction;
      B.step(1 / 60);
      const t = d.storyT, takeoff = d.arrivalEndS + hero.circleTimeOfDeg(0), deg = hero.circleInfo.thetaDeg;
      document.getElementById("stamp").textContent = `STORY ${t.toFixed(3)}   cloth in +${(t - d.clothInS).toFixed(3)} s   circle ${Number.isFinite(deg) ? deg.toFixed(0) + "°" : "-"}   cloth opacity ${hero.circleInfo.opacity.toFixed(2)}`;
      return { t, takeoff };
    });
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: `${OUT}/f${String(n++).padStart(5, "0")}.png` });
    if (Number.isFinite(r.takeoff) && r.t >= r.takeoff + Number(POST)) break;
    if (n > 60 * 30) break;
  }
  await b.close();
  console.log("frames", n, `page errors: ${errors.length}`, errors.slice(0, 3));
  process.exit(0);
}
let land = await landAt();
while (!Number.isFinite(land)) { await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__heroBench.step(1 / 60); }); land = await landAt(); }
const takeoff = await p.evaluate(() => { const { hero } = window.__heroBench, d = hero.direction; return d.arrivalEndS + hero.circleTimeOfDeg(0); });
const clothIn = await p.evaluate(() => window.__heroBench.hero.direction.clothInS);
const from = PRE === "cloth" ? clothIn - 0.5 : PRE === "takeoff" ? takeoff - 0.3 : land - Number(PRE);
const to = PRE === "cloth" ? takeoff + Number(POST) : land + RISE + Number(POST);
console.log("cloth in at", clothIn.toFixed(3));
console.log("take-off at", takeoff.toFixed(3));
console.log("landing at", land.toFixed(3), "the cut", (land + CUT).toFixed(3), "the rise's end", (land + RISE).toFixed(3), "filming", from.toFixed(3), "→", to.toFixed(3));
await p.evaluate((from) => { const B = window.__heroBench; while (B.hero.direction.storyT < from) B.step(1 / 60); }, from);
let n = 0;
for (;;) {
  const t = await p.evaluate(({ land, RISE, CUT }) => {
    const B = window.__heroBench;
    B.step(1 / 60);
    const t = B.hero.direction.storyT, a = t - land;
    const deg = B.hero.circleInfo.thetaDeg;
    const shot = a < 0 ? "before the landing" : a < 0.3 ? "5, landed" : a < CUT ? "5, the tease" : "6, the truck";
    document.getElementById("stamp").textContent = `STORY ${t.toFixed(3)}   landing ${a >= 0 ? "+" : ""}${a.toFixed(3)} s   rise ${Math.max(0, Math.min(100, (a / RISE) * 100)).toFixed(0)}%   circle ${Number.isFinite(deg) ? deg.toFixed(0) + "°" : "-"}   shot ${shot}`;
    return t;
  }, { land, RISE, CUT });
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/f${String(n++).padStart(5, "0")}.png` });
  if (t >= to) break;
}
await b.close();
console.log("frames", n, `page errors: ${errors.length}`, errors.slice(0, 3));
