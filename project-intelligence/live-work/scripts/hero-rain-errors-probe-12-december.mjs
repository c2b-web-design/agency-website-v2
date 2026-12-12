// A PROBE (12 December 2026): step into the rain and print the page's errors and warnings (the drips' first build: the rain vanished).
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const msgs = [];
p.on("pageerror", (e) => msgs.push("PAGEERR " + String(e).slice(0, 400)));
p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && msgs.push(m.type() + " " + m.text().slice(0, 400)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.warmed === true, null, { timeout: 240000 });
await p.evaluate(() => { const { hero, renderer } = window.__heroBench; renderer.setAnimationLoop(null); hero.replayArrival(); hero.update(0); for (let n = 0; n < 30 * 30; n++) { hero.update(1 / 30); hero.compute(renderer); if (hero.rainInfo && hero.rainInfo.t > 3) break; } });
console.log(msgs.slice(0, 3).join("\n"));
await b.close();
