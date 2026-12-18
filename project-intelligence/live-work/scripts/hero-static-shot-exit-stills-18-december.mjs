// THE LOGO's EXIT IN THE STATIC SHOT, SEEN (18 December 2026; D-101). Carl, 17 December: "we can see the logo fly off and
// disappear in front of our eyes ... we will fix that". The hero played in real time (its own director, post off) and a still
// taken as the story's clock passes each moment from the static shot's start to the cloth close-up's cut; each still's name
// carries the story time and the circle's angle. NOT WATCHED: Carl's Chrome (Playwright's Chrome, d3d11); the frames between.
// argv: outDir [comma-separated story times]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [OUT] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = ".lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction?.openingT > 0, null, { timeout: 300000, polling: 100 });
const times = process.argv[3] ? process.argv[3].split(",").map(Number) : [32.8, 33.4, 34.0, 34.6, 35.2, 35.8, 36.4, 36.7, 39.0, 40.5];
for (const t of times) {
  await p.waitForFunction((t) => window.__heroBench.hero.direction.storyT >= t, t, { timeout: 400000, polling: 16 });
  const info = await p.evaluate(() => { const h = window.__heroBench.hero; return { st: h.direction.storyT, deg: h.circleInfo.thetaDeg, vis: h.logo?.visible }; });
  const name = `story-${info.st.toFixed(2)}_deg-${Number(info.deg).toFixed(0)}.png`;
  await p.screenshot({ path: `${OUT}/${name}` });
  console.log(name, "logo visible:", info.vis);
}
await b.close();
