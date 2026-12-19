import * as THREE from "three";
import { cameraPosition, exp, float, instancedBufferAttribute, length, smoothstep, uniform, uv, vec3 } from "three/tsl";
import { PointsNodeMaterial } from "three/webgpu";

/**
 * ⛔ THE NIGHT SKY's STARS (Carl, 19 December 2026, session 1; D-101). Raised 16 December (*"it will break up the black above
 * the arches and inform the viewer that it is a night sky"*; the reference `live-work/hero-night-sky-reference-16-december.png`,
 * two stars above the cornice). 19 December: *"Look at the shots and the ones that show the sky put in some stars. They should
 * be sparse. The area above the area will suggest a night sky then instead of looking like a black space."* … *"if you want
 * the stars to have their own file you are authorised to create and use."*
 *
 * WHAT: a fixed field of `max` stars on the sky ABOVE `minElevationDeg`, each a direction, a brightness and a tint, drawn at
 * INFINITY: every star sits `radiusCm` from the CAMERA (TSL `cameraPosition` + direction × radius), so no camera move gives
 * them parallax and none is cut by the far plane (13300 units; 2900 cm = 12792 units, beyond the back wall from HOME's 23.5 m
 * — ⚠ unasserted for shot positions further out: verify before relying on it). The colonnade and the floor hide the stars
 * behind them by depth, so the sky shows ONLY above the cornice, whatever the shot. ONE mesh, ONE draw: three r185's own
 * sized-points route under WebGPU (`PointsNodeMaterial` on an instanced `Sprite`, `count` = the stars drawn; WebGPU's point
 * primitive is 1 px only).
 * - THE FIELD IS SEEDED (`seed`): the same sky on every load, so a take can be judged twice.
 * - SPARSE: `count` of the `max` are drawn (the field's order is random, so any count is an even scatter). Most stars are
 *   FAINT, a few bright (`faintPower`, a real sky's shape), none below `faintest`.
 * - EACH STAR A SOFT DISC (a Gaussian, σ = `sizePx` / 6 ≈ 0.6 px, the same for every star) — ⛔ never a hard 1 px point: a sub-pixel
 *   point crawls and flickers as the camera moves (the hero's rule: nothing may read as a glitch).
 * - NOT in the wet floor's mirror (it draws the logo's layer only) nor the post's masks (their own scenes).
 * - NOT twinkling, NOT in the gold's colonnade map: neither asked for (the Builder's; stated to Carl).
 * Values are takes, the Builder's: the panel's "Night sky" folder.
 */
export const STARS = {
  /** the field's size (built once); `count` of them are drawn */
  max: 1200,
  seed: 19122026,
  /** the stars drawn — HOME's sky band (~14°–22.5° up, ~80° across) holds ~1/30 of the field */
  count: 180,
  /** the lowest star (degrees above level): the walls hide the rest; this keeps none at the floor in the gap behind HOME */
  minElevationDeg: 2,
  /** each star's quad (CSS px): the Gaussian's spread is 1/6 of it (`spread` 4.5 → σ = 0.6 px at 3.6) */
  sizePx: 3.6,
  /** the faintest star's quad as a share of `sizePx`. ⛔ 0.55 → 1 (19 December 2026, `live-work/scripts/hero-stars-motion-19-
   *  december.mjs` on the descent to HOME, one star wholly in frame each: a faint one at 0.55 of 2.6 px PULSED as it crossed
   *  pixel centres — its light max/min 1.30, 24.5% in one frame; the brightest, 2.6 px, 1.05–1.09. A star is a point: its
   *  size on screen is its brightness alone, so every star the same, wide enough to be sampled smoothly) */
  minSizeShare: 1,
  /** the Gaussian's falloff, exp(−spread × d²) over the quad (d 0 centre → 1 edge); faded to 0 from d 0.8 */
  spread: 4.5,
  /** the whole sky's brightness (× each star's own) */
  brightness: 1.1,
  /** brightness = faintest + (1 − faintest) × rand^faintPower: higher power = more faint stars, fewer bright. ⛔ `faintest`
   *  0 → 0.14 (19 December 2026, the first take measured at HOME: two stars read, peaks 183 and 149 over a background of 5;
   *  the rest peaked at 30–60, the field unseen) */
  faintPower: 2.6,
  faintest: 0.14,
  /** the tints' range: 0 = all white, 1 = from warm (K-type) to cool (B-type) */
  tint: 0.35,
  radiusCm: 2900,
} as const;

/**
 * ⛔ ONE STAR MOVED (Carl, 19 December 2026, session 2, of the home page with the header over the sky: *"Do you see the star
 * above S in services? its to close. Can you move it"* … *"yes"*). MEASURED (`live-work/scripts/hero-stars-under-header-19-
 * december.mjs`, 1896 × 946, HOME): star #57 of the field sat IN the header band, at (1434, 44) over "Services" — read as a
 * dot on its S (its "i" dot is the font's own: it stays with the stars off). Moved DOWN, its azimuth, brightness and tint
 * kept: elevation 20.05° → 16°, (1435, 140) — the open sky between the header (to y 108) and the cornice (~y 175). The
 * picture scales with the window's height about its centre, so it stays below the header at any window. Every other star
 * as approved (R-127): the generator still draws every random number in the same order. ⚠ The opening's still
 * (`public/hero-bench/opening-environment.webp`) carries the stars: re-rendered with this.
 */
