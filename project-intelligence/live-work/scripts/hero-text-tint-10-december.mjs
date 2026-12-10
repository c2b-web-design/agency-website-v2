// THE TEXT's REDDISH TINT DURING THE BLOBS — "The slight reddish tint seems to have gone" (Carl, 10 December 2026; D-101).
// Carl's window (1896 x 946 device px), /proto/hero from HOME with the player on; at STORY argv[2] s (the blobs, Cam 1's END)
// the headline's region screenshotted; the Python beside it reads the lit text's mean R, G, B and R / B.
import { chromium } from "playwright";
const at = Number(process.argv[2] ?? 9), out = process.argv[3];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
// the SAME camera in any version: Cam 1's END remembered (today's code: no player, starts there) AND set through the dev hook
// (older code: its flowing opening ignores the remembered view)
const END = process.argv[4] === "home" ? { position: [0, -49.2, 2566.2], target: [0, 0, 0], fov: 45 } : { position: [-2434.8, -181.7, 811.6], target: [-13.2, -62.6, -48.5], fov: 45 }; // argv[4] "home": HOME instead
const ctx = await b.newContext({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await ctx.addInitScript((e) => localStorage.setItem("c2b-hero-bench-camera-v1", JSON.stringify(e)), END);
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.evaluate(() => document.querySelector(".lil-gui.root > .title")?.click());
await p.waitForFunction(() => window.__heroBench?.controls, null, { timeout: 180000, polling: 20 });
// the player handed over as a mouse drag would (its 'start'), so the pose set here holds
await p.evaluate((e) => { const h = window.__heroBench; h.controls.dispatchEvent({ type: "start" }); h.camera.position.set(...e.position); h.controls.target.set(...e.target); h.controls.update(); }, END);
// story time by the arrival's read-out (in every version since 13 November)
await p.waitForFunction((at) => { const a = window.__heroBench?.hero?.arrival; return a && window.__heroBench.hero.openingInfo.done && a.t >= at; }, at, { timeout: 180000, polling: 20 });
await p.screenshot({ path: out, clip: { x: 100, y: 60, width: 1000, height: 520 } });
console.log("story", await p.evaluate(() => window.__heroBench.hero.arrival.t), "camera", await p.evaluate(() => window.__heroBench.camera.position.toArray().map((v) => Math.round(v))));
await b.close();
