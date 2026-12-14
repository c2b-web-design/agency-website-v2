// THE GLOW LATE IN THE STORY (14 December 2026, session 2; D-101): Carl saw no glow at the dials' max with the story at
// its end (the gold on the plinth). `?post=glow`, the edit played to its end, both line dials at 1.5, spread 1: the
// foundation's counters (dead? frames?), page errors, and a screenshot at 0 and at max. NOT WATCHED: Carl's Chrome; the eye.
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 300)));
await p.goto("http://localhost:3000/proto/hero?post=glow", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.post?.info.warmed && window.__heroBench.hero.direction.storyT >= 60, null, { timeout: 300000, polling: 200 });
const shot = async (v, name) => {
  await p.evaluate((v) => { const P = window.__heroBench.post; P.headLevel.value = v; P.subLevel.value = v; P.radius.value = 1; }, v);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/late-${name}.png` });
  return p.evaluate(() => ({ info: window.__heroBench.post.info, storyT: window.__heroBench.hero.direction.storyT }));
};
console.log("0:", JSON.stringify(await shot(0, "0")));
console.log("max:", JSON.stringify(await shot(1.5, "max")));
console.log("errors:", errors.length ? errors : "none");
await b.close();
