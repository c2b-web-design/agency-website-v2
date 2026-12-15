// THE ARCHES' SWEEP: STILLS ACROSS THE WHOLE EDIT, REAL TIME (15 December 2026; D-101). The page PLAYING (the opening
// waits on real-time page animations, so a stepped run cannot reach shot 1's arc: the 15 December one-bay stills missed it);
// a screenshot as each moment is reached: HOME, shot 1's arc at fractions of its move (`SHOT1.moveS` 4.4 s from `moveAt` on
// the opening's clock), then STORY times. Stamped. NOT WATCHED: motion; the exact frame (real time: the first frame at or
// after each moment). argv: out dir.
import { chromium } from "playwright";
import fs from "node:fs";
// argv[2] (optional): JSON of marble settings set after the load, e.g. '{"bayGain":0}' (the base look, the arch light off)
const [OUT, MARBLE = ""] = process.argv.slice(2);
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
// (the picture is sampled in the shader since the bays' floor, 15 December: no `material.map` to wait on)
await p.waitForFunction(() => window.__heroBench?.hero?.arches && window.__heroBench.post?.info.warmed, null, { timeout: 300000, polling: 50 });
await p.waitForTimeout(1500);
await p.evaluate(() => { const d = document.createElement("div"); d.id = "stamp"; document.body.appendChild(d); });
if (MARBLE) await p.evaluate((m) => Object.assign(window.__heroBench.hero.marble.settings, JSON.parse(m)), MARBLE);
const at = async (name, cond, arg, label) => {
  await p.waitForFunction(cond, arg, { timeout: 300000, polling: "raf" });
  const t = await p.evaluate((label) => { const d = window.__heroBench.hero.direction; const s = d.storyStarted ? `STORY ${d.storyT.toFixed(2)}` : `opening ${d.openingT.toFixed(2)}`; document.getElementById("stamp").textContent = `${label}   ${s}`; return s; }, label);
  await p.screenshot({ path: `${OUT}/${name}.png` });
  console.log(name, t);
};
await at("00-home", () => { const d = window.__heroBench.hero.direction; return d.moveAt >= 0 && d.openingT >= d.moveAt - 0.2; }, null, "HOME");
for (const f of [0.33, 0.66, 1.0]) await at(`01-shot1-${f}`, (f) => { const d = window.__heroBench.hero.direction; return d.storyStarted || (d.moveAt >= 0 && d.openingT >= d.moveAt + 4.4 * f); }, f, `shot 1, ${Math.round(f * 100)}% of the arc`);
for (const T of [4, 10, 14, 20, 28, 33.45, 38.5, 41.5, 44, 47.5, 50, 53]) await at(`story-${T}`, (T) => { const d = window.__heroBench.hero.direction; return d.storyStarted && d.storyT >= T; }, T, "");
await b.close();
console.log(`page errors: ${errors.length}`, errors.slice(0, 3));
