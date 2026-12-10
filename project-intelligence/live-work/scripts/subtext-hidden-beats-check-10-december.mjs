// THE SUBTEXT HIDDEN + THE LOGO WAITS FOR THE BEATS (10 December 2026; D-101). A FRESH headless Chrome (Carl's untouched)
// at his window (1401 x 695), /proto/hero, polled every 50 ms from the page's start until the opening is done:
//   1. the 3D subtext mesh: never visible;  2. the 2D subtext: no letter's opacity above 0, ever;
//   3. the 2D headline still faded in and dissolved;  4. the beats read out: moveAt = growAt + 0.25, arriveAt, revealEnd;
//   5. the logo's fade began no earlier than max(the headline grown, revealEnd), and the opening finished.
// Run with an argument N to EXPECT the beats N s long (moveS + revealS as set in the file) — used once with moveS 3 to see
// the gate go late (the instrument's red/late case), then with 0.
// ⚠ NOT WATCHED: the old opening (?open=a); any camera move (none is played yet); anything drawn but these read-outs.
import { chromium } from "playwright";
const expectBeats = Number(process.argv[2] ?? 0);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu"] });
const p = await b.newPage({ viewport: { width: 1401, height: 695 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/proto/hero", { waitUntil: "commit" });
const polls = [];
const t0 = Date.now();
while (Date.now() - t0 < 120000) {
  const s = await p.evaluate(() => {
    const h = window.__heroBench;
    const op = (sel) => [...document.querySelectorAll(sel)].reduce((m, e) => Math.max(m, parseFloat(getComputedStyle(e).opacity) || 0), 0);
    const sub2d = Math.max(op("#hero-flow-sub1 span"), op("#hero-flow-sub2 span"));
    const head2d = op("#hero-flow-head") * op("#hero-flow-headwrap");
    let sub3dVisible = null;
    if (h?.scene) h.scene.traverse((o) => { if (o.isMesh && String(o.material?.name ?? "").includes("subtext")) sub3dVisible = o.visible; });
    return { info: h?.hero?.openingInfo ?? null, sub2d, head2d, sub3dVisible };
  }).catch(() => null);
  if (s) polls.push(s);
  if (s?.info?.done) break;
  await p.waitForTimeout(50);
}
const withInfo = polls.filter((s) => s.info);
const last = withInfo.at(-1)?.info;
const maxSub2d = Math.max(...polls.map((s) => s.sub2d));
const maxHead2d = Math.max(...polls.map((s) => s.head2d));
const lastHead2d = polls.at(-1)?.head2d;
const sub3dSeen = [...new Set(withInfo.map((s) => s.sub3dVisible))];
console.log(`polls ${polls.length} (${withInfo.length} with the scene's read-out)`);
console.log(`1. 3D subtext visible values seen: ${JSON.stringify(sub3dSeen)} -> ${sub3dSeen.length === 1 && sub3dSeen[0] === false ? "PASS (never drawn)" : "FAIL"}`);
console.log(`2. 2D subtext: highest letter opacity ${maxSub2d} -> ${maxSub2d === 0 ? "PASS" : "FAIL"}`);
console.log(`3. 2D headline: peak ${maxHead2d.toFixed(2)}, at the end ${lastHead2d?.toFixed(2)} -> ${maxHead2d > 0.3 && lastHead2d < 0.01 ? "PASS (faded in, dissolved)" : "FAIL"}`);
if (!last) { console.log("no read-out — FAIL"); process.exit(1); }
const headIn = last.growAt + 2.0;
const { moveAt, arriveAt, revealEnd } = last.beats;
const okBeats = Math.abs(moveAt - (last.growAt + 0.25)) < 0.011 && Math.abs(revealEnd - moveAt - expectBeats) < 0.011;
console.log(`4. growAt ${last.growAt} s; beats moveAt ${moveAt}, arriveAt ${arriveAt}, revealEnd ${revealEnd} (expected ${expectBeats} s after moveAt) -> ${okBeats ? "PASS" : "FAIL"}`);
const gate = Math.max(headIn, revealEnd);
console.log(`5. logo's fade began ${last.fadeAtS} s; the gate max(headline grown ${headIn.toFixed(2)}, revealEnd ${revealEnd}) = ${gate.toFixed(2)}; done ${last.done} -> ${last.done && last.fadeAtS >= gate - 0.011 ? "PASS" : "FAIL"}${revealEnd > headIn ? "  (the BEATS held the logo)" : "  (the headline / the build held the logo)"}`);
console.log("⚠ NOT WATCHED: ?open=a; any camera move (none played yet); anything drawn but these read-outs.");
if (errors.length) console.log("page errors:", errors);
await b.close();
