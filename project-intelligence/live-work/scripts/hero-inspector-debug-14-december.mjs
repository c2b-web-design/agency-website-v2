// DEBUG (14 December 2026): /proto/hero?inspector=1 did not start its story; the page state and console after 25 s.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await (await b.newContext({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 })).newPage();
const log = [];
p.on("pageerror", (e) => log.push("PAGEERROR " + String(e).slice(0, 300)));
p.on("console", (m) => { if (m.type() !== "log" && m.type() !== "debug") log.push(m.type() + " " + m.text().slice(0, 300)); });
await p.goto("http://localhost:3000/proto/hero?inspector=1", { waitUntil: "load" });
await p.waitForTimeout(25000);
const r = await p.evaluate(() => {
  const c = document.querySelector("[data-hero-backend]");
  const hb = window.__heroBench;
  const ins = hb?.renderer?.inspector; const de = ins?.domElement;
  return { insDom: de ? { tag: de.tagName, cls: de.className, connected: de.isConnected, parent: de.parentElement?.tagName + "." + (de.parentElement?.className || ""), rect: JSON.stringify(de.getBoundingClientRect()), display: getComputedStyle(de).display } : null, initialized: hb?.renderer?._initialized, ds: c ? { ...c.dataset } : null, bench: !!hb, marks: performance.getEntriesByType("mark").filter((m) => m.name.startsWith("hero:")).map((m) => m.name.slice(5) + " " + (m.startTime / 1000).toFixed(1)).join(" · "), opening: hb?.hero?.openingInfo?.t, started: hb?.hero?.direction?.storyStarted, panel: !!document.querySelector(".three-inspector") };
});
console.log(JSON.stringify(r, null, 1));
console.log(log.slice(0, 20).join("\n"));
await b.close();
