// THE ARCHES' PRICE, ONE BAY (15 December 2026; D-101; D-108: each layer priced when adopted). REAL TIME, the edit playing
// from a fresh headless load; the FRAME interval from requestAnimationFrame's own clock. Mode `on` (the bay shown) or `off`
// (hidden from the first frame: `hero.arches.mesh.visible = false`). Per stretch of the story: mean interval and fps.
// NOT WATCHED: GPU time alone; Carl's Chrome; production; the full sweep (one bay only). argv: mode, runs.
import { chromium } from "playwright";
const [MODE = "on", RUNS = "2"] = process.argv.slice(2);
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const q = (a, f) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
const STRETCHES = [[0, 8, "shot 1 (0-8)"], [8, 18, "the dance (8-18)"], [18, 30, "close-ups, rain (18-30)"], [30, 40.3, "the drying (30-40.3)"], [40.3, 43, "the tease (40.3-43)"], [43, 48, "shot 6 (43-48)"]];
for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
  await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.arches, null, { timeout: 240000, polling: 5 });
  await p.evaluate((MODE) => {
    const { hero } = window.__heroBench;
    if (MODE === "off") hero.arches.mesh.visible = false;
    const frames = (window.__frames = []);
    let last = 0;
    const loop = (t) => { const d = hero.direction; frames.push({ gap: last ? t - last : NaN, story: d.storyStarted ? d.storyT : -1 }); last = t; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }, MODE);
  await p.waitForFunction(() => window.__frames.some((f) => f.story > 48), null, { timeout: 300000, polling: 500 });
  const frames = await p.evaluate(() => window.__frames);
  await b.close();
  console.log(`\n===== ARCHES ${MODE.toUpperCase()} — RUN ${run} (headless Chrome, 1920 x 945, DPR 1; errors ${errs.length})`);
  for (const [a, z, name] of STRETCHES) {
    const g = frames.filter((f) => f.story >= a && f.story < z && Number.isFinite(f.gap)).map((f) => f.gap);
    console.log(`  ${name.padEnd(26)} mean ${f1(mean(g))} ms  p95 ${f1(q(g, 0.95))}  → ${f1(1000 / mean(g))} fps  (${g.length} frames)`);
  }
}
console.log("\n⚠ NOT WATCHED: GPU time alone; Carl's Chrome; production; the full sweep.");
