// THE BACK IMAGE's FILL, STILLS (16 December 2026, session 2; D-101): hero-arch-depth-check-16-december.mjs without the story run -
// the page loaded, the loop stopped, stills drawn at HOME and posed cameras. argv: out dir. NOT WATCHED: motion; cost.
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
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" }); await p.waitForTimeout(8000);
await p.waitForFunction(() => window.__heroBench?.camera, null, { timeout: 300000, polling: 50 });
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
await shot("side-bays", { p: [0, 150, 0], t: [-1400, 250, -600] });
await shot("side-near", { p: [-200, 120, -700], t: [-1300, 260, -500] });
await b.close();
console.log(`page errors: ${errors.length}`, errors.slice(0, 4));
