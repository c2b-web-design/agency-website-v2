// THE CUT TO THE CLOSE-UP, FRAME BY FRAME (12 December 2026, session 2; D-101). Carl: "just before the cut to closer, as the
// blobs are coming together as one, there looks as if theres a stall there too." REAL TIME, a fresh headless Chrome per run
// (1920 x 945, HOME, the edit playing): every rAF interval from 2 s before the cut (`mergeS - SOLID_SHOT.cutBeforeMergeS`,
// 0.8) to 1 s after, with its story time. Modes: direct (no lens), lens (`?lens=pass`, depth of field switched off), dof
// (`?lens=pass`, as built). Prints frames over 25 ms. NOT WATCHED: Carl's Chrome; other moments. argv: mode, runs.
import { chromium } from "playwright";
const [MODE = "direct", RUNS = "1"] = process.argv.slice(2);
for (let run = 1; run <= Number(RUNS); run++) {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
  const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
  await p.goto(`http://localhost:3000/proto/hero${MODE === "direct" ? "" : "?lens=pass"}`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero, null, { timeout: 240000, polling: 5 });
  if (MODE === "lens") await p.evaluate(() => { window.__heroBench.lensDof.edit = false; });
  const r = await p.evaluate(() => new Promise((res) => {
    const { hero } = window.__heroBench;
    const out = [];
    let last = 0, n = 0;
    const step = (now) => {
      const d = hero.direction;
      const cut = d.mergeS - 0.8;
      const rel = d.storyT - cut;
      if (last && rel >= -2 && rel < 1) { n++; if (now - last > 25) out.push({ ms: Math.round(now - last), rel: +rel.toFixed(2) }); }
      last = now;
      if (rel >= 1) res({ out, n });
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  console.log(MODE, run, `frames ${r.n}, over 25 ms:`, JSON.stringify(r.out));
  await b.close();
}
