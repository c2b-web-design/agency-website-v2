// THE FIELD STOP: WHEN IT ENGAGES, AND DOES A REPLAY REOPEN IT (14 December 2026; D-101; plan
// `live-work/plan-blobs-field-stop-14-december.md`). Plays the story from HOME (headless, as a visitor), logs per frame the
// story time, the liquid's drawn triangles and the blob read-out; reads the re-forming's times (`hero.reform`: emission
// seconds) and the arrival's end (`direction.arrivalEndS`) to place the gate (`fullAt`) in STORY time; after it, calls
// `replayArrival()` and watches the blobs come out a second time.
// ⚠ NOT WATCHED: whether `updateCubes` runs (internal: the 13 December profile script shows that); the picture; the camera
// direction across a replay; Carl's Chrome; production.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.renderer && window.__heroBench?.hero?.direction, null, { timeout: 240000, polling: 5 });
await p.evaluate(() => {
  const { hero, scene } = window.__heroBench;
  let liquid = null;
  scene.traverse((o) => { if (!liquid && o.isMesh && (o.geometry?.attributes?.position?.count ?? 0) >= 300000) liquid = o; });
  const log = (window.__log = []);
  const orig = hero.update.bind(hero);
  hero.update = (...a) => {
    const r = orig(...a);
    const d = hero.direction;
    log.push({ pass: window.__pass ?? 1, story: d.storyStarted ? d.storyT : -1, tris: liquid && liquid.visible ? liquid.geometry.drawRange.count / 3 : 0, blobs: hero.blobs.length });
    return r;
  };
  window.__pass = 1;
});
const story = () => p.evaluate(() => { const d = window.__heroBench.hero.direction; return d.storyStarted ? d.storyT : -1; });
// pass 1: to 6 s past the gate
let gateStory = NaN, info = null;
for (;;) {
  const s = await story();
  info = await p.evaluate(() => { const h = window.__heroBench.hero; return { reform: h.reform, arrivalEnd: h.direction.arrivalEndS }; });
  // the gate: the last blob's entry (its reach + REFORM.enterS 0.6 s; since 14 December's second take — was `fullAt`)
  if (info.reform && Number.isFinite(info.arrivalEnd)) gateStory = info.arrivalEnd + Math.max(...info.reform.blobs.map((x) => x.reachS)) + 0.6;
  if (Number.isFinite(gateStory) && s > gateStory + 6) break;
  await p.waitForTimeout(100);
}
await p.evaluate(() => { window.__pass = 2; window.__heroBench.hero.replayArrival(); });
// pass 2: the dance (STORY 11–16)
while ((await story()) < 16) await p.waitForTimeout(100);
const log = await p.evaluate(() => window.__log);
await b.close();

const p1 = log.filter((f) => f.pass === 1 && f.story >= 0);
const p2 = log.filter((f) => f.pass === 2 && f.story >= 0);
const lastDrawn = [...p1].reverse().find((f) => f.tris > 0);
const lastBlobs = [...p1].reverse().find((f) => f.blobs > 0);
const afterGate = p1.filter((f) => f.story >= gateStory);
const dance2 = p2.filter((f) => f.story >= 11 && f.story < 16);
const r2 = (v) => (Number.isFinite(v) ? v.toFixed(2) : "—");
console.log(`page errors: ${errs.length}${errs.length ? " " + errs.slice(0, 2) : ""}`);
console.log(`PASS 1  arrival ends STORY ${r2(info.arrivalEnd)}; last blob reach (emission) ${r2(Math.max(...info.reform.blobs.map((x) => x.reachS)))} s; fullAt (emission) ${r2(info.reform.fullS)} s`);
console.log(`        the GATE (the last entry) at STORY ${r2(gateStory)}`);
console.log(`        the liquid last drawn at STORY ${r2(lastDrawn?.story)} (${lastDrawn?.tris} triangles); last blob in the read-out at STORY ${r2(lastBlobs?.story)}`);
console.log(`        → the field ran EMPTY for ${r2(gateStory - (lastDrawn?.story ?? NaN))} s before the gate`);
console.log(`        after the gate: ${afterGate.length} frames, triangles max ${Math.max(0, ...afterGate.map((f) => f.tris))}, blobs max ${Math.max(0, ...afterGate.map((f) => f.blobs))}`);
console.log(`PASS 2  (replayArrival) the dance STORY 11–16: ${dance2.length} frames, drawn in ${dance2.filter((f) => f.tris > 0).length}, triangles median ${dance2.map((f) => f.tris).sort((a, b) => a - b)[Math.floor(dance2.length / 2)]}, blobs max ${Math.max(0, ...dance2.map((f) => f.blobs))}`);
console.log(`        ${dance2.filter((f) => f.tris > 0).length > 0 ? "✅ the field REOPENED on replay" : "⛔ the field did NOT reopen on replay"}`);
console.log("⚠ NOT WATCHED: updateCubes itself (internal), the picture, the camera across the replay, Carl's Chrome, production.");
