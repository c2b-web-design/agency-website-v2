// THE CAMERA BENCH STORY VIEW, ONLY THE CLOTH AND THE GOLD LOGO (11 December 2026 s2; D-101): a headless screenshot of
// /proto/camera?idea=story at Carl's window after 15 s -> argv[2]; argv[3] (optional) a remembered camera JSON written first
// (the drying wide: Carl's "the camera in the same location as the shot"). NOT WATCHED: anything but the one frame.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const ctx = await b.newContext({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
if (process.argv[3]) await ctx.addInitScript((c) => localStorage.setItem("c2b-camera-bench-camera-v2", c), process.argv[3]);
const p = await ctx.newPage();
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 150)));
await p.goto("http://localhost:3000/proto/camera?idea=story", { waitUntil: "load" });
await p.waitForTimeout(15000);
await p.screenshot({ path: process.argv[2] });
console.log("errors", errs.length ? errs : "none");
await b.close();
