// THE INTRO ON A COLD LOAD: WHERE THE TIME AND THE FRAMES GO (14 December 2026; D-101). Carl: *"On a cold load the intro
// to way to long to load and ececute the arc and the frame rate barely got above 20fps. Can you look into it?"*
// N FRESH browsers (a cold shader cache each), /proto/hero. Every animation frame from navigation is logged by an init
// script (wall time; once the bench exists: the opening clock, the camera position (the arc = the camera leaving HOME), the story clock, CPU ms of update+compute+render), with
// every `hero:*` performance mark. Prints per run: the marks, the arc's start / end and the story's start in wall time,
// and the frame rate in 1-second buckets from the first frame to 4 s into the story, plus the frames over 50 ms.
// ⚠ NOT WATCHED: Carl's Chrome (headless here, or headed with argv 'headed'); the GPU's own time; what is ON screen
// (the clocks say where the opening is, not what it looks like). argv: url (default dev /proto/hero), runs (3), headed|headless.
import { chromium } from "playwright";
const URL = process.argv[2] ?? "http://localhost:3000/proto/hero";
const N = Number(process.argv[3] ?? 3);
const HEADED = process.argv[4] === "headed";
const W = 1920, H = 945;
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
const f2 = (v) => (Number.isFinite(v) ? v.toFixed(2) : "—");
for (let run = 1; run <= N; run++) {
  const b = await chromium.launch({ channel: "chrome", headless: !HEADED, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    const log = (window.__introLog = []);
    const tick = (t) => {
      const h = window.__heroBench?.hero;
      let o = null;
      if (h) {
        try {
          const d = h.direction;
          const c = window.__heroBench.camera ?? h.camera;
          o = { ot: d.openingT, started: d.storyStarted, st: d.storyT, cam: c ? [c.position.x, c.position.y, c.position.z] : null, cpu: window.__cpu ?? 0 };
          window.__cpu = 0;
          // CPU ms of hero.update + renderer.render, wrapped once the bench exists
          if (!window.__wrapped && window.__heroBench.renderer) {
            window.__wrapped = true;
            for (const [obj, key] of [[h, "update"], [h, "compute"], [window.__heroBench.renderer, "render"]]) {
              const orig = obj[key].bind(obj);
              obj[key] = (...a) => { const s = performance.now(); const r = orig(...a); window.__cpu = (window.__cpu ?? 0) + performance.now() - s; return r; };
            }
          }
        } catch { o = null; }
      }
      log.push([t, o]);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  const t0 = Date.now();
  await p.goto(URL, { waitUntil: "load" });
  const loadS = (Date.now() - t0) / 1000;
  // until 4 s into the story
  await p.waitForFunction(() => { const d = window.__heroBench?.hero?.direction; return d && d.storyStarted && d.storyT > 8; }, null, { timeout: 240000, polling: 100 });
  const { log, marks, gpu } = await p.evaluate(async () => {
    let gpu = "none";
    try { const a = await navigator.gpu?.requestAdapter(); const i = a?.info; gpu = i ? `${i.vendor} ${i.architecture} ${i.description}`.trim() : "adapter: no info"; } catch { gpu = "error"; }
    return { log: window.__introLog, marks: performance.getEntriesByType("mark").filter((m) => m.name.startsWith("hero:")).map((m) => [m.name, m.startTime]), gpu };
  });
  await b.close();
  const withO = log.filter(([, o]) => o);
  const firstBench = withO[0]?.[0];
  const opening = withO.find(([, o]) => o.ot > 0)?.[0];
  // the arc: the camera leaving HOME (its first move over 0.5 units before the story), and stopping (no move over 0.05 for 0.5 s)
  const home = withO.find(([, o]) => o.cam)?.[1].cam;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const arcStart = withO.find(([, o]) => o.cam && !o.started && dist(o.cam, home) > 0.5)?.[0];
  let arcEnd = NaN;
  if (Number.isFinite(arcStart)) {
    const after = withO.filter(([t, o]) => t > arcStart && o.cam);
    for (let i = 1; i < after.length; i++) {
      const still = after.filter(([t]) => t >= after[i][0] && t < after[i][0] + 500);
      if (still.length > 3 && still.every(([, o]) => dist(o.cam, after[i][1].cam) < 0.05)) { arcEnd = after[i][0]; break; }
    }
  }
  const story = withO.find(([, o]) => o.started)?.[0];
  console.log(`\n===== RUN ${run} (${HEADED ? "headed" : "headless"}, ${W}x${H}, ${URL}) — GPU: ${gpu}; goto 'load' ${f2(loadS)} s; page errors ${errs.length}`);
  console.log(`  marks (s from navigation): ` + marks.map(([n, t]) => `${n.slice(5)} ${f2(t / 1000)}`).join(" · "));
  console.log(`  bench up ${f2(firstBench / 1000)} · opening clock running ${f2(opening / 1000)} · ARC (the camera leaving HOME → still) ${f2(arcStart / 1000)} → ${f2(arcEnd / 1000)} · STORY START ${f2(story / 1000)} s`);
  // 1-second buckets from the first frame with the bench to story + 4 s
  const end = log[log.length - 1][0];
  const startB = firstBench ?? log[0][0];
  const rows = [];
  for (let s = startB; s < end; s += 1000) {
    const fr = log.filter(([t]) => t >= s && t < s + 1000);
    const last = fr[fr.length - 1]?.[1];
    const inArc = s + 500 >= arcStart && s + 500 < arcEnd;
    const phase = !last ? "" : last.started ? `story ${f1(last.st)}` : `opening ${f1(last.ot)}${inArc ? " ARC" : ""}`;
    const cpu = fr.filter(([, o]) => o).map(([, o]) => o.cpu);
    rows.push(`${f1(s / 1000)}s ${fr.length}fps cpu${f1(cpu.reduce((x, y) => x + y, 0) / Math.max(1, cpu.length))} [${phase}]`);
  }
  console.log("  per second (fps, mean CPU ms a frame):\n    " + rows.join("\n    "));
  const long = [];
  for (let i = 1; i < log.length; i++) { const g = log[i][0] - log[i - 1][0]; if (g > 50 && log[i][0] >= startB) long.push(`${f2(log[i][0] / 1000)}s:${Math.round(g)}ms`); }
  console.log(`  frames over 50 ms after the bench is up (${long.length}): ${long.slice(0, 25).join(" ")}${long.length > 25 ? " …" : ""}`);
  if (errs.length) console.log("  errors:", errs.slice(0, 3));
}
console.log("\n⚠ NOT WATCHED: Carl's Chrome; GPU time; what is on screen. A headless browser's frame rate is not Carl's.");
