// THE FLY-THROUGH's PRICE, AS BUILT (15 December 2026; D-101). REAL TIME, the edit playing from a fresh headless load; the
// FRAME interval from requestAnimationFrame's own clock (not draw calls: the 15 December correction). Segments by the
// story's clock: the 1 s before the window, the window's first half (the scissor's box growing), its second half (the
// whole frame), and the first 0.5 s after the cut. Mode by query: `` the fly-through on; `?fly=off` the control.
// NOT WATCHED: GPU time alone (the interval is GPU + CPU + wait); Carl's Chrome; production. argv: query, runs, seconds.
import { chromium } from "playwright";
const [QUERY = "", RUNS = "2", SECONDS = "1.0"] = process.argv.slice(2);
const L = Number(SECONDS);
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto(`http://localhost:3000/proto/hero${QUERY}`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.renderer && window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
  await p.evaluate(() => {
    const { hero } = window.__heroBench;
    const frames = (window.__frames = []);
    let last = 0;
    const loop = (t) => {
      const d = hero.direction;
      const cut = d.arrivalEndS + hero.circleInfo.landAt + 2.6;
      frames.push({ at: t, gap: last ? t - last : NaN, toCut: d.storyStarted && Number.isFinite(cut) ? d.storyT - cut : NaN, u: window.__heroBench.fly?.u ?? -1 });
      last = t;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  await p.waitForFunction(() => window.__frames.some((f) => f.toCut > 0.7), null, { timeout: 300000, polling: 250 });
  const { frames, fly, info } = await p.evaluate(() => ({ frames: window.__frames, fly: window.__heroBench.post?.flyInfo, info: window.__heroBench.post?.info }));
  await b.close();
  const seg = (a, z) => frames.filter((f) => f.toCut >= a && f.toCut < z && Number.isFinite(f.gap)).map((f) => f.gap);
  const line = (name, g) => `  ${name.padEnd(30)} mean ${f1(mean(g))} ms  median ${f1(q(g, 0.5))}  p95 ${f1(q(g, 0.95))}  worst ${f1(Math.max(...g))}  → ${f1(1000 / mean(g))} fps  (${g.length} frames)`;
  console.log(`\n===== ${QUERY || "(fly-through on)"} — RUN ${run} (headless Chrome, 1920 x 945, DPR 1; errors ${errs.length}; fly frames ${fly?.frames ?? "—"}; post dead ${info?.dead ?? "no"})`);
  console.log(line("1 s before the window", seg(-L - 1, -L)));
  console.log(line("the window, first half", seg(-L, -L / 2)));
  console.log(line("the window, second half", seg(-L / 2, 0)));
  console.log(line("0.5 s after the cut", seg(0, 0.5)));
  if (errs.length) console.log("  errors:", errs.slice(0, 3));
}
console.log("\n⚠ NOT WATCHED: GPU time alone; Carl's Chrome; production.");
