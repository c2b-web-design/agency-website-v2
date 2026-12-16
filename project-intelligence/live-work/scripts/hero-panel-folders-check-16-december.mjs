// THE PANEL's FOLDERS RELOAD AS LEFT (16 December 2026; hero-bench.tsx FOLDERS_KEY). A fresh profile: load /proto/hero, read
// every folder open (the default); click the titles of "Floor", "Rain" and the nested "Cloth / material" closed and "Floor"
// open again then closed; reload; read each folder's state. PASS when exactly those three are closed and every other is open.
// Also: the Glow folder's title (only with ?post=on; argv[2] the query, default "?post=on").
// NOT WATCHED: animation of the open (lil-gui's own); other browsers' storage; the panel's scroll position.
import { chromium } from "playwright";
const Q = process.argv[2] ?? "?post=on";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
const url = `http://localhost:3000/proto/hero${Q}`;
const ready = () => p.waitForFunction(() => document.querySelectorAll(".lil-gui .title").length > 10 && window.__heroBench, null, { timeout: 300000, polling: 200 });
const state = () => p.evaluate(() => [...document.querySelectorAll(".lil-gui.lil-gui:not(.root)")].map((el) => {
  const path = []; let e = el; while (e && !e.classList.contains("root")) { const t = e.querySelector(":scope > .title"); if (t) path.unshift(t.textContent.trim()); e = e.parentElement?.closest(".lil-gui"); }
  return [path.join(" / "), el.classList.contains("closed")];
}));
await p.goto(url, { waitUntil: "load" }); await ready();
const before = await state();
console.log("folders:", before.length, "closed at first load:", before.filter(([, c]) => c).length);
console.log("glow titles:", before.map(([n]) => n).filter((n) => /^Glow/.test(n)));
const click = (path) => p.evaluate((path) => {
  const el = [...document.querySelectorAll(".lil-gui:not(.root)")].find((el) => {
    const parts = []; let e = el; while (e && !e.classList.contains("root")) { const t = e.querySelector(":scope > .title"); if (t) parts.unshift(t.textContent.trim()); e = e.parentElement?.closest(".lil-gui"); }
    return parts.join(" / ") === path;
  });
  el.querySelector(":scope > .title").click();
}, path);
const want = ["Floor", "Rain", "Cloth / material"];
for (const w of [...want, "Floor", "Floor"]) await click(w);
await p.reload({ waitUntil: "load" }); await ready();
await p.waitForTimeout(3000);
const after = await state();
const closed = after.filter(([, c]) => c).map(([n]) => n);
console.log("closed after reload:", closed);
const pass = closed.length === want.length && want.every((w) => closed.includes(w));
console.log(pass ? "PASS" : "FAIL", `(${after.length} folders read)`);
await b.close();
