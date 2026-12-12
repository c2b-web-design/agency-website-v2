// THE BLOBS UNDER THE CODE SKY, STILLS (12 December 2026; D-101; `courtyard-code-sky-12-december.py`). FRAME-STEPPED (the
// bench's loop stopped; the scene stepped exactly 1/30 s): the story to the blobs' arc, the camera put on the edit's own pose
// (`blobsPoseAt`, `hero-direction.ts`) at arc progress 0.2 / 0.5 / 0.8, and Carl's close-up pose of the blobs if given.
// Carl's window 1920 x 945. argv: out dir, tag. NOT WATCHED: live playback; the map's load time.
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
const [OUT, TAG = "take"] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const K = 4.41087572266, FLOOR = -437.5;
const hu = (p) => [p.x * K, p.y * K + FLOOR, p.z * K];
const M = dir.BLOBS_SHOT.moveS;
const poses = [0.2, 0.5, 0.8].map((u) => {
  const s = dir.blobsPoseAt(dir.shot1Ease(u));
  const [tx, ty, tz] = s.target;
  return { u, position: hu(s), target: hu({ x: tx, y: ty, z: tz }), fov: s.fov };
});
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.warmed === true && window.__heroBench.hero.direction, null, { timeout: 240000 });
await p.waitForTimeout(2000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
for (const pose of poses) {
  const info = await p.evaluate(async ({ pose, M }) => {
    const { hero, renderer, scene, camera, controls } = window.__heroBench;
    renderer.setAnimationLoop(null);
    if (controls) controls.enabled = false;
    scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
    hero.replayArrival();
    hero.update(0);
    let n = 0;
    const d = () => hero.direction;
    while (n++ < 30 * 60) {
      const at = d().arrivalEndS - 0.4 + pose.u * M;
      if (d().storyStarted && d().storyT >= at) break;
      hero.update(1 / 30);
      hero.compute(renderer);
    }
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { storyT: d().storyT };
  }, { pose, M });
  await p.screenshot({ path: `${OUT}/${TAG}-arc${pose.u}.png` });
  console.log(TAG, "arc", pose.u, "storyT", info.storyT?.toFixed(2));
}
await b.close();
console.log("page errors", errs.length, errs.slice(0, 3));
