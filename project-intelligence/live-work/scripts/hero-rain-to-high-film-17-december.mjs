// FROM THE RAIN TO THE HIGH VIEW, FILMED (17 December 2026; D-101). Carl, after pulling back on the bench (55 fps, half the text
// in: "The framing is not good. Film it again but include the shot at the end of the rain. We have to look at those 2 cuts.
// The asset movement has to stay, where the camera is can change."). A COPY of hero-shot6-film-17-december.mjs, the window
// widened: from 2 s before the cut out of the rain close-up (`direction.clothInS`, the drying shot) to 1 s into the high view;
// the stamp names the shot. Its original header, for the method:
// SHOT 6 FILMED (17 December 2026; D-101). Carl: "make a film over the part you mean and put it in videos at the top level" —
// the part = shot 6, the plinth and the gold, where the logo fills ~a third of the screen and the frame costs ~25 ms
// (`live-work/hero-reflection-price-17-december.md`). From 1 s before the cut into shot 6 (the touchdown + DRY_TEASE.cutAfterLandS
// 2.6) to 1 s after the cut to the high view (+ PLINTH_MOVE.moveS 5 + HIGH_SHOT.cutAfterPanS 1 = 8.6) — copies of
// `hero-direction.ts`'s constants. The descent film's stepping (1/60 s, the loop stopped, the 2D layer on the same clock);
// the stamp TOP left: the story time and the logo's screen box (its world box projected, clamped to the screen: a box,
// larger than the letters). Carl's window (1896 × 946, DPR 1).
// NOT WATCHED / NOT LIKE LIVE: stepped, not real time — the film shows the picture, NOT the frame rate; no sound.
// argv: out .mp4.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
const [OUT] = process.argv.slice(2);
const TO = 2.6 + 5 + 1 + 1; // after the landing
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "60", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], { stdio: ["pipe", "inherit", "inherit"] });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } #stamp { position: fixed; left: 14px; top: 12px; z-index: 99999; font: 16px/1.3 monospace; color: #8a8a8a; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
// the first frame has run (the opening's clock synced from the 2D headline) → stop the loop at once
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
const t0 = await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  // the stats panel (three's Stats: the only fixed/absolute div holding canvases inside the bench)
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
  const d = document.createElement("div"); d.id = "stamp"; document.body.appendChild(d);
  return B.hero.direction.openingT;
});
console.log("stopped at opening", t0.toFixed(3));
let n = 0, steps = 0;
for (;;) {
  const r = await p.evaluate(() => {
    const B = window.__heroBench, { hero } = B, d = hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) {
      if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); }
      else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60;
    }
    const land = d.arrivalEndS + hero.circleInfo.landAt;
    let share = NaN;
    const logo = hero.logo;
    if (logo) {
      if (!logo.geometry.boundingBox) logo.geometry.computeBoundingBox();
      const box = new logo.geometry.boundingBox.constructor().setFromObject(logo, true);
      const V = box.min.constructor;
      let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
      for (let i = 0; i < 8; i++) { const v = new V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(B.camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const cl = (v) => Math.max(-1, Math.min(1, v));
      share = ((cl(x1) - cl(x0)) * (cl(y1) - cl(y0))) / 4;
    }
    const st = d.storyT, L = land;
    const shot = !d.storyStarted ? "" : Number.isFinite(L) && st >= L + 8.6 ? "SHOT 7 the high view" : Number.isFinite(L) && st >= L + 2.6 ? "SHOT 6 the plinth, the truck" : Number.isFinite(L) && st >= L ? "the drying shot: the tease (dolly in)" : st >= d.clothInS ? "the drying shot (the cloth)" : "the rain close-up (push, pan right)";
    document.getElementById("stamp").textContent = (d.storyStarted ? `STORY ${st.toFixed(2)}  ${shot}` : `OPENING ${d.openingT.toFixed(2)}`) + `  ·  logo box ${(share * 100).toFixed(0)}%`;
    return { story: d.storyStarted ? d.storyT : -1, clothIn: d.clothInS, land: Number.isFinite(land) ? land : null, spread: hero.marble.settings.spreadS, reveal: hero.marble.info.reveal };
  });
  steps++;
  const from = 30.6; // FIXED: `clothInS` is set only WHEN the cloth comes in (NaN before: take 1 began AT the cut, 32.65); ~2 s before it on this PC
  const to = r.land !== null ? r.land + TO : Infinity;
  if (r.story >= from) {
    await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    const jpg = await p.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(jpg)) await new Promise((res) => ff.stdin.once("drain", res));
    if (n === 0) console.log("recording from STORY", r.story.toFixed(2));
    n++;
  }
  if (r.story >= to) { console.log("ended at STORY", r.story.toFixed(2)); break; }
  if (steps > 60 * 150) { console.log("STOPPED at the 150 s cap"); break; }
}
ff.stdin.end();
await new Promise((res) => ff.on("close", res));
await b.close();
console.log("frames", n, `(${(n / 60).toFixed(1)} s)`, `page errors: ${errors.length}`, errors.slice(0, 3));
