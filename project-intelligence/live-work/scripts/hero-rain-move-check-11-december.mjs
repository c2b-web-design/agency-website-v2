// THE RAIN CLOSE-UP's MOVE (11 December 2026; D-101): a FRESH headless Chrome at Carl's window, from HOME, the panel hidden.
// The camera vs `rainMovePoseAt` from the wash's first showing (live) to the cut (live `clothInS`): worst error (cm), the move's
// progress at the cut; frames at the move's start, +1.4 s (the code drops), just before the cut → argv[2].
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => { const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function("module", "exports", "require", src)(m, m.exports, () => ({})); return m.exports; };
const dir = load("components/hero/hero-direction.ts");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => (window.__heroBench?.hero?.rainInfo?.wash ?? 0) >= 0.02, null, { timeout: 240000, polling: 100 });
await p.addStyleTag({ content: ".lil-gui { display: none !important; }" });
await p.evaluate(() => { const h = window.__heroBench; window.__rec = []; const step = () => { const d = h.hero.direction; window.__rec.push({ T: d.storyT, wash: h.hero.rainInfo?.wash ?? 0, cin: d.clothInS, cam: h.camera.position.toArray() }); if (!(d.storyT > d.clothInS)) requestAnimationFrame(step); }; requestAnimationFrame(step); });
const se = await p.evaluate(() => window.__heroBench.hero.direction.storyT); // ~ the wash's first showing (the player latches its own)
await p.waitForFunction((t) => window.__heroBench.hero.direction.storyT >= t, se + 0.1, { polling: 16, timeout: 60000 }); await p.screenshot({ path: `${out}/1-steam-end.png` });
await p.waitForFunction((t) => window.__heroBench.hero.direction.storyT >= t, se + 1.4, { polling: 16, timeout: 60000 }); await p.screenshot({ path: `${out}/2-code-drops.png` });
await p.waitForFunction(() => { const d = window.__heroBench.hero.direction; return d.storyT >= 32.45 || Number.isFinite(d.clothInS); }, null, { polling: 16, timeout: 60000 }); await p.screenshot({ path: `${out}/3-pre-cut.png` });
await p.waitForFunction(() => Number.isFinite(window.__heroBench.hero.direction.clothInS) && window.__heroBench.hero.direction.storyT > window.__heroBench.hero.direction.clothInS + 0.2, null, { polling: 16, timeout: 60000 });
const rec = await p.evaluate(() => window.__rec);
const cin = rec.at(-1).cin; let worst = 0;
const wa = rec.find((r) => r.wash >= dir.RAIN_MOVE.washStart)?.T ?? se;
for (const r of rec) { if (r.T < wa || r.T >= cin) continue; const w = dir.rainMovePoseAt(r.T - wa); const v = [w.x * K, w.y * K + FLOOR, w.z * K]; worst = Math.max(worst, Math.hypot(r.cam[0] - v[0], r.cam[1] - v[1], r.cam[2] - v[2]) / K); }
console.log(`the wash shows ${wa.toFixed(2)}; cut ${cin.toFixed(2)}; the move ${((cin - wa) / dir.RAIN_MOVE.moveS * 100).toFixed(0)}% through at the cut; worst camera error ${worst.toFixed(2)} cm`);
await b.close();
