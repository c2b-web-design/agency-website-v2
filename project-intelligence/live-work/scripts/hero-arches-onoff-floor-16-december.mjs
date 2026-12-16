// DOES SHOWING THE ARCHES CHANGE THE MARBLE? (16 December 2026; D-101). Carl, of two bench screenshots: "when arches are in
// there seems extra bits of marble. is that because the lights show it when the arches are back...?" The story to its end
// (live), the loop stopped, the roving light HELD (rotate off), the camera at HOME; the SAME frame drawn with the arches
// shown and hidden; the floor compared below the arches' foot. NOT WATCHED: other cameras; the lamps' dial at other values.
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = ".lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => { const d = window.__heroBench?.hero?.direction; return d?.storyStarted && d.storyT > 52; }, null, { timeout: 400000, polling: 500 });
const gain0 = await p.evaluate(() => window.__heroBench.hero.marble.settings.bayGain);
// the fourth: the arches shown, the bay lights at 0 (what the lamps add)
for (const [name, shown, gain] of [["shown", true, gain0], ["hidden", false, gain0], ["shown-again", true, gain0], ["lamps-off", true, 0]]) {
  await p.evaluate(({ shown, gain }) => { const B = window.__heroBench; B.renderer.setAnimationLoop(null); Object.assign(B.hero.marble.settings, { rotate: false, bayGain: gain }); B.hero.arches.mesh.visible = shown; B.step(0); /* a zero step: the settings applied (the marble reads them in update), the frame drawn */ }, { shown, gain });
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${name}.png` });
}
await b.close();
