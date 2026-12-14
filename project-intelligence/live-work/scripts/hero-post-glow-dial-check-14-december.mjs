// THE GLOW DIAL WORKS (14 December 2026, session 2; D-101): `?post=glow`, frozen once the story starts (the arc END pose), drawn at strength 0 and 0.45 (the sketch bench's approved value); argv: out dir. NOT WATCHED: any other pose; the eye.
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero?post=glow", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.post?.info.warmed && window.__heroBench.hero.direction.storyStarted, null, { timeout: 240000, polling: 20 });
await p.evaluate(() => window.__heroBench.renderer.setAnimationLoop(null));
await p.addStyleTag({ content: "#hero-flow-2d { display: none !important; }" });
console.log("defaults:", JSON.stringify(await p.evaluate(() => { const P = window.__heroBench.post; return { strength: P.strength.value, radius: P.radius.value, threshold: P.threshold.value, head: P.headLevel.value, sub: P.subLevel.value }; })));
for (const v of [0, 1]) {
  await p.evaluate(async (v) => { const B = window.__heroBench; B.post.headLevel.value = v; B.post.subLevel.value = v; B.draw(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, v);
  await p.screenshot({ path: `${OUT}/glow-${v}.png` });
}
console.log(JSON.stringify(await p.evaluate(() => window.__heroBench.post.info)), "errors:", errors.length ? errors : "none", "folder:", await p.evaluate(() => [...document.querySelectorAll(".lil-gui .title")].some((t) => /glow/i.test(t.textContent))));
await b.close();
