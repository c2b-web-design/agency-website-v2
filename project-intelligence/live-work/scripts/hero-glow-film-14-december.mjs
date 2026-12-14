// THE GLOW's FILM: SHOT 1 FROM HOME TO THE CUT (14 December 2026, session 2; D-101). Carl: "Film the intro and show me. I can
// pause it at the right spot." The bench STEPPED at 1/30 s (`__heroBench.step`: the loop's own frame — the scene, the
// director's camera, the glow's ramp, the draw) and screenshotted every frame: true timing, every frame a frame the bench
// draws. From HOME 1.5 s before the move (the 2D hand-over done) to 1 s after the cut to Cam 2 (a camera jump), at most
// MAX seconds. Burnt in, top left: the film's time, nearness and the three glow values drawn — pause and read them off.
// Carl's window (1896 x 946), the panels hidden. Out (argv[2]): frames/, film.mp4 (30 fps).
// ⚠ NOT WATCHED: live playback's frame rate (stepped, not real time); the 2D opening before the move (not filmed).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const MAX = Number(process.env.MAX ?? 40);
const FR = `${OUT}/frames`;
rmSync(FR, { recursive: true, force: true });
mkdirSync(FR, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const CSS = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }";
await p.addInitScript((css) => {
  const put = () => { const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
}, CSS);
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.post?.info.warmed && B.hero.direction.moveAt >= 0 && B.hero.direction.openingT >= B.hero.direction.moveAt - 1.5; }, null, { timeout: 300000, polling: 5 });
const start = await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  const o = document.createElement("div");
  o.id = "glow-film-overlay";
  o.style.cssText = "position:fixed;left:12px;top:10px;z-index:99;font:600 15px/1.35 ui-monospace,Consolas,monospace;color:#9fd8ff;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:4px;white-space:pre;pointer-events:none";
  document.body.appendChild(o);
  return { openingT: B.hero.direction.openingT, moveAt: B.hero.direction.moveAt };
});
console.log("start:", JSON.stringify(start));
let cutAt = -1;
const total = MAX * 30;
for (let f = 0; f < total; f++) {
  const r = await p.evaluate(async (f) => {
    const B = window.__heroBench;
    const before = B.camera.position.clone();
    B.step(1 / 30);
    const jump = B.camera.position.distanceTo(before);
    const g = B.glow;
    const d = B.hero.direction;
    const sinceMove = d.storyStarted ? `story ${d.storyT.toFixed(2)} s` : `move +${(d.openingT - d.moveAt).toFixed(2)} s`;
    document.getElementById("glow-film-overlay").textContent = `t ${(f / 30).toFixed(2)} s   (${sinceMove})\nnearness  ${g.nearness.toFixed(3)}\nthreshold ${g.threshold.toFixed(3)}\nstrength  ${g.strength.toFixed(3)}\nradius    ${g.radius.toFixed(3)}`;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { jump, dead: B.post.info.dead };
  }, f);
  await p.screenshot({ path: `${FR}/${String(f).padStart(4, "0")}.png` });
  if (r.dead) { console.log("the foundation died:", r.dead); break; }
  if (cutAt < 0 && f > 30 && r.jump > 300) { cutAt = f; console.log(`cut at frame ${f} (t ${(f / 30).toFixed(2)} s)`); }
  if (cutAt >= 0 && f >= cutAt + 30) break;
  if (f % 150 === 0) console.log(`frame ${f}`);
}
await b.close();
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", "30", "-i", `${FR}/%04d.png`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", `${OUT}/film.mp4`]);
console.log(`done; page errors: ${errors.length}`, errors);
