// THE CUT TO THE DRYING's ESTABLISHING SHOT (11 December 2026; D-101). A FRESH headless Chrome at Carl's window, /proto/hero
// from HOME, the panel hidden: the camera vs `dryPose` from the cloth's fade-in (live `clothInS`) for 3 s (worst error, cm);
// frames 0.2 s before the cut, just after, +1.5 s, +3 s → argv[2].
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => Number.isFinite(window.__heroBench?.hero?.direction?.landS), null, { timeout: 240000, polling: 200 });
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
await p.waitForFunction(() => window.__heroBench.hero.direction.storyT >= 32.3, null, { timeout: 120000, polling: 16 });
await p.screenshot({ path: `${out}/1-before.png` });
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.direction.clothInS), null, { timeout: 60000, polling: 16 });
await p.evaluate(() => { const h = window.__heroBench; window.__rec = []; const step = () => { const d = h.hero.direction; window.__rec.push({ T: d.storyT, cin: d.clothInS, cam: h.camera.position.toArray() }); if (d.storyT < d.clothInS + 3.2) requestAnimationFrame(step); }; requestAnimationFrame(step); });
await p.waitForTimeout(100); await p.screenshot({ path: `${out}/2-after.png` });
await p.waitForTimeout(1400); await p.screenshot({ path: `${out}/3-plus1.5.png` });
await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/4-plus3.png` });
const rec = await p.evaluate(() => window.__rec);
const want = dir.dryPose(); const w = [want.x * K, want.y * K + FLOOR, want.z * K];
let worst = 0; for (const r of rec) if (r.T >= r.cin) worst = Math.max(worst, Math.hypot(r.cam[0] - w[0], r.cam[1] - w[1], r.cam[2] - w[2]) / K);
console.log(`cloth in ${rec[0].cin.toFixed(2)}; frames ${rec.length}; worst camera error ${worst.toFixed(2)} cm; errors ${errs.length ? errs.join(" | ") : "none"}`);
await b.close();
