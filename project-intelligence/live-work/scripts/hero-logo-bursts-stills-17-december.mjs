// THE LOGO's BURSTS: STILLS AND THE FOUNDATION's COUNTS (17 December 2026; D-101; `hero-post.ts` 8–10). The edit STEPPED (1/60 s,
// as the films) to moments in both bursts (STORY ~43.5–45, ~52.3–53.3; the windows from the touchdown, `LOGO_BURSTS`) and one
// between them; at each the bench's OWN frame (post included) saved, and the burst's level printed. At the end the
// foundation's info: the burst's frames, its cold skips (asked before its mask was warmed: must be 0), failures, errors.
// NOT WATCHED: real-time pacing; Carl's Chrome; the cost (priced apart). argv: out folder.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const AFTER = [2.6, 3.4, 3.9, 4.6, 8.0, 11.9, 12.45, 13.0];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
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
  const r = await p.evaluate(() => {
    const B = window.__heroBench, d = B.hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
    const land = d.arrivalEndS + B.hero.circleInfo.landAt;
    return { st: d.storyStarted ? d.storyT : -1, after: Number.isFinite(land) ? d.storyT - land : -1, level: B.post?.burst.level.value ?? -1 };
  });
  if (r.after < AFTER[i]) continue;
  await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => res())));
  writeFileSync(`${OUT}/burst-${AFTER[i]}.png`, await p.screenshot());
  console.log(`STORY ${r.st.toFixed(2)} (+${r.after.toFixed(2)} s after the touchdown): burst level ${r.level.toFixed(2)}`);
  if (++i >= AFTER.length) break;
}
const info = await p.evaluate(() => { const i = window.__heroBench.post?.info; return i ? { warmed: i.warmed, burstFrames: i.burstFrames, burstColdSkips: i.burstColdSkips, failed: i.failed, dead: i.dead } : null; });
await b.close();
console.log("the foundation:", JSON.stringify(info));
console.log(`errors: ${errors.length}`, errors.slice(0, 4));
