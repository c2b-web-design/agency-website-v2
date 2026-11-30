// FILM 3: THE INTRO, 2D + 3D, FILMED AT CARL'S WINDOW (30 November 2026; Carl: "if you want to screenshot or film the intro with
// the 2d +3d text and insert it with an explanation - thats fine. Its an accurate depiction of the finished scene."). A copy of
// `film03-scene-log-29-november.mjs` (below) with the capture faults fixed. First run at 1920 x 1080; now Carl's window by
// default (see the viewport). Run with argv[3] = 11 (the subtext's last letter is in at FILM 10.07 s).
// + TWO CAPTURE FAULTS FIXED (found 30 November in this film AND the 29 November whole-scene film: the subtext DOUBLED — the
//   2D lines a few px off the 3D, and still on after the opening):
//   1. the capture's style (no scrollbar gutter, the panels hidden) went in AFTER load: the canvas 1905 → 1920, the 3D re-framed
//      to the new aspect, the 2D (placed at load) did not move. Now injected BEFORE load (`addInitScript`): one layout.
//      MEASURED: before, canvas 1905 wide, camera aspect 1.7645; after the late style, 1920 and 1.7783, the 2D rects unchanged.
//   2. the 2D hand-over's fade ran on the OPENING's clock, which STOPS at its end (10.04 s): a fade begun at 10.07 never
//      progressed, so the 2D subtext stayed on top of the 3D. Now on the FILM's clock (frame / 30).
//
// FILM 3 / THE STORYBOARD: THE WHOLE SCENE, FILMED AND LOGGED — take 2 (29 November 2026; Carl: "Next thing is the storyboard.
// To note what happens and when. First thing. Record the whole scene, film it." … "It will open on Home with a static shot. The
// camera will not move until the logo appears. As long as i have numbers when things happen thats what counts."). READ-ONLY.
// Follows `film03-scene-log-25-november.mjs` (the 86 s film, made before phase 3's redesign and the flowing opening). NEW:
// - THE FLOWING OPENING: the 2D HTML (the headline's fade, the subtext's letters: CSS animations) is STEPPED on the opening's
//   clock with the 3D (each animation paused, its time set every frame), and the bench's hand-over (`hero-bench.tsx`,
//   `dissolve`: the 2D headline out over 250 ms once the 3D grows, each subtext line once its 3D letters are in) done here
//   frame by frame — the bench's own loop is stopped.
// - The capture starts at the opening's FIRST moment (`openingAgain`, 0 = the 2D headline's fade), caught before the story
//   has begun (the logo not yet in), so phases 1–4 start pristine.
// - Read-outs: today's (`circleInfo` replaces the passes').
// ⚠ Every program is BUILT by the time the opening's logo is due (the stepping is slow): this is the built path — the logo
//   when the 3D headline is grown (a return visit's timing). A first visit's logo waits for its build (~8.3 s on Carl's PC).
// ⚠ Frame-stepped at 1/30 s: true timing, not live playback's frame rate. HOME only: what the camera does not see is logged.
// Out (argv[2]): frames/, state.jsonl, film.mp4 (30 fps). argv[3]: seconds (default 52).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
const [OUT, LEN = "52"] = process.argv.slice(2);
const FR = `${OUT}/frames`;
rmSync(FR, { recursive: true, force: true });
mkdirSync(FR, { recursive: true });
writeFileSync(`${OUT}/state.jsonl`, "");
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
// ⛔ AT CARL's WINDOW (1896 x 946) by default: the hero's HOME and the home page's text register only there (measured 30 November:
// at 1920 x 1080 the 3D headline sat left of and larger than the page's); the 29 November film and take 2 of the dissolve were
// shot at it too. VIEW_W / VIEW_H override.
const p = await b.newPage({ viewport: { width: Number(process.env.VIEW_W ?? 1896), height: Number(process.env.VIEW_H ?? 946) }, deviceScaleFactor: 1 });
// FIX 1: the capture's style from the first layout (see the header)
const CAPTURE_CSS = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }";
await p.addInitScript((css) => {
  const put = () => { const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
}, CAPTURE_CSS);
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
// the scene running (its first frame), the story not begun
await p.waitForFunction(() => window.__heroBench?.hero?.openingInfo?.t > 0, null, { timeout: 300000, polling: 10 });
const caught = await p.evaluate(() => {
  const { hero, renderer } = window.__heroBench;
  renderer.setAnimationLoop(null);
  return { done: hero.openingInfo.done, fadeAt: hero.openingInfo.fadeAtS };
});
if (caught.done || caught.fadeAt >= 0) throw new Error(`caught too late: the logo already in (${JSON.stringify(caught)})`);
await p.addStyleTag({ content: "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; } [data-hero-bench] > div:not(.lil-gui) { display: none !important; }" });
await p.evaluate(() => window.dispatchEvent(new Event("resize")));
await p.waitForTimeout(500);
await p.evaluate(() => {
  const { hero, camera, controls } = window.__heroBench;
  camera.position.set(0, -49.2, 2566.2);
  camera.fov = 45;
  camera.updateProjectionMatrix();
  if (controls) {
    controls.target.set(0, 0, 0);
    controls.update();
  } else camera.lookAt(0, 0, 0);
  hero.openingAgain();
  // THE 2D: every CSS animation in the layer paused (stepped below); the hand-over's fades undone
  const layer = document.getElementById("hero-flow-2d");
  window.__film = {
    anims: document.getAnimations().filter((a) => layer && a.effect?.target && layer.contains(a.effect.target)),
    out: { head: -1, sub: [-1, -1] },
  };
  for (const a of window.__film.anims) a.pause();
  for (const id of ["hero-flow-headwrap", "hero-flow-sub1", "hero-flow-sub2"]) {
    const el = document.getElementById(id);
    if (el) {
      el.style.transition = "none";
      el.style.opacity = "1";
    }
  }
});
// SLOW MOTION (30 November 2026): SLOW=n steps the scene 1/(30 n) s a frame, so the 30 fps film plays it n times slower: true
// slow motion, every frame a real frame of the scene (LEN stays in SCENE seconds). Default 1: real time.
const SLOW = Number(process.env.SLOW ?? 1);
const total = Math.round(Number(LEN) * 30 * SLOW);
for (let f = 0; f < total; f++) {
  const line = await p.evaluate(async ([f, SLOW]) => {
    const ft = f / (30 * SLOW); // FIX 2: the film's clock (the opening's stops at its end)
    const { hero, renderer, scene, camera } = window.__heroBench;
    const film = window.__film;
    hero.update(1 / (30 * SLOW));
    hero.compute(renderer);
    renderer.render(scene, camera);
    // THE 2D on the opening's clock, and the bench's hand-over (`dissolve`, 250 ms linear), stepped
    const o = hero.openingInfo;
    for (const a of film.anims) a.currentTime = o.t * 1000;
    if (film.out.head < 0 && o.growAt >= 0 && o.t >= o.growAt) film.out.head = ft;
    for (const k of [0, 1]) if (film.out.sub[k] < 0 && o.subDone[k]) film.out.sub[k] = ft;
    const fade = (since) => (since < 0 ? 1 : Math.max(0, 1 - (ft - since) / 0.25));
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.style.opacity = String(v);
    };
    set("hero-flow-headwrap", fade(film.out.head));
    set("hero-flow-sub1", fade(film.out.sub[0]));
    set("hero-flow-sub2", fade(film.out.sub[1]));
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const pick = (o) => o ?? null;
    const s = {
      opening: pick(hero.openingInfo), arrival: pick(hero.arrival), reform: pick(hero.reform),
      rain: pick(hero.rainInfo), steam: pick(hero.steamInfo), heat: pick(hero.heatInfo), circle: pick(hero.circleInfo),
      marble: pick(hero.marble?.info), dry: pick(hero.dry?.info), floor: pick(hero.floorInfo), floorDry: pick(hero.floorDryInfo),
      blobs: hero.blobs?.length ?? 0, clothAsleep: hero.cloth?.asleep,
      flow2d: { headOut: film.out.head >= 0, sub1Out: film.out.sub[0] >= 0, sub2Out: film.out.sub[1] >= 0 },
    };
    return JSON.stringify(s, (k, v) => (Array.isArray(v) && v.length > 8 ? `[${v.length}]` : v && typeof v === "object" && v.isTexture ? undefined : v));
  }, [f, SLOW]);
  appendFileSync(`${OUT}/state.jsonl`, `{"f":${f},"s":${line}}\n`);
  await p.screenshot({ path: `${FR}/${String(f).padStart(4, "0")}.png` });
  if (f % 300 === 0) console.log(`frame ${f}/${total}`);
}
await b.close();
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", "30", "-i", `${FR}/%04d.png`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", `${OUT}/film.mp4`]);
console.log(`frames ${total}; page errors: ${errors.length}`, errors);
