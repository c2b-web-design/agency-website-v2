// THE FLOOR's FALL-OFF, STILLS (16 December 2026, session 2; D-101): the story run live to its end, the loop stopped, then HOME
// and a high view over the floor, each with the fall-off ON and OFF (the A/B; the same frame, the spotlight held). argv: out dir.
// NOT WATCHED: motion; cost; the cold load; Carl's window size.
import { chromium } from "playwright";
import fs from "node:fs";
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
p.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text().slice(0, 300)); });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = ".lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction?.storyStarted && window.__heroBench.hero.direction.storyT > 58, null, { timeout: 400000, polling: 250 });
await p.waitForTimeout(1500);
// argv[3] (optional): JSON of marble settings to set first (a variant: e.g. {"bayLampBackCm":135})
if (process.argv[3]) await p.evaluate((o) => Object.assign(window.__heroBench.hero.marble.settings, o), JSON.parse(process.argv[3]));
const shot = async (name, pose, fallOn) => {
  await p.evaluate(({ pose, fallOn }) => {
    const B = window.__heroBench; B.renderer.setAnimationLoop(null);
    B.hero.marble.settings.rotate = false; B.hero.marble.settings.fallOn = fallOn;
    const c = B.camera, K = 4.41087572266, FY = -437.5;
    B.step(0);
    if (pose) { c.position.set(pose.p[0] * K, FY + pose.p[1] * K, pose.p[2] * K); c.lookAt(pose.t[0] * K, FY + pose.t[1] * K, pose.t[2] * K); c.updateMatrixWorld(); }
    B.draw();
  }, { pose, fallOn });
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${name}.png` });
};
const HOME = { p: [0, 88, 582], t: [0, 88, 0] };
const HIGH = { p: [0, 1400, 900], t: [0, 0, -500] };
const BAYS = { p: [-200, 160, -500], t: [-900, 40, -1300] };
const PLINTH = { p: [150, 55, 420], t: [165, 40, 0] };
// (the lamps' take, 16 December s2): the defaults, then the bays' light off — the fall-off on in both
for (const lamps of [true, false]) {
  await p.evaluate((lamps) => { const s = window.__heroBench.hero.marble.settings; if (!window.__g) window.__g = s.bayGain; s.bayGain = lamps ? window.__g : 0; }, lamps);
  for (const [n, pose] of [["home", HOME], ["high", HIGH], ["bays", BAYS], ["plinth", PLINTH]]) await shot(`${n}-lamps-${lamps ? "on" : "off"}`, pose, true);
}
console.log(`page errors: ${errors.length}`, errors.slice(0, 4));
await b.close();
