// (12 December 2026, session 2; D-101) the null control for `hero-lens-pass-stills-12-december.mjs`. argv: out dir.
// NULL CONTROL for hero-lens-pass-stills: the screenshot must show the LENS's own draw. Direct at the bench's fov, then the
// lens with the fov changed by 10 deg (must differ), then the lens at the bench's fov (must match direct).
import { chromium } from "playwright";
const OUT = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto("http://localhost:3000/proto/hero?lens=pass", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.lens && window.__heroBench.hero.warmed === true, null, { timeout: 240000, polling: 50 });
await p.waitForTimeout(4000);
await p.evaluate(() => window.__heroBench.renderer.setAnimationLoop(null));
await p.addStyleTag({ content: ".lil-gui, nextjs-portal, #hero-flow-2d { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
const shot = async (name, how, dFov) => {
  await p.evaluate(async ({ how, dFov }) => {
    const { renderer, scene, camera, lens } = window.__heroBench;
    const f = camera.fov; camera.fov = f + dFov; camera.updateProjectionMatrix();
    if (how === "pass") lens.render(); else renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    camera.fov = f; camera.updateProjectionMatrix();
  }, { how, dFov });
  await p.screenshot({ path: `${OUT}/null-${name}.png` });
};
await shot("a-direct", "direct", 0);
await shot("b-pass-fov10", "pass", 10);
await shot("c-pass", "pass", 0);
await b.close();
