// THE AFTERIMAGE's TWO BURSTS FILMED, FOR CARL's FEEDBACK (14 December 2026, session 3; D-101). Carl: "No, just build it. if
// you film it i will give you feedback on it. Drill down to a little more accuracy if i have to." From hold 1's start to the end
// hold's start (STORY FROM -> TO), the bench STEPPED at 1/60 s (`__heroBench.step`: the loop's own frame, the bursts decided
// live) and screenshotted every frame: 60 fps, true timing. Burnt in, top left: story time, the camera (MOVING / STILL), the
// burst (ON 1 / ON 2 / trails decaying / none), the merges as they happen, damp and fade. URL extra (argv[3], e.g.
// "trails=off": the CONTROL for the diff, not for Carl). Carl's window (1896 x 946), the panels hidden. Out (argv[2]).
// ⚠ NOT WATCHED: live playback's frame rate (stepped). The merge is a PROXY from the blobs' centres.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const [OUT, EXTRA = ""] = process.argv.slice(2);
const FROM = Number(process.env.FROM ?? 9.5), TO = Number(process.env.TO ?? 16.6), HOLD = 9.63;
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
await p.goto(`http://localhost:3000/proto/hero${EXTRA ? `?${EXTRA}` : ""}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.post?.info.warmed && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  const n = B.settings.numBlobs, iso = B.settings.isolation, sub = 12;
  const s = 1.2 / ((Math.sqrt(n) - 1) / 4 + 1);
  window.__mj = { join: 2 * Math.sqrt(s / (iso / 2 + sub)) * 1400, was: new Set(), still: false, num: 0, last: "", reform: -1, maxN: 0 };
  const o = document.createElement("div");
  o.id = "ai-film-overlay";
  o.style.cssText = "position:fixed;left:12px;top:10px;z-index:99;font:600 15px/1.35 ui-monospace,Consolas,monospace;color:#9fd8ff;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:4px;white-space:pre;pointer-events:none";
  document.body.appendChild(o);
});
// one frame of the loop + the merge bookkeeping (the same proxy as the log); `label` draws the overlay
const stepFn = async (label, hold) => p.evaluate(async ([label, hold]) => {
  const B = window.__heroBench, M = window.__mj;
  const before = B.camera.position.clone(), q0 = B.camera.quaternion.clone();
  B.step(1 / 60);
  const move = B.camera.position.distanceTo(before) + 1000 * q0.angleTo(B.camera.quaternion);
  const t = B.hero.direction.storyT;
  const bl = B.hero.blobs, now = new Set(), joins = [];
  for (let a = 0; a < bl.length; a++) for (let c = a + 1; c < bl.length; c++) {
    const D = Math.hypot(bl[a][1] - bl[c][1], bl[a][2] - bl[c][2], bl[a][3] - bl[c][3]);
    const key = `${bl[a][0]} and ${bl[c][0]}`;
    if (D <= M.join) { now.add(key); if (!M.was.has(key)) joins.push(key); }
  }
  M.was = now;
  M.maxN = Math.max(M.maxN, bl.length);
  const inHold = t >= hold - 0.005;
  if (joins.length && inHold && t < hold + 2) { M.num++; M.last = `hold 1 merge #${M.num} at ${t.toFixed(2)}: ${joins.join(", ")}`; }
  if (label) {
    const tr = B.trails;
    const state = tr.lay ? `ON (burst ${tr.burst})` : tr.active ? "off: trails decaying" : "none";
    const fresh = joins.length && inHold && t < hold + 2 ? "   <<< THIS FRAME" : "";
    document.getElementById("ai-film-overlay").textContent = `STORY ${t.toFixed(2)} s\ncamera  ${move < 0.01 ? "STILL" : "MOVING"}\nafterimage  ${state}\n${M.last || "-"}${fresh}`;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  }
  return { t, move };
}, [label, hold]);
// run (not filmed) to the start
for (;;) { const r = await stepFn(false, HOLD); if (r.t >= FROM - 1 / 120) break; }
let f = 0;
const states = [];
for (;;) {
  const r = await stepFn(true, HOLD);
  await p.screenshot({ path: `${FR}/${String(f).padStart(4, "0")}.png` });
  states.push(await p.evaluate(() => { const T = window.__heroBench.trails; return `${window.__heroBench.hero.direction.storyT.toFixed(3)} ${T.lay ? T.burst : T.active ? "d" : "-"}`; }));
  f++;
  if (r.t >= TO || f > 60 * (TO - FROM + 1)) break;
}
const info = await p.evaluate(() => ({ post: window.__heroBench.post.info, burst1At: window.__heroBench.trails.burst1At }));
await b.close();
// the bursts' edges, from the per-frame states
let prev = "";
for (const s of states) { const k = s.split(" ")[1]; if (k !== prev) console.log(`  ${s.split(" ")[0]}: ${k === "-" ? "none" : k === "d" ? "decaying" : `ON burst ${k}`}`); prev = k; }
console.log("burst 1 at (the hold's merge):", info.burst1At, "post:", JSON.stringify(info.post));
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", "60", "-i", `${FR}/%04d.png`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", `${OUT}/film.mp4`]);
console.log(`frames ${f}; page errors: ${errors.length}`, errors);
console.log("⚠ NOT WATCHED: live playback's frame rate (stepped). The merge is a proxy from centres: check it by eye.");
