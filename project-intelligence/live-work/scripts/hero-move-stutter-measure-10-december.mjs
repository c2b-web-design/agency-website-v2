// THE STUTTER AS SHOT 1's MOVE COMPLETES (Carl, 10 December 2026: "There was a slight stutter as the movement was completing"
// ... "The stutter was also there before the reveal was implemented."). MEASURE, not guess. A headless Chrome at 1401 x 695,
// /proto/hero from HOME, loaded TWICE in one context (a first load, then a reload — Carl reloads). Every rAF from the move's
// start to 1.5 s after its end: the frame's length, the move's progress, and the scene's background work flags (`warmParts`:
// the fade / touch / opaque programs built, the warm-up done, the shadow pass started). Long frames (> 25 ms) listed with
// what changed around them. ⚠ NOT WATCHED: Carl's machine (headless d3d11 here); the GPU's own timing (rAF gaps only).
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
for (const run of ["first load", "reload"]) {
  if (run === "first load") await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
  else await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 180000 });
  await p.evaluate(() => {
    const h = window.__heroBench.hero;
    window.__fr = [];
    let last = performance.now();
    const step = (now) => {
      const d = h.direction, w = h.warmParts;
      window.__fr.push({ at: now, dt: now - last, t: d.openingT, moveAt: d.moveAt, warm: `${+w.fadeBuilt}${+w.touchBuilt}${+w.opaqueBuilt}${+w.warmed}${+w.shadowStarted}` });
      last = now;
      if (!(d.moveAt >= 0 && d.openingT > d.moveAt + 4.4 + 1.5)) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await p.waitForFunction(() => { const f = window.__fr.at(-1); return f && f.moveAt >= 0 && f.t > f.moveAt + 5.9; }, null, { timeout: 120000, polling: 100 });
  const fr = await p.evaluate(() => window.__fr);
  const inMove = fr.filter((f) => f.moveAt >= 0 && f.t >= f.moveAt - 0.2);
  const long = inMove.filter((f) => f.dt > 25);
  const changes = [];
  for (let i = 1; i < fr.length; i++) if (fr[i].warm !== fr[i - 1].warm) changes.push(`${(fr[i].t - (fr[i].moveAt >= 0 ? fr[i].moveAt : 0)).toFixed(2)} s: ${fr[i - 1].warm} -> ${fr[i].warm}`);
  const dts = inMove.map((f) => f.dt).sort((a, b) => a - b);
  console.log(`\n${run}: ${inMove.length} frames from the move's start - 0.2 s; median ${dts[dts.length >> 1].toFixed(1)} ms, worst ${dts.at(-1).toFixed(1)} ms`);
  console.log(`  frames > 25 ms (s after the move's start; the move ends at 4.40): ${long.map((f) => `${(f.t - f.moveAt).toFixed(2)} s ${f.dt.toFixed(0)} ms [${f.warm}]`).join(", ") || "none"}`);
  // the scene's own marks (performance.mark) near each long frame: which background step ran just before it
  const marks = await p.evaluate(() => performance.getEntriesByType("mark").filter((m) => m.name.startsWith("hero:")).map((m) => ({ n: m.name, at: m.startTime })));
  for (const f of long) {
    const near = marks.filter((m) => m.at <= f.at && m.at >= f.at - f.dt - 400).map((m) => `${m.n} ${(f.at - m.at).toFixed(0)} ms before the frame's end`);
    console.log(`    the ${f.dt.toFixed(0)} ms frame at ${(f.t - f.moveAt).toFixed(2)} s: marks in the 400 ms before it: ${near.join(", ") || "none"}`);
  }
  const mk = (n) => { const m = marks.filter((x) => x.n === n).at(-1); return m ? (m.at / 1000).toFixed(2) + " s" : "-"; };
  const fade = await p.evaluate(() => window.__heroBench.hero.openingInfo.fadeAtS);
  console.log(`  from navigation: the first frame's builds done (hero:FirstCompileDone) ${mk("hero:FirstCompileDone")}; the primer in (hero:Primer) ${mk("hero:Primer")}, out ${mk("hero:PrimerDone")}; the logo's fade (opening clock) ${fade} s`);
  console.log(`  background work flags changed (fade,touch,opaque,warmed,shadow) at: ${changes.join("; ") || "none in the window"}`);
}
console.log("\n⚠ NOT WATCHED: Carl's machine (headless d3d11 here); the GPU's own timing (rAF gaps only).");
await b.close();
