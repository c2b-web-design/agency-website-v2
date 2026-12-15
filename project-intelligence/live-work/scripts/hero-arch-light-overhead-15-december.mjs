// THE ARCH LIGHT, SEEN FROM ABOVE (15 December 2026; D-101): the story past the marble's reveal, the loop stopped, the camera
// straight down over the scene's centre; the floor drawn twice — the corridor lamps alone (bayGain 3, the hemisphere and spot
// off) and none (the floor's own lights). To see whether the light falls in arch-shaped pools with the piers' shadows.
import { chromium } from "playwright";
const OUT = process.argv[2];
// argv[3] (optional): JSON of marble settings for the lamps' render, e.g. '{"bayLampAboveCm":100,"bayLampBackCm":50}'
const EXTRA = process.argv[3] ? JSON.parse(process.argv[3]) : {};
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
await p.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".lil-gui, nextjs-portal { display:none!important }"; document.head.appendChild(s); }); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => { const d = window.__heroBench?.hero?.direction; return d?.storyStarted && d.storyT > 47; }, null, { timeout: 300000, polling: 500 });
for (const [name, gain, amb] of [["lamps", 3, 0], ["none", 0, 0.25]]) {
  await p.evaluate(({ gain, amb, extra }) => {
    const B = window.__heroBench; B.renderer.setAnimationLoop(null);
    Object.assign(B.hero.marble.settings, { bayGain: gain, ambient: amb, intensity: amb ? 100 : 0 }, gain ? extra : {});
    B.step(1 / 60);
    const c = B.camera; c.position.set(0, 20000, 1); c.up.set(0, 0, -1); c.lookAt(0, -437, 0); c.fov = 45; c.far = 40000; c.updateProjectionMatrix(); c.updateMatrixWorld();
    B.renderer.render(B.scene, c);
  }, { gain, amb, extra: EXTRA });
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/overhead-${name}.png` });
}
await b.close();
