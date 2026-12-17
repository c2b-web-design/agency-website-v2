// THE LOGO's WET COAT IN SHOT 6, ON AND OFF (17 December 2026; D-101). The slot timing (hero-shot6-logo-slots-17-december.mjs)
// puts the wet coat and its beads at ~7-8 ms of shot 6; `clearcoatNode = wet × coat` does not use `dried`, so the gold logo
// keeps it. Does it SHOW? Frozen at STORY 45 and 58 (HOME): the frame with `hero.wet.coat` = 1 (as built) and = 0, both
// saved, and the pixels that differ counted (any channel > 8 of 255). The dial restored after. Headless, 1920 x 945.
// NOT WATCHED: Carl's Chrome; motion (frozen frames); other moments. argv: out folder.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = ".lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction && window.__heroBench.renderer?.backend?.device, null, { timeout: 240000, polling: 5 });
for (const t of [45, 58]) {
  await p.waitForFunction((s) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= s; }, t, { timeout: 240000, polling: 5 });
  await p.evaluate(async () => { const B = window.__heroBench; window.__loop = B.renderer._animation._animationLoop; await B.renderer.setAnimationLoop(null); for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none"; });
  const shot = async (coat) => {
    await p.evaluate(async (coat) => { const B = window.__heroBench; B.hero.wet.coat = coat; for (let i = 0; i < 3; i++) { B.step(0); await B.renderer.backend.device.queue.onSubmittedWorkDone(); } }, coat);
    return p.screenshot();
  };
  const on = await shot(1), off = await shot(0);
  await p.evaluate(async () => { const B = window.__heroBench; B.hero.wet.coat = 1; await B.renderer.setAnimationLoop(window.__loop); });
  writeFileSync(`${OUT}/coat-on-${t}.png`, on); writeFileSync(`${OUT}/coat-off-${t}.png`, off);
  const diff = await p.evaluate(async ([a, c]) => {
    const load = (b64) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = "data:image/png;base64," + b64; });
    const [ia, ic] = await Promise.all([load(a), load(c)]);
    const cv = new OffscreenCanvas(ia.width, ia.height), x = cv.getContext("2d");
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, ia.width, ia.height).data;
    x.drawImage(ic, 0, 0); const dc = x.getImageData(0, 0, ia.width, ia.height).data;
    let n = 0, max = 0;
    for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - dc[i]), Math.abs(da[i + 1] - dc[i + 1]), Math.abs(da[i + 2] - dc[i + 2])); if (d > 8) n++; if (d > max) max = d; }
    return { n, total: da.length / 4, max };
  }, [on.toString("base64"), off.toString("base64")]);
  console.log(`STORY ${t}: coat on vs off — ${diff.n} pixels differ by > 8/255 (${((diff.n / diff.total) * 100).toFixed(2)}% of the frame), largest difference ${diff.max}/255`);
}
await b.close();
console.log("NOT WATCHED: Carl's Chrome; motion; other moments.");
