// SHOT 6's GPU COST BY LAYER (17 December 2026; D-101, D-108). Carl: "yes, proceed" (to finding why shot 6 reads ~25 ms a
// frame, 30 fps, against 17.4 ms on 14 December; `live-work/hero-reflection-price-17-december.md`: not the reflections).
// A COPY of hero-layer-gpu-14-december.mjs (its method and caveats, below) at shot 6's times, with shot 7 and HOME for
// comparison, and EACH SHADOW-CASTING LIGHT's shadow switched off in turn (not only the logo's cast).
// EACH LAYER's GPU COST AT THE JUMP AND IN THE RAIN CLOSE-UP (14 December 2026; D-101). Carl's list, item 2: *"Measure
// the GPU cost of each layer in the rain close-up"*; then *"yes"* to covering the jump (STORY ~2.5–5) as well.
// METHOD (the stall route: the scene FROZEN, frames drawn by hand): at each STORY time the bench's loop is stopped (its
// callback kept), the camera left where the director put it. The SAME frame is drawn `REPS` times: `renderer.render(scene,
// camera)`, then `device.queue.onSubmittedWorkDone()`; per draw the CPU of the call and the TOTAL to the GPU's done; GPU ≈
// total − CPU (three submits at the render's end). The median of `REPS` after `WARM` draws. Then EACH visible drawable
// (meshes, points, lines; groups with a name), one at a time, hidden → the frame again: its SAVING is its cost. Also
// `hero.compute` (the rain's, the cloth's, the steam's and the heat's GPU steps) on its own, and the logo's shadow cast.
// The loop is then restored and the story runs on to the next time.
// ⚠ INTERACTIONS: hiding one layer can change another's cost (overdraw, depth: a layer in front hides work behind it), so
// the savings need not add up to the total; this GPU draws later objects differently after a large draw
// (`reference_stall_diagnosis_route`). ⚠ NOT WATCHED: Carl's Chrome (headless here, or 'headed'); production (dev);
// the browser's own compositing of the canvas; per-draw GPU timing (no timestamp queries: the Inspector, item 3).
// argv: runs (1), headed|headless.
import { chromium } from "playwright";
const RUNS = Number(process.argv[2] ?? 1);
const HEADED = process.argv[3] === "headed";
const AT = [
  ["shot 6: the plinth rising", 43.0],
  ["shot 6: the gold", 45.0],
  ["shot 6: late", 47.0],
  ["shot 7: the high view (comparison)", 53.0],
  ["HOME (comparison)", 58.0],
];
const REPS = 15, WARM = 4;
for (let run = 1; run <= RUNS; run++) {
  const b = await chromium.launch({ channel: "chrome", headless: !HEADED, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
  console.log(`\n===== RUN ${run} (${HEADED ? "headed" : "headless"}, 1920 x 945, dev) — the scene frozen at each STORY time; ms = median of ${REPS} draws`);
  for (const [label, t] of AT) {
    await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
    const r = await p.evaluate(async ({ REPS, WARM }) => {
      const { renderer, scene, camera, hero } = window.__heroBench;
      const device = renderer.backend.device;
      const anim = renderer._animation;
      const loop = anim._animationLoop;
      await renderer.setAnimationLoop(null);
      const storyAt = hero.direction.storyT;
      const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
      const frame = async () => {
        const cpu = [], tot = [];
        for (let i = 0; i < WARM + REPS; i++) {
          const t0 = performance.now();
          renderer.render(scene, camera);
          const t1 = performance.now();
          await device.queue.onSubmittedWorkDone();
          const t2 = performance.now();
          if (i >= WARM) { cpu.push(t1 - t0); tot.push(t2 - t0); }
        }
        return { cpu: med(cpu), tot: med(tot), gpu: med(tot.map((v, i) => v - cpu[i])) };
      };
      const base = await frame();
      // the compute steps alone
      const comp = [];
      for (let i = 0; i < WARM + REPS; i++) {
        const t0 = performance.now();
        hero.compute(renderer);
        await device.queue.onSubmittedWorkDone();
        if (i >= WARM) comp.push(performance.now() - t0);
      }
      // the candidates: visible drawables (and named groups), not lights, not the scene; each with its path
      const cands = [];
      const path = (o) => { const n = []; for (let x = o; x && x !== scene; x = x.parent) n.unshift(x.name || `${x.type}/${x.material?.name || x.material?.type || ""}`); return n.join(" › "); };
      scene.traverse((o) => {
        if (o === scene || o.isLight || o.isCamera) return;
        let vis = true;
        for (let x = o; x; x = x.parent) if (!x.visible) { vis = false; break; }
        if (!vis) return;
        const drawable = o.isMesh || o.isPoints || o.isLine || o.isSprite;
        const namedGroup = !drawable && o.children.length && o.name;
        if (drawable || namedGroup) cands.push(o);
      });
      const rows = [];
      for (const o of cands) {
        o.visible = false;
        const f = await frame();
        o.visible = true;
        rows.push({ what: path(o), group: !!(!o.isMesh && !o.isPoints && !o.isLine && !o.isSprite), saves: base.tot - f.tot, gpuSaves: base.gpu - f.gpu });
      }
      // the logo's shadow cast (the spotlight's pass)
      let shadow = null;
      const logo = hero.logo;
      if (logo?.castShadow) {
        logo.castShadow = false;
        const f = await frame();
        logo.castShadow = true;
        shadow = base.tot - f.tot;
      }
      // each shadow-casting light's shadow off in turn
      const lightShadows = [];
      const lights = [];
      scene.traverse((o) => { if (o.isLight && o.castShadow) lights.push(o); });
      for (const l of lights) {
        l.castShadow = false;
        const f = await frame();
        l.castShadow = true;
        lightShadows.push({ what: path(l), saves: base.tot - f.tot, map: l.shadow?.mapSize ? `${l.shadow.mapSize.x}x${l.shadow.mapSize.y}` : "?" });
      }
      // everything hidden: the floor of a frame (clear, output transform, canvas)
      const top = scene.children.filter((c) => c.visible && !c.isLight);
      top.forEach((c) => (c.visible = false));
      const empty = await frame();
      top.forEach((c) => (c.visible = true));
      await renderer.setAnimationLoop(loop);
      return { storyAt, base, compute: med(comp), rows, shadow, empty, lightShadows };
    }, { REPS, WARM });
    const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
    console.log(`\n  ${label} — frozen at STORY ${r.storyAt.toFixed(2)}`);
    console.log(`    THE FRAME: ${f1(r.base.tot)} ms render → GPU done (CPU ${f1(r.base.cpu)}, GPU ≈ ${f1(r.base.gpu)}); hero.compute alone ${f1(r.compute)} ms; an EMPTY scene ${f1(r.empty.tot)} ms; the logo's shadow cast ${f1(r.shadow)} ms`);
    for (const s of r.lightShadows) console.log(`    shadow of ${s.what} (${s.map}): saves ${f1(s.saves)} ms`);
    const shown = r.rows.filter((x) => x.saves >= 0.4).sort((a, b) => b.saves - a.saves);
    for (const x of shown) console.log(`    ${f1(x.saves).padStart(6)} ms  ${x.group ? "[group] " : ""}${x.what}`);
    console.log(`    (${r.rows.length - shown.length} more layers each save < 0.4 ms)`);
  }
  await b.close();
  if (errs.length) console.log("  page errors:", errs.slice(0, 3));
}
console.log("\n⚠ A layer's 'saves' is the frame's time with it hidden subtracted from the whole: interactions mean they need not add up. NOT WATCHED: Carl's Chrome; production; per-draw GPU timing (no timestamp queries).");
