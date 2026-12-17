// THE DRYING SHOT'S CONTENTS, IN THE WORLD (17 December 2026; D-101). Carl: "Place the camera to the right and keep the logo
// and cloth in frame as they are now but angle it so the text is in frame ... make sure everything is framed well, balance,
// proportion, thats its straight. etc Keep the camera static." MEASUREMENT ONLY (no code changed): the edit STEPPED (1/60 s, the
// loop stopped, as the films) from the opening; every 6th frame from the cut into the drying shot (`clothInS`) to the cut
// into shot 6 (the landing + DRY_TEASE.cutAfterLandS 2.6), the WORLD boxes of: the logo (`hero.logo`, its vertices), the cloth
// (its points read back from the GPU: `renderer.getArrayBufferAsync(hero.cloth.points)` × the cloth mesh's world matrix; only
// while it is visible), the plinth (`hero marble plinth`), the headline and the subtext (meshes "hero text…"). Written to a
// JSON for the placement (hero-dry-static-place-17-december.mjs). Values in WORLD units (4.41087572266 per cm; floor y −437.5).
// NOT WATCHED: the arches (static, around everything); the cloth's exact silhouette (its points' box).
// argv: out .json, END (s after the landing: 2.6 the old cut into shot 6; 8.6 the cut to the high view since shot 6's deletion).
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [OUT, END = "2.6"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
await p.waitForFunction(() => { const B = window.__heroBench; return B?.step && B.hero.direction.openingT > 0; }, null, { timeout: 300000, polling: 5 });
await p.evaluate(() => {
  const B = window.__heroBench;
  B.renderer.setAnimationLoop(null);
  window.__seen = new WeakSet();
  for (const a of document.getAnimations()) { a.pause(); window.__seen.add(a); }
});
const samples = [];
for (let n = 0; n < 60 * 150; n++) {
  const r = await p.evaluate(async ([sample, endS]) => {
    const B = window.__heroBench, { hero, scene, renderer } = B, d = hero.direction;
    B.step(1 / 60);
    for (const a of document.getAnimations()) { if (!window.__seen.has(a)) { a.pause(); window.__seen.add(a); } else a.currentTime = (Number(a.currentTime) || 0) + 1000 / 60; }
    const land = d.arrivalEndS + hero.circleInfo.landAt;
    const st = d.storyStarted ? d.storyT : -1;
    const inShot = Number.isFinite(d.clothInS) && st >= d.clothInS;
    const end = Number.isFinite(land) && st >= land + endS;
    if (!inShot || !sample) return { st, inShot, end, s: null };
    const visible = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    const Box = (hero.logo.geometry.boundingBox ?? (hero.logo.geometry.computeBoundingBox(), hero.logo.geometry.boundingBox)).constructor;
    const arr = (bx) => (bx.isEmpty() ? null : [bx.min.x, bx.min.y, bx.min.z, bx.max.x, bx.max.y, bx.max.z]);
    const s = { st, land: Number.isFinite(land) ? land : null };
    s.logo = visible(hero.logo) ? arr(new Box().setFromObject(hero.logo, true)) : null;
    let plinth = null, cloth = null;
    const head = new Box(), sub = new Box();
    scene.traverse((o) => {
      if (!o.isMesh) return;
      if (o.name === "hero marble plinth" && visible(o)) plinth = o;
      if (o.name === "hero cloth: cloth") cloth = o;
      const mn = o.material?.name ?? "";
      if (/hero text/.test(mn) && visible(o)) (/subtext/.test(mn) ? sub : head).union(new Box().setFromObject(o, true));
    });
    s.plinth = plinth ? arr(new Box().setFromObject(plinth, true)) : null;
    s.headline = arr(head);
    s.subtext = arr(sub);
    s.clothVisible = cloth ? visible(cloth) : false;
    if (cloth && s.clothVisible) {
      const buf = new Float32Array(await renderer.getArrayBufferAsync(hero.cloth.points));
      const n = hero.cloth.info.points, stride = buf.length / n;
      const V = new Box().min.constructor;
      const cb = new Box();
      cloth.updateMatrixWorld(true);
      for (let i = 0; i < n; i++) cb.expandByPoint(new V(buf[i * stride], buf[i * stride + 1], buf[i * stride + 2]).applyMatrix4(cloth.matrixWorld));
      s.cloth = arr(cb);
      s.clothStride = stride;
    }
    return { st, inShot, end, s };
  }, [n % 6 === 0, Number(END)]);
  if (r.s) samples.push(r.s);
  if (r.end) break;
}
await b.close();
writeFileSync(OUT, JSON.stringify({ samples }, null, 1));
const u = (k) => { const v = samples.map((s) => s[k]).filter(Boolean); if (!v.length) return "none"; const m = [0, 1, 2].map((i) => Math.min(...v.map((a) => a[i]))), M = [3, 4, 5].map((i) => Math.max(...v.map((a) => a[i]))); return `${v.length} samples, x ${m[0].toFixed(0)}…${M[0].toFixed(0)}, y ${m[1].toFixed(0)}…${M[1].toFixed(0)}, z ${m[2].toFixed(0)}…${M[2].toFixed(0)}`; };
console.log(`samples ${samples.length}: STORY ${samples[0]?.st.toFixed(2)} → ${samples.at(-1)?.st.toFixed(2)} (landing ${samples.at(-1)?.land?.toFixed(2)})`);
for (const k of ["logo", "cloth", "plinth", "headline", "subtext"]) console.log(`  ${k.padEnd(9)} ${u(k)}`);
console.log(`  cloth stride ${samples.find((s) => s.clothStride)?.clothStride}; page errors ${errors.length}`, errors.slice(0, 2));
