// THE POST FOUNDATION's BUILDS IN THE LIVE LOOP (14 December 2026, session 2; D-101; `hero-post.ts`, the probe). A COPY of
// `hero-warm-miss-12-december.mjs` (its method unchanged, below) with the page on `?post=<mode>` (off | shot1 | always): every
// render pipeline built SYNCHRONOUSLY in the loop, why the warm-up missed it, and every frame over 100 ms — so the switch
// into shot 1's window and the foundation's first use can be compared with the plain path. Prints the foundation's own
// counters at the end. argv: off|shot1|always.
// WHY THE WARM-UP MISSES (12 December 2026, session 2; D-101). `hero-lens-sync-builds-12-december.mjs` found render pipelines
// built SYNCHRONOUSLY at their first draw even straight to the screen (the steam, the rain's drops and splashes, the floor's
// heat, the pool film, the code drops — at the rain's first landing, story ~25.7 s). For each object built synchronously in
// the loop, this compares the key three r185 built it under at the WARM-UP (async, `compileAsync`) with the key at the
// DRAW: the pipeline key's parts (`WebGPUBackend.getRenderCacheKey`, split) and whether the vertex / fragment SHADER text
// differs (a different program = new pipeline whatever the key). Prints only the parts that differ.
// Also: every pipeline RELEASE (three's `Pipelines._releasePipeline`) with the object being built when it happened, and
// every frame over 100 ms in the loop, with the scene's clocks and the synchronous builds since the frame before.
// ⚠ NOT WATCHED: objects never warmed at all (reported as "no async build"); compute pipelines. argv: direct|pass.
import { chromium } from "playwright";
const MODE = process.argv[2] ?? "off";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto(`http://localhost:3000/proto/hero?post=${MODE}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.renderer, null, { timeout: 240000, polling: 5 });
const r = await p.evaluate(() => new Promise((res) => {
  const { renderer, hero } = window.__heroBench;
  const backend = renderer.backend;
  // the first differing lines of two shader texts (the shader's own words, to name the cause)
  const lines = (a, b) => { const A = a.split("\n"), B = b.split("\n"); const out = []; for (let i = 0; i < Math.max(A.length, B.length) && out.length < 4; i++) if (A[i] !== B[i]) out.push(`L${i}: warm «${(A[i] ?? "").trim().slice(0, 140)}» draw «${(B[i] ?? "").trim().slice(0, 140)}»`); return out; };
  const LABELS = ["transparent", "blending", "premultipliedAlpha", "blendSrc", "blendDst", "blendEquation", "blendSrcAlpha", "blendDstAlpha", "blendEquationAlpha", "colorWrite", "depthWrite", "depthTest", "depthFunc", "stencilWrite", "stencilFunc", "stencilFail", "stencilZFail", "stencilZPass", "stencilFuncMask", "stencilWriteMask", "side", "frontFaceCW", "samples", "colorSpace", "colorFormat", "depthStencilFormat", "topology", "geometry", "clipping"];
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const read = (ro) => {
    const st = ro.getNodeBuilderState();
    return { ro, ids: { object: ro.object?.id, material: ro.material?.id, materialVersion: ro.material?.version, scene: ro.scene?.id, camera: ro.camera?.id, cameraName: ro.camera?.name || ro.camera?.type, lightsNode: ro.lightsNode?.id, lights: ro.lightsNode?.getLights?.().length, context: ro.context?.id, clipping: ro.clippingContext?.cacheKey, passId: ro.passId }, key: backend.getRenderCacheKey(ro).split(","), vs: hash(st.vertexShader), fs: hash(st.fragmentShader), fsLen: st.fragmentShader.length, vText: st.vertexShader, fText: st.fragmentShader };
  };
  // releases: which object's build released which pipeline, and when
  const pipes = renderer._pipelines;
  const releases = [];
  let current = "";
  const origGet = pipes.getForRender.bind(pipes);
  pipes.getForRender = (ro, promises) => { current = `${ro.object?.name || ro.object?.type} / ${ro.material?.name || ro.material?.type}`; return origGet(ro, promises); };
  const origRel = pipes._releasePipeline.bind(pipes);
  pipes._releasePipeline = (pl) => { releases.push({ by: current, story: +hero.direction.storyT.toFixed(2), opening: +hero.direction.openingT.toFixed(2), looping: performance.getEntriesByName("hero:FirstCompileDone").length > 0 }); return origRel(pl); };
  const orig = backend.createRenderPipeline.bind(backend);
  const warm = new Map(); // object uuid + material uuid -> reads at async builds
  const warmByMaterial = new Map(); // material uuid -> reads (a warm on ANOTHER object with the same material: full-screen quads)
  const misses = [];
  const longs = [];
  let sinceFrame = [];
  let last = 0;
  backend.createRenderPipeline = (ro, promises) => {
    const id = `${ro.object?.uuid}|${ro.material?.uuid}`;
    const name = `${ro.object?.name || ro.object?.type} / ${ro.material?.name || ro.material?.type}`;
    try {
      const rd = read(ro);
      if (promises) {
        if (!warm.has(id)) warm.set(id, []);
        warm.get(id).push(rd);
        const mid = ro.material?.uuid;
        if (!warmByMaterial.has(mid)) warmByMaterial.set(mid, []);
        warmByMaterial.get(mid).push(rd);
      } else if (performance.getEntriesByName("hero:FirstCompileDone").length) {
        sinceFrame.push(name);
        const ws = warm.get(id) ?? warmByMaterial.get(ro.material?.uuid);
        if (!ws) misses.push({ name, story: +hero.direction.storyT.toFixed(2), why: "no async build for this object + material" });
        else {
          const w = ws.at(-1);
          const diff = [];
          w.key.forEach((v, i) => { if (v !== rd.key[i]) diff.push(`${LABELS[i] ?? i}: warm "${v}" draw "${rd.key[i]}"`); });
          if (w.ro === rd.ro) diff.push("SAME render object (rebuilt in place)");
          else for (const [k, v] of Object.entries(w.ids)) if (v !== rd.ids[k]) diff.push(`render object ${k}: warm ${v} draw ${rd.ids[k]}`);
          if (w.key.length !== rd.key.length) diff.push(`key length ${w.key.length} vs ${rd.key.length}`);
          if (w.vs !== rd.vs) diff.push("vertex shader differs", ...lines(w.vText, rd.vText));
          if (w.fs !== rd.fs) diff.push(`fragment shader differs (${w.fsLen} vs ${rd.fsLen} chars)`, ...lines(w.fText, rd.fText));
          misses.push({ name, story: +hero.direction.storyT.toFixed(2), warmBuilds: ws.length, diff: diff.length ? diff : ["NOTHING differs from the last warm build (the warm pipeline was released, or keyed elsewhere)"] });
        }
      }
    } catch (e) { misses.push({ name, error: String(e).slice(0, 120) }); }
    return orig(ro, promises);
  };
  const t0 = performance.now();
  const step = (now) => {
    if (performance.getEntriesByName("hero:FirstCompileDone").length) {
      if (last && now - last > 100) { const d = hero.direction; longs.push({ ms: +(now - last).toFixed(0), opening: +d.openingT.toFixed(2), story: +d.storyT.toFixed(2), builds: sinceFrame }); }
      last = now;
      sinceFrame = [];
    }
    const rainT = hero.rainInfo ? hero.rainInfo.t - hero.rainInfo.leadS : -Infinity;
    if (rainT >= 8 || performance.now() - t0 > 180000) res({ misses, longs, releases, post: window.__heroBench.post?.info ?? null, postWarmDone: performance.getEntriesByName("hero:PostWarmDone")[0]?.startTime ?? null, loopAt: performance.getEntriesByName("hero:FirstCompileDone")[0]?.startTime ?? null });
    else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}));
console.log(`mode ${MODE}: ${r.misses.length} synchronous builds in the loop`);
for (const m of r.misses) console.log(JSON.stringify(m));
console.log(`pipeline releases: ${r.releases.length}`);
for (const x of r.releases) console.log("release", JSON.stringify(x));
console.log(`frames over 100 ms: ${r.longs.length}`);
for (const l of r.longs) console.log(JSON.stringify(l));
console.log("post:", JSON.stringify(r.post), "warm done (ms after load):", r.postWarmDone && Math.round(r.postWarmDone), "loop started:", r.loopAt && Math.round(r.loopAt));
console.log("⚠ NOT WATCHED: objects never warmed at all are listed, not judged; compute pipelines; anything after the rain's 8 s.");
await b.close();
