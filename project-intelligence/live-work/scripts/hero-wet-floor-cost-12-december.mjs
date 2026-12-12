// THE WET FLOOR's FRAME COST, FOR REFERENCE (12 December 2026; D-101; `hero-wet-floor.ts`). Carl: "commit and push and then
// measure for reference." REAL TIME, a FRESH headless Chrome per run at Carl's window (1920 x 945) from his close-up pose
// (read 12 December), the story played from its start; the reflection ON or OFF (`hero.wetFloor.on`, set before the rain).
// rAF intervals in four windows, seconds from the rain's first landing: FIRST (-0.3 → 0.6: the reflection's first frames —
// a hitch?), BURST (0.3 → 3.3: the steam), RAIN (5 → 8), CLOTH (12 → 20: phase 3 over the wet floor).
// argv: on|off, runs. ⚠ NOT WATCHED: Carl's own Chrome (headless on this PC, the same GPU — his tab should be idle); the
// load; any window outside these four. A median says how heavy a frame is; p95 and worst say whether it stutters.
import { chromium } from "playwright";

const [MODE = "on", RUNS = "2"] = process.argv.slice(2);
const POSE = { position: [380.5, -236, 611.8], target: [553.4, -226.4, 142], fov: 45 };
const WINDOWS = { first: [-0.3, 0.6], burst: [0.3, 3.3], rain: [5, 8], cloth: [12, 20] };
const END = 20;
const stats = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? { n: s.length, median: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), worst: +s.at(-1).toFixed(1), over34: s.filter((d) => d > 34).length } : { n: 0 };
};
for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify(p)), POSE);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.wetFloor, null, { timeout: 240000 });
  const r = await p.evaluate(({ MODE, WINDOWS, END }) => new Promise((res) => {
    const h = window.__heroBench.hero;
    h.wetFloor.on = MODE === "on";
    const dts = Object.fromEntries(Object.keys(WINDOWS).map((k) => [k, []]));
    let last = 0, drawnSeen = false;
    const step = (now) => {
      const t = h.rainInfo ? h.rainInfo.t - h.rainInfo.leadS : -Infinity;
      if (last) for (const [k, [a, z]] of Object.entries(WINDOWS)) if (t >= a && t < z) dts[k].push(now - last);
      if (h.wetFloorInfo?.drawn) drawnSeen = true;
      last = now;
      if (t >= END) res({ dts, drawnSeen, size: h.wetFloorInfo?.size, warm: h.loadInfo ?? null });
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { MODE, WINDOWS, END });
  const out = Object.fromEntries(Object.entries(r.dts).map(([k, a]) => [k, stats(a)]));
  console.log(JSON.stringify({ mode: MODE, run, ...out, drawnSeen: r.drawnSeen, size: r.size, errors: errors.length, firstErrors: errors.slice(0, 3) }));
  await b.close();
}
