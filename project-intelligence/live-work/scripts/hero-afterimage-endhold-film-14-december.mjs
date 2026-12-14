// THE END HOLD FILMED, FOR CARL TO PICK THE SECOND BURST's MERGE (14 December 2026, session 3; D-101). Carl: "Its hard for
// me to say. what i will do is ask you to film it and i can slow it down and pause and get exact. Put a small duration in
// first. then i will see and know when it starts." → the end of the mirrored arc as a lead-in (PRE seconds), the end hold,
// the cut, and AFTER seconds of shot 4. NO afterimage (not built: the structural note is with Carl).
// The bench STEPPED at 1/60 s (`__heroBench.step`, the loop's own frame) and screenshotted every frame: true timing, 60 fps.
// Burnt in, top left: story time, the camera (MOVING / STILL), each merge as it happens, numbered from the hold's start as in
// the table given to Carl (`hero-afterimage-merges-14-december.log`), the re-forming's start (the blob count's first fall).
// Carl's window (1896 x 946), the panels hidden. Out (argv[2]): frames/, film.mp4 (60 fps).
// ⚠ NOT WATCHED: live playback's frame rate (stepped). The merge is a PROXY from the blobs' centres (as the log): this film is
// also its check by eye.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const HOLD = 16.32, CUT = 18.33, PRE = Number(process.env.PRE ?? 2), AFTER = Number(process.env.AFTER ?? 0.5);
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
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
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
  if (M.reform < 0 && bl.length < M.maxN && t > 15) M.reform = t;
  const inHold = t >= hold - 0.005;
  if (joins.length) { if (inHold) M.num++; M.last = `${inHold ? `MERGE #${M.num}` : "merge (before the hold)"} at ${t.toFixed(2)}: ${joins.join(", ")}`; M.lastT = t; }
  if (label) {
    const fresh = joins.length ? "   <<< THIS FRAME" : "";
    document.getElementById("ai-film-overlay").textContent = `STORY ${t.toFixed(2)} s\ncamera  ${move < 0.01 ? "STILL" : "MOVING"}${inHold && move < 0.01 ? " (the end hold)" : ""}\nlast    ${M.last || "-"}${fresh}\n${M.reform >= 0 ? `re-forming began at ${M.reform.toFixed(2)} (blobs ${bl.length})` : `blobs ${bl.length}`}`;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  }
  return { t, move };
}, [label, hold]);
// run (not filmed) to the lead-in's start
for (;;) { const r = await stepFn(false, HOLD); if (r.t >= HOLD - PRE - 1 / 120) break; }
let f = 0, stillAt = -1, cutAt = -1;
for (;;) {
  const r = await stepFn(true, HOLD);
  await p.screenshot({ path: `${FR}/${String(f).padStart(4, "0")}.png` });
  if (stillAt < 0 && r.move < 0.01 && r.t > HOLD - 0.2) stillAt = r.t;
  if (cutAt < 0 && r.t > CUT - 0.1 && r.move > 300) cutAt = r.t;
  f++;
  if (r.t >= CUT + AFTER || f > 60 * (PRE + 2.5 + AFTER)) break;
}
await b.close();
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", "60", "-i", `${FR}/%04d.png`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", `${OUT}/film.mp4`]);
console.log(`frames ${f}; camera still from ${stillAt.toFixed(2)}; the cut ${cutAt >= 0 ? cutAt.toFixed(2) : "NOT SEEN"}; page errors: ${errors.length}`, errors);
console.log("⚠ NOT WATCHED: live playback's frame rate (stepped). The merge is a proxy from centres: check it by eye.");
