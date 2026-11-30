// FILM 3, THE DISCUSSION: THE HOME PAGE AS IT IS NOW, SCROLLING (30 November 2026; Carl: "give them more picture" — the
// three.js description, lines 1-2: "Most websites are built with HTML and CSS. Think of a printed page ..."). READ-ONLY.
// `/` at Carl's window (1896 x 946), the scrollbar gutter off from the first layout, settled 4 s, then frame-stepped: each
// frame scrolls to an eased position (one and a half screens over argv[3] s, a 2 s hold at each end) and is screenshotted.
// ⚠ Screenshots of a live page: true positions, not live playback's frame rate. Out (argv[2]): frames/, film.mp4 (30 fps).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const [OUT, LEN = "20"] = process.argv.slice(2);
const FR = `${OUT}/frames`;
rmSync(FR, { recursive: true, force: true });
mkdirSync(FR, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important;scroll-behavior:auto!important} nextjs-portal{display:none!important}"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/", { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(4000);
const total = Math.round(Number(LEN) * 30), hold = 60;
const dist = await p.evaluate(() => Math.min(document.documentElement.scrollHeight - innerHeight, innerHeight * 1.5));
for (let f = 0; f < total; f++) {
  const u = Math.min(1, Math.max(0, (f - hold) / (total - 2 * hold)));
  const y = dist * (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
  await p.evaluate(async (y) => { window.scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, y);
  await p.screenshot({ path: `${FR}/${String(f).padStart(4, "0")}.png` });
}
await b.close();
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", "30", "-i", `${FR}/%04d.png`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", `${OUT}/film.mp4`]);
console.log(`frames ${total}, scrolled ${Math.round(dist)} px; page errors: ${errors.length}`, errors);
