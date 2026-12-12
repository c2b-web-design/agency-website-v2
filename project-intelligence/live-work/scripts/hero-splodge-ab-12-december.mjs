// THE LIGHT BLUE SPLODGE ON THE b, A/B (12 December 2026; D-101). Carl: "just before it cuts, theres a shade of blue that
// looks out of place. a light blue splodge" ... "its where the straight line is on the b". FRAME-STEPPED to story AT (just
// before the cut to the drying wide, measured at 32.67 s), the camera on the edit's own rain close-up (`rainMovePoseAt`, the
// wash's first showing latched as the bench does), then THE SAME MOMENT rendered: (a) as built, (b) the wet coat 0, (c) the
// temperature off (the colour from the run-off front), (d) the cold probe (thresholds 0.15-0.17: cooled beyond the air), (e)
// the wet floor off. Carl's window 1920 x 945. argv: out dir, AT. NOT WATCHED: other moments.
import { chromium } from "playwright";
import fs from "node:fs";
import ts from "typescript";
const [OUT, AT = "32.5"] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const dirSrc = ts.transpileModule(fs.readFileSync("components/hero/hero-direction.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.warmed === true && window.__heroBench.hero.direction, null, { timeout: 240000 });
await p.waitForTimeout(2000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
const info = await p.evaluate(({ src, AT }) => {
  const m = { exports: {} };
  new Function("module", "exports", "require", src)(m, m.exports, () => ({}));
  const D = m.exports;
  const { hero, renderer, scene, camera, controls } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.replayArrival();
  hero.update(0);
  let washAt = NaN, n = 0;
  for (;;) {
    const d = hero.direction;
    if (Number.isNaN(washAt) && (hero.rainInfo?.wash ?? 0) >= D.RAIN_MOVE.washStart) washAt = d.storyT;
    if (d.storyStarted && d.storyT >= AT) break;
    if (n++ > 30 * 120) throw new Error("never reached");
    hero.update(1 / 30);
    hero.compute(renderer);
  }
  const d = hero.direction;
  const pose = D.rainMovePoseAt(d.storyT - washAt);
  const U = 4.41087572266, F = -437.5;
  camera.position.set(pose.x * U, pose.y * U + F, pose.z * U);
  camera.lookAt(pose.target[0] * U, pose.target[1] * U + F, pose.target[2] * U);
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  return { storyT: d.storyT, wash: hero.rainInfo?.wash };
}, { src: dirSrc, AT: Number(AT) });
console.log(JSON.stringify(info));
const shot = async (name, set) => {
  await p.evaluate(async (set) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    hero.wet.coat = set.coat;
    hero.heat.on = set.heat;
    hero.heat.redBelow = set.red;
    hero.heat.blueAbove = set.blue;
    hero.wetFloor.on = set.floor;
    hero.update(0);
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, set);
  await p.screenshot({ path: `${OUT}/${name}.png` });
};
const coat = await p.evaluate(() => window.__heroBench.hero.wet.coat);
const base = { coat, heat: true, red: 0.1, blue: 0.8, floor: true };
await shot("a-as-built", base);
await shot("b-coat-0", { ...base, coat: 0 });
await shot("c-heat-off", { ...base, heat: false });
await shot("d-cold-probe", { ...base, red: 0.15, blue: 0.17 });
await shot("e-floor-off", { ...base, floor: false });
// (f) NO IN-BETWEEN: any point begun to cool shown fully cold — Carl: "is it not a coincidence that where the 2 straight lines
// were these are there?" — if the splodge goes, it is the red→blue BLEND (the two studios mixed), not the softbox
await shot("f-no-between", { ...base, red: 0.02, blue: 0.03 });
await b.close();
