// WHEN DOES THE CLOTH LEAVE THE FRAME? (18 December 2026; D-101; `CLOTH_EXIT` in `hero-scene.ts`). Carl: "Just have it continue
// the gentle rise until its out of shot." The edit STEPPED (1/60 s, as the films) from the landing to + 10 s; every 6th frame
// the scene drawn (`renderer.render`, no post) with the cloth SHOWN and HIDDEN: the pixels that differ (> 6/255) are the
// cloth's; their count printed with the time since the landing, and a still saved every 0.5 s (the colonnade checked by eye).
// NOT WATCHED: post-processing; Carl's Chrome; other viewport shapes (1401 × 695 only). argv: stillsDir
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
  window.__cloth = B.scene.getObjectByName("hero cloth: cloth");
});
const rows = [];
let lastStill = -1;
for (let n = 0; ; n++) {
  const r = await p.evaluate(() => {
    const B = window.__heroBench, d = B.hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
    const land = d.arrivalEndS + B.hero.circleInfo.landAt;
    return { st: d.storyStarted ? d.storyT : -1, land: Number.isFinite(land) ? land : null, asleep: B.hero.cloth.asleep };
  });
  if (r.land === null || r.st < r.land) continue;
  if (r.st > r.land + 10) break;
  if (n % 6) continue;
  const shot = async (vis) => { await p.evaluate(async (vis) => { const B = window.__heroBench; if (window.__cloth) window.__cloth.visible = vis; B.renderer.render(B.scene, B.camera); await B.renderer.backend.device.queue.onSubmittedWorkDone(); }, vis); return (await p.screenshot()).toString("base64"); };
  const on = await shot(true), off = await shot(false);
  await p.evaluate(() => { if (window.__cloth) window.__cloth.visible = true; });
  const px = await p.evaluate(async ([a, c]) => {
    const load = (s) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = "data:image/png;base64," + s; });
    const [ia, ic] = await Promise.all([load(a), load(c)]);
    const cv = new OffscreenCanvas(ia.width, ia.height), x = cv.getContext("2d");
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, ia.width, ia.height).data;
    x.drawImage(ic, 0, 0); const dc = x.getImageData(0, 0, ia.width, ia.height).data;
    let n = 0, top = Infinity;
    for (let k = 0; k < da.length; k += 4) {
      if (Math.max(Math.abs(da[k] - dc[k]), Math.abs(da[k + 1] - dc[k + 1]), Math.abs(da[k + 2] - dc[k + 2])) <= 6) continue;
      n++; top = Math.min(top, Math.floor(k / 4 / ia.width));
    }
    return { n, bottomRowSeen: n ? null : null };
  }, [on, off]);
  const after = r.st - r.land;
  rows.push({ after, px: px.n, asleep: r.asleep });
  console.log(`+${after.toFixed(2)} s after the landing: cloth ${px.n} px${r.asleep ? " (asleep)" : ""}`);
  if (after - lastStill >= 0.5) { lastStill = after; writeFileSync(`${OUT}/after-${after.toFixed(2)}.png`, Buffer.from(on, "base64")); }
}
await b.close();
writeFileSync(`${OUT}/rows.json`, JSON.stringify(rows));
