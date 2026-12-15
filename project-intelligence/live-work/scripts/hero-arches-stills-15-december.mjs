// THE ARCHES, ONE BAY: STILLS ACROSS THE EDIT (15 December 2026; D-101). HOME first (the opening, the camera at HOME), then
// the edit STEPPED at 1/60 s through the bench's own frame to each STORY time, the loop stopped, a screenshot each, a stamp
// with the time. Looked at by the Builder before any measuring (rule 9), and the set Carl may open.
// NOT WATCHED: motion (stills only); cost (`hero-arches-cost-15-december.mjs`). argv: out dir, comma list of story times.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT, LIST = "8,12,20,28,37,41.5,44,48"] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } #stamp { position: fixed; left: 12px; bottom: 10px; z-index: 99999; font: 14px/1.3 monospace; color: #9a9a9a; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.post?.info.warmed && window.__heroBench.hero.arches.mesh.material.map?.image, null, { timeout: 300000, polling: 50 });
await p.evaluate(() => { window.__heroBench.renderer.setAnimationLoop(null); const d = document.createElement("div"); d.id = "stamp"; document.body.appendChild(d); });
const shot = async (name, label) => {
  await p.evaluate((label) => { document.getElementById("stamp").textContent = label; window.__heroBench.draw(); }, label);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${name}.png` });
};
await shot("00-home", "HOME (the opening)");
for (const T of LIST.split(",").map(Number)) {
  const t = await p.evaluate((T) => { const B = window.__heroBench; let n = 0; while ((!B.hero.direction.storyStarted || B.hero.direction.storyT < T) && n++ < 60 * 120) B.step(1 / 60); return B.hero.direction.storyT; }, T);
  await shot(`story-${T}`, `STORY ${t.toFixed(2)}`);
  console.log("story", t.toFixed(2));
}
await b.close();
console.log(`page errors: ${errors.length}`, errors.slice(0, 3));