/**
 * ⛔ FOUR STARS MOVED OFF THE LEANING LOGO (Carl, 19 December 2026, session 2, of shot 1's end — the camera held behind the
 * leaning red logo, story 0–1.6 s: *"these stars clash with the logo as its leaning. Can you move them?"* … *"yes,"*).
 * MEASURED (`live-work/scripts/hero-stars-over-logo-19-december.mjs`, 1896 × 946): #63, #175, #16, #170 sat at x 827–988,
 * y 181–222, over the logo's top arc (x 835–1010) — their spacing matched Carl's crop to the pixel. Each turned 14° to the
 * RIGHT and lifted 2° (so it stays in open sky where the cornice rises): x 1104–1271, ~95 px clear of the arc. Outside
 * HOME's view (no change at HOME, the header or the opening's still); at the other story times sampled (8–58 s) all four
 * out of frame. [elevation °, azimuth °]; brightness and tint kept.
 */
const STAR_MOVED: Readonly<Record<number, readonly [number, number | null]>> = {
  57: [16, null],
  63: [17.52, 348.33],
  175: [17.03, 350.95],
  16: [17.26, 352.61],
  170: [18.96, 356.46],
};

/** the stars' panel dials */
export type HeroStarSettings = { count: number; sizePx: number; brightness: number };

export type HeroStars = {
  readonly sprite: THREE.Sprite;
  readonly settings: HeroStarSettings;
  /** copy `settings` into the draw (the panel calls it) */
  apply(): void;
  dispose(): void;
};

/** mulberry32, seeded: the same sky every load */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createHeroStars(unitsPerCm: number): HeroStars {
  const rand = seeded(STARS.seed);
  const dirs = new Float32Array(STARS.max * 3);
  const looks = new Float32Array(STARS.max * 4); // r, g, b (the tint × the brightness), the size share
  const warm = new THREE.Color(1.0, 0.82, 0.62);
  const cool = new THREE.Color(0.72, 0.83, 1.0);
  const c = new THREE.Color();
  const sinMin = Math.sin((STARS.minElevationDeg * Math.PI) / 180);
  for (let i = 0; i < STARS.max; i++) {
    // even over the sky's AREA: sin(elevation) uniform in [sinMin, 1]
    // (the random draw always made, so the stars after a moved one are unchanged)
    const drawn = sinMin + (1 - sinMin) * rand();
    const drawnAz = rand() * Math.PI * 2;
    const moved = STAR_MOVED[i];
    const y = moved === undefined ? drawn : Math.sin((moved[0] * Math.PI) / 180);
    const r = Math.sqrt(1 - y * y);
    const az = moved === undefined || moved[1] === null ? drawnAz : (moved[1] * Math.PI) / 180;
    dirs.set([r * Math.cos(az), y, r * Math.sin(az)], i * 3);
    const b = STARS.faintest + (1 - STARS.faintest) * Math.pow(rand(), STARS.faintPower);
    const t = rand();
    c.setRGB(1, 1, 1).lerp(t < 0.5 ? warm : cool, Math.abs(t - 0.5) * 2 * STARS.tint);
    looks.set([c.r * b, c.g * b, c.b * b, STARS.minSizeShare + (1 - STARS.minSizeShare) * b], i * 4);
  }
  const dir = instancedBufferAttribute(new THREE.InstancedBufferAttribute(dirs, 3), "vec3" as const);
  const look = instancedBufferAttribute(new THREE.InstancedBufferAttribute(looks, 4), "vec4" as const);
  const sizePx = uniform(STARS.sizePx);
  const brightness = uniform(STARS.brightness);

  const material = new PointsNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  material.name = "hero night sky: the stars";
  material.fog = false;
  material.alphaToCoverage = false;
  material.sizeAttenuation = false;
  // at infinity: the camera's own position + the star's direction × the radius (the sprite stays at the origin, unturned)
  material.positionNode = cameraPosition.add(dir.mul(float(STARS.radiusCm * unitsPerCm)));
  material.sizeNode = sizePx.mul(look.w);
  // a soft disc: a Gaussian core, faded to 0 before the quad's edge (no square corners)
  const d = length(uv().sub(0.5)).mul(2);
  const spread = float(STARS.spread);
  material.colorNode = vec3(look.xyz).mul(brightness);
  (material as unknown as { opacityNode: unknown }).opacityNode = exp(d.mul(d).mul(spread).negate()).mul(smoothstep(1, 0.8, d));

  const sprite = new THREE.Sprite(material as unknown as THREE.SpriteMaterial);
  sprite.name = "hero night sky";
  sprite.count = STARS.count;
  // the sprite's own bounds are a unit quad at the origin: never culled by them
  sprite.frustumCulled = false;
  sprite.castShadow = false;
  sprite.receiveShadow = false;

  const settings: HeroStarSettings = { count: STARS.count, sizePx: STARS.sizePx, brightness: STARS.brightness };
  return {
    sprite,
    settings,
    apply() {
      sprite.count = Math.max(0, Math.min(STARS.max, Math.round(settings.count)));
      sizePx.value = settings.sizePx;
      brightness.value = settings.brightness;
    },
    dispose() {
      material.dispose();
      sprite.geometry.dispose();
    },
  };
}
