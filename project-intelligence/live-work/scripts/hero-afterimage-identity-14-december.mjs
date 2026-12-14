// THE AFTERIMAGE's SWITCH IS INVISIBLE? (14 December 2026, session 3; D-101; the structural note, Decision 2: "re-proved by
// frozen-frame compare in each hold before the burst is built"). Page on `?trails=off` (no live bursts), the bench STEPPED at
// 1/60 s to each moment, the loop stopped; at each, the SAME frozen state drawn four ways, no step between:
// `plain` (renderer.render), `plain2` (again: the NULL CONTROL), `post` (post.draw(true, {glow off, trails on}) with LAY 0 and
// an empty history: the foundation's path with nothing laid — must equal plain), `lay` (LAY 1 for one frame: the trail's
// first frame, the blobs laid into a history that held nothing — must ALSO equal plain, since the trail is max(scene, trail)
// and the trail is the scene there). Moments: hold 1 (STORY 10.0), the arc (15.0), the end hold (17.0).
// Diffs: the python below this file's runs (`hero-afterimage-identity-diff-14-december.py`).
// ⚠ NOT WATCHED: the live loop's switch (the build count: `hero-post-warm-miss-14-december.mjs on`); later frames of a burst.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT] = process.argv.slice(2);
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
for (const T of [10.0, 15.0, 17.0]) {
  for (;;) {
    const t = await p.evaluate(() => { const B = window.__heroBench; B.step(1 / 60); return B.hero.direction.storyT; });
    if (t >= T) break;
  }
  const tag = `story-${T.toFixed(1)}`;
  await p.evaluate(() => window.__heroBench.renderer.render(window.__heroBench.scene, window.__heroBench.camera));
  await shot(`${tag}-plain`);
  await p.evaluate(() => window.__heroBench.renderer.render(window.__heroBench.scene, window.__heroBench.camera));
  await shot(`${tag}-plain2`);
  // a plain frame first so the history is "not live" (cleared at the next trails frame)
  await p.evaluate(() => { const { post } = window.__heroBench; post.draw(false); post.trails.lay.value = 0; post.trailFrame(1 / 60); post.draw(true, { glow: false, trails: true }); });
  await shot(`${tag}-post`);
  await p.evaluate(() => { const { post } = window.__heroBench; post.draw(false); post.trails.lay.value = 1; post.draw(true, { glow: false, trails: true }); post.trails.lay.value = 0; });
  await shot(`${tag}-lay`);
  const info = await p.evaluate(() => window.__heroBench.post.info);
  console.log(tag, JSON.stringify({ trailFrames: info.trailFrames, dead: info.dead }));
}
await b.close();
console.log(`page errors: ${errors.length}`, errors);
console.log("⚠ NOT WATCHED: the live loop's switch; later frames of a burst.");
