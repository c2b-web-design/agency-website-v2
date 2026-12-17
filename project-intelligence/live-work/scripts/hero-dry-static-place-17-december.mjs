// THE DRYING SHOT, STATIC, FROM THE RIGHT: THE PLACEMENT SOLVED (17 December 2026; D-101). From the world extents measured by
// hero-dry-static-extents-17-december.mjs (the logo's whole flight, the HUNG cloth to STORY 41.0 — its exit after is its own
// movement out of shot — the plinth's rise to the cut, the headline, the subtext). Pure arithmetic, no browser.
// THE CAMERA: LEVEL (no tilt: verticals stay vertical — "straight"; no roll), 45° vertical fov (the shot's), Carl's frame
// 1896 × 946. For each YAW (the turn of the look from straight down the room, −z, toward −x: the camera on the right looking
// left), the CLOSEST position whose frame holds every point inside a margin, the group CENTRED (equal margins left/right and
// top/bottom). Printed per yaw: the camera (world and cm from the floor), its distance to the logo, the screen boxes of the
// text, the logo's flight and the cloth (ndc −1…1), the logo's size at rest.
// argv: extents .json, margin x (0.06), margin y (0.08), yaws (comma, degrees).
import { readFileSync, writeFileSync } from "node:fs";
const [IN, MX = "0.06", MY = "0.08", YAWS = "20,25,30,35,40"] = process.argv.slice(2);
const { samples } = JSON.parse(readFileSync(IN, "utf8"));
const K = 4.41087572266, FLOOR = -437.5, FOV = 45, ASPECT = 1896 / 946;
const ty = Math.tan((FOV * Math.PI) / 360), tx = ty * ASPECT;
const corners = (a) => { const out = []; for (let i = 0; i < 8; i++) out.push([i & 1 ? a[3] : a[0], Math.max(FLOOR, i & 2 ? a[4] : a[1]), i & 4 ? a[5] : a[2]]); return out; };
const groups = { text: [], logo: [], cloth: [], plinth: [] };
for (const s of samples) {
  if (s.headline) groups.text.push(...corners(s.headline));
  if (s.subtext) groups.text.push(...corners(s.subtext));
  if (s.logo) groups.logo.push(...corners(s.logo));
  if (s.cloth && s.st < 41.0) groups.cloth.push(...corners(s.cloth));
  if (s.plinth) groups.plinth.push(...corners(s.plinth));
}
const all = Object.values(groups).flat();
const rest = samples[0].logo; // the logo at rest (the shot's first frame)
const project = (C, yaw, P) => {
  const f = [-Math.sin(yaw), 0, -Math.cos(yaw)], r = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const z = d[0] * f[0] + d[2] * f[2];
  return [(d[0] * r[0] + d[2] * r[2]) / (z * tx), d[1] / (z * ty), z];
};
const extent = (C, yaw, pts) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, zmin = Infinity; for (const P of pts) { const [x, y, z] = project(C, yaw, P); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); zmin = Math.min(zmin, z); } return { x0, x1, y0, y1, zmin }; };
// the logo's rest centre: the aim's reference
const L = [(rest[0] + rest[3]) / 2, (rest[1] + rest[4]) / 2, (rest[2] + rest[5]) / 2];
const results = [];
for (const yawDeg of YAWS.split(",").map(Number)) {
  const yaw = (yawDeg * Math.PI) / 180;
  const f = [-Math.sin(yaw), 0, -Math.cos(yaw)], r = [Math.cos(yaw), 0, -Math.sin(yaw)];
  // the camera = a base point B + r·u + up·h − f·D; for each D: centre by u and h (fixed-point iterations), then test the fit
  const place = (D) => {
    let u = 0, h = 0;
    for (let it = 0; it < 60; it++) {
      const C = [L[0] + r[0] * u - f[0] * D, L[1] + h, L[2] + r[2] * u - f[2] * D];
      const e = extent(C, yaw, all);
      // shift so the group's screen box is centred: move the camera toward the side with less margin
      const cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
      u += cx * D * tx * 0.8;
      h += cy * D * ty * 0.8;
    }
    const C = [L[0] + r[0] * u - f[0] * D, L[1] + h, L[2] + r[2] * u - f[2] * D];
    return { C, e: extent(C, yaw, all) };
  };
  let lo = 100, hi = 40000;
  for (let it = 0; it < 50; it++) {
    const mid = (lo + hi) / 2;
    const { e } = place(mid);
    const fits = e.zmin > 0 && e.x1 <= 1 - Number(MX) && e.x0 >= -1 + Number(MX) && e.y1 <= 1 - Number(MY) && e.y0 >= -1 + Number(MY);
    if (fits) hi = mid; else lo = mid;
  }
  const { C, e } = place(hi);
  const g = Object.fromEntries(Object.entries(groups).map(([k, pts]) => [k, extent(C, yaw, pts)]));
  const restE = extent(C, yaw, corners(rest));
  const aim = [C[0] + f[0] * 1000, C[1], C[2] + f[2] * 1000];
  const cm = (P) => [P[0] / K, (P[1] - FLOOR) / K, P[2] / K].map((v) => Math.round(v * 10) / 10);
  const dist = Math.hypot(C[0] - L[0], C[1] - L[1], C[2] - L[2]) / K;
  const box = (q) => `x ${q.x0.toFixed(2)}…${q.x1.toFixed(2)}, y ${q.y0.toFixed(2)}…${q.y1.toFixed(2)}`;
  const restShare = ((Math.min(1, restE.x1) - Math.max(-1, restE.x0)) * (Math.min(1, restE.y1) - Math.max(-1, restE.y0))) / 4;
  console.log(`\nYAW ${yawDeg}°: camera (cm) ${cm(C).join(" · ")}, aim (cm) ${cm(aim).join(" · ")}, ${(dist / 100).toFixed(2)} m from the logo`);
  console.log(`   all ${box(e)}`);
  for (const [k, q] of Object.entries(g)) console.log(`   ${k.padEnd(7)}${box(q)}`);
  console.log(`   the logo at rest: box ${(restShare * 100).toFixed(1)}% of the screen`);
  results.push({ yawDeg, positionCm: cm(C), targetCm: cm(aim), world: { C, aim } });
}
writeFileSync(IN.replace(/\.json$/, "-placed.json"), JSON.stringify(results, null, 1));
