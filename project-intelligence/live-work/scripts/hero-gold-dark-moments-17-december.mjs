// WHEN IS THE GOLD DARK? (17 December 2026; D-101). Carl: two light bursts from within the logo, "for the dark moments" (on the
// arc and the descent to HOME) — their times measured, not guessed. The edit STEPPED (1/60 s, as the films) from the landing to
// HOME + 1 s; every 6th frame the scene drawn (`renderer.render`, no post) with the logo SHOWN and HIDDEN: the pixels that
// differ (> 6/255) are the logo's; their mean luminance (Rec. 709, 0–255, sRGB as shown) and count printed — a trace of the
// gold's brightness through the move. NOT WATCHED: post-processing (none runs here); Carl's Chrome. argv: out .json.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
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
  if (n % 6) continue;
  const shot = async (vis) => { await p.evaluate(async (vis) => { const B = window.__heroBench; B.hero.logo.visible = vis; B.renderer.render(B.scene, B.camera); await B.renderer.backend.device.queue.onSubmittedWorkDone(); }, vis); return (await p.screenshot()).toString("base64"); };
  const on = await shot(true), off = await shot(false);
  const m = await p.evaluate(async ([a, c]) => {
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
    return { n, mean: n ? sum / n : 0 };
  }, [on, off]);
  rows.push({ st: r.st, afterLand: r.st - r.land, ...m });
  console.log(`STORY ${r.st.toFixed(2)} (+${(r.st - r.land).toFixed(1)} s): logo ${m.n} px, mean luminance ${m.mean.toFixed(1)}`);
}
await b.close();
writeFileSync(OUT, JSON.stringify(rows));
