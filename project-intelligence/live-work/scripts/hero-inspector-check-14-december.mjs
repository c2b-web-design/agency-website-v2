// THE INSPECTOR ON THE BENCH (14 December 2026; D-101; item 3): `/proto/hero?inspector=1` — the panel in the page, GPU
// timestamp queries available, and per-pass CPU / GPU times arriving (the Inspector's own frames: each `render` and
// `compute` call), read at STORY ~3.6 (the jump) and ~29.5 (the rain close-up); a screenshot of each to argv[2]. Then the
// bench WITHOUT the flag: no Inspector. ⚠ NOT WATCHED: Carl's Chrome; production; the timestamp queries' own cost.
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
for (const flag of [true, false]) {
  const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto(`http://localhost:3000/proto/hero${flag ? "?inspector=1" : ""}`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction?.storyStarted, null, { timeout: 240000, polling: 100 });
  if (!flag) {
    const r = await p.evaluate(() => ({ attr: document.querySelector("[data-hero-inspector]")?.dataset.heroInspector ?? null, panel: !!document.querySelector(".three-inspector"), track: window.__heroBench.renderer.backend.trackTimestamp }));
    console.log(`WITHOUT the flag: data-hero-inspector ${r.attr}, panel ${r.panel}, trackTimestamp ${r.track}; page errors ${errs.length}`);
    await p.close();
    continue;
  }
  for (const t of [3.6, 29.5]) {
    await p.waitForFunction((s) => window.__heroBench.hero.direction.storyT >= s, t, { timeout: 240000, polling: 20 });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const { renderer } = window.__heroBench;
      const ins = renderer.inspector;
      const frames = ins.frames ?? [];
      // the last frames whose GPU times are resolved
      const done = frames.filter((f) => [...(f.renders ?? []), ...(f.computes ?? [])].some((s) => s.gpu > 0)).slice(-10);
      const by = new Map();
      for (const f of done) for (const s of [...(f.computes ?? []).map((x) => ["compute", x]), ...(f.renders ?? []).map((x) => ["render", x])]) {
        const k = `${s[0]} ${s[1].name || s[1].cid}`;
        const a = by.get(k) ?? { cpu: [], gpu: [] };
        a.cpu.push(s[1].cpu ?? 0); a.gpu.push(s[1].gpu ?? 0);
        by.set(k, a);
      }
      const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
      return {
        feature: renderer.hasFeature("timestamp-query"), track: renderer.backend.trackTimestamp, panel: !!document.querySelector(".three-inspector"),
        frames: frames.length, resolved: done.length, story: window.__heroBench.hero.direction.storyT,
        rows: [...by].map(([k, v]) => [k, med(v.cpu), med(v.gpu), v.gpu.length]).sort((x, y) => y[2] - x[2]),
      };
    });
    await p.screenshot({ path: `${OUT}/inspector-story-${t}.png` });
    console.log(`\nWITH ?inspector=1 at STORY ${r.story.toFixed(2)}: timestamp-query ${r.feature}, trackTimestamp ${r.track}, panel ${r.panel}; frames held ${r.frames}, with GPU times ${r.resolved}`);
    for (const [k, c, g, n] of r.rows.slice(0, 14)) console.log(`   GPU ${g.toFixed(2).padStart(6)} ms   CPU ${c.toFixed(2).padStart(5)} ms   ${k}  (${n} frames)`);
  }
  console.log(`   page errors ${errs.length}${errs.length ? " " + errs.slice(0, 2) : ""}`);
  await p.close();
}
await b.close();
