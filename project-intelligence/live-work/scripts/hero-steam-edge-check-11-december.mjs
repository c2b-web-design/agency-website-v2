// THE JAGGED EDGE IN THE RAIN's CLOSE-UP — IS IT THE STEAM? (11 December 2026; D-101). Carl: "Youll notice the anti aliasing
// as the rain falls. This is noticable when we are close up. Ot goes as the rain falls." A FRESH headless Chrome at his window
// (1401 x 695), his rain close-up pose put in the remembered camera before load (no player). At the steam's burst (the rain's
// first landing + `AT` s): a frame with the steam ON, then the steam switched OFF and a frame two rAFs later → argv[2].
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const AT = Number(process.argv[3] ?? 0.8);
const POSE = { position: [261.7, -247.6, 594.3], target: [594.6, -214.2, -21.1], fov: 45 };
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await ctx.addInitScript((p) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify(p)), POSE);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.rainInfo, null, { timeout: 240000 });
await p.waitForFunction((AT) => { const r = window.__heroBench.hero.rainInfo; return r && r.t >= r.leadS + AT; }, AT, { timeout: 240000, polling: 16 });
await p.screenshot({ path: `${out}/steam-on.png` });
await p.evaluate(() => new Promise((res) => { window.__heroBench.hero.steam.on = false; requestAnimationFrame(() => requestAnimationFrame(res)); }));
await p.screenshot({ path: `${out}/steam-off.png` });
console.log(JSON.stringify(await p.evaluate(() => window.__heroBench.hero.rainInfo)));
await b.close();
