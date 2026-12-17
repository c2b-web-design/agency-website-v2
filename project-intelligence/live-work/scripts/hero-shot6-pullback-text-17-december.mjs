// IS ANY OF THE TEXT IN FRAME AT ×1.25 AND ×1.5? (17 December 2026; D-101). Carl: "First with those 2 distances check to see
// if any of the text is in frame." CALCULATION + STILLS ONLY (no code changed). The edit STEPPED (1/60 s, the loop stopped, as
// the films) from the opening; EVERY frame from the landing to the cut to the high view: the director's camera read, then
// - the TEASE (landing → the cut into shot 6) WITHOUT its push (the push undone exactly, as hero-shot6-pullback-values),
// - SHOT 6's TRUCK (the cut → the high view) pulled back ×1.25 and ×1.5 along its line of sight (same angle and aim),
// and for each: the HEADLINE's and the SUBTEXT's world boxes projected (each mesh group's own box), the share of each box on
// screen (100% whole, 0% out). Then the camera restored. STILLS (scene drawn with the placed camera, no post): the truck's
// first frame at ×1.25 and ×1.5, and the frame of most text at each, to check the boxes by eye.
// ⚠ A BOX: "on screen" can read > 0 while only the box's empty corner is in (an over-count, never an under-count).
// NOT WATCHED: post-processing in the stills; Carl's Chrome. argv: stills folder.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} .lil-gui, nextjs-portal { display: none !important; }"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  for (const c of document.querySelectorAll("canvas")) if (c.width <= 160 && c.height <= 100) c.parentElement.style.display = "none";
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
  const K = 4.41087572266, FLOOR = -437.5;
  const L = [162.9 * K, 66 * K + FLOOR, -4 * K];
  window.__probe = (stillAt) => {
    const { scene, camera, controls, hero } = B, d = hero.direction;
    const land = d.arrivalEndS + hero.circleInfo.landAt;
    if (!d.storyStarted || !Number.isFinite(land) || d.storyT < land) return null;
    const t = d.storyT - land;
    const Box = (hero.logo.geometry.boundingBox ?? (hero.logo.geometry.computeBoundingBox(), hero.logo.geometry.boundingBox)).constructor;
    // the text's two groups: the headline and the subtext (meshes named "hero text…", grouped by their material name)
    const boxes = {};
    scene.traverse((o) => {
      if (!o.isMesh || !/hero text/.test(o.material?.name ?? "")) return;
      for (let x = o; x; x = x.parent) if (!x.visible) return;
      const key = /subtext/.test(o.material.name) ? "subtext" : "headline";
      (boxes[key] ??= new Box()).union(new Box().setFromObject(o, true));
    });
    const share = (box) => {
      camera.updateMatrixWorld(true);
      const V = box.min.constructor;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, behind = 0;
      for (let i = 0; i < 8; i++) {
        const w = new V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
        if (w.clone().applyMatrix4(camera.matrixWorldInverse).z > 0) behind++;
        const v = w.project(camera);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      if (behind === 8) return 0;
      const cl = (v) => Math.max(-1, Math.min(1, v));
      const whole = (x1 - x0) * (y1 - y0);
      return whole > 0 ? Math.max(0, (cl(x1) - cl(x0)) * (cl(y1) - cl(y0))) / whole : 0;
    };
    const pos = camera.position.clone(), aim = controls.target.clone();
    const res = { t, story: d.storyT, shots: {} };
    const read = (name) => { res.shots[name] = { headline: boxes.headline ? share(boxes.headline) : NaN, subtext: boxes.subtext ? share(boxes.subtext) : NaN }; };
    if (t < 2.6) {
      // the tease without its push
      const u = t - 0.3, c = 1 - Math.cos((Math.min(1, Math.max(0, u / 3)) * Math.PI) / 2), f = 0.15 * c;
      camera.position.set(...[pos.x, pos.y, pos.z].map((v, i) => (v - f * L[i]) / (1 - f)));
      camera.lookAt(aim);
      read("tease, no push");
    } else {
      for (const s of [1.25, 1.5]) {
        camera.position.copy(aim).add(pos.clone().sub(aim).multiplyScalar(s));
        camera.lookAt(aim);
        read(`truck ×${s}`);
        if (stillAt && stillAt === `×${s}`) B.renderer.render(scene, camera);
      }
    }
    camera.position.copy(pos);
    camera.lookAt(aim);
    camera.updateMatrixWorld(true);
    return res;
  };
});
const step = () => p.evaluate(() => {
  const B = window.__heroBench;
  B.step(1 / 60);
  for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
  return window.__probe(null);
});
const rows = [];
let firstTruck = true;
for (let n = 0; n < 60 * 150; n++) {
  const r = await step();
  if (!r) continue;
  if (r.t >= 8.6) break;
  rows.push(r);
  if (r.t >= 2.6 && firstTruck) {
    firstTruck = false;
    for (const s of ["×1.25", "×1.5"]) {
      await p.evaluate((s) => window.__probe(s), s);
      await p.evaluate(() => window.__heroBench.renderer.backend.device.queue.onSubmittedWorkDone());
      writeFileSync(`${OUT}/truck-start-${s.slice(1)}.png`, await p.screenshot());
    }
  }
}
await b.close();
// the report: per shot, when any text is in frame and how much
const pc = (v) => `${Math.round(v * 100)}%`;
for (const name of ["tease, no push", "truck ×1.25", "truck ×1.5"]) {
  const rs = rows.filter((r) => r.shots[name]);
  if (!rs.length) { console.log(`${name}: no frames`); continue; }
  for (const part of ["headline", "subtext"]) {
    const inF = rs.filter((r) => r.shots[name][part] > 0);
    const max = Math.max(...rs.map((r) => r.shots[name][part] || 0));
    if (!inF.length) { console.log(`${name.padEnd(16)} ${part.padEnd(9)} NEVER in frame (${rs.length} frames)`); continue; }
    const first = inF[0], last = inF[inF.length - 1];
    console.log(`${name.padEnd(16)} ${part.padEnd(9)} in frame ${inF.length} of ${rs.length} frames: from STORY ${first.story.toFixed(2)} (${pc(first.shots[name][part])}) to ${last.story.toFixed(2)} (${pc(last.shots[name][part])}); most ${pc(max)}`);
  }
  // a coarse trace through the shot (every 0.5 s)
  const trace = rs.filter((r, i) => i % 30 === 0).map((r) => `${r.story.toFixed(1)}: ${pc(r.shots[name].headline)}/${pc(r.shots[name].subtext)}`).join("  ");
  console.log(`   trace (headline/subtext): ${trace}`);
}
console.log(`page errors: ${errors.length}`, errors.slice(0, 2));
console.log("⚠ Boxes: > 0 may be the box's empty corner (an over-count). Stills: the scene drawn with the placed camera, no post.");
