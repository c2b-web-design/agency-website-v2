// THE CLOTH CLOSE-UP, PLACED (17 December 2026; D-101). Carl: "We cut to a close up of the cloth when the outline is first seen
// on it ... when the outline is fully legible, we cut back. There should be a small gap at the top of the screen and a small
// gap at the bottom. No actual logo is in view" (his frame square on). From the world extents (hero-dry-static-extents-17-
// december.mjs's JSON), the samples INSIDE the close-up (STORY 36.73 = 176° to 38.72 = 212°, `hero-cloth-close-times`): the
// camera SQUARE ON (looking −z), LEVEL, on the cloth's centre line; its height and distance set so the cloth's top and hem
// (every sample's box, the bulge toward the camera included) sit GAP inside the frame's top and bottom (ndc), centred.
// Pure arithmetic. Prints the camera in cm (the hero's frame: x, y above the floor, z) and the logo's and cloth's screen boxes.
// argv: extents .json, gap (ndc, 0.06 = 3% of the frame's height each side).
import { readFileSync } from "node:fs";
const [IN, GAP = "0.06"] = process.argv.slice(2);
const { samples } = JSON.parse(readFileSync(IN, "utf8"));
const K = 4.41087572266, FLOOR = -437.5, ty = Math.tan((45 * Math.PI) / 360), tx = ty * (1896 / 946);
const win = samples.filter((s) => s.st >= 36.73 && s.st <= 38.72 && s.cloth);
const corners = (a) => { const o = []; for (let i = 0; i < 8; i++) o.push([i & 1 ? a[3] : a[0], i & 2 ? a[4] : a[1], i & 4 ? a[5] : a[2]]); return o; };
const cloth = win.flatMap((s) => corners(s.cloth)), logo = win.flatMap((s) => corners(s.logo));
const cx = (Math.min(...cloth.map((q) => q[0])) + Math.max(...cloth.map((q) => q[0]))) / 2;
const ext = (C, pts) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of pts) { const z = C[2] - q[2]; const x = (q[0] - C[0]) / (z * tx), y = (q[1] - C[1]) / (z * ty); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
const zFront = Math.max(...cloth.map((q) => q[2]));
const place = (D) => { let h = (Math.min(...cloth.map((q) => q[1])) + Math.max(...cloth.map((q) => q[1]))) / 2; for (let i = 0; i < 80; i++) { const e = ext([cx, h, zFront + D], cloth); h += ((e.y0 + e.y1) / 2) * D * ty * 0.8; } return [cx, h, zFront + D]; };
let lo = 10, hi = 20000;
for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; const e = ext(place(m), cloth); if (e.y1 <= 1 - Number(GAP) && e.y0 >= -1 + Number(GAP)) hi = m; else lo = m; }
const C = place(hi), ec = ext(C, cloth), el = ext(C, logo);
const cm = (P) => [P[0] / K, (P[1] - FLOOR) / K, P[2] / K].map((v) => Math.round(v * 10) / 10);
console.log(`window: ${win.length} samples, STORY ${win[0].st.toFixed(2)}–${win.at(-1).st.toFixed(2)}`);
console.log(`camera (cm) ${cm(C).join(" · ")}  aim (cm) ${cm([C[0], C[1], C[2] - 1000]).join(" · ")}  (${((C[2] - zFront) / K / 100).toFixed(2)} m in front of the cloth's nearest point)`);
console.log(`cloth on screen x ${ec.x0.toFixed(2)}…${ec.x1.toFixed(2)}, y ${ec.y0.toFixed(2)}…${ec.y1.toFixed(2)}`);
console.log(`logo's box on screen x ${el.x0.toFixed(2)}…${el.x1.toFixed(2)}, y ${el.y0.toFixed(2)}…${el.y1.toFixed(2)} (boxes: the cloth's silhouette may be narrower than its box)`);
