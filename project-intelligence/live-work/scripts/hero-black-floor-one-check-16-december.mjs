// THE BLACK FLOOR AS ONE (16 December 2026; D-101; hero-scene.ts, the arches' material). Frame-stepped from the first frame as
// the whole-scene film: at OPENING T1 sample straight down through two bays (x 1150, 1480; rows 540–636) — PASS when the
// cut-out reads the floor in front (5, 5, 5) to ±1; then step to STORY T2 and save the frame (argv[2]/end.png) to compare the
// marble in the bays against the film's frame at the same STORY. NOT WATCHED: other camera positions; the reveal's middle.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT, T1 = "10.34", T2 = "49.3"] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => { const B = window.__heroBench; B.renderer.setAnimationLoop(null); for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none"; for (const a of document.getAnimations()) a.pause(); window.__seen = new WeakSet(document.getAnimations()); });
const stepTo = (pred) => p.evaluate(async (pred) => {
  const B = window.__heroBench, f = new Function("d", `return ${pred}`); let d = B.hero.direction; // ⚠ a GETTER: a fresh object each read (a stale copy ran 90 s past the end, 16 December)
  let n = 0;
  while (!f(d) && n++ < 60 * 90) { B.step(1 / 60); d = B.hero.direction; for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; } if (n % 30 === 0) await new Promise((r) => setTimeout(r, 0)); }
  return d.storyStarted ? `STORY ${d.storyT.toFixed(3)}` : `OPENING ${d.openingT.toFixed(3)}`;
}, pred);
console.log("at", await stepTo(`d.openingT >= ${T1} || d.storyStarted`));
await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
await p.screenshot({ path: `${OUT}/opening.png` });
console.log("at", await stepTo(`d.storyStarted && d.storyT >= ${T2}`));
await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
await p.screenshot({ path: `${OUT}/end.png` });
await b.close();
