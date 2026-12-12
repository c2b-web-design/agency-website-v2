// DEPTH OF FIELD ON THE CLOSE-UP — COST AND A LOOK (12 December 2026, session 2; D-101; `hero-lens.ts` step 2; Carl: "that
// shot"). REAL TIME, a fresh headless Chrome per run at Carl's window (1920 x 945), `?lens=pass`, HOME with the edit playing.
// Modes: `dof` (as built: on from the cut into the solidifying close-up to the cut to the drying wide) and `nodof` (the bench's
// "on in the close-up" switch off: the lens without the effect). rAF intervals over the SAME story window by the scene's own
// clocks: CUT (the cut's first 10 frames: a first-use stall?), SHOT (the rest of the close-up). `look` mode instead takes
// three screenshots in the shot (0.6 s after the cut, at the landing, in the rain) — not timed (a screenshot slows frames).
// NOT WATCHED: Carl's own Chrome (headless on this PC); other shots; the steam's own first-use stall inside the shot (the
// rain's first landing falls inside it, in BOTH modes). argv: dof|nodof|look, runs, out dir (look).
import { chromium } from "playwright";
const [MODE = "dof", RUNS = "1", OUT = "."] = process.argv.slice(2);
const stats = (a) => {
  const s = [...a].sort((x, y) => x - y);
  if (!s.length) return { n: 0 };
  const mean = s.reduce((x, y) => x + y, 0) / s.length;
  return { n: s.length, mean: +mean.toFixed(1), median: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), worst: +s.at(-1).toFixed(1), over34: s.filter((d) => d > 34).length };
};
for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
  await p.goto("http://localhost:3000/proto/hero?lens=pass", { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.lensDof, null, { timeout: 240000, polling: 5 });
  if (MODE === "nodof") await p.evaluate(() => { window.__heroBench.lensDof.edit = false; });
  // `ab`: ONE moment (argv 4: 1 after the cut, 2 landed, 3 rain), the loop stopped there with the shot's camera in place,
  // drawn through the lens with depth of field ON then OFF (the same frozen state): what the effect alone does
  if (MODE === "ab") {
    await p.addStyleTag({ content: ".lil-gui, nextjs-portal, #hero-flow-2d { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
    const conds = { 1: "d.storyT >= d.mergeS - 0.8 + 0.6", 2: "d.storyT >= d.landS + 0.3", 3: "h.rainInfo && h.rainInfo.t - h.rainInfo.leadS >= 3" };
    const k = process.argv[5] ?? "3";
    await p.waitForFunction((cond) => { const h = window.__heroBench.hero, d = h.direction; return new Function("h", "d", `return ${cond};`)(h, d); }, conds[k], { timeout: 240000, polling: "raf" });
    for (const on of [true, false]) {
      const f = await p.evaluate(async (on) => {
        const { renderer, lens } = window.__heroBench;
        renderer.setAnimationLoop(null);
        lens.focus.on = on;
        lens.render();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { ...lens.focus };
      }, on);
      await p.screenshot({ path: `${OUT}/ab${k}-${on ? "dof" : "plain"}.png` });
      console.log(`ab${k}`, JSON.stringify(f));
    }
    await b.close();
    continue;
  }
  if (MODE === "look") {
    await p.addStyleTag({ content: ".lil-gui, nextjs-portal, #hero-flow-2d { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
    const at = [["1-after-cut", "d.storyT >= d.mergeS - 0.8 + 0.6"], ["2-landed", "d.storyT >= d.landS + 0.3"], ["3-rain", "h.rainInfo && h.rainInfo.t - h.rainInfo.leadS >= 3"]];
    for (const [name, cond] of at) {
      await p.waitForFunction((cond) => { const h = window.__heroBench.hero, d = h.direction; return new Function("h", "d", `return ${cond};`)(h, d); }, cond, { timeout: 240000, polling: "raf" });
      await p.screenshot({ path: `${OUT}/dof-${name}.png` });
      console.log(name, JSON.stringify(await p.evaluate(() => ({ focus: window.__heroBench.lens.focus, storyT: window.__heroBench.hero.direction.storyT }))));
    }
    await b.close();
    continue;
  }
  const r = await p.evaluate(() => new Promise((res) => {
    const { hero, lens } = window.__heroBench;
    const dts = { cut: [], shot: [] };
    let last = 0, inShot = 0, wasOn = false, onFrames = 0;
    const step = (now) => {
      const d = hero.direction;
      const cutAt = d.mergeS - 0.8;
      const inside = d.storyStarted && d.storyT >= cutAt && !(d.storyT >= d.clothInS); // clothInS NaN until planned
      if (lens.focus.on) onFrames++;
      if (last && inside) (inShot++ < 10 ? dts.cut : dts.shot).push(now - last);
      wasOn = wasOn || inside;
      last = now;
      if (wasOn && !inside && d.storyT >= d.clothInS) res({ dts, onFrames });
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  console.log(JSON.stringify({ mode: MODE, run, onFrames: r.onFrames, cut: stats(r.dts.cut), cutAll: r.dts.cut.map((x) => Math.round(x)), shot: stats(r.dts.shot), errors: errors.length, firstErrors: errors.slice(0, 3) }));
  await b.close();
}
