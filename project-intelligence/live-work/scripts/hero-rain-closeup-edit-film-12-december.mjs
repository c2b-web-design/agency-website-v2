// THE RAIN CLOSE-UP AS THE EDIT PLAYS IT, ON FILM (12 December 2026; D-101). Carl: "The red under the b's bowl, and the line
// on the c's left edge. Although lookin better, its not quite right. Also, just before it cuts, theres a shade of blue that
// looks out of place. a light blue splodge ... film it and see". FRAME-STEPPED (the bench's loop stopped; the scene stepped
// 1/30 s a frame), the CAMERA on the edit's own choice for these shots — the bench's `direct()` (`hero-bench.tsx`) re-made
// here from `hero-direction.ts` loaded into the page: the solidifying close-up (`solidPoseAt`, from `mergeS` -
// `SOLID_SHOT.cutBeforeMergeS`), the rain close-up's push and pan (`rainMovePoseAt`, from the wash's `RAIN_MOVE.washStart`),
// the drying wide (`dryPose` / `dryPathPoseAt`, from `clothInS`) + `TAIL` s. Carl's window 1920 x 945; panel and meters
// hidden; H.264 BT.709 30 fps. argv: frames dir, out .mp4. ⚠ NOT WATCHED: live playback; the shots before the close-up.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import ts from "typescript";

// argv[2]: BEFORE — film only the last BEFORE s before the cut to the drying wide (Carl: "its where the straight line is on
// the b" — the close-up's end); 0 = from the close-up's own cut
const [FRAMES_DIR, OUT, BEFORE = "0", TAIL_S = "3"] = process.argv.slice(2);
const FPS = 30, TAIL = Number(TAIL_S);
const dirSrc = ts.transpileModule(fs.readFileSync("components/hero/hero-direction.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.warmed === true && window.__heroBench.hero.direction, null, { timeout: 240000 });
await p.waitForTimeout(2000);
await p.addStyleTag({ content: ".lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(({ src, before }) => {
  const m = { exports: {} };
  new Function("module", "exports", "require", src)(m, m.exports, () => ({}));
  window.__dir = m.exports;
  const { hero, renderer, scene, controls } = window.__heroBench;
  renderer.setAnimationLoop(null);
  if (controls) controls.enabled = false;
  scene.traverse((o) => o.name === "hero mould outline (guide)" && (o.visible = false));
  hero.replayArrival();
  hero.update(0);
  // step (unfilmed) to the close-up's cut — or, with BEFORE, to BEFORE s before the cut to the drying wide (the wash's
  // first showing latched on the way, as the bench does)
  const D = window.__dir;
  window.__washAt = NaN;
  let n = 0;
  for (;;) {
    const d = hero.direction;
    if (Number.isNaN(window.__washAt) && (hero.rainInfo?.wash ?? 0) >= D.RAIN_MOVE.washStart) window.__washAt = d.storyT;
    // (`clothInS` is planned only at the cut itself — measured 32.67 s on 12 December — so BEFORE > 10 is read as a STORY
    // time to start at)
    const at = before > 10 ? before : before > 0 ? d.clothInS - before : d.mergeS - D.SOLID_SHOT.cutBeforeMergeS;
    if (d.storyStarted && Number.isFinite(at) && d.storyT >= at) break;
    if (n++ > 30 * 120) throw new Error("the start never came");
    hero.update(1 / 30);
    hero.compute(renderer);
  }
}, { src: dirSrc, before: Number(BEFORE) });
const UPC = 4.41087572266, FLOOR = -437.5;
let seq = 0, endAt = Infinity, lastShot = "";
for (let i = 0; seq <= endAt; i++, seq++) {
  const info = await p.evaluate(async ({ i, UPC, FLOOR }) => {
    const { hero, renderer, scene, camera } = window.__heroBench;
    const D = window.__dir;
    if (i > 0) {
      hero.update(1 / 30);
      hero.compute(renderer);
    }
    const d = hero.direction;
    let pose = D.solidPoseAt(d.storyT, d.hardS, d.landS, d.dropCm), shot = "solid";
    if (Number.isNaN(window.__washAt) && (hero.rainInfo?.wash ?? 0) >= D.RAIN_MOVE.washStart) window.__washAt = d.storyT;
    if (d.storyT >= window.__washAt) {
      pose = D.rainMovePoseAt(d.storyT - window.__washAt);
      shot = "rain";
    }
    if (d.storyT >= d.clothInS) {
      const keyT = D.DRY_PATH.keys.map((k) => d.arrivalEndS + hero.circleTimeOfDeg(k.deg));
      pose = keyT.every(Number.isFinite) ? D.dryPathPoseAt(d.storyT, keyT) : D.dryPose();
      shot = "dry";
    }
    camera.position.set(pose.x * UPC, pose.y * UPC + FLOOR, pose.z * UPC);
    camera.lookAt(pose.target[0] * UPC, pose.target[1] * UPC + FLOOR, pose.target[2] * UPC);
    if (camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { storyT: d.storyT, shot, wash: hero.rainInfo?.wash ?? 0, clothInS: d.clothInS };
  }, { i, UPC, FLOOR });
  await p.screenshot({ path: `${FRAMES_DIR}/f${String(seq).padStart(5, "0")}.png` });
  if (info.shot !== lastShot) {
    console.log(`frame ${seq} story ${info.storyT.toFixed(2)} -> ${info.shot} (wash ${info.wash.toFixed(2)})`);
    lastShot = info.shot;
  }
  if (info.shot === "dry" && endAt === Infinity) endAt = seq + TAIL * FPS;
  if (seq > 30 * 60) break;
}
await b.close();
console.log(`frames ${seq}; page/console errors: ${errors.length}`, errors.slice(0, 5));
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", String(FPS), "-i", `${FRAMES_DIR}/f%05d.png`,
  "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-r", String(FPS),
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", OUT]);
console.log(`written ${OUT}`);
