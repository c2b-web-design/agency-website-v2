// THE BENCH's STORY VIEW, WHOLE AGAIN (12 December 2026; D-101): the cloth-and-gold switch deleted — /proto/camera?idea=story
// loads, its outlines named in the scene (the text, HOME, the plinth, the logo on it, its poses, the cloth), errors counted,
// a still. ⚠ NOT WATCHED: the pad, the recorder.
import { chromium } from "playwright";
const [OUT] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
await p.goto("http://localhost:3000/proto/camera?idea=story", { waitUntil: "load" });
await p.waitForTimeout(25000);
await p.screenshot({ path: OUT });
console.log("errors", errs.length, errs.slice(0, 3));
await b.close();
