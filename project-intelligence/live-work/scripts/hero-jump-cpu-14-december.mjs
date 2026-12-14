// THE LOGO'S JUMP: WHERE THE CPU GOES (14 December 2026; D-101) — a copy of `hero-frame-budget-13-december.mjs` with its windows round the arrival. Carl: "Theres a drop when the logo junps". The original header follows.
// WHERE THE FRAME GOES (13 December 2026; D-101).
// close-up's frame time goes (~30 fps headless), first whether the blobs' marching-cubes field still runs after the blobs
// have merged into the logo. READ FROM THE CODE FIRST (`hero-scene.ts`): `live` = blobs on AND (the emission started OR the
// pool) — it never turns false again, so `updateCubes` (reset the 56³ field, the floor term, `object.update()` = polygonise)
// runs EVERY frame to the story's end. This measures whether that costs anything.
//
// REAL TIME, the edit playing (a fresh headless load plays it from HOME, as a visitor). Per frame (the page's own clocks):
// the frame interval, and the CPU ms of `hero.update`, `hero.compute` and `renderer.render` (wrapped), the story time,
// the liquid mesh's triangle count (the drawn range) and whether it is drawn. Per WINDOW: a CPU profile (CDP, sampled
// every 250 µs) started and stopped on the story clock, each function's INCLUSIVE time per frame — `updateCubes`,
// `addLocalFloor`, MarchingCubes' `update` / `polygonize` / `reset`.
//
// ⚠ NOT WATCHED: the GPU's own time (WebGPU has no timer here; the frame interval minus the CPU's busy time is the WAIT,
// which is GPU or vsync — not separated); Carl's Chrome (this is headless on this PC: the absolute numbers differ, the
// SHARES are the finding); a second story loop; production (the dev build: React's dev overhead is outside this loop).
// The profiler's own overhead inflates the windows it runs in (the frame intervals are compared within a window only).
// argv: runs (default 2).
import { chromium } from "playwright";
const RUNS = Number(process.argv[2] ?? 2);
const WINDOWS = [
  ["0  before the jump (shot 1 END held)", 0.5, 1.8],
  ["1  the jump (Cam 2, the leap)", 1.8, 3.2],
  ["2  the landing, the pool begins", 3.2, 4.8],
  ["3  the wobble, the cut back", 4.8, 6.4],
];
const FUNCS = ["updateCubes", "addLocalFloor", "addSquashedBall", "update", "polygonize", "reset", "stepHeat", "render", "compute", "setSource", "step"];
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");

for (let run = 1; run <= RUNS; run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.renderer && window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
  await p.evaluate(() => {
    const { hero, renderer, scene } = window.__heroBench;
    let liquid = null;
    scene.traverse((o) => { if (!liquid && o.isMesh && (o.geometry?.attributes?.position?.count ?? 0) >= 300000) liquid = o; });
    const log = (window.__frames = []);
    let fr = null, last = 0;
    const wrap = (obj, key, slot) => {
      const orig = obj[key].bind(obj);
      obj[key] = (...a) => {
        const t = performance.now();
        if (slot === "update") {
          if (fr) log.push(fr);
          fr = { at: t, gap: last ? t - last : NaN, update: 0, compute: 0, render: 0 };
          last = t;
        }
        const r = orig(...a);
        if (fr) fr[slot] += performance.now() - t;
        if (slot === "update" && fr) {
          const d = hero.direction;
          fr.story = d.storyStarted ? d.storyT : -1;
          fr.tris = liquid ? liquid.geometry.drawRange.count / 3 : -1;
          fr.drawn = liquid ? liquid.visible : null;
          fr.blobs = hero.blobs?.length ?? -1;
        }
        return r;
      };
    };
    wrap(hero, "update", "update");
    wrap(hero, "compute", "compute");
    wrap(renderer, "render", "render");
    window.__liquidFound = !!liquid;
  });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 250 });
  const story = () => p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyStarted ? d.storyT : -1; });
  const profiles = {};
  for (const [name, a, z] of WINDOWS) {
    while ((await story()) < a) await p.waitForTimeout(40);
    await cdp.send("Profiler.start");
    while ((await story()) < z) await p.waitForTimeout(40);
    const { profile } = await cdp.send("Profiler.stop");
    profiles[name] = profile;
  }
  const frames = await p.evaluate(() => window.__frames);
  const found = await p.evaluate(() => window.__liquidFound);
  await b.close();

  console.log(`\n===== RUN ${run} — headless Chrome, 1920 x 945, DPR 1, the edit playing; liquid mesh found: ${found}; page errors: ${errs.length}`);
  for (const [name, a, z] of WINDOWS) {
    const fs_ = frames.filter((f) => f.story >= a && f.story < z && Number.isFinite(f.gap));
    const gap = fs_.map((f) => f.gap), up = fs_.map((f) => f.update), co = fs_.map((f) => f.compute), re = fs_.map((f) => f.render);
    const busy = fs_.map((f) => f.update + f.compute + f.render);
    const tris = fs_.map((f) => f.tris);
    const drawn = fs_.filter((f) => f.drawn).length;
    // inclusive CPU time per function from the profile: a sample counts once for every distinct function on its stack
    const pr = profiles[name];
    const byId = new Map(pr.nodes.map((n) => [n.id, n]));
    const parent = new Map();
    for (const n of pr.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
    const incl = Object.fromEntries(FUNCS.map((f) => [f, 0]));
    let total = 0;
    for (let i = 0; i < pr.samples.length; i++) {
      const dt = (pr.timeDeltas[i + 1] ?? 0) / 1000;
      total += dt;
      const seen = new Set();
      for (let id = pr.samples[i]; id !== undefined; id = parent.get(id)) {
        // (MarchingCubes' methods are anonymous functions assigned to `this.update` etc.: V8 may name them
        // "MarchingCubes.update" — the last part is matched)
        const fn = byId.get(id).callFrame.functionName.split(".").pop();
        if (fn in incl && !seen.has(fn)) { seen.add(fn); incl[fn] += dt; }
      }
    }
    const nF = Math.max(1, fs_.length);
    console.log(`\n  ${name}  (STORY ${a}–${z}, ${fs_.length} frames)`);
    console.log(`    frame interval ms   median ${f1(q(gap, 0.5))}  mean ${f1(mean(gap))}  p95 ${f1(q(gap, 0.95))}  worst ${f1(Math.max(...gap))}   → ${f1(1000 / mean(gap))} fps`);
    console.log(`    CPU ms / frame      update ${f1(mean(up))}  compute ${f1(mean(co))}  render ${f1(mean(re))}  = busy ${f1(mean(busy))} (median ${f1(q(busy, 0.5))});  the rest of the interval (GPU / wait) ${f1(mean(gap) - mean(busy))}`);
    console.log(`    the liquid          triangles median ${q(tris, 0.5)} (min ${Math.min(...tris)}, max ${Math.max(...tris)}); drawn in ${drawn}/${fs_.length} frames; blobs in the read-out median ${q(fs_.map((f) => f.blobs), 0.5)}`);
    console.log(`    profile (inclusive, ms / frame; profiled ${f1(total)} ms over ${nF} frames): ` + FUNCS.map((f) => `${f} ${(incl[f] / nF).toFixed(2)}`).join("  "));
  }
  if (errs.length) console.log("  errors:", errs.slice(0, 3));
}
console.log("\n⚠ NOT WATCHED: the GPU's own time (the 'rest' is GPU or vsync, not separated); Carl's Chrome; production; the profiler's overhead inside its windows. 'update' (the profile) is EVERY function named update (MarchingCubes' and others): read it beside updateCubes.");
