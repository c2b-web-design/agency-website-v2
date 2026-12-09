// ONE RULER ON BOTH PAGES (9 December 2026; Carl: "2 different numbers are telling me the same thing"). A FRESH profile
// (Carl's Chrome untouched). Reads the hero's Camera panel and the camera bench's HUD:
//   1. both at HOME            -> expect 0.00 · 0.88 · 5.82 m, turn +0.0°, tilt +1.1° on BOTH
//   2. the hero at shot 1's B  -> expect −5.86 · 1.09 · 2.51 m, turn −66.8°, tilt −1.0° (hero-shot-list.md, computed)
//   3. the bench turned LEFT (ArrowLeft held) -> its turn must go POSITIVE (+ = left)
// ⚠ NOT WATCHED: the bench away from Home (only the sign of its turn is tested); any idea but ?idea=story.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
const heroPanel = () => p.evaluate(() => {
  const out = {};
  for (const row of document.querySelectorAll(".lil-gui .controller")) {
    const name = row.querySelector(".name")?.textContent?.trim();
    const input = row.querySelector("input");
    if (name && input && ["position", "aim", "target", "distance", "fov"].includes(name)) out[name] = input.value;
  }
  return out;
});
const heroRead = async () => {
  await p.waitForFunction(() => [...document.querySelectorAll(".lil-gui .controller .name")].some((n) => n.textContent.trim() === "aim"), null, { timeout: 240000 });
  await p.waitForTimeout(4000);
  return heroPanel();
};
// 1a. the hero at HOME
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "load" });
console.log("hero at HOME:", JSON.stringify(await heroRead()));
// 2. the hero at shot 1's position B — set through the dev hook (the flowing opening always starts at HOME, ignoring the
// remembered view); the orbit's update fires the readout's refresh
await p.evaluate(() => {
  const { camera, controls } = window.__heroBench;
  camera.position.set(-2586.2, 43.6, 1107.4);
  controls.target.set(-0.1, -4.2, 0);
  controls.update();
});
await p.waitForTimeout(1000);
console.log("hero at B:", JSON.stringify(await heroPanel()));
// 1b. the bench at HOME
const hud = () => p.evaluate(() => document.querySelector("[data-hud]")?.innerText.replace(/\n/g, " | ") ?? null);
await p.goto("http://localhost:3000/proto/camera?idea=story", { waitUntil: "load" });
await p.waitForFunction(() => document.querySelector("[data-hud-aim]"), null, { timeout: 240000 });
await p.waitForTimeout(4000);
console.log("bench at HOME:", await hud());
// 3. turn LEFT
await p.mouse.click(900, 500);
await p.keyboard.down("ArrowLeft");
await p.waitForTimeout(1200);
await p.keyboard.up("ArrowLeft");
await p.waitForTimeout(1500);
console.log("bench after ArrowLeft:", await hud());
console.log("page errors:", errors.length ? errors : "none");
await b.close();
