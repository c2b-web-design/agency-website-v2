// THE CLOSE-UP FIXES ON FILM (12 December 2026; D-101; `hero-closeup-fixes-11-december.md` §A). A copy of `hero-rain-closeup-film-11-december.mjs` with CARL's 12 December pose and window (read from his Chrome). Carl: "film the sequence and take a look."
// you can see the outline of a curve before the bevel fills in. Its as the rain falls. Film it and look." FRAME-STEPPED as
// `hero-steam-film-16-november.mjs` (the bench's loop stopped; the scene's update AND its GPU step exactly 1/30 s a frame):
// from the rain's first release to the steam's end + `TAIL`, at CARL's window (1401 x 695) from HIS close-up pose (the bench's
// remembered camera, read 11 December). argv: frames dir, out .mp4, steam "on" | "off". Panel and meters hidden; H.264
// BT.709, 30 fps CFR. NOT WATCHED: real-time smoothness on Carl's machine; the story before the release (stepped, not filmed).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

// argv[4] END: stop at this many seconds of rain (default: the wash's end + 4 s, at least 36 s)
const [FRAMES_DIR, OUT, STEAM = "on", END = ""] = process.argv.slice(2);
const FPS = 30;
const POSE = { position: [380.5, -236, 611.8], target: [553.4, -226.4, 142], fov: 45 };
rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify(p)), POSE);
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.steamInfo && window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(({ POSE, STEAM }) => {
  const { hero, renderer, scene, camera, controls } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.steam.on = STEAM === "on";
  camera.position.set(...POSE.position);
  camera.lookAt(...POSE.target);
  hero.replayArrival();
  hero.update(0);
  let n = 0;
  while (!(hero.rainInfo && hero.rainInfo.t >= 0) && n++ < 30 * 90) {
    hero.update(1 / 30);
    hero.compute(renderer);
  }
}, { POSE, STEAM });
let lastLog = -1, seq = 0, washDone = null;
for (let i = 0; ; i++, seq++) {
  const info = await p.evaluate(async (i) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    if (i > 0) {
      hero.update(1 / 30);
      hero.compute(renderer);
    }
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { steam: hero.steamInfo, rain: hero.rainInfo?.t, wash: hero.rainInfo?.wash, s: hero.steam };
  }, i);
  await p.screenshot({ path: `${FRAMES_DIR}/f${String(seq).padStart(5, "0")}.png` });
  const t = info.rain;
  if (Math.floor(t * 2) !== lastLog) {
    lastLog = Math.floor(t * 2);
    console.log(`frame ${seq} rain ${t?.toFixed(2)}s steam ${info.steam?.t} live ${info.steam?.live} wash ${info.wash}`);
  }
  // 12 December: to the WASH's end, not the steam's (the last red ~33 s; the close-up faults are mid-wash) — 4 s past a
  // wash of 1 and no sooner than 36 s (the heat lags the water), 45 s at most
  if (info.wash >= 1) washDone ??= t;
  if (washDone != null && t >= Math.max(washDone + 4, 36)) break;
  if (END && t >= Number(END)) break;
  if (t >= 45) break;
}
await b.close();
console.log(`frames ${seq}; page/console errors: ${errors.length}`, errors.slice(0, 5));
execFileSync("ffmpeg", [
  "-hide_banner", "-loglevel", "error", "-y",
  "-framerate", String(FPS), "-i", `${FRAMES_DIR}/f%05d.png`,
  "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-r", String(FPS),
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-movflags", "+faststart", OUT,
]);
console.log(`written ${OUT}`);
