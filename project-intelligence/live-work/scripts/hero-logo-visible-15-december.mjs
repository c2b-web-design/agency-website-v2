// WHEN IS THE GOLD LOGO FULLY VISIBLE IN THE DRYING WIDE? (15 December 2026; D-101). Carl, on the fly-through at the PLINTH
// cut: "If we picked a point in time, say when the logo is fully visible, the speed of the transition is important." The
// fly-through's START is that moment; this measures it.
//
// The bench STEPPED at 1/60 s, the loop stopped (the identity script's method). From the circle's 262° (the logo's bottom out
// under the hem) to 0.4 s past the plinth cut, every SAMPLE_S, the SAME frozen state drawn three ways (renderer.render, the
// plain path, no post), each screenshotted:
//   `alone` — the logo only (every other mesh hidden, its own children too; background black): its SILHOUETTE
//   `full`  — the scene as drawn
//   `none`  — the scene with the logo hidden
//   `empty` — `alone` with the logo hidden too (what the silhouette is read against)
// The python (`hero-logo-visible-diff-15-december.py`) counts: silhouette px (alone ≠ empty); VISIBLE px = silhouette px
// where full ≠ none (the logo is what the eye sees there); plus the logo's bounding box projected (all 8 corners inside the
// frame = whole in frame; the box is larger than the letters: conservative).
// ⚠ NOT WATCHED: post-processing (off here; the glow is shot 1's, the trails end ~16.6); the logo's shadow and its floor
// reflection where they fall INSIDE its own silhouette (they vanish with it in `none`, reading as visible: they are behind it);
// a pixel where the logo and what is behind it happen to match exactly (reads occluded). argv: out dir, sample s.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT, SAMPLE = "0.1"] = process.argv.slice(2);
const SAMPLE_S = Number(SAMPLE);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/proto/hero?trails=off", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.post?.info.warmed && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => window.__heroBench.renderer.setAnimationLoop(null));
const shot = async (name) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${name}.png` });
};
// step until the circle is planned (its times known), then read the moments on the scene's own clock
const plan = async () => p.evaluate(() => {
  const { hero } = window.__heroBench, d = hero.direction, c = hero.circleInfo;
  const T = (deg) => d.arrivalEndS + hero.circleTimeOfDeg(deg);
  return { story: d.storyT, landS: d.arrivalEndS + c.landAt, t262: T(262), tRelease: T(c.releaseDeg), releaseDeg: c.releaseDeg };
});
let P = await plan();
while (!Number.isFinite(P.landS)) {
  await p.evaluate(() => { for (let i = 0; i < 60; i++) window.__heroBench.step(1 / 60); });
  P = await plan();
}
const CUT = 2.6; // DRY_TEASE.cutAfterLandS
console.log("plan", JSON.stringify(P), "cut at", (P.landS + CUT).toFixed(2));
const rows = [];
for (let T = P.t262; T <= P.landS + CUT + 0.4; T += SAMPLE_S) {
  for (;;) {
    const t = await p.evaluate(() => { const B = window.__heroBench; B.step(1 / 60); return B.hero.direction.storyT; });
    if (t >= T) break;
  }
  const tag = `t${T.toFixed(2)}`;
  const info = await p.evaluate(() => {
    const B = window.__heroBench, { hero, renderer, scene, camera } = B;
    const logo = hero.logo;
    const render = () => renderer.render(scene, camera);
    // the bounding box's 8 corners through the camera
    logo.geometry.computeBoundingBox();
    const bb = logo.geometry.boundingBox, V = bb.min.constructor;
    let inFrame = 0, minX = 9, maxX = -9, minY = 9, maxY = -9;
    for (let i = 0; i < 8; i++) {
      const v = new V(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(logo.matrixWorld).project(camera);
      if (Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1) inFrame++;
      minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    }
    window.__vis = { render, logo };
    return { story: hero.direction.storyT, visible: logo.visible, corners: inFrame, ndc: [minX, maxX, minY, maxY].map((x) => +x.toFixed(3)), released: hero.circleInfo.released, deg: +hero.circleInfo.thetaDeg.toFixed(1), clothOpacity: +hero.circleInfo.opacity.toFixed(3) };
  });
  await p.evaluate(() => window.__vis.render());
  await shot(`${tag}-full`);
  await p.evaluate(() => { const { logo, render } = window.__vis; const was = logo.visible; logo.visible = false; render(); logo.visible = was; });
  await shot(`${tag}-none`);
  await p.evaluate(() => {
    const { scene } = window.__heroBench, { logo, render } = window.__vis;
    const hidden = [];
    scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o !== logo && o.visible) { o.visible = false; hidden.push(o); } });
    const bg = scene.background; scene.background = null;
    render();
    window.__vis.restore = () => { scene.background = bg; hidden.forEach((o) => (o.visible = true)); };
  });
  await shot(`${tag}-alone`);
  // the same with the logo hidden too: the empty frame the silhouette is read against
  await p.evaluate(() => { const { logo, render } = window.__vis; logo.visible = false; render(); logo.visible = true; });
  await shot(`${tag}-empty`);
  await p.evaluate(() => window.__vis.restore());
  rows.push({ tag, ...info });
  console.log(tag, JSON.stringify(info));
}
fs.writeFileSync(`${OUT}/rows.json`, JSON.stringify({ plan: P, cut: P.landS + CUT, rows }, null, 1));
await b.close();
console.log(`page errors: ${errors.length}`, errors);
console.log("⚠ NOT WATCHED: post-processing; the logo's own shadow/reflection inside its silhouette; exact colour matches.");
