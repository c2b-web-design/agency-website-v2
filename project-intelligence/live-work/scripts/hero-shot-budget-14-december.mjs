// THE BASELINE: EACH SHOT's FRAME COST BEFORE POST-PROCESSING (14 December 2026; D-101, D-108). Carl: *"we will take your
// order"* (the baseline → the shared foundation's structural note → shot 1's framework lines → the text's glow). Every
// post-processing item is priced against this. `/proto/hero?inspector=1` (three's Inspector: per-pass GPU time from
// timestamp queries), headless, 1920 x 945, DPR 1, dev, the edit playing from HOME. Per WINDOW: the Inspector's frames
// inside it — the GPU time of the whole frame (every pass), of the main scene pass, and of the compute steps (median and
// p90) — and the frame interval (rAF, median, as fps). argv: runs (1).
// ⚠ The windows after shot 3 are APPROXIMATE (the cuts' story times are taken from today's probes, not read from the edit).
// ⚠ NOT WATCHED: Carl's Chrome (his counter reads lower: ~30 in the close-up against 34 here); production; the timestamp
// queries' own cost (they are on for this run only).
import { chromium } from "playwright";
const RUNS = Number(process.argv[2] ?? 1);
const WINDOWS = [
  ["shot 1  the arc (the opening, before the story)", "open", 3.5, 7.0],
  ["shot 2  Cam 2: the leap and the landing", "story", 2.0, 4.2],
  ["shot 3  the blobs: the dance", "story", 6.0, 17.0],
  ["shot 4  the solidifying", "story", 19.0, 25.0],
  ["shot 4  the RAIN CLOSE-UP", "story", 26.5, 32.5],
  ["shot 5  the drying wide (approx.)", "story", 34.0, 40.0],
  ["shot 6  the plinth and the gold (approx.)", "story", 42.0, 48.0],
  ["shot 7  the high view (approx.)", "story", 52.0, 58.0],
];
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
for (let run = 1; run <= RUNS; run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__raf = []; const tick = (t) => { window.__raf.push(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero?inspector=1", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.inspector?.frames, null, { timeout: 240000, polling: 5 });
  console.log(`\n===== RUN ${run} — headless, 1920 x 945, dev, ?inspector=1`);
  const clock = (kind) => p.evaluate((kind) => { const d = window.__heroBench.hero.direction; return kind === "open" ? (d.storyStarted ? 1e9 : d.openingT) : d.storyStarted ? d.storyT : -1; }, kind);
  for (const [label, kind, a, z] of WINDOWS) {
    while ((await clock(kind)) < a) await p.waitForTimeout(30);
    const start = await p.evaluate(() => ({ id: window.__heroBench.renderer.inspector.frames.at(-1)?.frameId ?? -1, t: performance.now() }));
    while ((await clock(kind)) < z) await p.waitForTimeout(30);
    const end = await p.evaluate(() => ({ id: window.__heroBench.renderer.inspector.frames.at(-1)?.frameId ?? -1, t: performance.now() }));
    await p.waitForTimeout(600); // the timestamps resolve a few frames late
    const r = await p.evaluate(({ start, end }) => {
      const frames = window.__heroBench.renderer.inspector.frames.filter((f) => f.frameId > start.id && f.frameId <= end.id);
      const rows = [];
      for (const f of frames) {
        const renders = f.renders ?? [], computes = f.computes ?? [];
        const all = [...renders, ...computes];
        if (!all.some((s) => s.gpu > 0)) continue;
        const sum = (a) => a.reduce((x, s) => x + (s.gpu || 0), 0);
        const main = renders.filter((s) => s.name === "Scene").reduce((m, s) => Math.max(m, s.gpu || 0), 0);
        rows.push({ total: sum(all), main, compute: sum(computes) });
      }
      const raf = window.__raf.filter((t) => t >= start.t && t <= end.t);
      const gaps = raf.slice(1).map((t, i) => t - raf[i]);
      return { rows, gaps, frames: frames.length };
    }, { start, end });
    const tot = r.rows.map((x) => x.total), main = r.rows.map((x) => x.main), comp = r.rows.map((x) => x.compute);
    console.log(`  ${label.padEnd(48)} GPU a frame: total ${f1(q(tot, 0.5))} ms (p90 ${f1(q(tot, 0.9))}) · main pass ${f1(q(main, 0.5))} · compute ${f1(q(comp, 0.5))} | frame ${f1(q(r.gaps, 0.5))} ms median → ${f1(1000 / q(r.gaps, 0.5))} fps (${r.rows.length} timed of ${r.frames})`);
  }
  await b.close();
  if (errs.length) console.log("  page errors:", errs.slice(0, 2));
}
console.log("\n⚠ Headless on this PC; Carl's Chrome reads lower. The later shots' windows are approximate. NOT WATCHED: production; the timestamp queries' own cost.");
