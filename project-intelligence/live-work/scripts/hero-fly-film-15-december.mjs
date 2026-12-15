// THE FLY-THROUGH, TAKE 1, FILMED (15 December 2026; D-101). The edit STEPPED at exactly 1/60 s through the bench's own
// frame (`__heroBench.step`: update, direct, draw — the fly-through's window decided as the loop decides it), the loop
// stopped, each frame screenshotted with its STORY time, u, the letters' scale and the share of the frame shot 6 was drawn
// in, written in the corner. From PRE s before the window to POST s after the cut. → argv[1]/f#####.png, then ffmpeg.
// NOT WATCHED: real-time cost (`hero-fly-cost-15-december.mjs`); Carl's Chrome. argv: out dir, pre s, post s, query.
import { chromium } from "playwright";
import fs from "node:fs";
const [OUT, PRE = "0.3", POST = "0.4", QUERY = ""] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; } #fly-stamp { position: fixed; left: 12px; bottom: 10px; z-index: 99999; font: 14px/1.3 monospace; color: #9a9a9a; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto(`http://localhost:3000/proto/hero${QUERY}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.step && window.__heroBench.post?.info.warmed && window.__heroBench.hero.direction.storyStarted, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => { window.__heroBench.renderer.setAnimationLoop(null); const d = document.createElement("div"); d.id = "fly-stamp"; document.body.appendChild(d); });
const warmInfo = await p.evaluate(() => window.__heroBench.post.info);
console.log("post", JSON.stringify(warmInfo));
const cutAt = async () => p.evaluate(() => { const { hero } = window.__heroBench, d = hero.direction; return d.arrivalEndS + hero.circleInfo.landAt + 2.6; });
let cut = await cutAt();
while (!Number.isFinite(cut)) { await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__heroBench.step(1 / 60); }); cut = await cutAt(); }
const SECONDS = await p.evaluate(() => window.__heroBench.fly ? null : null) ?? 1.0;
const from = cut - SECONDS - Number(PRE), to = cut + Number(POST);
console.log("cut at", cut.toFixed(3), "filming", from.toFixed(3), "→", to.toFixed(3));
await p.evaluate((from) => { const B = window.__heroBench; while (B.hero.direction.storyT < from) B.step(1 / 60); }, from);
const log = [];
for (let i = 0; ; i++) {
  const r = await p.evaluate(() => {
    const B = window.__heroBench;
    B.step(1 / 60);
    const f = B.fly, t = B.hero.direction.storyT;
    const fi = B.post.flyInfo;
    document.getElementById("fly-stamp").textContent = `STORY ${t.toFixed(3)}   u ${f.u.toFixed(3)}   scale ${f.u < 0 ? "-" : f.scale.toFixed(2)}   shot 6 drawn ${f.u < 0 ? "-" : (f.share * 100).toFixed(1) + "%"}`;
    return { t, u: f.u, scale: f.scale, cover: f.cover, share: f.share, box: fi.box, point: fi.point };
  });
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/f${String(i).padStart(5, "0")}.png` });
  log.push(r);
  if (r.t >= to) break;
}
fs.writeFileSync(`${OUT}/log.json`, JSON.stringify({ cut, log }, null, 1));
const info = await p.evaluate(() => ({ post: window.__heroBench.post.info, fly: window.__heroBench.post.flyInfo }));
await b.close();
console.log("frames", log.length, "post", JSON.stringify(info));
for (const r of log.filter((_, i) => i % 6 === 0 || _.u >= 0.9)) console.log(JSON.stringify({ t: +r.t.toFixed(3), u: +r.u.toFixed(3), s: +r.scale.toFixed(2), cover: +r.cover.toFixed(3), share: +r.share.toFixed(3), box: r.box, point: r.point.map((x) => +x.toFixed(3)) }));
console.log(`page errors: ${errors.length}`, errors.slice(0, 5));
