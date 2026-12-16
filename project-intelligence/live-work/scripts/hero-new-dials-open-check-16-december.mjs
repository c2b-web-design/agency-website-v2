// NEW DIALS OPEN THEIR FOLDER ONCE (16 December 2026, session 2): a profile with the Marble folder saved CLOSED and no tag seen
// -> load: the folder must be OPEN and "fall-off: on" on screen; reload: the tag seen, Carl's state rules (closing it sticks).
// NOT WATCHED: the panel's other folders; Carl's own browser.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 } });
const marble = () => p.evaluate(() => {
  const t = [...document.querySelectorAll(".lil-gui .title")].find((e) => e.textContent?.trim() === "Marble (spotlight example)");
  const f = t?.closest(".lil-gui"); const c = [...(f?.querySelectorAll(".controller .name") ?? [])].find((e) => e.textContent === "fall-off: on");
  const r = c?.getBoundingClientRect();
  return { found: !!t, closed: f?.classList.contains("closed"), dialOnScreen: !!r && r.top >= 0 && r.bottom <= innerHeight };
});
const ready = () => p.waitForFunction(() => [...document.querySelectorAll(".lil-gui .title")].some((e) => e.textContent?.trim() === "Marble (spotlight example)"), null, { timeout: 300000 });
await p.goto("http://localhost:3000/proto/hero");
await p.evaluate(() => { localStorage.setItem("c2b-hero-bench-folders-v1", JSON.stringify({ " / Marble (spotlight example)": true })); localStorage.removeItem("c2b-hero-bench-new-dials-v1"); });
await p.reload(); await ready(); await p.waitForTimeout(1500);
const first = await marble();
console.log("load 1 (saved closed, tag unseen):", JSON.stringify(first), first.closed === false && first.dialOnScreen ? "PASS" : "FAIL");
await p.evaluate(() => { const t = [...document.querySelectorAll(".lil-gui .title")].find((e) => e.textContent?.trim() === "Marble (spotlight example)"); t.click(); });
await p.waitForTimeout(300);
await p.reload(); await ready(); await p.waitForTimeout(1500);
const second = await marble();
console.log("load 2 (closed by hand, tag seen):", JSON.stringify(second), second.closed === true ? "PASS" : "FAIL");
await b.close();
