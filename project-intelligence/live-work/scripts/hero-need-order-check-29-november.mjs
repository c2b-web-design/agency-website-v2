// A FUNCTIONAL check of the need-ordered warm-up (29 November 2026; D-101): one cold load of /proto/hero (a fresh,
// throwaway profile), then the page's own marks and the scene's `warmParts` read at 30 s, and every console warning/error.
// ⚠ NOT A TIMING VERDICT: dev server, headless, one load. Timing is measured in Carl's Chrome, Incognito (his Console line).
// ⚠ NOT WATCHED: the story past 30 s (the cloth's first draw, the marble), how anything LOOKS.
import { chromium } from "playwright";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3000";
const ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--hide-scrollbars"];
const dir = mkdtempSync(join(tmpdir(), "hero-need-order-"));
const ctx = await chromium.launchPersistentContext(dir, { channel: "chrome", headless: true, viewport: { width: 1896, height: 946 }, deviceScaleFactor: 1, args: ARGS });
const page = ctx.pages()[0] ?? (await ctx.newPage());
const logs = [];
page.on("console", (m) => {
  if (m.type() === "warning" || m.type() === "error") logs.push(`${m.type()}: ${m.text()}`);
});
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));
await page.goto(`${BASE}/proto/hero`, { waitUntil: "load" });
await page.waitForTimeout(30000);
const out = await page.evaluate(() => {
  const b = window.__heroBench;
  const marks = [...performance.getEntriesByType("paint"), ...performance.getEntriesByType("mark").filter((m) => m.name.startsWith("hero:"))]
    .map((m) => `${m.name} ${(m.startTime / 1000).toFixed(2)}`);
  return { marks, parts: b?.hero?.warmParts ?? null, opening: b?.hero?.openingInfo ?? null, standIn: b?.hero?.loadTimes?.standInUntilS, adapter: b?.backend ?? null };
});
console.log(out.marks.join("\n"));
console.log("\nwarmParts:", JSON.stringify(out.parts));
console.log("opening:", JSON.stringify(out.opening));
console.log("stand-in until (story s; -1 never, -2 still):", out.standIn);
console.log(`\nconsole warnings/errors (${logs.length}):`);
for (const l of logs.slice(0, 30)) console.log("  " + l);
await ctx.close();
rmSync(dir, { recursive: true, force: true });
console.log("\n⚠ NOT A TIMING VERDICT (dev, headless, one load). NOT WATCHED: past 30 s; how anything looks.");
