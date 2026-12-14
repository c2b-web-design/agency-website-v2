// THE AFTERIMAGE's PRICE (14 December 2026, session 3; D-101, D-108; the structural note: "priced with the Inspector before
// Carl judges"). The method of `hero-post-cost-14-december.mjs` (three's Inspector, GPU timestamp queries, headless, 1920 x 945,
// DPR 1, dev, the edit playing live) on `/proto/hero?inspector=1`, four windows read from the scene's own story clock: hold 1
// BEFORE its burst (plain: the control), BURST 1 ON, the arc BEFORE burst 2 (plain: the control), BURST 2 ON. Per window: the
// GPU a frame (all passes) and every pass by name (median ms); the afterimage's own passes are "hero post: …".
// ⚠ NOT WATCHED: production; Carl's Chrome (reads lower); the timestamp queries' own cost; the decays (the trails after a
// burst, same passes). argv: [runs].
import { chromium } from "playwright";
const RUNS = Number(process.argv[2] ?? 2);
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const f2 = (v) => (Number.isFinite(v) ? v.toFixed(2) : "—");
for (let run = 1; run <= RUNS; run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__raf = []; const tick = (t) => { window.__raf.push(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto(`http://localhost:3000/proto/hero?inspector=1`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.inspector?.frames, null, { timeout: 240000, polling: 5 });
  console.log(`\n===== RUN ${run} — headless, 1920 x 945, dev, ?inspector=1`);
  const story = async () => p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyStarted ? d.storyT : -1; });
  const windows = [
    ["hold 1, before burst 1 (control: plain)", story, 9.75, 10.2],
    ["BURST 1 on (hold 1)", story, 10.32, 11.12],
    ["the arc, before burst 2 (control: plain)", story, 13.4, 14.7],
    ["BURST 2 on (the arc)", story, 14.9, 15.85],
  ];

  for (const [label, clock, a, z] of windows) {
    while ((await clock()) < a) await p.waitForTimeout(30);
    const start = await p.evaluate(() => ({ id: window.__heroBench.renderer.inspector.frames.at(-1)?.frameId ?? -1, t: performance.now(), post: window.__heroBench.post?.info ?? null }));
    while ((await clock()) < z) await p.waitForTimeout(30);
    const end = await p.evaluate(() => ({ id: window.__heroBench.renderer.inspector.frames.at(-1)?.frameId ?? -1, t: performance.now(), post: window.__heroBench.post?.info ?? null }));
    await p.waitForTimeout(600); // the timestamps resolve a few frames late
    const r = await p.evaluate(({ start, end }) => {
      const frames = window.__heroBench.renderer.inspector.frames.filter((f) => f.frameId > start.id && f.frameId <= end.id);
      const totals = [];
      const byName = {};
      for (const f of frames) {
        const all = [...(f.renders ?? []), ...(f.computes ?? [])];
        if (!all.some((s) => s.gpu > 0)) continue;
        totals.push(all.reduce((x, s) => x + (s.gpu || 0), 0));
        const seen = {};
        for (const s of all) seen[s.name] = (seen[s.name] ?? 0) + (s.gpu || 0);
        for (const [n, v] of Object.entries(seen)) (byName[n] ??= []).push(v);
      }
      const raf = window.__raf.filter((t) => t >= start.t && t <= end.t);
      const gaps = raf.slice(1).map((t, i) => t - raf[i]);
      return { totals, byName, gaps, frames: frames.length };
    }, { start, end });
    const postFrames = start.post && end.post ? end.post.frames - start.post.frames : 0;
    console.log(`  ${label.padEnd(44)} GPU a frame ${f2(q(r.totals, 0.5))} ms (p90 ${f2(q(r.totals, 0.9))}) | frame ${f2(q(r.gaps, 0.5))} ms → ${f2(1000 / q(r.gaps, 0.5))} fps | ${r.totals.length} timed of ${r.frames}; through the foundation: ${postFrames}`);
    const names = Object.entries(r.byName).map(([n, v]) => [n, q(v, 0.5), v.length]).sort((x, y) => y[1] - x[1]);
    for (const [n, m, c] of names) console.log(`      ${String(n).padEnd(36)} ${f2(m)} ms (in ${c} frames)`);
  }
  console.log("  post:", JSON.stringify(await p.evaluate(() => window.__heroBench.post?.info ?? null)));
  await b.close();
  if (errs.length) console.log("  page errors:", errs.slice(0, 2));
}
console.log("\n⚠ Headless on this PC; Carl's Chrome reads lower. NOT WATCHED: production; the timestamp queries' own cost; the decays.");
