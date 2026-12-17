// THE FLOOR's REFLECTIONS PRICED (17 December 2026; D-101, D-108; the handoff's item 2, the text's reflection discarded).
// `/proto/hero?inspector=1` (three's Inspector: per-pass GPU time, timestamp queries), headless, 1920 x 945, DPR 1, dev, the
// edit playing from a fresh load (hero-shot-budget-14-december.mjs's method). VARIANTS, each its own load:
//   base       — as built
//   reflOff    — the floor reflector stopped at STORY 41 (`hero.wetFloor.on = false`): the logo's SECOND DRAWING not made
//                (the marble then samples a stale picture: a cost probe only)
//   noArches   — `?probeRefl=noArches` (a TEMPORARY flag in hero-marble.ts): the floor shader built WITHOUT the traced
//                colonnade and plinth (the logo's reflection sampling kept)
//   none       — `?probeRefl=none`: the floor shader without any reflection (the reflector still renders)
// Per window: the GPU time of the whole frame (every pass + compute), the REFLECTOR's pass (a render into a target at most
// 0.3 of the canvas wide: the quarter picture), the main pass (the largest render to the screen size), median and p90; the
// frame interval (rAF). A control window BEFORE the marble's entrance (the variants should agree there).
// ⚠ NOT WATCHED: Carl's Chrome (his reads differ); production; the timestamp queries' own cost; the windows are story times
// from 14/16 December probes (approximate). argv: runs (1), variants (comma list; default all four).
import { chromium } from "playwright";
const RUNS = Number(process.argv[2] ?? 1);
const VARIANTS = (process.argv[3] ?? "base,reflOff,noArches,none").split(",");
const WINDOWS = [
  ["control: the drying wide (before the marble)", 34.0, 39.5],
  ["shot 6  the plinth and the gold", 42.0, 48.0],
  ["shot 7  the high view, the descent", 51.0, 56.0],
  ["HOME (held)", 57.0, 63.0],
];
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
for (let run = 1; run <= RUNS; run++) {
  for (const V of VARIANTS) {
    const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
    const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { window.__raf = []; const tick = (t) => { window.__raf.push(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
    p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text().slice(0, 150)); });
    const probe = V === "noArches" || V === "none" ? `&probeRefl=${V}` : "";
    await p.goto(`http://localhost:3000/proto/hero?inspector=1${probe}`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.inspector?.frames, null, { timeout: 240000, polling: 5 });
    console.log(`\n===== RUN ${run} — ${V} — headless, 1920 x 945, dev, ?inspector=1${probe}`);
    const story = () => p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyStarted ? d.storyT : -1; });
    if (V === "reflOff") {
      await p.waitForFunction(() => { const d = window.__heroBench.hero.direction; if (d.storyStarted && d.storyT >= 41) { window.__heroBench.hero.wetFloor.on = false; return true; } return false; }, null, { timeout: 300000, polling: 20 });
    }
    for (const [label, a, z] of WINDOWS) {
      while ((await story()) < a) await p.waitForTimeout(30);
      const start = await p.evaluate(() => ({ id: window.__heroBench.renderer.inspector.frames.at(-1)?.frameId ?? -1, t: performance.now() }));
      while ((await story()) < z) await p.waitForTimeout(30);
      const end = await p.evaluate(() => ({ id: window.__heroBench.renderer.inspector.frames.at(-1)?.frameId ?? -1, t: performance.now() }));
      await p.waitForTimeout(600); // the timestamps resolve a few frames late
      const r = await p.evaluate(({ start, end }) => {
        const cw = window.__heroBench.renderer.domElement.width;
        const frames = window.__heroBench.renderer.inspector.frames.filter((f) => f.frameId > start.id && f.frameId <= end.id);
        const rows = [];
        const sizes = new Set();
        for (const f of frames) {
          const renders = f.renders ?? [], computes = f.computes ?? [];
          const all = [...renders, ...computes];
          if (!all.some((s) => s.gpu > 0)) continue;
          const sum = (a) => a.reduce((x, s) => x + (s.gpu || 0), 0);
          let refl = 0, main = 0;
          for (const s of renders) {
            const rt = s.renderTarget;
            if (rt) sizes.add(`${s.name}@${rt.width}x${rt.height}`); else sizes.add(`${s.name}@canvas`);
            if (rt && rt.width <= cw * 0.3) refl += s.gpu || 0;
            else main = Math.max(main, s.gpu || 0);
          }
          rows.push({ total: sum(all), refl, main });
        }
        const raf = window.__raf.filter((t) => t >= start.t && t <= end.t);
        const gaps = raf.slice(1).map((t, i) => t - raf[i]);
        return { rows, gaps, frames: frames.length, sizes: [...sizes] };
      }, { start, end });
      const tot = r.rows.map((x) => x.total), refl = r.rows.map((x) => x.refl), main = r.rows.map((x) => x.main);
      console.log(`  ${label.padEnd(46)} GPU total ${f1(q(tot, 0.5))} ms (p90 ${f1(q(tot, 0.9))}) · reflector ${f1(q(refl, 0.5))} (p90 ${f1(q(refl, 0.9))}) · main ${f1(q(main, 0.5))} | frame ${f1(q(r.gaps, 0.5))} ms → ${f1(1000 / q(r.gaps, 0.5))} fps (${r.rows.length} timed of ${r.frames})`);
      console.log(`      passes seen: ${r.sizes.join(", ")}`);
    }
    await b.close();
    console.log(`  errors: ${errs.length}`, errs.slice(0, 2));
  }
}
console.log("\n⚠ Headless on this PC; Carl's Chrome reads differently. Windows approximate. NOT WATCHED: production; the timestamp queries' own cost.");
