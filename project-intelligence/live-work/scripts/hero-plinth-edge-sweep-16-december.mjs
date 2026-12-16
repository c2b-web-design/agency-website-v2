// THE PLINTH's EDGE UNDER THE ROVING LIGHT, ALL ROUND (16 December 2026, session 2; D-101): the story run to its end, the loop
// stopped, the light moved round the logo in 8 steps of 45° (its clock stepped 2.356 s each: the light turns t / 3 radians; the bench has no `setLightAngle`), each drawn with the edge's coat at 0.06 (the old polish)
// and at the default (softened); the near-white pixels (all channels > 235) counted in the plinth's box on screen.
// NOT WATCHED: the light between the 8 angles; other cameras than the low plinth view; motion.
import { chromium } from "playwright";
import fs from "node:fs";
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = ".lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction?.storyStarted && window.__heroBench.hero.direction.storyT > 58, null, { timeout: 400000, polling: 250 });
const soft = await p.evaluate(() => window.__heroBench.hero.marble.settings.plinthEdgeRoughness);
const rows = [];
for (let deg = 0; deg < 360; deg += 45) {
  const row = { deg };
  // the light 45° on: its clock stepped (rotate on for that one step)
  if (deg > 0) await p.evaluate(() => { const B = window.__heroBench; B.renderer.setAnimationLoop(null); B.hero.marble.settings.rotate = true; B.step((3 * Math.PI) / 4); B.hero.marble.settings.rotate = false; });
  for (const [name, r] of [["old", 0.06], ["soft", soft]]) {
    await p.evaluate(({ deg, r }) => {
      const B = window.__heroBench; B.renderer.setAnimationLoop(null);
      const m = B.hero.marble; m.settings.rotate = false; m.settings.plinthEdgeRoughness = r;
      const c = B.camera, K = 4.41087572266, FY = -437.5; B.step(0);
      c.position.set(150 * K, FY + 55 * K, 420 * K); c.lookAt(165 * K, FY + 40 * K, 0); c.updateMatrixWorld(); B.draw();
    }, { deg, r });
    await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    const path = `${OUT}/${name}-${deg}.png`;
    await p.screenshot({ path, clip: { x: 560, y: 470, width: 760, height: 160 } });
    row[name] = path;
  }
  rows.push(row);
}
fs.writeFileSync(`${OUT}/rows.json`, JSON.stringify(rows));
await b.close();
console.log("shot", rows.length, "angles; softened at", soft);
