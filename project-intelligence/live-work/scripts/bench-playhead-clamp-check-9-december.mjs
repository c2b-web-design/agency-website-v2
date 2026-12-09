// THE PLAYHEAD ON AN EMPTY TIMELINE (9 December 2026; Carl: "if theres no clip there it should read zero"). Recreates the
// case Carl saw: a saved timeline holding one of the BUILDER's clips (id `builder-v5`), loaded with no take in
// `bench-builder-take.ts` -> the bench withdraws it on load (`syncBuilderTake`). Before the fix the clock read
// `0:13.7 / 0:00.0` (the playhead left at the withdrawn clip's end); after it, it must read `0:00.0 / 0:00.0`.
// A FRESH browser profile (Playwright's own): Carl's Chrome and its saved timeline are not touched.
// ⚠ NOT WATCHED: any other path into commit(); the clock's text is read from the page, the playhead from __cameraBench.
import { chromium } from "playwright";
const KEY = "c2b-camera-bench-chain-v3-workshop";
const URL = "http://localhost:3000/proto/camera?idea=story";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
const ready = async () => {
  await p.waitForFunction(() => window.__cameraBench?.clips, null, { timeout: 240000 });
  await p.waitForTimeout(3000);
};
const clock = () => p.evaluate(() => [...document.querySelectorAll("*")].map((e) => e.childNodes.length === 1 && e.firstChild.nodeType === 3 ? e.textContent.trim() : "").find((t) => /^\d+:\d\d\.\d \/ \d+:\d\d\.\d$/.test(t)) ?? null);
await p.goto(URL, { waitUntil: "load" });
await ready();
// 1. record one clip (Space starts and stops a recording on the armed camera)
await p.keyboard.press("Space");
await p.waitForTimeout(2500);
await p.keyboard.press("Space");
await p.waitForTimeout(1500);
const recorded = await p.evaluate(() => window.__cameraBench.clips.map((c) => ({ id: c.id, len: c.len })));
console.log("recorded:", JSON.stringify(recorded), "clock:", await clock());
// 2. make it the Builder's clip in the saved timeline, then reload
const renamed = await p.evaluate((k) => {
  const raw = window.localStorage.getItem(k);
  if (!raw) return "NO SAVED CHAIN";
  const c = JSON.parse(raw);
  const clips = c.clips ?? c.chain?.clips;
  if (!clips?.length) return "NO CLIPS IN THE SAVED CHAIN";
  clips[0].id = "builder-v5";
  window.localStorage.setItem(k, JSON.stringify(c));
  return "renamed " + clips.length + " clip(s)";
}, KEY);
console.log(renamed);
await p.reload({ waitUntil: "load" });
await ready();
const after = await p.evaluate(() => ({ clips: window.__cameraBench.clips.length, T: window.__cameraBench.T ?? window.__cameraBench.view?.T ?? null }));
const text = await clock();
console.log("after reload:", JSON.stringify(after), "clock:", text);
const ok = after.clips === 0 && text === "0:00.0 / 0:00.0";
console.log(ok ? "PASS: the take withdrawn, the clock reads 0:00.0 / 0:00.0" : "FAIL");
console.log("page errors:", errors.length ? errors : "none");
await b.close();
