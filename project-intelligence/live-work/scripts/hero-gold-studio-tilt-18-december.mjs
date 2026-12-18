// THE GOLD's STUDIO TILT, MEASURED (18 December 2026; D-101; `GOLD_TURN`). 17 December's dark-moment trace (`hero-gold-dark-
// moments-17-december.mjs`, copied): the edit STEPPED (1/60 s) from the landing to HOME + 1 s; every 12th frame, FOR EACH TILT in
// TILTS, the studio's tilt held at that value (`hero.goldStudio`: hold on, applied by a zero-length step), the scene drawn
// (`renderer.render`, no post) with the logo shown and hidden: the pixels that differ (> 6/255) are the logo's; their mean
// luminance (Rec. 709, 0-255, sRGB as shown) printed per tilt — which way, and how far, lifts the dark moments.
// NOT WATCHED: post-processing; Carl's Chrome; the windowed envelope (each tilt is HELD through the whole trace). argv: out .json
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
// argv[2]: "track" = the take as played (0° held vs the track, `GOLD_TURN`, at its own tilt); else the held sweep
const TRACK = process.argv[3] === "track";
const TILTS = TRACK ? [0, "track"] : [0, -40, -20, 20, 40];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
});
await p.evaluate(() => { window.__takeTilt = window.__heroBench.hero.goldStudio.tiltDeg; });
const rows = [];
for (let n = 0; ; n++) {
  const r = await p.evaluate(() => {
    const B = window.__heroBench, d = B.hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
    const land = d.arrivalEndS + B.hero.circleInfo.landAt;
    return { st: d.storyStarted ? d.storyT : -1, land: Number.isFinite(land) ? land : null };
  });
  if (r.land === null || r.st < r.land) continue;
  if (r.st > r.land + 17.6) break;
  if (n % 12) continue;
  const per = {};
  for (const tilt of TILTS) {
    await p.evaluate((t) => { const B = window.__heroBench, g = B.hero.goldStudio; if (t === "track") { g.tiltDeg = window.__takeTilt; g.hold = false; } else { g.tiltDeg = t; g.hold = true; } B.step(0); window.__nowDeg = g.nowDeg; window.__nowMix = g.nowMix; }, tilt);
    const shot = async (vis) => { await p.evaluate(async (vis) => { const B = window.__heroBench; B.hero.logo.visible = vis; B.renderer.render(B.scene, B.camera); await B.renderer.backend.device.queue.onSubmittedWorkDone(); }, vis); return (await p.screenshot()).toString("base64"); };
    const on = await shot(true), off = await shot(false);
    per[tilt] = await p.evaluate(async ([a, c]) => {
      window.__heroBench.hero.logo.visible = true;
      const load = (s) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = "data:image/png;base64," + s; });
      const [ia, ic] = await Promise.all([load(a), load(c)]);
      const cv = new OffscreenCanvas(ia.width, ia.height), x = cv.getContext("2d");
      x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, ia.width, ia.height).data;
      x.drawImage(ic, 0, 0); const dc = x.getImageData(0, 0, ia.width, ia.height).data;
      let n = 0, sum = 0;
      for (let k = 0; k < da.length; k += 4) {
        if (Math.max(Math.abs(da[k] - dc[k]), Math.abs(da[k + 1] - dc[k + 1]), Math.abs(da[k + 2] - dc[k + 2])) <= 6) continue;
        n++; sum += 0.2126 * da[k] + 0.7152 * da[k + 1] + 0.0722 * da[k + 2];
      }
      return n ? Math.round(sum / n) : 0;
    }, [on, off]);
  }
  const [nowDeg, nowMix] = await p.evaluate(() => [window.__nowDeg, window.__nowMix]);
  await p.evaluate(() => { const g = window.__heroBench.hero.goldStudio; g.hold = false; g.tiltDeg = true ? window.__takeTilt : 0; });
  rows.push({ st: r.st, afterLand: r.st - r.land, per });
  console.log(`+${(r.st - r.land).toFixed(1)} s: ` + TILTS.map((t) => `${t}°→${per[t]}`).join("  ") + (TRACK ? `  (track: ${Number(nowDeg).toFixed(1)}°, blend ${Number(nowMix).toFixed(2)})` : ""));
}
await b.close();
writeFileSync(OUT, JSON.stringify(rows));
