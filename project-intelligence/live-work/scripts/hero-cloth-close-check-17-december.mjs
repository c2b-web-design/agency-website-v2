// THE CLOTH CLOSE-UP, CHECKED (17 December 2026; D-101). Carl: "No actual logo is in view" — and his earlier question, the
// cost of the cloth close up. The edit STEPPED (1/60 s, as the films) to moments inside the close-up (176° → 212.3°) and one
// in the static shot just before it; at each: a STILL as played (the bench's own frame, post included); then the scene drawn
// by `renderer.render` (no post) with the logo SHOWN and HIDDEN — the pixels that differ (any channel > 6/255) are where the
// logo itself is seen (the cloth is opaque) — saved as a mask; and the frame TIMED (render → GPU done, median of 15 after 4).
// NOT WATCHED: post-processing in the diff and the timing; Carl's Chrome; the logo's light on the scene (it carries its own
// lights: none spill). argv: out folder.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const AT = [36.5, 36.8, 37.3, 37.8, 38.3, 38.66];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => { const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); });
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
});
let i = 0;
for (;;) {
  const st = await p.evaluate(() => {
    const B = window.__heroBench, d = B.hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
    return d.storyStarted ? d.storyT : -1;
  });
  if (st < AT[i]) continue;
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
  writeFileSync(`${OUT}/played-${AT[i]}.png`, await p.screenshot());
  const shot = async (vis) => { await p.evaluate(async (vis) => { const B = window.__heroBench; B.hero.logo.visible = vis; B.renderer.render(B.scene, B.camera); await B.renderer.backend.device.queue.onSubmittedWorkDone(); }, vis); return p.screenshot(); };
  const on = await shot(true), off = await shot(false);
  const r = await p.evaluate(async ([a, c]) => {
    const B = window.__heroBench;
    B.hero.logo.visible = true;
    const load = (s) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = "data:image/png;base64," + s; });
    const [ia, ic] = await Promise.all([load(a), load(c)]);
    const cv = new OffscreenCanvas(ia.width, ia.height), x = cv.getContext("2d");
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, ia.width, ia.height);
    x.drawImage(ic, 0, 0); const dc = x.getImageData(0, 0, ia.width, ia.height).data;
    let n = 0;
    const m = da.data;
    for (let k = 0; k < m.length; k += 4) { const d = Math.max(Math.abs(m[k] - dc[k]), Math.abs(m[k + 1] - dc[k + 1]), Math.abs(m[k + 2] - dc[k + 2])); const hit = d > 6; if (hit) n++; m[k] = m[k + 1] = m[k + 2] = hit ? 255 : 0; m[k + 3] = 255; }
    x.putImageData(da, 0, 0);
    const blob = await cv.convertToBlob({ type: "image/png" });
    const mask = btoa(String.fromCharCode(...new Uint8Array(await blob.arrayBuffer())));
    // the frame's cost, frozen
    const dev = B.renderer.backend.device, t = [];
    for (let k = 0; k < 19; k++) { const t0 = performance.now(); B.renderer.render(B.scene, B.camera); await dev.queue.onSubmittedWorkDone(); if (k >= 4) t.push(performance.now() - t0); }
    t.sort((u, v) => u - v);
    // the same frame with the logo NOT DRAWN (hidden): what drawing it behind the cloth costs
    B.hero.logo.visible = false;
    const th = [];
    for (let k = 0; k < 19; k++) { const t0 = performance.now(); B.renderer.render(B.scene, B.camera); await dev.queue.onSubmittedWorkDone(); if (k >= 4) th.push(performance.now() - t0); }
    B.hero.logo.visible = true;
    th.sort((u, v) => u - v);
    return { n, mask, ms: t[t.length >> 1], msHidden: th[th.length >> 1], cam: B.camera.position.toArray().map((v) => Math.round(v)) };
  }, [on.toString("base64"), off.toString("base64")]);
  writeFileSync(`${OUT}/logo-seen-${AT[i]}.png`, Buffer.from(r.mask, "base64"));
  console.log(`STORY ${st.toFixed(2)}: camera ${r.cam.join(", ")} · logo pixels seen ${r.n} · frame ${r.ms.toFixed(1)} ms, logo not drawn ${r.msHidden.toFixed(1)} ms (render → GPU done, the scene only)`);
  if (++i >= AT.length) break;
}
await b.close();
console.log(`page errors: ${errors.length}`, errors.slice(0, 2));
