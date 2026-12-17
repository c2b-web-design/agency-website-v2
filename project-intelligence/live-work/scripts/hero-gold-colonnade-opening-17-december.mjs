// THE GOLD IN ITS WORLD: DOES THE OPENING PAY? (17 December 2026; D-101, D-108). The colonnade's map is traced on the CPU in
// slices once the arches' pictures decode, and the opening's prefilter now waits for it. A FRESH headless load, real time: the
// performance marks (`hero:Primer` = the opening's maps handed to the prefilter; the first 3D frame if marked), and every
// frame interval over the first 14 s (rAF, from the page's first script) — the long ones (> 34 ms) listed with their time.
// argv: runs (2). NOT WATCHED: Carl's Chrome; production; a comparison run without the map (not made: see the record).
import { chromium } from "playwright";
const RUNS = Number(process.argv[2] ?? 2);
for (let run = 1; run <= RUNS; run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__raf = []; const tick = (t) => { window.__raf.push(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForTimeout(14000);
  const r = await p.evaluate(() => {
    const marks = performance.getEntriesByType("mark").filter((m) => m.name.startsWith("hero:")).map((m) => `${m.name.slice(5)} ${(m.startTime / 1000).toFixed(2)}s`);
    const raf = window.__raf, long = [];
    for (let i = 1; i < raf.length; i++) { const g = raf[i] - raf[i - 1]; if (g > 34) long.push(`${(raf[i] / 1000).toFixed(2)}s ${g.toFixed(0)}ms`); }
    return { marks, long, frames: raf.length };
  });
  await b.close();
  console.log(`\nRUN ${run}: ${r.frames} frames in 14 s; page errors ${errs.length}`);
  console.log(`  marks: ${r.marks.join(" · ")}`);
  console.log(`  frames > 34 ms: ${r.long.length ? r.long.join(", ") : "none"}`);
}
