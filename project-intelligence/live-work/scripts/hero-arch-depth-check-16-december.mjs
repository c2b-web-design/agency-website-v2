// THE BAYS GIVEN REAL DEPTH, IN THE SCENE (16 December 2026; D-101; structural note v2.2 step 2). The page loaded, the story run
// LIVE to its end while the camera's distance from the scene's centre is logged (the opening's path, which the Architect did not
// trace: every camera must stay inside 30.2 m − 17.7 m = 12.5 m of the centre for the back wall's far side to draw), then the
// loop stopped and stills drawn: HOME, the descent's middle (shot 7, s 0.5), a LOW CLOSE camera (15 cm above the floor, 6 m
// from the face, looking at it) and a near-floor ANGLED view (Carl's oblique). argv: out dir.
// NOT WATCHED: motion; cost; the cold load; Carl's own close-up poses (approximated).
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
await p.waitForFunction(() => window.__heroBench?.camera, null, { timeout: 300000, polling: 50 });
let maxR = 0, maxAt = "";
for (;;) {
  const r = await p.evaluate(() => { const B = window.__heroBench, c = B.camera.position, d = B.hero.direction; return { r: Math.hypot(c.x, c.z), y: c.y, t: d.storyStarted ? `STORY ${d.storyT.toFixed(1)}` : `OPENING ${d.openingT.toFixed(1)}`, done: d.storyStarted && d.storyT > 57 }; });
  if (r.r > maxR) { maxR = r.r; maxAt = r.t; }
  if (r.done) break;
  await p.waitForTimeout(100);
}
const K = 4.41087572266;
console.log(`the camera's farthest from the centre: ${(maxR / K / 100).toFixed(2)} m at ${maxAt} (limit 12.5 m)`);
const shot = async (name, pose) => {
  await p.evaluate((pose) => {
    const B = window.__heroBench; B.renderer.setAnimationLoop(null);
    B.hero.marble.settings.rotate = false;
    const c = B.camera, K = 4.41087572266, FY = -437.5;
    B.step(0); // the settings applied (the director poses the camera here: so the pose is set AFTER, then drawn)
    if (pose) { c.position.set(pose.p[0] * K, FY + pose.p[1] * K, pose.p[2] * K); c.lookAt(pose.t[0] * K, FY + pose.t[1] * K, pose.t[2] * K); c.updateMatrixWorld(); B.draw(); }
  }, pose);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${name}.png` });
};
await shot("home", null);
await shot("descent-middle", { p: [0, 88 + 300, 582 + 150], t: [0, 99, 0] });
await shot("low-close", { p: [0, 15, -900], t: [0, 60, -1500] });
await shot("low-angled", { p: [-300, 20, -1000], t: [-700, 80, -1400] });
await b.close();
console.log(`page errors: ${errors.length}`, errors.slice(0, 4));
