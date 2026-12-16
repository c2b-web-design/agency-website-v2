// (COPY for THE DESCENT, 16 December 2026 s2: the window = the cut to the high view − BEFORE s → HOME + AFTER s; the high cut
// = the landing + 2.6 + 5 + 1, HOME = the landing + 15.6 — copies of `hero-direction.ts`'s constants, as the whole-scene film)
// THE GOLD LOGO's TOUCHDOWN AND THE MARBLE's RADIAL REVEAL, FILMED (16 December 2026, session 2; D-101). Carl: "i want you to
// film when the gold logo touches down and the marble floor radial reveal. The effect is great, i am not pointing out a fix or
// a fine tune. Im torn on whether its appropriate and if another way to reveal the floor should be used." From BEFORE s before
// the circle's touchdown (the marble's entrance starts there: `marbleAt`) to AFTER s after the reveal's end (its `spreadS`).
// hero-whole-scene-film-16-december.mjs's stepping (1/60 s, the loop stopped, the 2D layer's animations on the same clock),
// frames recorded only inside the window; the stamp TOP left. Carl's window (1896 × 946, DPR 1).
// NOT WATCHED / NOT LIKE LIVE: as the whole-scene film (compiles real-time; stepped, not real time; no sound).
// argv: out .mp4, BEFORE s (default 2), AFTER s (default 2).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
const [OUT, BEFORE = "2", AFTER = "2"] = process.argv.slice(2);
// the descent's end after the circle's landing (`hero-direction.ts`): DRY_TEASE.cutAfterLandS 2.6 + PLINTH_MOVE.moveS 5 +
// HIGH_SHOT.cutAfterPanS 1 + holdS 1 + moveS 6 = 15.6 s. ⚠ Copies of those constants: the run logs the camera there to check
const HOME_AFTER_LAND = 2.6 + 5 + 1 + 1 + 6;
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
    document.getElementById("stamp").textContent = (d.storyStarted ? `STORY ${d.storyT.toFixed(2)}` : `OPENING ${d.openingT.toFixed(2)}`) + `  glow ${B.glow.strength.toFixed(3)}`;
    return { story: d.storyStarted ? d.storyT : -1, land: Number.isFinite(land) ? land : null, spread: hero.marble.settings.spreadS, reveal: hero.marble.info.reveal };
  });
  steps++;
  const from = r.land !== null ? r.land + 2.6 + 5 + 1 - Number(BEFORE) : Infinity;
  const to = r.land !== null ? r.land + 15.6 + Number(AFTER) : Infinity;
  if (r.story >= from) {
    await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    const jpg = await p.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(jpg)) await new Promise((res) => ff.stdin.once("drain", res));
    if (n === 0) console.log("recording from STORY", r.story.toFixed(2), "touchdown at", r.land.toFixed(2));
    n++;
  }
  if (r.story >= to) { console.log("ended at STORY", r.story.toFixed(2), "reveal", r.reveal.toFixed(2)); break; }
  if (steps > 60 * 150) { console.log("STOPPED at the 150 s cap"); break; }
}
ff.stdin.end();
await new Promise((res) => ff.on("close", res));
await b.close();
console.log("frames", n, `(${(n / 60).toFixed(1)} s)`, `page errors: ${errors.length}`, errors.slice(0, 3));
