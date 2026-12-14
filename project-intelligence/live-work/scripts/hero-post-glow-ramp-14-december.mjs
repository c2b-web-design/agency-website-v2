// THE GLOW's RAMP AND THE REVEAL (14 December 2026, session 2; D-101). Carl: "From Home there is just the text. we arc around
// to it and the closer we get the more bloom, to the set value. While we are next to it, the subtext reveals with its slight
// bloom." Default page (the glow on), the edit playing from HOME: screenshots + the strength drawn at HOME before the move,
// mid-arc, the arc's end, and through the subtext's reveal. NOT WATCHED: anything after the reveal; Carl's Chrome; the eye.
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.post && window.__heroBench.hero.direction.moveAt >= 0, null, { timeout: 240000, polling: 20 });
const at = async (name, cond) => {
  await p.waitForFunction(new Function(`const B = window.__heroBench, d = B.hero.direction, o = B.hero.openingInfo; return (${cond});`), null, { timeout: 120000, polling: 10 });
  await p.screenshot({ path: `${OUT}/ramp-${name}.png` });
  const r = await p.evaluate(() => { const B = window.__heroBench, d = B.hero.direction; return { openingT: +d.openingT.toFixed(2), moveAt: +d.moveAt.toFixed(2), story: d.storyStarted, strength: +B.post.strength.value.toFixed(3), frames: B.post.info.frames, warmed: B.post.info.warmed, dead: B.post.info.dead }; });
  console.log(name, JSON.stringify(r));
};
await at("1-home", "d.openingT >= d.moveAt - 0.3");
await at("2-midarc", `d.openingT >= d.moveAt + ${0.5 * 4.4}`);
await at("3-arc-end", `d.openingT >= d.moveAt + 4.6`);
await at("4-reveal-mid", `d.openingT >= d.moveAt + 6.5`);
await at("5-reveal-done", `d.openingT >= d.moveAt + 9`);
console.log("errors:", errors.length ? errors : "none");
await b.close();
