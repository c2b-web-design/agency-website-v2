// THE TEXT's REFLECTION REMOVED (17 December 2026; Carl: "the text reflection idea is discarded" → the code back to 44b6ae3):
// the story stepped (1/60 s, the loop stopped, as hero-descent-glow-film-16-december.mjs) from the opening to HOME + 2 s;
// counts page errors AND console errors/warnings (the 16 December fault, "Destroyed texture ... used in a submit", was a
// console-level WebGPU validation message), and saves a still at HOME. Carl's window (1896 × 946, DPR 1).
// NOT WATCHED: real-time pacing (stepped); anything after HOME + 2 s; the bench's dials (defaults only).
// argv: out .png (the HOME still).
import { chromium } from "playwright";
const [OUT] = process.argv.slice(2);
const HOME_AFTER_LAND = 2.6 + 5 + 1 + 1 + 6; // copies of hero-direction.ts's constants (see the descent script)
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
const consoleBad = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleBad.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
});
let steps = 0, shot = false, land = null, story = -1;
for (;;) {
  const r = await p.evaluate(() => {
    const B = window.__heroBench, { hero } = B, d = hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) {
      if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); }
      else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60;
    }
    const l = d.arrivalEndS + hero.circleInfo.landAt;
    return { story: d.storyStarted ? d.storyT : -1, land: Number.isFinite(l) ? l : null };
  });
  steps++; story = r.story; land = r.land;
  if (land !== null && !shot && story >= land + HOME_AFTER_LAND + 0.5) {
    await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    await p.screenshot({ path: OUT });
    shot = true;
    console.log("HOME still at STORY", story.toFixed(2));
  }
  if (land !== null && story >= land + HOME_AFTER_LAND + 2) break;
  if (steps > 60 * 150) { console.log("STOPPED at the 150 s cap"); break; }
}
// a few real frames after the stepping, so a queued validation message has time to surface
await p.evaluate(() => new Promise((res) => { let k = 0; const f = () => (++k < 30 ? requestAnimationFrame(f) : res()); requestAnimationFrame(f); }));
await b.close();
console.log(`ended at STORY ${story.toFixed(2)} (touchdown ${land?.toFixed(2)}), steps ${steps}`);
console.log(`page errors: ${errors.length}`, errors.slice(0, 3));
console.log(`console errors/warnings: ${consoleBad.length}`);
for (const s of consoleBad.slice(0, 12)) console.log("  ", s);
console.log("NOT WATCHED: real-time pacing (stepped); after HOME + 2 s; non-default dials.");
