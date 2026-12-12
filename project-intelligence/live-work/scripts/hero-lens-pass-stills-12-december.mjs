// THE LENS PASS's PICTURE, A/B (12 December 2026, session 2; D-101; `components/hero/hero-lens.ts`; structural note step 1).
// Does drawing through the one scene pass (no effect) change the picture? ONE page on `?lens=pass`, its loop stopped, the
// opening replayed (`openingAgain`) and frame-stepped at 1/30 s, each step drawn STRAIGHT to the screen; at each moment the
// SAME frozen state drawn both ways (no step between): `direct` (renderer.render) then `pass` (lens.render). Moments from the
// scene's own clocks: the opening lit at HOME before the move; the logo's fade half in (alpha-to-coverage); the blobs mid-dance;
// the steam (rain 1.5 s) and the rain (6 s), each at HOME and from Carl's close-up pose. The 2D headline layer hidden (the 3D
// alone is compared). Diffs: `hero-lens-pass-diff-12-december.py`.
// ⚠ NOT WATCHED: the edit's camera (HOME and one close-up only); phases 3–5; the HTML hand-over's registration with the 2D
// (the 2D is hidden here); anything that varies run to run (the random rain is the same state for both draws of a pair).
// argv: out dir.
import { chromium } from "playwright";
const [OUT] = process.argv.slice(2);
if (!OUT) throw new Error("usage: node hero-lens-pass-stills-12-december.mjs <out dir>");
const CLOSE = { position: [380.5, -236, 611.8], target: [553.4, -226.4, 142], fov: 45 };
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero?lens=pass", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.lens && window.__heroBench.hero?.logo && window.__heroBench.hero.openingInfo?.t > 0, null, { timeout: 240000, polling: 10 });
await p.evaluate(() => window.__heroBench.renderer.setAnimationLoop(null));
await p.addStyleTag({ content: ".lil-gui, nextjs-portal, #hero-flow-2d { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
// wait for the warm-up (both paths then draw from built pipelines where they can)
await p.waitForFunction(() => window.__heroBench.hero.warmed === true, null, { timeout: 240000 });
await p.evaluate(() => {
  const { hero, controls } = window.__heroBench;
  if (controls) controls.enabled = false;
  window.__heroBench.scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.openingAgain();
  window.__home = { p: window.__heroBench.camera.position.toArray(), q: window.__heroBench.camera.quaternion.toArray(), fov: window.__heroBench.camera.fov };
});
// step until `until` holds; drawn straight each frame
const stepTo = (until) => p.evaluate(async (until) => {
  const { hero, renderer, scene, camera } = window.__heroBench;
  const test = new Function("h", `return (${until});`);
  for (let f = 0; f < 120 * 30; f++) {
    if (test(hero)) return { ok: true, f };
    hero.update(1 / 30);
    hero.compute(renderer);
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => r()));
  }
  return { ok: false };
}, until);
const pair = async (name, pose) => {
  for (const mode of ["direct", "pass"]) {
    const info = await p.evaluate(async ({ mode, pose }) => {
      const { hero, renderer, scene, camera, lens } = window.__heroBench;
      const H = window.__home;
      if (pose) {
        camera.position.set(...pose.position);
        camera.fov = pose.fov;
        camera.updateProjectionMatrix();
        camera.lookAt(...pose.target);
      } else {
        camera.position.fromArray(H.p);
        camera.quaternion.fromArray(H.q);
        camera.fov = H.fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld(true);
      if (mode === "pass") lens.render();
      else renderer.render(scene, camera);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      // put the camera back at HOME for the stepping
      camera.position.fromArray(H.p);
      camera.quaternion.fromArray(H.q);
      camera.fov = H.fov;
      camera.updateProjectionMatrix();
      const d = hero.direction;
      return { openingT: d.openingT, storyT: +d.storyT.toFixed(2), rain: hero.rainInfo ? +(hero.rainInfo.t - hero.rainInfo.leadS).toFixed(2) : null, logoOpacity: hero.openingInfo.logoOpacity };
    }, { mode, pose });
    await p.screenshot({ path: `${OUT}/${name}-${mode}.png` });
    console.log(name, mode, JSON.stringify(info));
  }
};
const go = async (name, until, poses) => {
  const r = await stepTo(until);
  if (!r.ok) { console.log(name, "NOT REACHED"); return false; }
  await pair(`${name}-home`, null);
  if (poses) await pair(`${name}-close`, CLOSE);
  return true;
};
await go("1-opening-lit", "h.openingInfo.lit >= 0.99 && h.openingInfo.headDepth >= 0.99 && !h.direction.storyStarted");
await go("2-logo-fade-half", "h.openingInfo.logoOpacity >= 0.5");
await go("3-blobs-dance", "h.direction.storyStarted && h.direction.storyT >= (h.direction.touchdownS + h.direction.arrivalEndS) / 2");
await go("4-steam", "h.rainInfo && h.rainInfo.t - h.rainInfo.leadS >= 1.5", true);
await go("5-rain", "h.rainInfo && h.rainInfo.t - h.rainInfo.leadS >= 6", true);
console.log("errors", errors.length, JSON.stringify(errors.slice(0, 5)));
await b.close();
