// THE GLOW ON AND OFF, ONE FROZEN FRAME (14 December 2026, session 2; D-101). Carl, from the blob dance with the text tinted
// red: "show mw 2 still images from about this position and we will compare on and off." The edit played (the director's
// camera) to story T (argv[3], default 9), the loop stopped, the SAME frozen state drawn twice: ON (`__heroBench.draw`: the
// glow at its ramp) and OFF (`renderer.render`: the plain path). Panels hidden; the values drawn burnt in on ON only.
// Carl's window (1896 x 946). NOT WATCHED: any other moment; live playback.
import { chromium } from "playwright";
const [OUT, T = "9"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const CSS = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }";
await p.addInitScript((css) => { const put = () => { const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put(); }, CSS);
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction((T) => { const d = window.__heroBench?.hero.direction; return d && d.storyStarted && d.storyT >= T; }, Number(T), { timeout: 300000, polling: 5 });
// POSE (optional, env): Carl's panel metres — "px,py,pz,tx,ty,tz" — the bench's ruler (the floor at 0), placed as the panel reads it
const POSE = process.env.POSE ? process.env.POSE.split(",").map(Number) : null;
const info = await p.evaluate((POSE) => { const B = window.__heroBench; B.renderer.setAnimationLoop(null);
  if (POSE) { const k = B.hero.unitsPerCm * 100, y0 = B.hero.floorY; B.camera.position.set(POSE[0] * k, POSE[1] * k + y0, POSE[2] * k); B.camera.lookAt(POSE[3] * k, POSE[4] * k + y0, POSE[5] * k); B.camera.updateMatrixWorld(true); } const c = B.camera.position; return { storyT: +B.hero.direction.storyT.toFixed(2), cam: [c.x, c.y, c.z].map((v) => +v.toFixed(1)), glow: { ...B.glow } }; }, POSE);
console.log(JSON.stringify(info));
// FORCE=1: ON drawn at Carl's CEILING whatever the ramp says here (the ramp may give 0 at this distance)
await p.evaluate(async (force) => {
  const B = window.__heroBench;
  if (force) { const P = B.post; P.threshold.value = 0.134; P.strength.value = 0.5; P.radius.value = 0.2; P.draw(true); } else B.draw();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}, !!process.env.FORCE);
await p.screenshot({ path: `${OUT}/glow-ON-story-${T}${POSE ? "-carl-pose" : ""}.png` });
await p.evaluate(async () => { const B = window.__heroBench; B.renderer.render(B.scene, B.camera); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
await p.screenshot({ path: `${OUT}/glow-OFF-story-${T}${POSE ? "-carl-pose" : ""}.png` });
await b.close();
