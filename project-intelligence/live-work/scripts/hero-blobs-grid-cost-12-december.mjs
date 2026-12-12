// THE BLOBS' GRID: OUTLINE AGAINST COST (12 December 2026; D-101). Carl: "it would be better if the outline of the blobs are
// not faceted. Think how mercury looks or dare i sat it the T-100" ... "T-1000". The outline's facets are the marching cubes'
// grid (`settings.resolution`, 28). FRAME-STEPPED to the blobs' arc at progress 0.5 (the camera on `blobsPoseAt`), then AT
// THAT ONE MOMENT for each grid size: the CPU time of the field's rebuild (`hero.update(0)`: `updateCubes` and the
// polygonise, the median of 15), the triangles drawn (the liquid mesh's draw count; the buffer holds 100,000), and a still.
// Carl's window 1920 x 945. argv: out dir, sizes (comma). ⚠ NOT WATCHED: the GPU's cost of the larger mesh (small against
// the CPU's here, unmeasured); a moment other than this one (the most blobs out is not guaranteed); live playback.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const load = (f) => {
  const src = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", "require", src)(m, m.exports, () => ({}));
  return m.exports;
};
const dir = load("components/hero/hero-direction.ts");
const [OUT, SIZES = "28,40,48,56,64", CLOSE = "0"] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const hu = (p) => [p.x * K, p.y * K + FLOOR, p.z * K];
const s = dir.blobsPoseAt(dir.shot1Ease(0.5));
const far = hu(s), tgt = hu({ x: s.target[0], y: s.target[1], z: s.target[2] });
const c = Number(CLOSE);
const pose = { position: far.map((v, i) => v + (tgt[i] - v) * c), target: hu({ x: s.target[0], y: s.target[1], z: s.target[2] }), fov: s.fov };
const M = dir.BLOBS_SHOT.moveS;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
const warns = [];
p.on("console", (m) => /MarchingCubes/.test(m.text()) && warns.push(m.text().slice(0, 120)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.warmed === true && window.__heroBench.hero.direction, null, { timeout: 240000 });
await p.waitForTimeout(2000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(({ pose, M }) => {
  const { hero, renderer, scene, camera, controls } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.replayArrival();
  hero.update(0);
  let n = 0;
  // (`direction` is a getter: read it fresh each step)
  const d = () => hero.direction;
  while (n++ < 30 * 60) {
    if (d().storyStarted && d().storyT >= d().arrivalEndS - 0.4 + 0.5 * M) break;
    hero.update(1 / 30);
    hero.compute(renderer);
  }
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
}, { pose, M });
for (const r of SIZES.split(",").map(Number)) {
  const info = await p.evaluate(async (r) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    hero.settings.resolution = r;
    hero.update(0);
    const ts = [];
    for (let i = 0; i < 15; i++) {
      const t0 = performance.now();
      hero.update(0);
      ts.push(performance.now() - t0);
    }
    ts.sort((a, b) => a - b);
    let tris = 0;
    scene.traverse((o) => {
      if (o.isMarchingCubes && o.visible) tris += Math.floor((o.count ?? o.geometry.drawRange.count) / 3);
    });
    renderer.render(scene, camera);
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { r, updateMs: +ts[7].toFixed(1), tris };
  }, r);
  await p.screenshot({ path: `${OUT}/grid-${r}${c ? "-close" : ""}.png` });
  console.log(JSON.stringify(info));
}
// THE OVERFLOW SWEEP: at the largest size, the story stepped from the blobs' arc through the blobs' whole phase (the dance,
// the three taking the disc's mass, the mould) — any "buffers too small" warning from three's MarchingCubes is a hole
const last = Number(SIZES.split(",").at(-1));
const sweep = await p.evaluate((last) => {
  const { hero, renderer } = window.__heroBench;
  hero.settings.resolution = last;
  let n = 0;
  for (; n < 30 * 25; n++) {
    hero.update(1 / 30);
    hero.compute(renderer);
  }
  return { steppedS: n / 30, storyT: hero.direction.storyT };
}, last);
console.log("overflow sweep at", last, JSON.stringify(sweep), "MarchingCubes warnings:", warns.length, warns.slice(0, 2));
await b.close();
console.log("page errors", errs.length, errs.slice(0, 3));
