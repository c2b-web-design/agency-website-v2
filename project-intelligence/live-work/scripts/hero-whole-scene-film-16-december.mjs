// THE WHOLE SCENE, FILMED (16 December 2026; D-101). Carl: "I want you to film the whole scene and put it in the videos
// folder at the top level." From the page's FIRST FRAME (the 2D headline's opening) to POST s after the camera lands back
// on HOME (shot 7's descent). ⚰️ Takes 1–2 stopped POST s after the plinth's rise — before the high view (Carl: "the film
// cuts off here. it shouldnt do").
// The bench STEPPED at exactly 1/60 s (`__heroBench.step`: the loop's own frame — the scene, the director's camera, the post
// passes, the draw), the loop stopped; the 2D layer's CSS animations and transitions PAUSED and advanced by the same 1/60 s
// each frame, so the HTML and the 3D keep one clock. Each frame a JPEG piped to ffmpeg (60 fps, H.264). A small stamp,
// TOP left (16 December: the player's bar covers the bottom when Carl pauses): OPENING t, then STORY t. Carl's window (1896 × 946, DPR 1), the panels, the stats and Next's badge hidden.
// ⚠ NOT WATCHED / NOT LIKE LIVE: compiling is real-time and async — a wait on a compile (the logo's gate on a cold load)
// takes fewer film frames than it takes a visitor; live frame rate (stepped, not real time); sound (none).
// argv: out .mp4, POST s (default 4).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
const [OUT, POST = "3", END = "60"] = process.argv.slice(2);
const END_STORY = Number(END); // argv[4]: the STORY time to end at ("none": POST s after HOME)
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
let n = 0, end = Infinity;
for (;;) {
  const r = await p.evaluate(({ HOME_AFTER_LAND }) => {
    const B = window.__heroBench, { hero } = B, d = hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) {
      if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); }
      else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60;
    }
    const land = d.arrivalEndS + hero.circleInfo.landAt;
    document.getElementById("stamp").textContent = d.storyStarted ? `STORY ${d.storyT.toFixed(2)}` : `OPENING ${d.openingT.toFixed(2)}`;
    return { story: d.storyStarted ? d.storyT : -1, homeAt: Number.isFinite(land) ? land + HOME_AFTER_LAND : null, cam: B.camera.position.toArray().map((v) => Math.round(v)) };
  }, { HOME_AFTER_LAND });
  await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  const jpg = await p.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(jpg)) await new Promise((res) => ff.stdin.once("drain", res));
  n++;
  // ⛔ Carl (16 December 2026): "if the film is 56s make it 1m in duration" → to STORY END_STORY (default 60: HOME held ~4 s)
  if (r.homeAt !== null) end = Number.isFinite(END_STORY) ? Math.max(END_STORY, r.homeAt) : r.homeAt + Number(POST);
  if (r.story >= end) break;
  if (n % 600 === 0) console.log("frames", n, "story", r.story.toFixed(2), "end", Number.isFinite(end) ? end.toFixed(2) : "-");
  if (r.homeAt !== null && Math.abs(r.story - r.homeAt) < 0.5 / 60) console.log("at the descent's end, the camera (world units):", r.cam.join(", "));
  if (n > 60 * 150) { console.log("STOPPED at the 150 s cap"); break; }
}
ff.stdin.end();
await new Promise((res) => ff.on("close", res));
await b.close();
console.log("frames", n, `(${(n / 60).toFixed(1)} s)`, `page errors: ${errors.length}`, errors.slice(0, 3));
