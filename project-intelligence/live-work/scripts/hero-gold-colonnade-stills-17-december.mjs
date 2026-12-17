// THE GOLD IN ITS WORLD: STILLS (17 December 2026; D-101). Carl: "implement your hybrid idea, lets see how it look." The edit
// STEPPED (1/60 s, as the films) to mid-arc (STORY 44.5, where the gold read dark) and HOME (58); at each, the bench's own
// frame for three settings of the gold's reflection (`hero.goldEnv`): APPROVED (studio 1, colonnade 0), COLONNADE ALONE
// (0, 3: its orientation readable — at HOME the face looks back into the 61° gap behind the camera: dark; the sides catch
// the bays), HYBRID (1, 1: the default). Each applied by one step of 0 s. Crops of the logo saved side by side.
// NOT WATCHED: motion; Carl's Chrome. argv: out folder.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const AT = [44.5, 58];
const SETS = [["approved", 1, 0], ["colonnade-only", 0, 3], ["hybrid", 1, 1]];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => { if (m.type() === "error" || (m.type() === "warning" && /hero/.test(m.text()))) errors.push(m.text().slice(0, 200)); });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
});
let i = 0;
for (;;) {
  const st = await p.evaluate(() => {
    const B = window.__heroBench, d = B.hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
    return d.storyStarted ? d.storyT : -1;
  });
  if (st < AT[i]) continue;
  for (const [name, studio, col] of SETS) {
    await p.evaluate(async ([studio, col]) => { const B = window.__heroBench; B.hero.goldEnv.studio = studio; B.hero.goldEnv.colonnade = col; B.step(0); await B.renderer.backend.device.queue.onSubmittedWorkDone(); }, [studio, col]);
    writeFileSync(`${OUT}/${AT[i]}-${name}.png`, await p.screenshot());
  }
  await p.evaluate(() => { const B = window.__heroBench; B.hero.goldEnv.studio = 1; B.hero.goldEnv.colonnade = 1; });
  console.log(`STORY ${st.toFixed(2)}: 3 stills`);
  if (++i >= AT.length) break;
}
await b.close();
console.log(`errors: ${errors.length}`, errors.slice(0, 3));
