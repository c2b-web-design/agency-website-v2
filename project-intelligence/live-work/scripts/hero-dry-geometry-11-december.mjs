// THE DRYING's GEOMETRY (11 December 2026, session 2; D-101): what the drying wide must hold, for its move. A FRESH headless
// Chrome at Carl's window, /proto/hero from HOME (the edit playing), the panel hidden. From the cloth's fade-in to 14 s after:
// per frame the story time, the circle's angle, the cloth's opacity and hand, the logo's world bounds in BENCH cm (x from the
// centre line, y above the floor, z out); frames at the gold's start, touchdown, the plinth risen → argv[2]. Prints a summary.
// ⚠ NOT WATCHED: the cloth's own vertices (its place is read from the hand); the plinth's bounds; anything after +14 s.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench?.hero?.direction?.landS), null, { timeout: 240000, polling: 200 });
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.direction.clothInS), null, { timeout: 120000, polling: 16 });
await p.evaluate(({ K, FLOOR }) => {
  const h = window.__heroBench; window.__rec = [];
  const step = () => {
    const d = h.hero.direction, c = h.hero.circleInfo, L = h.hero.logo;
    let box = null;
    if (L && L.geometry) {
      if (!L.geometry.boundingBox) L.geometry.computeBoundingBox();
      L.updateMatrixWorld(true);
      const bb = L.geometry.boundingBox, e = L.matrixWorld.elements; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
        const w = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
        const cm = [w[0] / K, (w[1] - FLOOR) / K, w[2] / K];
        for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], cm[k]); mx[k] = Math.max(mx[k], cm[k]); }
      }
      box = [mn, mx];
    }
    window.__rec.push({ T: d.storyT, cin: d.clothInS, th: c.thetaDeg, op: c.opacity, at: c.at, landAt: c.landAt, goldAt: c.goldAt, hand: [c.clothHandCm, c.clothHandYCm], box, arrEnd: d.arrivalEndS });
    if (d.storyT < d.clothInS + 14) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, { K, FLOOR });
// frames on the story clock
const shots = [["a-cloth-in", 0.3], ["b-circle-start", 2.2], ["c-gold", null], ["d-outline", 5.4], ["e-touchdown", 7.8], ["f-plinth-risen", 13.5]];
for (const [name, dt] of shots) {
  if (dt === null) await p.waitForFunction(() => { const h = window.__heroBench.hero, c = h.circleInfo, d = h.direction; return Number.isFinite(c.goldAt) && d.storyT - d.arrivalEndS >= c.goldAt; }, null, { timeout: 60000, polling: 16 });
  else await p.waitForFunction((dt) => { const d = window.__heroBench.hero.direction; return d.storyT >= d.clothInS + dt; }, dt, { timeout: 60000, polling: 16 });
  await p.screenshot({ path: `${out}/${name}.png` });
}
await p.waitForFunction(() => { const d = window.__heroBench.hero.direction; return d.storyT >= d.clothInS + 14; }, null, { timeout: 60000, polling: 50 });
const rec = await p.evaluate(() => window.__rec);
fs.writeFileSync(`${out}/rec.json`, JSON.stringify(rec));
const r0 = rec[0], last = rec[rec.length - 1];
const f = (v) => v.map((x) => x.toFixed(1)).join(", ");
console.log(`cloth in STORY ${r0.cin.toFixed(2)}; arrival end ${r0.arrEnd.toFixed(2)}; circle at ${last.at} landAt ${last.landAt} goldAt ${last.goldAt} (emit clock); hand ${last.hand}`);
let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
for (const r of rec) if (r.box) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], r.box[0][k]); mx[k] = Math.max(mx[k], r.box[1][k]); }
console.log(`logo over the whole drying: min ${f(mn)} max ${f(mx)} (bench cm)`);
console.log(`logo at the start: ${f(r0.box[0])} → ${f(r0.box[1])}; at the end: ${f(last.box[0])} → ${f(last.box[1])}`);
for (const r of rec.filter((_, i) => i % 20 === 0)) console.log(`T ${r.T.toFixed(2)} th ${r.th} op ${r.op} box y ${r.box ? r.box[0][1].toFixed(0) + "–" + r.box[1][1].toFixed(0) : "-"} z ${r.box ? r.box[0][2].toFixed(0) + "–" + r.box[1][2].toFixed(0) : "-"}`);
console.log(`frames ${rec.length}; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
