// DO THE GLOW's DIALS MOVE WITH PROXIMITY? (14 December 2026, session 2; Carl: "build it so the dials mone with proximty").
// Default page, the edit playing from HOME: the Glow folder's displayed numbers (the panel's own inputs) and the values drawn,
// at HOME, mid-arc and the arc's end. NOT WATCHED: Carl's Chrome; his own flying (only the director's camera here).
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.post && window.__heroBench.hero.direction.moveAt >= 0, null, { timeout: 240000, polling: 20 });
const read = (name) => p.evaluate((name) => {
  const folder = [...document.querySelectorAll(".lil-gui .lil-gui")].find((f) => f.querySelector(":scope > .title")?.textContent.startsWith("Glow"));
  const rows = folder ? [...folder.querySelectorAll(":scope > .children > .controller")].map((c) => `${c.querySelector(".name")?.textContent}=${c.querySelector("input")?.value}`) : ["NO GLOW FOLDER"];
  const B = window.__heroBench;
  return `${name}: panel [${rows.join(", ")}] | drawn strength ${B.post.strength.value.toFixed(3)}`;
}, name);
for (const [name, dt] of [["HOME", -1.5], ["mid-arc", 2.2], ["arc end", 4.6]]) {
  await p.waitForFunction((dt) => { const d = window.__heroBench.hero.direction; return d.openingT >= d.moveAt + dt; }, dt, { timeout: 120000, polling: 10 });
  await p.waitForTimeout(300);
  console.log(await read(name));
}
await b.close();
