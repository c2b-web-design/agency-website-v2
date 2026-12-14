// THE LOGO's GENERATED SHADERS (14 December 2026; D-101): three's pipeline creation hooked as soon as the renderer exists
// (as `hero-warm-miss-12-december.mjs`), every pipeline built for "hero logo" kept; the story material's (the longest
// fragment) written to argv[2] as logo.vert.wgsl / logo.frag.wgsl. For reading how the material's nodes are emitted.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.renderer?.backend, null, { timeout: 240000, polling: 5 });
await p.evaluate(() => {
  const backend = window.__heroBench.renderer.backend;
  window.__logoShaders = [];
  const orig = backend.createRenderPipeline.bind(backend);
  backend.createRenderPipeline = (ro, promises) => {
    try {
      if (ro.object?.name === "hero logo") { const st = ro.getNodeBuilderState(); window.__logoShaders.push({ mat: ro.material?.type, v: st.vertexShader, f: st.fragmentShader }); }
    } catch {}
    return orig(ro, promises);
  };
});
await p.waitForFunction(() => window.__heroBench.hero?.direction?.storyStarted, null, { timeout: 240000, polling: 100 });
const s = await p.evaluate(() => window.__logoShaders.map((x) => ({ mat: x.mat, vl: x.v.length, fl: x.f.length, v: x.v, f: x.f })));
await b.close();
console.log(s.map((x) => `${x.mat} vert ${x.vl} frag ${x.fl}`).join("\n"));
const big = s.sort((a, c) => c.fl - a.fl)[0];
writeFileSync(`${OUT}/logo.frag.wgsl`, big.f);
writeFileSync(`${OUT}/logo.vert.wgsl`, big.v);
