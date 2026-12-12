// (12 December 2026, session 2; D-101) THE RENDER CONTEXTS three r185 holds once the lens has drawn: key (attachment state -
// mrt - call depth) and id — to test whether the warm-up's context and the pass's draw context differ ONLY by call depth
// (`RenderContexts.get`). NOT WATCHED: anything else. argv: none.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
await p.goto("http://localhost:3000/proto/hero?lens=pass", { waitUntil: "load" });
await p.waitForFunction(() => window.__heroBench?.hero?.direction?.storyStarted, null, { timeout: 240000, polling: 100 });
console.log(JSON.stringify(await p.evaluate(() => Object.entries(window.__heroBench.renderer._renderContexts._renderContexts).map(([k, v]) => `${v.id}  ${k}`)), null, 1));
await b.close();
