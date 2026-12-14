// THE LANDING's CPU: WHAT renderer.render DOES (14 December 2026; D-101). Carl: "Theres a drop when the logo junps".
// `hero-jump-cpu-14-december.mjs` found ~16 ms CPU a frame at STORY 3.2–4.8 (render ~11 ms; ~4 ms a second later). One
// headless load, a CDP CPU profile (100 µs) over STORY 3.2–4.8 and, for comparison, 5.2–6.4; prints the top functions by
// SELF time (ms per frame, file:line) and the top by INCLUSIVE time under `render`.
// ⚠ NOT WATCHED: the GPU; Carl's Chrome; production (dev: three unminified, the names readable); the profiler's overhead.
import { chromium } from "playwright";
const W = [["LANDING", 3.2, 4.8], ["AFTER", 5.2, 6.4]];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
await p.evaluate(() => { const { hero } = window.__heroBench; window.__n = 0; const o = hero.update.bind(hero); hero.update = (...a) => { window.__n++; return o(...a); }; });
const cdp = await ctx.newCDPSession(p);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.setSamplingInterval", { interval: 100 });
const story = () => p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyStarted ? d.storyT : -1; });
for (const [name, a, z] of W) {
  while ((await story()) < a) await p.waitForTimeout(20);
  const n0 = await p.evaluate(() => window.__n);
  await cdp.send("Profiler.start");
  while ((await story()) < z) await p.waitForTimeout(20);
  const { profile: pr } = await cdp.send("Profiler.stop");
  const frames = (await p.evaluate(() => window.__n)) - n0;
  const byId = new Map(pr.nodes.map((n) => [n.id, n]));
  const parent = new Map();
  for (const n of pr.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const key = (n) => `${n.callFrame.functionName || "(anon)"} ${n.callFrame.url.split("/").pop().split("?")[0]}:${n.callFrame.lineNumber + 1}`;
  const self = new Map(), underRender = new Map();
  for (let i = 0; i < pr.samples.length; i++) {
    const dt = (pr.timeDeltas[i + 1] ?? 0) / 1000;
    const leaf = byId.get(pr.samples[i]);
    self.set(key(leaf), (self.get(key(leaf)) ?? 0) + dt);
    const chain = [];
    for (let id = pr.samples[i]; id !== undefined; id = parent.get(id)) chain.push(byId.get(id));
    const ri = chain.findIndex((n) => n.callFrame.functionName === "render" && /Renderer/.test(n.callFrame.url));
    if (ri >= 0) { const seen = new Set(); for (const n of chain.slice(0, ri)) { const k = key(n); if (!seen.has(k)) { seen.add(k); underRender.set(k, (underRender.get(k) ?? 0) + dt); } } }
  }
  const top = (m, k) => [...m].sort((x, y) => y[1] - x[1]).slice(0, k).map(([f, ms]) => `      ${(ms / frames).toFixed(2)} ms/frame  ${f}`).join("\n");
  console.log(`\n${name} (STORY ${a}–${z}, ${frames} frames)\n   SELF:\n${top(self, 18)}\n   INCLUSIVE under Renderer.render:\n${top(underRender, 22)}`);
}
await b.close();
console.log("\n⚠ NOT WATCHED: the GPU; Carl's Chrome; production; the profiler's overhead.");
