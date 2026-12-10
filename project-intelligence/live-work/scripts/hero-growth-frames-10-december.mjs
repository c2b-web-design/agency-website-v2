// THE HEADLINE's EXTRUSION — "the text appears to jump slightly as its extruding" (Carl, 10 December 2026; D-101). N FRESH
// headless browsers, /proto/hero at 1401 x 695 from HOME: every rAF from the scene's first frame to the growth's end
// (`growAt` + 2.0 s on the opening's clock): frames > 25 ms, where in the growth they fall, and the scene's marks in the
// 300 ms before each (which background step ran). ⚠ NOT WATCHED: Carl's machine; production; the 2D layer's own paint.
import { chromium } from "playwright";
const N = Number(process.argv[2] ?? 2);
for (let i = 0; i < N; i++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
  await p.waitForFunction(() => window.__heroBench?.hero?.openingInfo, null, { timeout: 120000, polling: 10 });
  await p.evaluate(() => {
    const h = window.__heroBench.hero;
    window.__g = [];
    let last = performance.now();
    const step = (now) => {
      const o = h.openingInfo;
      window.__g.push({ at: now, dt: now - last, t: h.direction.openingT, growAt: o.growAt, depth: o.headDepth });
      last = now;
      if (!(o.growAt >= 0 && h.direction.openingT > o.growAt + 2.3)) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await p.waitForFunction(() => { const g = window.__g.at(-1); return g && g.growAt >= 0 && g.t > g.growAt + 2.3; }, null, { timeout: 120000, polling: 100 });
  const g = await p.evaluate(() => window.__g);
  const marks = await p.evaluate(() => performance.getEntriesByType("mark").filter((m) => m.name.startsWith("hero:")).map((m) => ({ n: m.name, at: m.startTime })));
  const inGrow = g.filter((f) => f.growAt >= 0 && f.t >= f.growAt && f.t <= f.growAt + 2.0);
  const long = inGrow.filter((f) => f.dt > 25);
  const lt = await p.evaluate(() => window.__heroBench.hero.loadTimes);
  const mk = (n) => (marks.find((m) => m.n === n)?.at ?? NaN) / 1000;
  console.log(`load ${i + 1}: ${inGrow.length} frames in the growth (2.0 s); worst ${Math.max(...inGrow.map((f) => f.dt)).toFixed(0)} ms | from navigation: first frame ${mk("hero:FirstCompileDone").toFixed(2)} s, the growth ${mk("hero:GrowStart").toFixed(2)} s (${lt.growAfterFirstFrameS ?? "-"} s after the first frame; ${lt.growSettled === 1 ? "settled" : lt.growSettled === 0 ? "the CEILING" : "no gate"})`);
  for (const f of long) {
    const near = marks.filter((m) => m.at <= f.at && m.at >= f.at - f.dt - 300).map((m) => m.n.replace("hero:", "")).join(", ");
    console.log(`   ${f.dt.toFixed(0)} ms at ${(f.t - f.growAt).toFixed(2)} s into the growth (depth ${f.depth}) — marks before it: ${near || "none"}`);
  }
  await b.close();
}
