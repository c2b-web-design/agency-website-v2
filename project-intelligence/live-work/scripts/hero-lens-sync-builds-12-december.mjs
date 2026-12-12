// THE LENS's FIRST-USE STALL, DIAGNOSED (12 December 2026, session 2; D-101; `components/hero/hero-lens.ts`). Which render
// pipelines does three r185 build SYNCHRONOUSLY at a draw (`backend.createRenderPipeline` with no `promises` — the GPU
// process waits on it) once the bench's loop runs, straight (`direct`) vs through the lens (`pass`)? Logged with the object,
// the material and the key parts that depend on the target (sample count, colour space, colour format, depth format), from
// the loop's start to the rain's 8th second, HOME with the edit playing. Async builds (the warm-up's `compileAsync`) are
// counted, not listed.
// ⚠ NOT WATCHED: compute pipelines; program (shader module) builds on their own; phases 3–5. argv: direct|pass.
import { chromium } from "playwright";
const MODE = process.argv[2] ?? "pass";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto(`http://localhost:3000/proto/hero${MODE === "pass" ? "?lens=pass" : ""}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.renderer, null, { timeout: 240000, polling: 5 });
const r = await p.evaluate(() => new Promise((res) => {
  const { renderer, hero } = window.__heroBench;
  const backend = renderer.backend;
  const u = backend.utils;
  const orig = backend.createRenderPipeline.bind(backend);
  const sync = [];
  let asyncN = 0;
  backend.createRenderPipeline = (ro, promises) => {
    if (promises) asyncN++;
    else {
      const looping = performance.getEntriesByName("hero:FirstCompileDone").length > 0;
      const c = ro.context;
      const d = hero.direction;
      sync.push({
        looping,
        story: +d.storyT.toFixed(2),
        opening: d.openingT,
        object: ro.object?.name || ro.object?.type,
        material: ro.material?.name || ro.material?.type,
        key: [u.getSampleCountRenderContext(c), u.getCurrentColorSpace(c), u.getCurrentColorFormat(c), u.getCurrentDepthStencilFormat(c)].join(" "),
      });
    }
    return orig(ro, promises);
  };
  const t0 = performance.now();
  const step = () => {
    const rainT = hero.rainInfo ? hero.rainInfo.t - hero.rainInfo.leadS : -Infinity;
    if (rainT >= 8 || performance.now() - t0 > 180000) res({ sync, asyncN, rainT });
    else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}));
const looping = r.sync.filter((s) => s.looping);
console.log(JSON.stringify({ mode: MODE, asyncBuilds: r.asyncN, syncBeforeLoop: r.sync.length - looping.length, syncInLoop: looping.length, rainReached: r.rainT }));
for (const s of looping) console.log(JSON.stringify(s));
const keys = {};
for (const s of r.sync) keys[s.key] = (keys[s.key] ?? 0) + 1;
console.log("keys (all sync builds):", JSON.stringify(keys));
await b.close();
