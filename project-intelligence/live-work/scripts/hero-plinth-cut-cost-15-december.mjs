// WHAT DOES A TRANSITION COST AT THE PLINTH CUT? (15 December 2026; D-101). The fly-through through the gold logo, chosen
// for the PLINTH cut (shot 5's tease → shot 6; Carl 14 December s3). A transition draws BOTH angles every frame for its
// length; the plinth cut's neighbours are the heaviest shots and the cut was never priced (13 December priced cuts 1–3 only).
// The 13 December method (`hero-dissolve-cost-13-december.mjs`), placed at this cut: REAL TIME, the edit playing from a
// fresh headless load. The cut's time from the scene's own clock (the landing + `DRY_TEASE.cutAfterLandS` 2.6 s).
// MODE dual: from PRE_MS before the cut to POST_MS after it, every frame draws the scene TWICE —
//   before the cut: the live tease AND shot 6's start pose (`PLINTH_SHOT`, held still: the incoming angle);
//   after the cut:  the live shot 6 AND the tease's last pose (held still: the outgoing angle).
// MODE single: the same windows drawn once (the baseline). Reported: the frame interval in the 1 s before the window, the
// window's part before the cut, and after it.
// ⚠ NOT WATCHED: the matte and the blend pass (the logo's mask draw and one full-screen mix: small against a scene draw, not
// measured); either second angle MOVING (held at one pose; the tease and the truck are slow); post-processing (the plain path
// is what the hero draws here); the GPU's own time (the interval is GPU + CPU + wait); Carl's Chrome; production.
// argv: mode (dual|single), runs, pre ms, post ms.
import { chromium } from "playwright";
const [MODE = "dual", RUNS = "2", PRE = "2000", POST = "1000"] = process.argv.slice(2);
const PRE_MS = Number(PRE), POST_MS = Number(POST);
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
const K = 4.41087572266, FLOOR_Y = -437.5; // HERO_UNITS_PER_CM, FLOOR_Y
const PLINTH = { position: [281.6, 60.3, 207.6], target: [101.8, 52.2, -43.9], fov: 45 }; // PLINTH_SHOT
const CUT_AFTER_LAND = 2.6; // DRY_TEASE.cutAfterLandS

for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.renderer && window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
  await p.evaluate(({ MODE, PRE_MS, POST_MS, K, FLOOR_Y, PLINTH, CUT_AFTER_LAND }) => {
    const { hero, renderer, camera } = window.__heroBench;
    const orig = renderer.render.bind(renderer);
    const frames = (window.__frames = []);
    const marks = (window.__marks = {});
    let last = 0, prev = null, outgoing = null;
    const snap = () => ({ p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov });
    const put = (s) => { camera.position.copy(s.p); camera.quaternion.copy(s.q); camera.fov = s.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
    // shot 6's start pose, as the player sets it (`hero-bench.tsx`: cm × K, the floor offset, lookAt)
    const incoming = (() => {
      const s = snap();
      camera.position.set(PLINTH.position[0] * K, PLINTH.position[1] * K + FLOOR_Y, PLINTH.position[2] * K);
      camera.lookAt(PLINTH.target[0] * K, PLINTH.target[1] * K + FLOOR_Y, PLINTH.target[2] * K);
      camera.fov = PLINTH.fov;
      const r = snap();
      put(s);
      return r;
    })();
    // ⚠ CORRECTED (15 December 2026, the first runs): the wrapper sees EVERY renderer.render — the wet floor's mirrored draw is
    // nested inside the main one (`hero-wet-floor.ts`) — so those runs timed draw CALLS (median ~1 ms) and re-drew the inner
    // passes from the main camera's pose. Now: the FRAME interval from requestAnimationFrame's own clock; the second angle
    // only on the OUTERMOST draw of the main scene from the main camera (its own inner passes, the floor's mirror, come with it).
    let depth = 0;
    const rafLoop = (t) => { frames.push({ at: t, gap: last ? t - last : NaN, toCut: window.__toCut ?? NaN }); last = t; requestAnimationFrame(rafLoop); };
    requestAnimationFrame(rafLoop);
    renderer.render = (scene, cam) => {
      if (depth > 0 || cam !== camera || scene !== window.__heroBench.scene) { depth++; try { return orig(scene, cam); } finally { depth--; } }
      depth++;
      try {
      const now = performance.now();
      const d = hero.direction;
      const story = d.storyStarted ? d.storyT : -1;
      const cutS = d.arrivalEndS + hero.circleInfo.landAt + CUT_AFTER_LAND;
      const toCut = Number.isFinite(cutS) && story >= 0 ? story - cutS : NaN; // s; < 0 before the cut
      const cur = snap();
      const win = toCut >= -PRE_MS / 1000 && toCut < POST_MS / 1000;
      if (win && marks.start === undefined) marks.start = now;
      if (toCut >= 0 && marks.cut === undefined) { marks.cut = now; marks.story = +story.toFixed(2); outgoing = prev; }
      if (!win && marks.cut !== undefined && marks.end === undefined) marks.end = now;
      window.__toCut = toCut;
      if (MODE === "dual" && win) {
        put(toCut < 0 ? incoming : outgoing ?? cur);
        orig(scene, cam);
        put(cur);
      }
      orig(scene, cam);
      prev = cur;
      } finally { depth--; }
    };
  }, { MODE, PRE_MS, POST_MS, K, FLOOR_Y, PLINTH, CUT_AFTER_LAND });
  await p.waitForFunction(() => window.__marks.end !== undefined, null, { timeout: 300000, polling: 200 });
  const { frames, marks } = await p.evaluate(() => ({ frames: window.__frames, marks: window.__marks }));
  await b.close();
  const seg = (a, z) => frames.filter((f) => f.at >= a && f.at < z && Number.isFinite(f.gap)).map((f) => f.gap);
  const line = (name, g) => `  ${name.padEnd(22)} mean ${f1(mean(g))} ms  median ${f1(q(g, 0.5))}  p95 ${f1(q(g, 0.95))}  worst ${f1(Math.max(...g))}  → ${f1(1000 / mean(g))} fps  (${g.length} frames)`;
  console.log(`\n===== ${MODE.toUpperCase()} — RUN ${run} (headless Chrome, 1920 x 945, DPR 1, the edit playing; the cut at STORY ${marks.story}; errors ${errs.length})`);
  console.log(line("1 s before the window", seg(marks.start - 1000, marks.start)));
  console.log(line(`the ${PRE_MS} ms before the cut`, seg(marks.start, marks.cut)));
  console.log(line(`the ${POST_MS} ms after it`, seg(marks.cut, marks.end)));
  if (errs.length) console.log("  errors:", errs.slice(0, 3));
}
console.log("\n⚠ NOT WATCHED: the matte and the blend pass; either second angle moving (held); post-processing; GPU time alone; Carl's Chrome; production.");
