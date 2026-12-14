// The identity check's NEGATIVE CONTROL (14 December 2026, session 3; D-101): mid burst 2, live, the SAME frozen state drawn
// through the trails (the last stepped frame) and plain (twice: the null). The trails frame must DIFFER, or the identity
// check (hero-afterimage-identity-14-december.mjs) could not have failed. argv: out dir.
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.post?.info.warmed && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => window.__heroBench.renderer.setAnimationLoop(null));
for (;;) { const t = await p.evaluate(() => { const B = window.__heroBench; B.step(1 / 60); return B.hero.direction.storyT; }); if (t >= 15.5) break; }
const shot = async (n) => { await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.screenshot({ path: `${OUT}/${n}.png` }); };
console.log(JSON.stringify(await p.evaluate(() => window.__heroBench.trails)));
await shot("story-15.5-trails");
await p.evaluate(() => window.__heroBench.renderer.render(window.__heroBench.scene, window.__heroBench.camera));
await shot("story-15.5-plain");
await p.evaluate(() => window.__heroBench.renderer.render(window.__heroBench.scene, window.__heroBench.camera));
await shot("story-15.5-plain2");
await b.close();
