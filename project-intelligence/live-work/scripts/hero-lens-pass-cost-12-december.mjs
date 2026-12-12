// THE LENS PASS's FRAME COST (12 December 2026, session 2; D-101; `components/hero/hero-lens.ts`;
// `live-work/structural-note-hero-lens-effects-11-december.md` step 1: MEASURE FIRST, nothing adopted).
// REAL TIME, a FRESH headless Chrome per run at Carl's window (1920 x 945, DPR 1), the flowing opening from HOME with the
// edit playing (no remembered pose), the story from load to the rain's 8th second. Modes: `direct` (the bench as built:
// straight to the screen) and `pass` (`?lens=pass`: one scene pass through three's RenderPipeline, no effect). Runs are
// INTERLEAVED (direct, pass, direct, ...) so a drift in the machine falls on both.
// rAF intervals in windows by the scene's own clocks:
//   FIRST   the loop's first 30 frames (first-use builds)
//   OPENING the opening, from its 0.5 s until the story starts (the text, the lights, shot 1's move)
//   BLOBS   the story from the liquid's touchdown to the arrival's end (the blobs' dance)
//   STEAM   rain -0.3 → 3.3 s (the first landings, the steam's burst)
//   RAIN    rain 5 → 8 s
// ⚠ NOT WATCHED: Carl's own Chrome (headless on this PC, the same GPU: his hero tab must be idle); the load before the
// loop; phases 3–5 (the cloth, the marble); the picture (a separate still comparison). rAF intervals are quantised to the
// display's 16.7 ms: a median says which step a frame sits on; the MEAN and the share over 34 ms move with smaller costs.
// argv: runs per mode (default 3).
import { chromium } from "playwright";

const RUNS = Number(process.argv[2] ?? 3);
const stats = (a) => {
  const s = [...a].sort((x, y) => x - y);
  if (!s.length) return { n: 0 };
  const mean = s.reduce((x, y) => x + y, 0) / s.length;
  return { n: s.length, mean: +mean.toFixed(1), median: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), worst: +s.at(-1).toFixed(1), over34: s.filter((d) => d > 34).length };
};
const order = [];
for (let i = 0; i < RUNS; i++) order.push("direct", "pass");
for (const [i, mode] of order.entries()) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
  await p.goto(`http://localhost:3000/proto/hero${mode === "pass" ? "?lens=pass" : ""}`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero, null, { timeout: 240000 });
  const r = await p.evaluate(() => new Promise((res) => {
    const { hero } = window.__heroBench;
    const dts = { first: [], opening: [], blobs: [], steam: [], rain: [] };
    let last = 0, frames = 0;
    const t0 = performance.now();
    const step = (now) => {
      const d = hero.direction;
      const rainT = hero.rainInfo ? hero.rainInfo.t - hero.rainInfo.leadS : -Infinity;
      // count only once the bench's loop runs (`hero:FirstCompileDone`, `hero-bench.tsx`: the loop starts after it)
      if (performance.getEntriesByName("hero:FirstCompileDone").length) {
        if (last) {
          const dt = now - last;
          if (frames < 30) dts.first.push(dt);
          if (!d.storyStarted && d.openingT >= 0.5) dts.opening.push(dt);
          if (d.storyStarted && d.storyT >= d.touchdownS && d.storyT < d.arrivalEndS) dts.blobs.push(dt);
          if (rainT >= -0.3 && rainT < 3.3) dts.steam.push(dt);
          if (rainT >= 5 && rainT < 8) dts.rain.push(dt);
        }
        frames++;
        last = now;
      }
      if (rainT >= 8 || now - t0 > 180000) res({ dts, lens: document.querySelector("[data-hero-bench]")?.dataset.heroLens ?? "none", backend: window.__heroBench.backend, rainReached: rainT });
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  const out = Object.fromEntries(Object.entries(r.dts).map(([k, a]) => [k, stats(a)]));
  console.log(JSON.stringify({ run: i + 1, mode, lens: r.lens, backend: r.backend, rainReached: +r.rainReached.toFixed(1), ...out, errors: errors.length, firstErrors: errors.slice(0, 3) }));
  await b.close();
}
