// THE RESIZE FAULT (18 December 2026; D-101). Carl's overlay, twice: "Destroyed texture [476x236 / 476x222 RGBA16Float] used
// in a submit" — the wet floor's reflector target (a quarter of the drawing buffer). Hypothesis (read in three r185's
// `ReflectorNode`): the reflector resizes its target MID-FRAME (`updateBefore` → `_updateResolution`), after the marble has
// already queued a draw reading it. So: the hero played IN REAL TIME (its own loop) to HOME + 2 s (the marble in, the reflector
// kept), then the viewport resized `RESIZES` times, 1.5 s apart; every console error / page error counted by kind.
// NOT WATCHED: Carl's Chrome (this is Playwright's Chrome, headless-new, d3d11); resizes before HOME (the rain, the drying).
// argv: [label] ["label" | "-"] ["throughout"]
import { chromium } from "playwright";
const [LABEL = "run"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1904, height: 944 }, deviceScaleFactor: 1 });
// LABEL MODE (argv[1] = "label"): every unlabelled GPU texture named by the functions that created it, so an error names its owner
if (process.argv[3] === "label") await p.addInitScript(() => {
  const orig = GPUDevice.prototype.createTexture;
  GPUDevice.prototype.createTexture = function (d) {
    if (!d.label) {
      const fns = (new Error().stack || "").split("\n").slice(2).map((l) => (l.trim().match(/^at (?:new )?([\w.$<>]+)/) || [])[1]).filter((n) => n && !/^(Object|Array|Promise)\b/.test(n));
      d = { ...d, label: "MADE BY " + fns.slice(0, 7).join(" < ") };
    }
    return orig.call(this, d);
  };
});
const errs = [];
p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errs.push({ t: Date.now(), type: m.type(), text: m.text().slice(0, 600) }); });
p.on("pageerror", (e) => errs.push({ t: Date.now(), type: "pageerror", text: String(e).slice(0, 220) }));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 100 });
// THROUGHOUT MODE (argv[2] = "throughout"): from the opening to HOME + 2 s, the viewport toggled 944 ↔ 888 tall every 3 s —
// every phase (the opening, the rain, the drying, the arc, HOME) meets resizes
if (process.argv[4] === "throughout") {
  let n = 0;
  for (;;) {
    const done = await p.evaluate(() => { const d = window.__heroBench.hero.direction, land = d.arrivalEndS + window.__heroBench.hero.circleInfo.landAt; return d.storyStarted && Number.isFinite(land) && d.storyT > land + 8.6 + 2; });
    if (done) break;
    const at = errs.length;
    const st = await p.evaluate(() => window.__heroBench.hero.direction.storyT);
    await p.setViewportSize({ width: 1904, height: n++ % 2 ? 944 : 888 });
    await p.waitForTimeout(3000);
    console.log(`${LABEL}: resize ${n} at STORY ${Number(st).toFixed(1)} s → ${errs.length - at} error(s)${errs.length > at ? ": " + errs.slice(at).map((e) => e.text.replace(/\s+/g, " ").slice(0, 200)).join(" | ") : ""}`);
  }
  console.log(`${LABEL}: THROUGHOUT VERDICT — ${errs.filter((e) => /Destroyed texture/.test(e.text)).length} "Destroyed texture" error(s) in ${n} resizes; ${errs.length} errors in all.`);
  console.log(`  ⚠ NOT WATCHED: Carl's Chrome; widths (height only toggled); a resize inside the same frame as a phase change.`);
  await b.close();
  process.exit(0);
}
const home = await p.waitForFunction(() => {
  const d = window.__heroBench.hero.direction, land = d.arrivalEndS + window.__heroBench.hero.circleInfo.landAt;
  return d.storyStarted && Number.isFinite(land) && d.storyT > land + 8.6 + 2 ? d.storyT - land : false;
}, null, { timeout: 400000, polling: 250 });
console.log(`${LABEL}: at HOME (+${(await home.jsonValue()).toFixed(1)} s after the touchdown); errors before resizing: ${errs.length}`);
const before = errs.length;
const sizes = [{ width: 1904, height: 888 }, { width: 1500, height: 888 }, { width: 1904, height: 944 }];
for (const s of sizes) {
  const at = errs.length;
  await p.setViewportSize(s);
  await p.waitForTimeout(1500);
  const add = errs.slice(at);
  console.log(`${LABEL}: resized to ${s.width}×${s.height} → ${add.length} error(s)${add.length ? ": " + add.map((e) => e.text.replace(/\s+/g, " ").slice(0, 420)).join(" | ") : ""}`);
}
const destroyed = errs.slice(before).filter((e) => /Destroyed texture/.test(e.text)).length;
console.log(`${LABEL}: VERDICT — ${destroyed} "Destroyed texture" error(s) across ${sizes.length} resizes at HOME; ${errs.length - before} errors in all after HOME.`);
console.log(`  ⚠ NOT WATCHED: Carl's Chrome; resizes during the rain or the drying (before the marble keeps the reflector).`);
await b.close();
