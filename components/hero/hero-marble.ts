import * as THREE from "three";
import { MeshPhysicalNodeMaterial, type Node } from "three/webgpu";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { abs, atan, cameraPosition, clamp, cos, floor as floorOf, log2, pow, sin, clearcoatNormalView, color, diffuseColor, float, fwidth, lights, max, mix, normalWorld, positionViewDirection, mx_fractal_noise_float, mx_fractal_noise_vec3, mx_noise_float, neutralToneMapping, output, positionWorld, screenCoordinate, screenUV, smoothstep, texture as sampleTexture, uniform, vec2, vec3, vec4 } from "three/tsl";

/**
 * ⛔ PHASE 4, THE MARBLE, STEP 1 — `webgpu_lights_spotlight` EXACTLY AS IT IS (23 November 2026; D-101, route B).
 * Carl: *"So at the moment there is nothing on the floor. We will recreate the floor with the same image. Then we will
 * create our own similar image. Much like we did with the marching cubes."* … *"No we dont need the architect. Copy the
 * code exactly. We can turn off the rotations and other things, then we will tweak it to how we want it."* … *"no plinth
 * yet, just exactly whats in the example."*
 *
 * THE EXAMPLE (three r185, `examples/webgpu_lights_spotlight.html`), line for line:
 * - a `HemisphereLight` (0xffffff, 0x8d8d8d, 0.25);
 * - a `SpotLight` (white, 100) carrying the picture `disturb.jpg` as its `map` (LinearFilter, no mipmaps, sRGB), at
 *   (2.5, 5, 2.5), angle π/6, penumbra 1, decay 2, distance 0, casting a shadow (1024², near 2, far 10, focus 1,
 *   intensity 1), CIRCLING the statue: x = cos(t) × 2.5, z = sin(t) × 2.5, t = seconds / 3;
 * - a `SpotLightHelper` and the shadow camera's `CameraHelper`, hidden ("helpers");
 * - a 10 × 10 PLANE, `MeshLambertMaterial` 0xbcbcbc, at y −1, receiving the shadow;
 * - Neutral tone mapping, exposure 1; PCF soft shadows (the bench's renderer: `hero-bench.tsx`).
 *
 * ⛔ WHAT IS OURS, AND WHY:
 * - THE STATUE IS OUR LOGO (the scope Carl authorised): the light aims where the statue stood, the logo's spot; the logo
 *   casts the shadow (`hero-scene.ts`). ⚰️ It was also IN the light (both lights in its own list) until Carl's question,
 *   23 November 2026: *"can the floor light be isolated from the logo?"* … *"Do those 2 things"* → the two lights are on
 *   `MARBLE_LIGHT_LAYER` (31, the logo's key's layer), which the camera never collects (r185 culls lights by the camera's
 *   layers), so ONLY the floor — which names them in its own `lightsNode` — is lit by them: the logo keeps its approved gold
 *   and the text its look whatever the floor light's colour; the logo still CASTS its shadow on the floor (casting is not
 *   being lit). The default colour Carl's `#f7f8c9` (his bench, the same day: *"The black marble isnt so black, nor is it
 *   jarring technicolour green"*).
 * - THE SCALE: 1 example unit = `metresPerUnit` m (default 1) — the example's floor at y −1 is our floor (`FLOOR_Y`), its
 *   origin 1 unit above it at the logo's spot. Positions, the floor, the shadow camera and `distance` are scaled; the
 *   INTENSITY by scale^decay (a physical light: the same light falling on the floor at the scaled distance). The dials
 *   read in the EXAMPLE's units, so its GUI's values apply as they are.
 * - THE CLOCK: the scene's (`update`'s delta), not `performance.now()` — a frame-stepped film moves exactly as live.
 * - THE FLOOR's LIGHTS: the example's two only (its own `lightsNode`), as in the example's scene.
 * - TONE MAPPING: the hero's renderer has none (each look carries its own); the FLOOR alone takes the example's Neutral
 *   (exposure 1) in its own output, so it reads as the example's floor without touching the logo's or the text's looks.
 * - ⛔ ITS ENTRANCE (Carl, 23 November 2026: *"When the cloth makes its final journey backwards, it should radiate outwards
 *   from the logo, much like the web floor does."*): `setReveal(share)` — the story's (`hero-scene.ts`, from the cloth's
 *   departure) — opens a CIRCLE on the floor from the logo's spot, linear, to beyond the floor's corners (a soft edge
 *   `featherCm` wide; outside it the floor is not drawn), and both lights rise with the same share (no pop on the logo or
 *   the text). `story` off = fully revealed, for tuning.
 * - ⛔ THE MARBLE IS THE FLOOR's OWN, STATIC (Carl, 23 November 2026: *"The floors own marble will be static, any movement
 *   will come from the camera"* … *"we dont need the square it sits in. It should be roughly a flat oval, circular like the
 *   web floor"* … *"i think the Gpt image is better, so try Gemini first."*): `map` "gemini" puts the AI marble
 *   (`marble-gemini.jpg`, 1024²) ON THE FLOOR as its colour, in world cm (`tileCm` per image, repeating), mipmapped with
 *   16× anisotropic filtering (sharpness low and close); the spotlight then carries a plain WHITE picture (the light set
 *   and its programs unchanged: never `map` = null). "disturb.jpg" is step 1 as it was (projected, on the grey floor). The
 *   floor is a CIRCLE `rimCm` from the logo's spot, fading over `rimFadeCm` (no square) INTO THE SCENE's BACKGROUND
 *   colour (Carl, on the Gemini take: *"the circle is noticable"* — it faded to pure black, darker than the background
 *   `0x050505`, so its edge read as a dark ring). Carl: *"Lets try GPTs"* → `map` "gpt" (`marble-gpt.webp`, 1254²), the
 *   default; the two share ONE sampler node, its texture swapped (no rebuild).
 *   ⚰️ GEMINI REMOVED (Carl, the same day: *"delete every marble image except for GPTs, thats the bar."* … *"we need the
 *   original image as a fallback. the GPT image is the bar. Everything else marble used today in either image or video can
 *   go."*): `marble-gemini.jpg` deleted, its map choice gone; GPT is THE BAR; `disturb.jpg` kept as the fallback.
 * - ⛔ OUR OWN MARBLE (Carl, 23 November 2026: *"My point is this was done by an earlier version of Opus in CSS! Think you
 *   can do marble at a greater scale. Weve got Gemini, GPT and yourself vying for the plinth. I have the utmost faith in
 *   you. Build it."*): `map` "ours" — `ourMarble` below, built in the shader, no image: sharp at any distance, no tiles,
 *   no seams. Inspired by the GPT image (Carl: *"If there was a design inspiration it should come from this image"*: gold
 *   veins echoing the logo's states, the brand's teal), built on the SEND OPAL's recipe (D-033, R-018): depth from
 *   formations SUBMERGED in the stone, a few strong shapes, local contrast rather than brightness, and ONE thing that
 *   answers the light — the polished coat's highlight. A SOLID stone in world cm (x, height, z), so the plinth can be cut
 *   from the same block. Every line ANTI-ALIASED (`fwidth`), and the fine web fades to its average colour where it would
 *   be finer than a pixel (nothing may shimmer: *"Nothing in the hero may read as a glitch"*).
 * - THE FLOOR IS STONE for every map (a fair comparison): a physical material — a matte base under a CLEAR COAT
 *   (`roughness`, `clearcoat`, `clearcoatRoughness`); "disturb.jpg" keeps the example's look (rough, no coat, grey).
 * - ⛔ THE SLOPE (Carl: *"Is it just me or does the floor seem sloped?"* … *"sort out the seemingly slope effect"*): MEASURED
 *   level (`hero-marble-level-23-november.mjs`); the circle's far rim, centred on the logo, read from HOME (~88 cm above
 *   the floor) as a horizon falling to the left. Now: the floor an OVAL `widthScale` × wider than deep, its back half
 *   stretched away, and the FAR side faded along a STRAIGHT line (`farCm` behind the spot, over `farFadeCm`), parallel to
 *   HOME's screen (world z) — a level horizon; the sides round, out at the frame's edges.
 * - OFF = both lights at intensity 0 and the floor hidden — NEVER `visible` on a light: the light set must not change
 *   (every lit material's program would rebuild).
 */
/** the layer the camera never collects (the logo's key's, `hero-scene.ts`): lights here reach only materials that name them */
export const MARBLE_LIGHT_LAYER = 31;

export type HeroMarbleSettings = {
  on: boolean;
  /** ⛔ THE PLINTH (route B, below): shown with the marble; its size (cm), the round of its edges (cm), and how far it has
   *  risen (0 = sunk in the floor, 1 = its full height: the text's top, `setPlinthBase`) — a dial until its timing is set */
  plinth: boolean;
  plinthWidthCm: number;
  plinthDepthCm: number;
  plinthRadiusCm: number;
  plinthRise: number;
  /** ⛔ the plinth's RISE (s), from the marble's entrance, eased in and out — Carl: 5 s, "the same" as the reveal */
  plinthRiseS: number;
  /** ⛔ the plinth's own FILL (always on; the spotlight only adds): its strength, its height (°) and from the left (°) */
  plinthFill: number;
  plinthFillUpDeg: number;
  plinthFillLeftDeg: number;
  /** ⛔ the fill's REFLECTION (14 December 2026): false = the fill lights the plinth's faces WITHOUT reflecting in it (no
   *  pinpoint on its rounded corners); true = the fill as a light, its reflected dot back (the A/B) */
  plinthFillReflection: boolean;
  /** ⛔ THE PLINTH's EDGE SOFTENED (16 December 2026, session 2): the clear coat's roughness on the ROUNDED EDGES only (the flat
   *  top and sides keep `clearcoatRoughness`) — the roving light's reflection there a soft glow, not a white line */
  plinthEdgeRoughness: number;
  /** "ours": built in the shader; "gpt": the AI marble on the floor (static; THE BAR); "disturb.jpg": the example's,
   *  projected by the light; "none" */
  map: "ours" | "gpt" | "disturb.jpg" | "none";
  color: string;
  /** the example's units (scaled by scale^decay) */
  intensity: number;
  distance: number;
  angle: number;
  penumbra: number;
  decay: number;
  focus: number;
  shadowIntensity: number;
  helpers: boolean;
  /** the light circling the logo (the example's animate) */
  rotate: boolean;
  /** metres per example unit */
  metresPerUnit: number;
  /** the hemisphere light (the example's 0.25) */
  ambient: number;
  /** ⛔ the entrance follows the story (the cloth's departure); off = shown whole */
  story: boolean;
  /** the circle's spread from the logo to the floor's corners (s), linear. ⚰️ 3 s (the Builder's take: the cloth's
   *  departure) → 5 s (Carl, 25 November 2026: *"The radial reveal should be slower- 5s and thats should be the same for
   *  the plinth rising."*) */
  spreadS: number;
  /** the circle's soft edge (cm) */
  featherCm: number;
  /** the floor's circle: its radius from the logo's spot (cm), and the fade at its rim (cm) */
  rimCm: number;
  rimFadeCm: number;
  /** the oval: × wider than deep; and the far side's straight fade, from `farCm` behind the spot over `farFadeCm` */
  widthScale: number;
  farCm: number;
  farFadeCm: number;
  /** the floor's marble image: cm of floor per image (it repeats beyond) */
  tileCm: number;
  /** ⛔ the floor out to the ARCHES' circle (`setBound`; 15 December 2026) in place of the oval; off = the oval as before */
  toArches: boolean;
  /** ⛔ THE FLOOR's FALL-OFF (16 December 2026, session 2): THE HEMISPHERE (`ambient`) on the floor falling off RADIALLY from
   *  the LOGO's spot — on/off (the A/B: off = the floor as before), × `fallPeak` within `fallInnerCm` of the spot, down to
   *  × `fallMin` at `fallRadiusCm` and beyond (1 = today's level: never "nothing there"), `fallCurve` the shape between (1
   *  even; < 1 darker sooner). The spotlight is untouched */
  fallOn: boolean;
  fallInnerCm: number;
  fallRadiusCm: number;
  fallPeak: number;
  fallMin: number;
  fallCurve: number;
  /** ⛔ THE BAYS' LIGHT (`bayFloor`): its strength — the marble image × the floor's light colour (`color`) × this, before Neutral */
  bayGain: number;
  /** ⛔ THE CORRIDOR's LAMPS (one above each arch): cm above the arch's crown (higher: the pools reach further out), cm back
   *  inside the corridor from the colonnade, and their size (cm: the softness of the pools' and the shadows' edges) */
  bayLampHeightCm: number;
  bayLampBackCm: number;
  bayLampSizeCm: number;
  /** ⛔ THE LAMPS AIMED (16 December 2026, session 2): each a DOWNLIGHT aimed at the floor `bayAimCm` in front of its arch
   *  (on the bay's middle line), its beam's half-angle (°) and its feather (0 hard edge → 1 soft from the middle out) */
  bayAimCm: number;
  bayAngleDeg: number;
  bayFeather: number;
  /** ⛔ THE LAMPS' REFLECTION (16 December 2026, session 2): the clear coat's glossy reflection of each lamp — × this (1 = the
   *  same lamp's light as its diffuse, physically matched; above 1 pushed) */
  bayReflection: number;
  /** ⛔ THE COLONNADE IN THE MARBLE (16 December 2026, session 2; structural note A, Carl: "A  just build it"): the floor's
   *  clear coat reflecting the arches and the lit bays — its strength (1 = the coat's own Fresnel), its blur (the reflection's
   *  softness per metre travelled) and its streak (the smear down the floor per metre travelled) */
  archReflection: number;
  archReflectionBlur: number;
  archReflectionStreak: number;
  /** ⛔ THE LOGO IN THE MARBLE (16 December 2026, session 2; structural note option A): the wet floor's reflector's picture of the
   *  logo, read by the floor — its strength (1 = the coat's own) and its streak toward the viewer (a screen fraction per tap) */
  logoReflection: number;
  logoReflectionStreak: number;
  /** ⛔ THE TEXT's REFLECTION FADES WITH HEIGHT (16 December 2026, session 2): strongest at the letters' foot on the floor, gone
   *  this far up them (cm) — the text only (the logo's reflection unchanged) */
  textReflectionFadeCm: number;
  /** ⛔ THE TEXT's REFLECTION's OWN STRENGTH (16 December 2026, session 2; Carl: start at no effect, bring it up by eye): × on the
   *  text's side only (0 = none, 1 = the logo's) — the logo's reflection keeps its own dial */
  textReflection: number;
  /** ⛔ LEGIBLE (16 December 2026, session 2; Carl: *"new strategy. make the text legible"*): the text's OWN streak (0 = sharp; the
   *  logo keeps `logoReflectionStreak`), and the reflection picture's resolution once the rain is over (× the screen: the
   *  rain's quarter while wet) */
  textReflectionStreak: number;
  reflectionRes: number;
  /** the stone's surface (every map but "disturb.jpg"): the matte base, the clear coat and its roughness */
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  /** OUR marble: its scale (1 = the take), the gold veins, the hairline web, the teal */
  scale: number;
  gold: number;
  web: number;
  teal: number;
};

export type HeroMarble = {
  readonly group: THREE.Group;
  /** the two lights: in the logo's own light list (`hero-scene.ts`) */
  readonly lights: THREE.Light[];
  readonly floor: THREE.Mesh;
  /** ⛔ the plinth (route B): the floor's stone, rising under the logo */
  readonly plinth: THREE.Mesh;
  readonly settings: HeroMarbleSettings;
  /** where the statue stood: the logo's spot on the floor (world), and the world's units per cm; until then, off */
  place(spot: THREE.Vector3, unitsPerCm: number): void;
  /** the entrance's share (0 = none, 1 = whole): the circle's radius and the lights' strength */
  setReveal(share: number): void;
  /** ⛔ THE ARCHES' CIRCLE (world x, z, radius; r 0 = none): the floor bounded by it in place of the oval (`toArches`); `reach`
   *  (world) how far the reveal's circle spreads from the centre — the BACK WALL's radius (16 December 2026: the floor runs a
   *  little past it, the reveal stops where it did; default `r`) */
  setBound(x: number, z: number, r: number, reach?: number): void;
  /** ⛔ THE STONE MASK (16 December 2026): the arch face's picture (its alpha: stone 1, opening 0) and its height in pixels —
   *  the corridor lamps' light passes only where the face is open */
  setStoneMask(face: THREE.Texture, heightPx: number): void;
  /** ⛔ THE BACK WALL's PICTURE (`hero-scene.ts`, `arch-back.webp`) and the corridor ceiling's colour: what the floor's
   *  reflection sees through the openings */
  setBackWall(back: THREE.Texture, ceiling: number): void;
  /** ⛔ THE LOGO IN THE MARBLE (`hero-scene.ts`, `hero-wet-floor.ts`): the reflector's picture and its clear colour */
  setLogoReflection(picture: THREE.Texture, background: THREE.Color): void;
  /** ⛔ THE TEXT's PLANE (`hero-scene.ts`): its z (world) and its right-hand edge (world x) — where its reflection fades */
  setTextPlane(z: number, rightX: number): void;
  /** ⛔ THE BAYS (world radius of the arches, the bays' depth, their count, the arc per bay in radians): one lamp in each */
  setBays(radius: number, depth: number, count: number, arc: number, height: number, width: number): void;
  /** ⛔ THE PLINTH's BASE (`hero-scene.ts`): the middle of the logo's footprint where it stands (world, on the floor), and the
   *  full height (world units) — the text's top less the standing logo's: the two tops level */
  setPlinthBase(centre: THREE.Vector3, height: number): void;
  /** the story's share of the plinth's rise (0 before phase 4); × the `plinthRise` dial */
  setPlinthRise(share: number): void;
  /** how far the plinth's top stands above the floor now (world units): the logo's lift */
  readonly plinthLift: number;
  update(delta: number): void;
  /** ⛔ THE SPOTLIGHT's CLOCK SET (11 December 2026 s2; D-101): the circling light placed at `deg` round the logo's spot (0° =
   *  +x, 90° = +z, toward HOME) — from here it circles on as before (`update`). Until 11 December its clock ran from the
   *  scene's load, so where it stood at any story moment depended on the load (the 9 December open item) */
  setLightAngle(deg: number): void;
  readonly info: { placed: boolean; unitsPerMetre: number; lightAt: [number, number, number]; intensityWorld: number; reveal: number; plinthCm: { width: number; depth: number; height: number; risen: number } };
  dispose(): void;
};

export function createHeroMarble(): HeroMarble {
  const settings: HeroMarbleSettings = {
    on: true,
    plinth: true,
    plinthWidthCm: 240,
    plinthDepthCm: 60,
    plinthRadiusCm: 4,
    plinthRise: 1,
    plinthRiseS: 5,
    plinthFill: 2.5,
    plinthFillUpDeg: 20,
    plinthFillLeftDeg: 25,
    plinthFillReflection: false,
    plinthEdgeRoughness: 0.45,
    map: "gpt",
    color: "#f7f8c9",
    intensity: 100,
    distance: 0,
    angle: Math.PI / 6,
    penumbra: 1,
    decay: 2,
    focus: 1,
    shadowIntensity: 1,
    helpers: false,
    rotate: true,
    metresPerUnit: 1,
    ambient: 0.25,
    story: true,
    spreadS: 5,
    featherCm: 60,
    rimCm: 450,
    rimFadeCm: 200,
    widthScale: 1.6,
    farCm: 200,
    farFadeCm: 250,
    tileCm: 900,
    toArches: true,
    // ⛔ KEPT on the main floor too (Carl, 16 December 2026: *"The main floor around the logo is good. it brings out the shadow
    // of the logo"*; D-101) — the 15 December flag ("the main floor must not change") closed for this light
    // ⛔ CALIBRATED to the painting (16 December 2026, session 2): the painted back wall's foot reads 0.043 (linear, the back
    // image's base course); the floor at that foot takes 1.43× the wall's light (cos 0.82 vs 0.57 from the lamp) → the floor
    // there = 0.043 × 1.43 × (the marble's colour ÷ the painted stone's, ASSUMED 0.5: unmeasured); the lamps' light at the
    // foot 0.55 of their peak × the tint 0.911 → 0.25. ⚰️ 0.3 (a take, 15 December)
    bayGain: 0.25,
    // ⛔ THE FLOOR's FALL-OFF: takes (16 December 2026, session 2) — Carl's dials
    fallOn: true,
    fallInnerCm: 150,
    fallRadiusCm: 1200,
    fallPeak: 2,
    fallMin: 0.6,
    fallCurve: 1,
    // ⛔ WHERE THE PAINTING's LIGHT IS (16 December 2026, session 2; Carl: *"the marble and the image are from 2 parts of the
    // digital world. we have to make the scene look as if there part of the same world. cause and effect. light. caused by the
    // world."*): one point lamp fitted to the painted back wall's own light (`live-work/scripts/arch-back3-16-december.py`: a
    // 0, A 190, h 323 px, row 423; rms 3.8 on 37–228) — at the back wall's scale (6 m over 786 px) 354 cm above the floor and
    // 247 cm in front of the back wall = 23 cm behind the arch face: under the new crown (407 cm), just inside the opening.
    // ⚰️ Was 60 cm "above the crown" at 84% of the face (the OLD bay's crown: ~5.64 m, near the ceiling) and 135 cm back
    bayLampHeightCm: 354,
    bayLampBackCm: 23,
    bayLampSizeCm: 40,
    // the beam straight down at the arch's line, wide: the painted light reaches the back wall's FOOT (an aim 150 cm out at 60°
    // left the bay's back unlit — not the painting's lamp); the pool, the piers' shadows (the stone mask) and the back together
    bayAimCm: 0,
    bayAngleDeg: 65,
    bayFeather: 0.4,
    bayReflection: 1,
    archReflection: 1,
    archReflectionBlur: 0.02,
    archReflectionStreak: 0.12,
    logoReflection: 1,
    logoReflectionStreak: 0.006,
    textReflectionFadeCm: 120,
    textReflection: 1,
    textReflectionStreak: 0,
    reflectionRes: 0.5,
    roughness: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    scale: 1,
    gold: 1,
    web: 1,
    teal: 1,
  };
  const group = new THREE.Group();
  group.name = "hero marble (webgpu_lights_spotlight)";

  // Textures — the example's `disturb.jpg` (its others not copied: the map dial offers it or none)
  const texture = new THREE.TextureLoader().load("/hero-bench/disturb.jpg");
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  // the AI marble, ON the floor: repeating, mipmapped, anisotropic (sharp at grazing angles)
  const loadMarble = (url: string) => {
    const t = new THREE.TextureLoader().load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 16;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const gpt = loadMarble("/hero-bench/marble-gpt.webp");
  // the spotlight's picture when the marble is on the floor: plain white (the light's map never null: no rebuild)
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  white.colorSpace = THREE.SRGBColorSpace;
  white.needsUpdate = true;

  // Lights
  const ambient = new THREE.HemisphereLight(0xffffff, 0x8d8d8d, 0.25);
  ambient.name = "hero marble hemisphere";
  // ⛔ ON THE HIDDEN LAYER (`MARBLE_LIGHT_LAYER`, above): the floor's alone
  ambient.layers.set(MARBLE_LIGHT_LAYER);
  group.add(ambient);

  const spotLight = new THREE.SpotLight(0xffffff, 100);
  spotLight.name = "hero marble spotLight";
  spotLight.map = texture;
  spotLight.angle = Math.PI / 6;
  spotLight.penumbra = 1;
  spotLight.decay = 2;
  spotLight.distance = 0;
  spotLight.castShadow = true;
  spotLight.shadow.mapSize.width = 1024;
  spotLight.shadow.mapSize.height = 1024;
  spotLight.shadow.focus = 1;
  spotLight.shadow.intensity = 1;
  spotLight.layers.set(MARBLE_LIGHT_LAYER);
  group.add(spotLight);
  group.add(spotLight.target);

  const lightHelper = new THREE.SpotLightHelper(spotLight);
  lightHelper.visible = false;
  group.add(lightHelper);
  const shadowCameraHelper = new THREE.CameraHelper(spotLight.shadow.camera);
  shadowCameraHelper.visible = false;
  group.add(shadowCameraHelper);

  // the floor — the example's plane, now STONE (a physical material for every map); its output through the example's Neutral
  // tone mapping (above)
  const material = new MeshPhysicalNodeMaterial({ color: 0xbcbcbc });
  // its colour: the example's grey, or the AI marble in world cm from the logo's spot (one shader: a uniform chooses)
  const tileWorld = uniform(1);
  const useMarble = uniform(0);
  const marbleCentre = uniform(new THREE.Vector2());
  const floorUv = positionWorld.xz.sub(vec2(marbleCentre)).div(tileWorld).add(0.5);
  const marbleSample = sampleTexture(gpt, floorUv);
  // OUR marble (`ourMarble`): in cm from the logo's spot, the height above the floor its third axis (a solid stone)
  const cmPerUnit = uniform(1);
  const floorY = uniform(0);
  const ours = ourMarble(
    vec3(positionWorld.x.sub(marbleCentre.x), positionWorld.y.sub(floorY), positionWorld.z.sub(marbleCentre.y)).mul(cmPerUnit),
  );
  material.colorNode = mix(color(0xbcbcbc), marbleSample.rgb, useMarble);
  // the stone's surface: a matte base under a clear coat (the example's "disturb.jpg": rough, no coat)
  const roughU = uniform(0.5);
  const coatU = uniform(1);
  const coatRoughU = uniform(0.06);
  material.roughnessNode = roughU;
  material.metalnessNode = float(0);
  material.clearcoatNode = coatU;
  material.clearcoatRoughnessNode = coatRoughU;
  // the entrance's circle (`setReveal`): drawn inside its radius, a soft edge `feather` wide, nothing outside (masked)
  const revealCentre = uniform(new THREE.Vector2());
  const revealRadius = uniform(0);
  const revealFeather = uniform(1);
  const fromSpot = positionWorld.xz.distance(vec2(revealCentre));
  // the floor's OVAL (no square; the slope, above): x over `rimX`, z toward the camera over `rim`, behind stretched away;
  // the far side's STRAIGHT fade; `rimFade` as a share of the oval
  const rim = uniform(1);
  const rimX = uniform(1);
  const rimFade = uniform(0.5);
  const far = uniform(1);
  const farFade = uniform(1);
  const dx = positionWorld.x.sub(revealCentre.x);
  const dz = positionWorld.z.sub(revealCentre.y);
  const dzOval = dz.max(0).add(dz.min(0).mul(0.35));
  const oval = vec2(dx.div(rimX), dzOval.div(rim)).length();
  const behind = dz.negate();
  // ⛔ INTO THE BAYS (Carl, 15 December 2026: *"Extend the marble into the bays. You need only do whats in the viewport"*;
  // D-101): when the ARCHES' circle is set (`setBound`), the floor is bounded by IT — the colonnade is the floor's edge —
  // in place of the oval and its fades; the reveal still spreads from the logo's spot. `boundOn` 0 = the oval as before
  const boundOn = uniform(0);
  const boundCentre = uniform(new THREE.Vector2());
  const boundRadius = uniform(1);
  const inBound = positionWorld.xz.distance(vec2(boundCentre)).lessThan(boundRadius);
  const inOval = oval.lessThan(1).and(behind.lessThan(far.add(farFade)));
  material.maskNode = fromSpot.lessThan(revealRadius).and(boundOn.greaterThan(0.5).select(inBound, inOval));
  const ovalFades = float(1)
    .sub(smoothstep(float(1).sub(rimFade), 1, oval))
    .mul(float(1).sub(smoothstep(far, far.add(farFade), behind)));
  const edge = float(1)
    .sub(smoothstep(revealRadius.sub(revealFeather), revealRadius, fromSpot))
    .mul(mix(ovalFades, float(1), boundOn));
  // ⚰️ THE BAYS' FLOOR (15 December 2026, takes 1–3: the marble as it would land behind the strip, painted ON the strip inside
  // its matte by the arches' material, along the camera's ray) — REMOVED 16 December 2026 (D-101; structural note v2.2): the
  // bay's depth was painted, so that floor lay 20–40 m behind a back wall painted 2.7 m deep — Carl: *"Its as if the back of
  // the bay is floating. Thats because it is."* The bays now have REAL depth (`hero-scene.ts` `ARCHES`: the arch face, the
  // back wall 2.7 m behind) and this ONE floor runs under both: *"The floor should be one piece of marble."*
  const bayGainU = uniform(0.3);
  // ⛔ THE BAYS' LIGHT IS THE MAIN FLOOR's YELLOW (Carl, 15 December 2026, of the teal veins inside the bays against the main
  // floor's yellow cast: *"if a light is to be put in the bays it should be the same yellow tint as bodified the main floor.
  // with a dial on it."*): the bays' marble lit by the floor's OWN light colour (`settings.color`, the circling spotlight's
  // pale yellow — one source: change it and both follow), `bayGain` its strength (the dial)
  const bayTint = uniform(new THREE.Color(1, 1, 1));
  // ⚰️ (superseded by TAKE 3, below: the plaza level and the band's light are gone) TAKE 2 (Carl, the same day: *"The marble
  // inside the bays does not look natural."*): the light is the PLAZA's at the bay's
  // mouth — the far floor is lit by the hemisphere alone (white): `bayPlazaU`, MEASURED against the real floor at the seam
  // (shot 6's still, linear: the real floor in front 0.0002–0.0005; the band's foot at 0.017 read 0.0029 → 0.0025) —
  // rising toward the bay's back (`lampShare` 0 → 1) to the bays' own lamp, the floor's yellow × `bayGain` (Carl's dial)
  // ⛔ THE BAYS' LAMPS, SPILLING ONTO THE PLAZA (Carl, 15 December 2026: *"if the light inside the arch could be angled so some
  // of it went outside the bay we would expect the inside bay marble to be brighter. it wouldnt be cut off in a partial arc like
  // it is now."* … *"that would be similar to how the floor was acting in the original image"*): ONE LAMP A BAY, hanging in its
  // vault at mid-depth (`setBays`: the arches' radius, the bays' depth, count and arc), `bayReachCm` above the floor, lighting
  // the floor below as a real lamp does — h³ / (h² + d²)^1.5 (cos/d², 1 under it), the three nearest summed. The SAME light on
  // both sides of the arc: inside the bays (`bayFloor`) and on the main floor in front (its output, below), so the pool runs out
  // through the arch and fades across the plaza. The floor's yellow × `bayGain`; at 0 the main floor is exactly as before.
  // ⚰️ Take 2's lamp rose with the band's height alone (inside the bays only): the light stopped at the arc
  // ⛔ TAKE 2 OF THE LAMPS — ONE LONG CORRIDOR, LIT THROUGH THE ARCHES (Carl, 15 December 2026, of the 13 December colonnade
  // picture: *"Look at the way the shadow of the columns are working. That would suggest that the bays are not enclosed - you
  // can walk through them, they are connected. Also, if the light is above the curve of the top of the arch you would get an
  // almost arch shape intensity of light with softer edges because of the shadows of arch and columns. Try not to see them as
  // individual arches as we have built them but as one long internal space that is lit with a series of individaaul arches
  // that would cast shadows."*): BEHIND the colonnade one corridor (its floor: what the bays' matte shows), one lamp above each
  // arch's crown (⚰️ `bayLampAboveCm` over it — since 16 December s2 `bayLampHeightCm` from the floor, where the painting's
  // light is, and AIMED: `one`, below; `bayLampBackCm` back inside the corridor). On the PLAZA a lamp's light arrives only
  // THROUGH AN OPENING: the line from the lamp to the floor point crosses the colonnade's circle — if it crosses inside an
  // arch's opening (the picture's own: half-width `halfOpen` of the bay, the semicircle from the springing to the crown at
  // `crown` of the height), the light passes; on a pier or the wall above, the point is in its shadow. The edge's softness is
  // the lamp's size (`bayLampSizeCm`) carried back to the opening, × (point → crossing) / (point → lamp): sharp at the arches'
  // feet, soft far out — the
  // arch-shaped pools and the piers' shadows. Inside the corridor: the lamps' fall-off alone. The three nearest lamps summed.
  // ⚰️ Take 1 of the lamps: a glow at mid-depth, no shape, no shadows
  // ⛔ THE STONE MASK (16 December 2026; D-101, structural note v2.2 §8g — Carl: *"all accepted"*; handoff item 1, Carl 15
  // December: *"the arch shape is what the light cannot pass through. The solid parts, the stone"*): the light test reads the
  // ARCH FACE's own cut-out (`hero-scene.ts`, `arch-front.webp`'s alpha: stone 1, opening 0 — the SAME texture the strip draws,
  // shared by two materials), at the point where the lamp → floor line crosses the colonnade; the edge softened by sampling a
  // coarser mip, the lamp's size carried back to the crossing. ⚰️ Was: an analytic semicircle on straight jambs (crown 84%,
  // half-opening 35.6%) — MEASURED 16 December against the painting: its crown the opening's front edge, its sides inside the
  // face's edge, part-way across the jamb: neither edge. Until `setStoneMask`: the 1-px white (all stone: no light passes)
  const stoneMask = sampleTexture(new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1));
  const stripH = uniform(1);
  const maskTexelsPerUnit = uniform(1);
  const archRU = uniform(1);
  const bayCountU = uniform(1);
  const bayArcU = uniform(1);
  const bayLampH = uniform(1);
  const bayLampBack = uniform(1);
  const bayLampSize = uniform(1);
  const lampOn = uniform(0);
  // ⛔ THE AIM (`bayAimCm`, `bayAngleDeg`, `bayFeather`): the aim point's distance from the centre (the arches' radius less the
  // aim), and the beam's edge as cosines (outer: the half-angle; inner: × (1 − feather))
  const bayAimR = uniform(1);
  const beamCosOuter = uniform(0.5);
  const beamCosInner = uniform(0.9);
  // ⛔ THE LAMPS' REFLECTION (16 December 2026, session 2; Carl: *"yes, sounds a good idea to me, anything to enhabce the
  // lightto get the result we want"*): MEASURED first — the marble is near black (median albedo 0.0086 linear), so the lamps'
  // DIFFUSE light showed only as brighter veins (in front of an arch 9.3 / 255 on, 1.7 off; in front of a pier 7.9: no pool,
  // no shadow). On polished dark stone a light shows by its REFLECTION (the target's amber streaks). So each lamp also
  // reflects in the clear coat: GGX (three's clear-coat model: f0 0.04, `clearcoatRoughness`), the lamp's SIZE widening the
  // lobe (Karis's sphere-light: α' = α + size ÷ 2·distance, its energy × (α/α')²) — at a low view a lamp smears into a streak
  // — through the SAME stone mask and beam as its diffuse light. ONE LAMP: its intensity is the diffuse's own (the diffuse
  // term is the colour × gain × cos/d² normalised to 1 below the lamp, i.e. E = π × gain below it), × `bayReflection`
  const viewW = cameraPosition.sub(positionWorld).normalize();
  const bayReflectionU = uniform(1);
  const lampAt = (xz: Node) => {
    const p = xz as unknown as ReturnType<typeof vec2>;
    const span = bayArcU.mul(bayCountU);
    type V2 = ReturnType<typeof vec2>;
    type F = ReturnType<typeof float>;
    const bayOf = (q: unknown) => floorOf(atan((q as V2).x.negate(), (q as V2).y.negate()).add(span.mul(0.5)).div(bayArcU)) as unknown as F;
    const centreOf = (k: unknown) => (k as F).add(0.5).mul(bayArcU).sub(span.mul(0.5)) as unknown as F;
    const inRange = (k: unknown) => (k as F).greaterThanEqual(0).and((k as F).lessThanEqual(bayCountU.sub(1)));
    const kf = bayOf(p);
    const rl = archRU.add(bayLampBack);
    const h = bayLampH;
    const inside = p.length().greaterThan(archRU);
    const one = (o: number) => {
      const k = kf.add(o);
      const ph = centreOf(k);
      const toward = vec2(sin(ph).negate(), cos(ph).negate());
      const lamp = toward.mul(rl);
      const d = p.sub(lamp);
      const horiz2 = d.dot(d);
      // ⛔ AIMED (16 December 2026, session 2): the beam from the lamp to the aim point on the floor; the point's light × where it
      // sits in the beam (1 inside the inner cone, 0 outside the outer, smooth between) — a downlight, not a bare bulb
      const axis = vec3(toward.mul(bayAimR).sub(lamp), h.negate()).normalize();
      const inBeam = smoothstep(beamCosOuter, beamCosInner, vec3(d, h.negate()).normalize().dot(axis));
      const fall = h.mul(h).mul(h).div(pow(h.mul(h).add(horiz2), 1.5)).mul(inBeam);
      // the reflection (above): the floor's normal up; l to the lamp, v to the eye, the half vector
      const dist2 = horiz2.add(h.mul(h));
      const dist = dist2.sqrt();
      const l = vec3(d.x.negate(), h, d.y.negate()).div(dist);
      const hv = l.add(viewW).normalize();
      const noh = hv.y.max(0);
      const nol = l.y.max(1e-4);
      const nov = viewW.y.max(1e-4);
      const voh = viewW.dot(hv).max(0);
      const a0 = coatRoughU.mul(coatRoughU).max(1e-3);
      const a = a0.add(bayLampSize.div(dist.mul(2))).min(1);
      const a2 = a.mul(a);
      const dd = noh.mul(noh).mul(a2.sub(1)).add(1);
      const ggx = a2.div(dd.mul(dd).mul(Math.PI));
      const vis = float(0.5).div(
        nol.mul(nov.mul(nov).mul(a2.oneMinus()).add(a2).sqrt()).add(nov.mul(nol.mul(nol).mul(a2.oneMinus()).add(a2).sqrt())).max(1e-5),
      );
      const fres = float(0.96).mul(voh.oneMinus().pow(5)).add(0.04);
      const spec = ggx.mul(vis).mul(fres).mul(nol).mul(h.mul(h).div(dist2)).mul(a0.div(a).pow(2)).mul(Math.PI).mul(inBeam);
      // where the lamp → point line crosses the colonnade's circle (entering it: the smaller root), and how high
      const b = lamp.dot(d).mul(2);
      const c = lamp.dot(lamp).sub(archRU.mul(archRU));
      const disc = b.mul(b).sub(horiz2.mul(c).mul(4)).max(0);
      const t = b.negate().sub(disc.sqrt()).div(horiz2.mul(2).max(1e-6)).clamp(1e-3, 1);
      const cross = lamp.add(d.mul(t));
      const yc = h.mul(float(1).sub(t));
      // stone or opening there? THE STONE MASK (above): the crossing's place on the strip — u by its angle (the strip's own UV:
      // the picture repeated `bays` times, mirrored, as `hero-scene.ts` draws it), v by its height
      const kc = bayOf(cross);
      const u = atan(cross.x.negate(), cross.y.negate()).add(span.mul(0.5)).div(span);
      const maskUv = vec2(bayCountU.mul(float(1).sub(u)), yc.div(stripH).clamp(0, 1));
      // the lamp seen from the point, carried back to the colonnade: a disc of `size` × (1 − t) there (t: how far along the lamp →
      // point line the crossing lies) — sharp at the arches' feet, soft far out. ⚠ CORRECTED 15 December: first written
      // `× (1 − t) / t` (the penumbra ON THE FLOOR, not at the opening): ~4× too soft. The disc's width in texels → the mip level
      const soft = bayLampSize.mul(float(1).sub(t)).max(1e-3);
      const lod = log2(soft.mul(2).mul(maskTexelsPerUnit).max(1));
      const stone = stoneMask.sample(maskUv).level(lod).a;
      const through = float(1).sub(stone).mul(inRange(kc).select(float(1), float(0)));
      const reach = inside.select(float(1), through);
      return inRange(k).select(vec2(fall, spec).mul(reach), vec2(0, 0));
    };
    return one(-1).add(one(0)).add(one(1));
  };
  // ⛔ THE FLOOR's FALL-OFF (Carl, 16 December 2026: *"when the arches are done the first lighting task is to have it fall off
  // from where are assets are, logo and text. The marble must be visible but growing darker as it approackes the arches. Then
  // we put the bay lights on a dial."*; D-101): THE SHARE of the way out — RADIAL FROM THE LOGO's SPOT (Carl, take 3: *"what i
  // need is a dial that the futher away from the logo the darker it gets, radially."*): 0 within `fallInner` of the spot, 1 at
  // `fallRadius` and beyond, `fallCurve` its shape. It drives the HEMISPHERE (take 2, below); the spotlight and the bays' lamps
  // (`spill`, their dial next) are untouched. `fallOnU` 0 = the floor as before. ⚰️ Take 2: from the LINE text → logo, reaching
  // its end at the arches' circle in every direction (d / (d + the distance still to go)): Carl, *"its hardly noticable"*
  const fallB = uniform(new THREE.Vector2());
  const fallInner = uniform(1);
  const fallRadius = uniform(1);
  const fallMinU = uniform(0.3);
  const fallCurveU = uniform(1);
  const fallOnU = uniform(0);
  const fallShare = (() => {
    const fromLogo = positionWorld.xz.distance(vec2(fallB)).sub(fallInner).max(0);
    return fromLogo.div(fallRadius.sub(fallInner).max(1e-3)).clamp(0, 1).pow(fallCurveU);
  })();
  // ⛔ TAKE 2 (Carl, 16 December 2026, session 2, stopping take 1: *"the marble floor light is fairly uniforn. it should be a
  // hemisphere light. the idea is to have the light fall off as it nears the arches"*; then *"it must still read as marble. To
  // dark a space will read as nothing there."*): THE HEMISPHERE ITSELF falls off — × `fallPeak` at the assets to × `fallMin` at
  // the arches (the share, above), × 1 everywhere when off. ⚰️ Take 1 darkened the floor's whole output (the spotlight too):
  // MEASURED from above, 0.82–0.98 — the floor is near black away from the spotlight; then an added "assets' light" pool (the
  // wrong route: Carl stopped it). The hemisphere is drawn by `hemiFloor` (below, the floor's emissive), not the light list
  const fallPeakU = uniform(2);
  const hemiShare = mix(float(1), mix(fallPeakU, fallMinU, fallShare), fallOnU);
  // (the cast: r185's types give the tone-mapping function an untyped Node; it returns the colour's vec3 — as the logo's ACES)
  // ⛔ THE BAYS' LAMPS ON THE MAIN FLOOR (above): the stone's own colour × their light added before Neutral (0 when off)
  // ⛔ THE COLONNADE IN THE MARBLE (16 December 2026, session 2; `live-work/structural-note-colonnade-reflection-16-december.md`
  // option A — Carl: *"A  just build it"*). MEASURED first: the lamps' own reflection is a glint (a bulb in a near-mirror coat);
  // the target's streaks are the BAYS THEMSELVES reflected. So the floor traces its own reflection: the eye's ray mirrored in
  // the floor meets the ARCH FACE's cylinder (`archRU`) — stone there: the face's picture; an opening: on to the BACK WALL's
  // cylinder (`backRU`) and its picture; above the cornice (`stripH`) nothing (the night). The pictures read with the strip's
  // own mapping (the angle → u, repeated `bays` times, mirrored; the height → v), so the reflection moves with the arches'
  // dials. Softness: a coarser mip with the distance travelled (`archReflectionBlur`); the STREAK: taps spread up and down the
  // wall with the distance (`archReflectionStreak`) — a polished floor smears a light toward the eye. × the clear coat's Fresnel
  // (N·V from the eye, f0 0.04) × `coat` × the dial. ON THE FLOOR PLANE ONLY (the plinth shares this output). Not traced: the
  // logo, the text, the plinth (they do not hide the reflection; the logo's own mirror is a separate decision)
  const backPicture = sampleTexture(new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1));
  const backRU = uniform(1);
  const ceilingU = uniform(new THREE.Color(0));
  const archReflU = uniform(1);
  const archBlurU = uniform(0.02);
  const archStreakU = uniform(0.12);
  // the plinth's box and its fill (used by the plinth below; declared here because the reflection reads them too)
  const plinthTop = uniform(0);
  const plinthMin = uniform(new THREE.Vector2());
  const plinthMax = uniform(new THREE.Vector2());
  const fillDir = uniform(new THREE.Vector3(0, 0, 1));
  const fillRadiance = uniform(new THREE.Color(0));
  const fillDiffuse = uniform(1);
  const hemiU = uniform(0);
  // ⛔ THE LOGO IN THE MARBLE (below, in `colonnadeRefl`): the reflector's picture (until set: black), its clear colour, dials
  const logoPicture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  logoPicture.needsUpdate = true;
  const logoPic = sampleTexture(logoPicture);
  const logoBg = uniform(new THREE.Vector3());
  const logoReflU = uniform(1);
  const logoStreakU = uniform(0.006);
  const logoShareU = uniform(0);
  const textPlaneZ = uniform(0);
  const textRightX = uniform(0);
  const textPlaneSet = uniform(0);
  const textFadeU = uniform(1);
  const textStrengthU = uniform(1);
  const textStreakU = uniform(0);
  const colonnadeRefl = (() => {
    type V2 = ReturnType<typeof vec2>;
    type F = ReturnType<typeof float>;
    const eyeDir = positionWorld.sub(cameraPosition).normalize();
    const ry = eyeDir.y.negate().max(1e-4);
    const r2 = vec2(eyeDir.x, eyeDir.z);
    const p2 = positionWorld.xz.sub(vec2(boundCentre));
    const span = bayArcU.mul(bayCountU);
    // the ray (horizontal r2, rising ry per unit of r2's length) leaving the floor point p2 meets a circle of radius R: t > 0
    const hitT = (R: unknown) => {
      const a = r2.dot(r2).max(1e-6);
      const b = p2.dot(r2).mul(2);
      const c = p2.dot(p2).sub((R as F).mul(R as F));
      return b.negate().add(b.mul(b).sub(a.mul(c).mul(4)).max(0).sqrt()).div(a.mul(2)) as unknown as F;
    };
    const uOf = (q: unknown) => atan((q as V2).x.negate(), (q as V2).y.negate()).add(span.mul(0.5)).div(span) as unknown as F;
    const tF = hitT(archRU);
    const tB = hitT(backRU);
    const qF = p2.add(r2.mul(tF));
    const qB = p2.add(r2.mul(tB));
    const travelF = tF.mul(r2.length());
    const travelB = tB.mul(r2.length());
    const yF = tF.mul(ry);
    const yB = tB.mul(ry);
    const uF = uOf(qF);
    const uB = uOf(qB);
    const inArc = (u: unknown) => (u as F).greaterThanEqual(0).and((u as F).lessThanEqual(1)).select(float(1), float(0));
    const lodOf = (travel: unknown) => log2((travel as F).mul(archBlurU).mul(maskTexelsPerUnit).max(1));
    const lodF = lodOf(travelF);
    const lodB = lodOf(travelB);
    // a point INSIDE THE CORRIDOR (past the face's circle) is behind the face already: its reflection sees the back wall only
    const behindFace = p2.length().greaterThan(archRU);
    // five taps up and down the wall (the streak), each: the face's picture, and through its opening the back wall's.
    // ⛔ NO BANDS (Carl, 16 December 2026, session 2: *"can you see the banding on the edge of the floor light reflection?"* —
    // the streaks' far ends stepped: five EQUAL copies, spread further apart the further the reflection travels): each tap
    // WEIGHTED (full at the middle, falling toward the ends: 1 − 0.7 |o|) and the five JITTERED per pixel by up to half their
    // spacing (interleaved gradient noise on the screen's pixel) — a leftover step becomes a fine grain. Normalised by the
    // weights. ⚰️ Was: five equal taps at fixed offsets
    const ign = float(52.9829189).mul(screenCoordinate.x.mul(0.06711056).add(screenCoordinate.y.mul(0.00583715)).fract()).fract();
    const jitter = ign.sub(0.5).mul(0.5);
    let sum = vec3(0, 0, 0) as unknown as ReturnType<typeof vec3>;
    let weightSum = float(0) as unknown as ReturnType<typeof float>;
    const TAPS = [-1, -0.5, 0, 0.5, 1];
    for (const o0 of TAPS) {
      const o = jitter.add(o0);
      const w = float(1).sub(o.abs().mul(0.7));
      const dyF = travelF.mul(archStreakU).mul(o);
      const vF = yF.add(dyF).div(stripH);
      const vB = yB.add(travelB.mul(archStreakU).mul(o)).div(stripH);
      const face = stoneMask.sample(vec2(bayCountU.mul(float(1).sub(uF)), vF.clamp(0, 1))).level(lodF);
      const back = backPicture.sample(vec2(bayCountU.mul(float(1).sub(uB)), vB.clamp(0, 1))).level(lodB).rgb;
      // through an opening: the back wall below the ceiling (the ceiling ring above it, its own colour)
      const beyond = vB.lessThan(1).select(back, ceilingU as unknown as typeof back);
      const seen = mix(beyond, face.rgb, behindFace.select(float(0), face.a));
      const valid = behindFace.select(vB.greaterThan(0), vF.lessThan(1).and(vF.greaterThan(0))).select(float(1), float(0));
      sum = sum.add(seen.mul(valid).mul(w)) as unknown as ReturnType<typeof vec3>;
      weightSum = weightSum.add(w) as unknown as ReturnType<typeof float>;
    }
    sum = sum.div(weightSum) as unknown as ReturnType<typeof vec3>;
    // ⛔ THE PLINTH IS IN THE WAY (Carl, 16 December 2026, session 2, of the streaks running through it: *"The plinth is in
    // the way. we must sort out what effect the plinth has. light cannot travel through it."*): the mirrored ray meets the
    // plinth's box (its footprint `plinthMin`/`Max`, the floor to `plinthTop`; a box for the rounded block) before the arches →
    // the reflection sees the PLINTH: its face's stone folded from the floor's marble exactly as the plinth draws it (route A:
    // a side reads the floor's image as if the top ran on past the edge, by the depth below the top), lit as the plinth is lit
    // in the scene — its fill's diffuse (`fillDir`, `fillRadiance`) and the hemisphere on a standing face (half sky, half
    // ground 0x8d8d8d: 0.63 × its intensity) — ÷ π, its spotlight and coat left out. Until it rises (`plinthTop` at the floor)
    // nothing is in the way. Tested on the middle ray only: the streak's taps all stop at the same edge
    const pw = positionWorld.xz;
    const sgnX = r2.x.greaterThanEqual(0).select(float(1), float(-1));
    const sgnZ = r2.y.greaterThanEqual(0).select(float(1), float(-1));
    const invX = sgnX.div(r2.x.abs().max(1e-6));
    const invZ = sgnZ.div(r2.y.abs().max(1e-6));
    const tx1 = plinthMin.x.sub(pw.x).mul(invX);
    const tx2 = plinthMax.x.sub(pw.x).mul(invX);
    const tz1 = plinthMin.y.sub(pw.y).mul(invZ);
    const tz2 = plinthMax.y.sub(pw.y).mul(invZ);
    const tnx = tx1.min(tx2);
    const tnz = tz1.min(tz2);
    const tNear = tnx.max(tnz).max(0);
    const plinthH = plinthTop.sub(floorY);
    const tFar = tx1.max(tx2).min(tz1.max(tz2));
    // ⛔ ITS TOP EDGE SOFTENED (Carl, the same session: *"That straight line is too sharp. is anything, it would be blurred"*):
    // where the ray meets the plinth's face it is `ry × tNear` above the floor; the top edge blurred by the SAME streak as the
    // arches' reflection — ± `archStreak` × the distance the reflection has travelled to the plinth (so one surface: the edge
    // softer the further it is reflected). ⚰️ Was a hard test on the middle ray (tFar capped at the top: a razor line)
    const travelP = tNear.mul(r2.length());
    const edgeW = travelP.mul(archStreakU).add(travelP.mul(archBlurU)).max(1);
    const under = float(1).sub(smoothstep(plinthH.sub(edgeW), plinthH.add(edgeW), tNear.mul(ry)));
    const inFootprint = tNear.lessThan(tFar).and(tNear.lessThan(tF)).and(plinthH.greaterThan(1)).and(behindFace.not());
    const hitPlinth = inFootprint.select(under, float(0));
    const onX = tnx.greaterThan(tnz);
    const hit = pw.add(r2.mul(tNear));
    const below = plinthH.sub(tNear.mul(ry)).max(0);
    const xFold = sgnX.greaterThan(0).select(plinthMin.x.sub(below), plinthMax.x.add(below));
    const zFold = sgnZ.greaterThan(0).select(plinthMin.y.sub(below), plinthMax.y.add(below));
    const foldAt = onX.select(vec2(xFold, hit.y), vec2(hit.x, zFold));
    const plinthStone = sampleTexture(gpt, foldAt.sub(vec2(marbleCentre)).div(tileWorld).add(0.5)).rgb;
    const faceN = onX.select(vec3(sgnX.negate(), 0, 0), vec3(0, 0, sgnZ.negate()));
    const plinthLight = fillRadiance.mul(faceN.dot(fillDir).max(0)).add(hemiU.mul(0.63));
    const plinthSeen = plinthStone.mul(plinthLight).mul(1 / Math.PI);
    sum = mix(sum, plinthSeen, hitPlinth) as unknown as ReturnType<typeof vec3>;
    const nov = ry;
    const fresnel = float(0.96).mul(float(1).sub(nov).pow(5)).add(0.04);
    const onFloorPlane = positionWorld.y.sub(floorY).abs().lessThan(2).select(float(1), float(0));
    // ⛔ THE LOGO IN THE MARBLE (16 December 2026, session 2; `live-work/structural-note-logo-reflection-16-december.md` option
    // A — Carl: *"A implement it"*): the logo is no simple shape (it cannot be traced like the arches and the plinth), so its
    // reflection is the wet floor's reflector's picture (a camera mirrored in the floor, the logo's layer only, quarter
    // screen; kept rendering after the wet window), read at the screen position as the wet layer reads it, streaked toward
    // the viewer (8 taps, each weaker), its clear colour taken off — × the same coat Fresnel as the arches' (the marble, not
    // water) × (1 − the PLINTH's cover: the plinth in front of the logo hides it, the same test) × the floor's entrance share
    // (the wet layer fades out as the marble comes in)
    const tText = textPlaneZ.sub(positionWorld.z).div(r2.y.abs().max(1e-6).mul(r2.y.greaterThanEqual(0).select(float(1), float(-1))));
    const hText = tText.mul(ry);
    const xText = positionWorld.x.add(r2.x.mul(tText));
    const isText = tText.greaterThan(0).and(xText.lessThan(textRightX.add(textFadeU.mul(0.25)))).and(textPlaneSet.greaterThan(0.5));
    const textFade = float(1).sub(smoothstep(0, textFadeU, hText));
    // the streak per pixel: the text's own (`textStreakU`, 0 = sharp) on the text's side, the logo's elsewhere
    const streakHere = isText.select(textStreakU, logoStreakU);
    const at = screenUV.flipX();
    let logoSum = logoPic.sample(at).rgb.mul(1);
    let logoW = 1;
    for (let k = 1; k < 8; k++) {
      const w = 1 - k / 8;
      logoSum = logoSum.add(logoPic.sample(at.sub(vec2(0, streakHere.mul(k)))).rgb.mul(w));
      logoW += w;
    }
    const logoSeen0 = logoSum.div(logoW).sub(logoBg).max(0);
    // ⛔ THE TEXT's REFLECTION FADES WITH HEIGHT (Carl, 16 December 2026, session 2, of the plinth's reflection: *"can you see at
    // the base of the plinth that the reflection is stronger and it falls away? the same should be for the text."*): the
    // mirrored ray meets the TEXT's plane (`textPlaneZ`) at a height above the floor (ry × t); if it meets it on the text's
    // side (left of its right-hand edge, plus a margin), the picture × (1 − smoothstep(0, fade, height)) — strongest at the
    // letters' foot, gone `textReflectionFadeCm` up them. The logo's side unchanged (its reflection as approved)
    const logoSeen = logoSeen0.mul(isText.select(textFade.mul(textStrengthU), float(1)));
    const logoTerm = logoSeen.mul(fresnel).mul(coatU).mul(logoReflU).mul(logoShareU).mul(float(1).sub(hitPlinth));
    return sum
      .mul(fresnel)
      .mul(coatU)
      .mul(archReflU)
      .mul(behindFace.select(inArc(uB), inArc(uF)))
      .mul(lampOn)
      .add(logoTerm)
      .mul(onFloorPlane);
  })();
  const lampsHere = lampAt(positionWorld.xz as unknown as Node);
  const spill = diffuseColor.rgb
    .mul(lampsHere.x)
    .add(vec3(lampsHere.y.mul(coatU).mul(bayReflectionU)))
    .mul(bayTint)
    .mul(bayGainU)
    .mul(lampOn);
  const neutral = neutralToneMapping(output.rgb.add(spill).add(colonnadeRefl), float(1)) as unknown as ReturnType<typeof vec3>;
  // faded INTO the scene's background colour (`hero-scene.ts`, 0x050505), not to black: no ring at the rim
  material.outputNode = vec4(mix(color(0x050505), neutral, edge), output.a);
  // ⛔ ITS OWN LIGHT LIST — the example's two lights only (the logo's method, `hero-scene.ts`): in the hero the floor would
  // also take the scene's key, ambient and point light, and read an even light grey (seen, take 1)
  // ⛔ 16 December 2026, session 2: the SPOTLIGHT only — the hemisphere is the floor's emissive (`hemiFloor`, below: three
  // r185's own terms, × the fall-off). The plinth keeps the real hemisphere in its own lists (`lightsWithoutFill`/`WithFill`)
  material.lightsNode = lights([spotLight]);
  // ⛔ OUR MARBLE ON ITS OWN MATERIAL (Carl's close-up screenshots, 23 November 2026: ours ~8 FPS filling the frame, and
  // GPT and Gemini down to ~35 FPS because one shader computed ours for every map) — the same stone surface, its colour
  // and roughness generated; swapped onto the floor only when "ours" is chosen. ⚠ Not built in the warm-up: the first
  // switch to "ours" compiles it then (a bench stall, the bench only)
  const oursMaterial = new MeshPhysicalNodeMaterial();
  oursMaterial.colorNode = ours.colour;
  oursMaterial.roughnessNode = ours.roughness.mul(roughU).mul(2);
  oursMaterial.metalnessNode = float(0);
  oursMaterial.clearcoatNode = coatU;
  oursMaterial.clearcoatRoughnessNode = coatRoughU;
  oursMaterial.maskNode = material.maskNode;
  oursMaterial.outputNode = material.outputNode;
  oursMaterial.lightsNode = material.lightsNode;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  floor.name = "hero marble floor";
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.visible = false;
  group.add(floor);

  // ⛔ THE PLINTH (25 November 2026; D-101, route B; Carl: *"Yes, its A. The total height of the logo and plinth should be
  // the same as the text and subtext on the left. The plinth should have soft rounded edges. Put it in first and then we will
  // talk about the timing in which it rises. We need a good balance between text on the left and logo/plimth on the right so
  // the width of the plinth will be important."*). A rounded block under the logo, rising OUT of the floor (its sunk part
  // hidden by the floor), its height the text's top less the standing logo's (`setPlinthBase`; measured 31.5 cm:
  // `hero-plinth-measure-25-november.mjs`), so the logo's top and the headline's stand level.
  // ROUTE A (Carl's choice): the TOP is the floor's own marble — the same world projection as the floor (xz), so the stone
  // under the logo is the floor's stone, lifted; the SIDES are the top FOLDED over its edges (each side reads the floor's
  // image as if the top ran on past its edge, by the depth below the top), so every vein runs over the rounded edge unbroken
  // and the sides rise WITH the block. ⚠ So the floor's strip in front of the block and the front face carry the same
  // marble, mirrored about the base line: it reads as the face reflected in the polished floor (a take; if a real
  // reflection is added to the floor, revisit). The bottom faces down, inside the floor: never seen.
  // Its OWN material for the "gpt" map (the floor keeps its one sample: three samples here, on the block's pixels only);
  // the same uniforms, mask, output and light list as the floor. "ours" is a solid stone (its own material, as the floor);
  // the example's maps, the floor's grey material.
  // (plinthTop, plinthMin, plinthMax: declared above `colonnadeRefl`, which also reads them)
  const below = plinthTop.sub(positionWorld.y).max(0);
  // each side's point unfolded onto the floor's plane: front/back along z, right/left along x
  const nW = normalWorld;
  const zFold = nW.z.greaterThan(0).select(plinthMax.y.add(below), plinthMin.y.sub(below));
  const xFold = nW.x.greaterThan(0).select(plinthMax.x.add(below), plinthMin.x.sub(below));
  const onFloor = (x: unknown, z: unknown) => sampleTexture(gpt, vec2(x as F, z as F).sub(vec2(marbleCentre)).div(tileWorld).add(0.5)).rgb;
  const sTop = onFloor(positionWorld.x, positionWorld.z);
  const sZ = onFloor(positionWorld.x, zFold);
  const sX = onFloor(xFold, positionWorld.z);
  // blended by the normal (sharp: the flat faces pure, the rounded edges a blend of continuous neighbours)
  const wN = abs(nW).pow(4);
  const wSum = wN.x.add(wN.y.max(0)).add(wN.z).max(1e-4);
  const plinthColour = sTop.mul(wN.y).add(sZ.mul(wN.z)).add(sX.mul(wN.x)).div(wSum);
  const plinthMaterial = new MeshPhysicalNodeMaterial();
  plinthMaterial.colorNode = plinthColour;
  plinthMaterial.roughnessNode = roughU;
  plinthMaterial.metalnessNode = float(0);
  plinthMaterial.clearcoatNode = coatU;
  // ⛔ THE ROUNDED EDGES' COAT SOFTENED (Carl, 16 December 2026, session 2, of the roving light's white line along the plinth's
  // edge and its dot at the left: *"its a nice touch, but it leaves a white dot on the left hand side of the plinth. it could
  // be construed as a mistake. see how it looks when you soften it"* — the line he kept on 14 December, reconsidered): on a
  // flat face the normal is one axis (its largest component ~1); on the 4 cm round it turns (0.71 at the middle of an edge,
  // 0.58 at a corner) — there the coat's roughness rises to `plinthEdgeRoughness`, so the light spreads into a glow; the flat
  // top and sides keep their polish and their sheen
  const plinthEdgeRoughU = uniform(0.45);
  const nAbs = abs(normalWorld);
  const flatness = nAbs.x.max(nAbs.y).max(nAbs.z);
  const onEdge = float(1).sub(smoothstep(0.9, 0.995, flatness));
  plinthMaterial.clearcoatRoughnessNode = mix(coatRoughU, plinthEdgeRoughU, onEdge);
  plinthMaterial.maskNode = material.maskNode;
  plinthMaterial.outputNode = material.outputNode;
  // ⛔ ITS OWN FILL (Carl, 25 November 2026, on take 1's two frames — the front face lit in one, black in the other as the
  // spotlight circled: *"The marble plinth should always be visible, the spotlight would only highlight it and bring out the
  // logos shadow."*): a soft DIRECTIONAL light from the front, low and a little from the left, in the PLINTH's list only (on
  // the hidden layer, as the floor's two) — so the faces always read; the spotlight's circle adds the highlight and the
  // logo's shadow on top. Low, so the top takes little of it and stays the floor's stone (route A). No shadow of its own.
  // ⚠ The "ours" and example maps put the floor's own material on the plinth: no fill there (a take, "gpt" only)
  const plinthFill = new THREE.DirectionalLight(0xffffff, 0);
  plinthFill.name = "hero marble plinth fill";
  plinthFill.layers.set(MARBLE_LIGHT_LAYER);
  group.add(plinthFill);
  group.add(plinthFill.target);
  // ⛔ THE FILL WITHOUT ITS REFLECTION (14 December 2026; Carl, close up on the plinth's left corner: *"the only problem close
  // up is the dot on the left hand side"* … *"the bottom dot is permanently there"* … option 1, *"yes,"*; D-101). MEASURED
  // (`live-work/scripts/hero-plinth-edge-light-14-december.mjs`): the dot is THIS light's reflection — three's directional
  // light has no size, so on the polished rounded corner it reflects as a pinpoint (the base's and the clear coat's lobes);
  // the circling SPOTLIGHT's line along the edge, which Carl keeps (*"it adds to the realism"*), is untouched. The fill is
  // no longer in the plinth's light list: its DIFFUSE light is added in the material (`emissiveNode`), the same terms three
  // r185's physical model gives a directional light — `irradiance` = max(N·L, 0) × colour × intensity, `BRDF_Lambert` =
  // the diffuse colour ÷ π (`diffuseContribution`: metalness 0) — and dimmed as three's clear-coat FINISH dims what is under
  // the coat, × (1 − coat × F_Schlick(0.04, 1, N·V)) (emissive is added AFTER that finish, so it is applied here). Unreal:
  // the light's Specular Scale at 0. `plinthFillReflection` (the bench's A/B) puts the light back in the list instead.
  // (fillDir, fillRadiance, fillDiffuse: declared above `colonnadeRefl`, which also reads them)
  const lightsWithoutFill = lights([spotLight, ambient]);
  const lightsWithFill = lights([spotLight, ambient, plinthFill]);
  let fillReflection = false;
  plinthMaterial.lightsNode = lightsWithoutFill;
  // the coat's Fresnel, three r185's `F_Schlick` written out (its Epic exp2 form, f0 0.04, f90 1: `clearcoatF0`/`F90` in
  // `PhysicalLightingModel.js`) — written here because r185's types give the imported function an untyped node
  const ccNV = clearcoatNormalView.dot(positionViewDirection).clamp(0, 1);
  const ccFresnel = ccNV.mul(-5.55473).sub(6.98316).mul(ccNV).exp2();
  const coatDim = float(0.04).mul(ccFresnel.oneMinus()).add(ccFresnel).mul(coatU).oneMinus();
  // ⛔ THE FLOOR's HEMISPHERE (16 December 2026, session 2; the fall-off, above): three r185's hemisphere on the floor, written
  // out — `HemisphereLightNode`: irradiance = mix(ground, sky, ½ N·up + ½) × intensity = the sky's white × intensity on a floor
  // facing up; `PhysicalLightingModel.indirectDiffuse`: × `BRDF_Lambert` (the diffuse colour ÷ π, metalness 0); the clear
  // coat's finish × (1 − coat × F_Schlick) (emissive is added after it: `coatDim`, the plinth fill's) — × the fall-off's share
  // (1 when off: the floor as before). `hemiU` = the light's own intensity (the dial × the entrance's share, `apply`)
  // (hemiU: declared above `colonnadeRefl`, which also reads it)
  const hemiFloor = diffuseColor.rgb.mul(1 / Math.PI).mul(hemiU).mul(coatDim).mul(hemiShare);
  material.emissiveNode = hemiFloor;
  oursMaterial.emissiveNode = hemiFloor;
  plinthMaterial.emissiveNode = diffuseColor.rgb.mul(1 / Math.PI).mul(normalWorld.dot(fillDir).clamp(0, 1)).mul(fillRadiance).mul(coatDim).mul(fillDiffuse);
  plinthMaterial.name = "hero marble plinth (the floor's marble, folded)";
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 4, 0.05), plinthMaterial);
  plinth.name = "hero marble plinth";
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  plinth.visible = false;
  group.add(plinth);
  /** the base: the logo's footprint's middle on the floor (world), the full height (world); its built size (a rebuild key) */
  let plinthAt: THREE.Vector3 | null = null;
  let plinthHeight = 0;
  let plinthStory = 0;
  let plinthLift = 0;
  let plinthKey = "";

  let spot: THREE.Vector3 | null = null;
  let unitsPerCm = 0;
  /** the arches' circle on the floor (world x, z, radius; the reveal's reach), when set: the floor's bound (`setBound`) */
  let bound: { x: number; z: number; r: number; reach: number } | null = null;
  let maskHeightPx = 1;
  /** the bays (world radius, depth, count, arc per bay in radians), when set: their lamps (`setBays`) */
  let bays: { r: number; depth: number; count: number; arc: number; height: number; width: number } | null = null;
  let t = 0;
  let intensityWorld = 0;
  let reveal = 0;
  const lightAt: [number, number, number] = [0, 0, 0];

  /** an example point (its floor at y −1) in the world */
  const toWorld = (v: THREE.Vector3, x: number, y: number, z: number) => {
    const u = settings.metresPerUnit * 100 * unitsPerCm;
    return v.set(spot!.x + x * u, spot!.y + (y + 1) * u, spot!.z + z * u);
  };

  function apply() {
    const placed = spot !== null;
    const share = settings.story ? reveal : 1;
    const on = settings.on && placed && share > 0;
    const u = settings.metresPerUnit * 100 * unitsPerCm;
    spotLight.map = settings.map === "disturb.jpg" ? texture : white;
    useMarble.value = settings.map === "gpt" ? 1 : 0;
    floor.material = settings.map === "ours" ? oursMaterial : material;
    const example = settings.map === "disturb.jpg" || settings.map === "none";
    roughU.value = example ? 1 : settings.roughness;
    coatU.value = example ? 0 : settings.clearcoat;
    coatRoughU.value = settings.clearcoatRoughness;
    ours.u.scale.value = settings.scale;
    ours.u.gold.value = settings.gold;
    ours.u.web.value = settings.web;
    ours.u.teal.value = settings.teal;
    spotLight.color.set(settings.color);
    intensityWorld = on ? settings.intensity * Math.pow(u, settings.decay) * share : 0;
    spotLight.intensity = intensityWorld;
    spotLight.distance = settings.distance * u;
    spotLight.angle = settings.angle;
    spotLight.penumbra = settings.penumbra;
    spotLight.decay = settings.decay;
    spotLight.shadow.focus = settings.focus;
    spotLight.shadow.intensity = settings.shadowIntensity;
    ambient.intensity = on ? settings.ambient * share : 0;
    floor.visible = on;
    bayGainU.value = settings.bayGain;
    bayTint.value.set(settings.color);
    // the corridor's lamps: above the crown, back inside (the bays' height and width from `setBays`)
    if (bays) {
      // ⛔ the lamp's height above the floor (16 December 2026, session 2: where the painting's light is; ⚰️ was 84% of the
      // height — the OLD bay's crown — plus a figure above it)
      bayLampH.value = Math.max(1, settings.bayLampHeightCm * unitsPerCm);
      bayAimR.value = bays.r - settings.bayAimCm * unitsPerCm;
      bayReflectionU.value = Math.max(0, settings.bayReflection);
      backRU.value = bays.r + bays.depth;
      archReflU.value = Math.max(0, settings.archReflection);
      archBlurU.value = Math.max(0, settings.archReflectionBlur);
      archStreakU.value = Math.max(0, settings.archReflectionStreak);
      const outer = (Math.min(89, Math.max(1, settings.bayAngleDeg)) * Math.PI) / 180;
      beamCosOuter.value = Math.cos(outer);
      beamCosInner.value = Math.cos(outer * (1 - Math.min(1, Math.max(0, settings.bayFeather))) * 0.999);
      stripH.value = bays.height;
      maskTexelsPerUnit.value = maskHeightPx / Math.max(1e-6, bays.height);
      bayLampBack.value = Math.max(1, settings.bayLampBackCm * unitsPerCm);
      bayLampSize.value = Math.max(1, settings.bayLampSizeCm * unitsPerCm);
    }
    lampOn.value = bays && boundOn.value > 0.5 ? 1 : 0;
    // ⛔ THE FALL-OFF (the shader, above): radial from the logo's spot — once the spot is known
    fallOnU.value = settings.fallOn && spot ? 1 : 0;
    if (spot) fallB.value.set(spot.x, spot.z);
    fallInner.value = Math.max(0, settings.fallInnerCm * unitsPerCm);
    fallRadius.value = Math.max(settings.fallInnerCm + 1, settings.fallRadiusCm) * unitsPerCm;
    fallMinU.value = Math.max(0, settings.fallMin);
    plinthEdgeRoughU.value = Math.min(1, Math.max(0, settings.plinthEdgeRoughness));
    logoReflU.value = Math.max(0, settings.logoReflection);
    logoStreakU.value = Math.max(0, settings.logoReflectionStreak);
    textFadeU.value = Math.max(1, settings.textReflectionFadeCm * unitsPerCm);
    textStrengthU.value = Math.max(0, settings.textReflection);
    textStreakU.value = Math.max(0, settings.textReflectionStreak);
    logoShareU.value = on ? share : 0;
    fallPeakU.value = Math.max(0, settings.fallPeak);
    hemiU.value = ambient.intensity;
    fallCurveU.value = Math.max(0.05, settings.fallCurve);
    // ⛔ THE PLINTH: its material follows the floor's map (above); its height the story's share × the dial
    plinth.material = settings.map === "gpt" ? plinthMaterial : settings.map === "ours" ? oursMaterial : material;
    const risen = Math.min(1, Math.max(0, plinthStory * settings.plinthRise));
    plinthLift = on && settings.plinth && plinthAt ? risen * plinthHeight : 0;
    plinth.visible = plinthLift > 0;
    if (plinthAt && unitsPerCm > 0) {
      const w = Math.max(1, settings.plinthWidthCm) * unitsPerCm;
      const d = Math.max(1, settings.plinthDepthCm) * unitsPerCm;
      const h = Math.max(1e-3, plinthHeight);
      const r = Math.max(0, Math.min(settings.plinthRadiusCm * unitsPerCm, h / 2, w / 2, d / 2));
      const key = `${w}|${d}|${h}|${r}`;
      if (key !== plinthKey) {
        plinthKey = key;
        plinth.geometry.dispose();
        plinth.geometry = new RoundedBoxGeometry(w, h, d, 4, r);
      }
      // risen: its top `plinthLift` above the floor (the rest sunk below it, hidden)
      plinth.position.set(plinthAt.x, plinthAt.y + plinthLift - h / 2, plinthAt.z);
      plinthTop.value = plinthAt.y + plinthLift;
      plinthMin.value.set(plinthAt.x - w / 2, plinthAt.z - d / 2);
      plinthMax.value.set(plinthAt.x + w / 2, plinthAt.z + d / 2);
      // the fill: from the front (+z, the camera's side), `plinthFillUpDeg` up and `plinthFillLeftDeg` from the left
      const up = THREE.MathUtils.degToRad(settings.plinthFillUpDeg);
      const left = THREE.MathUtils.degToRad(settings.plinthFillLeftDeg);
      const far = 500 * unitsPerCm;
      plinthFill.target.position.set(plinthAt.x, plinthAt.y + plinthLift / 2, plinthAt.z);
      plinthFill.position.set(plinthAt.x - Math.sin(left) * Math.cos(up) * far, plinthAt.y + plinthLift / 2 + Math.sin(up) * far, plinthAt.z + Math.cos(left) * Math.cos(up) * far);
      plinthFill.target.updateMatrixWorld();
    }
    // (never `visible`: the light set must not change — intensity 0 when off)
    plinthFill.color.set(settings.color);
    plinthFill.intensity = plinth.visible ? settings.plinthFill * share : 0;
    // ⛔ THE FILL WITHOUT ITS REFLECTION (above): its direction (world, light → target reversed: towards the light), colour ×
    // intensity, every frame; the A/B swaps the light list (a rebuild of the plinth only, when the dial is changed)
    {
      const lp = plinthFill.getWorldPosition(new THREE.Vector3());
      const tp = plinthFill.target.getWorldPosition(new THREE.Vector3());
      fillDir.value.copy(lp.sub(tp).normalize());
      fillRadiance.value.copy(plinthFill.color).multiplyScalar(plinthFill.intensity);
      if (settings.plinthFillReflection !== fillReflection) {
        fillReflection = settings.plinthFillReflection;
        plinthMaterial.lightsNode = fillReflection ? lightsWithFill : lightsWithoutFill;
        plinthMaterial.needsUpdate = true;
      }
      fillDiffuse.value = fillReflection ? 0 : 1;
    }
    lightHelper.visible = on && settings.helpers;
    shadowCameraHelper.visible = on && settings.helpers;
    if (!placed) return;
    // the example's shadow camera (near 2, far 10), scaled
    const cam = spotLight.shadow.camera;
    if (cam.near !== 2 * u || cam.far !== 10 * u) {
      cam.near = 2 * u;
      cam.far = 10 * u;
      cam.updateProjectionMatrix();
    }
    // the plane: 10 × 10 at y −1 — ⛔ WIDENED TO THE OVAL (Carl, 11 December 2026 s2; D-101): at 10 wide its straight side
    // cut the oval (`widthScale` 1.6: out to 7.2 m each side) at 5 m — a hard marble edge on the left in overhead views (*"we
    // have a straight marble edge on the left ... The ledt side is a problem."*; *"go with 1"*). Now at least as wide as the
    // oval plus 5%, so its sides fade into the background inside the plane, as the far side always did; the depth unchanged
    // (the oval's front and its far fade end inside 5 m). MEASURED (`live-work/scripts/hero-marble-width-check-11-december.mjs`,
    // A / B at Carl's window, the story done): from HOME a mean difference of 0.04 / 255, the far floor band's brightness the
    // same to 0.1, scattered pixels up to 33 levels — the same picture; from overhead the straight sides gone
    const ovalHalfX = settings.rimCm * settings.widthScale * unitsPerCm * 1.05;
    const feather = Math.max(1, settings.featherCm * unitsPerCm);
    revealCentre.value.set(spot!.x, spot!.z);
    revealFeather.value = feather;
    const toBound = bound !== null && settings.toArches;
    boundOn.value = toBound ? 1 : 0;
    if (toBound) {
      // ⛔ INTO THE BAYS (the mask, above): the plane centred on the arches' circle and covering it; the reveal's circle from
      // the spot out to the circle's far side and its own soft edge — the SAME `spreadS` (5 s, matched to the plinth's rise:
      // Carl, 25 November), so it spreads faster than it did to the oval's corners. Only what is on screen is shaded
      boundCentre.value.set(bound!.x, bound!.z);
      boundRadius.value = bound!.r;
      floor.scale.set(2 * bound!.r, 2 * bound!.r, 1);
      floor.position.set(bound!.x, spot!.y, bound!.z);
      // ⛔ THE REACH (16 December 2026, the Architect's finding 4): to the BACK WALL (`reach`), not the floor's own edge — the
      // floor now runs a little past it; derived from the arches' dials, so the reveal and the floor move together
      revealRadius.value = share * (Math.hypot(spot!.x - bound!.x, spot!.z - bound!.z) + bound!.reach + feather);
    } else {
      floor.scale.set(Math.max(10 * u, 2 * ovalHalfX), 10 * u, 1);
      toWorld(floor.position, 0, -1, 0);
      // the circle: from the spot, out past the floor's corners (5√2 units) and its own soft edge
      revealRadius.value = share * (5 * Math.SQRT2 * u + feather);
    }
    // the circle and the marble image, in world units from the spot
    rim.value = Math.max(1, settings.rimCm * unitsPerCm);
    rimX.value = Math.max(1, settings.rimCm * settings.widthScale * unitsPerCm);
    rimFade.value = Math.min(1, Math.max(0.001, settings.rimFadeCm / Math.max(1, settings.rimCm)));
    far.value = settings.farCm * unitsPerCm;
    farFade.value = Math.max(1, settings.farFadeCm * unitsPerCm);
    marbleCentre.value.set(spot!.x, spot!.z);
    tileWorld.value = Math.max(1, settings.tileCm * unitsPerCm);
    cmPerUnit.value = 1 / unitsPerCm;
    floorY.value = spot!.y;
    // the light circling: x = cos(t) × 2.5, z = sin(t) × 2.5 at y 5 (the example's animate; "rotate" off holds it where it is)
    const time = t / 3;
    toWorld(spotLight.position, Math.cos(time) * 2.5, 5, Math.sin(time) * 2.5);
    // its target: the example's origin (the statue's place)
    toWorld(spotLight.target.position, 0, 0, 0);
    spotLight.target.updateMatrixWorld();
    lightAt[0] = Math.round(spotLight.position.x);
    lightAt[1] = Math.round(spotLight.position.y);
    lightAt[2] = Math.round(spotLight.position.z);
    if (lightHelper.visible) {
      lightHelper.update();
      shadowCameraHelper.update();
    }
  }
  apply();

  return {
    group,
    lights: [spotLight, ambient],
    floor,
    plinth,
    settings,
    setPlinthBase(centre, height) {
      plinthAt = centre.clone();
      plinthHeight = Math.max(0, height);
      apply();
    },
    setPlinthRise(share) {
      plinthStory = Math.min(1, Math.max(0, share));
      apply();
    },
    get plinthLift() {
      return plinthLift;
    },
    place(at, upc) {
      spot = at.clone();
      unitsPerCm = upc;
      apply();
    },
    setStoneMask(face, heightPx) {
      stoneMask.value = face;
      maskHeightPx = Math.max(1, heightPx);
      apply();
    },
    setTextPlane(z, rightX) {
      textPlaneZ.value = z;
      textRightX.value = rightX;
      textPlaneSet.value = 1;
      apply();
    },
    setLogoReflection(picture, background) {
      logoPic.value = picture;
      logoBg.value.set(background.r, background.g, background.b);
      apply();
    },
    setBackWall(back, ceiling) {
      backPicture.value = back;
      ceilingU.value.set(ceiling);
      apply();
    },
    setBays(r, depth, count, arc, height, width) {
      bays = r > 0 && count > 0 ? { r, depth, count, arc, height, width } : null;
      if (bays) {
        archRU.value = r;
        bayCountU.value = count;
        bayArcU.value = arc;
      }
      apply();
    },
    setBound(x, z, r, reach) {
      bound = r > 0 ? { x, z, r, reach: reach ?? r } : null;
      apply();
    },
    setReveal(v) {
      reveal = Math.min(1, Math.max(0, v));
      apply();
    },
    update(delta) {
      if (settings.rotate) t += Math.max(0, delta);
      apply();
    },
    setLightAngle(deg) {
      // the light's angle is t / 3 (radians: the example's animate, `apply`)
      t = (3 * deg * Math.PI) / 180;
      apply();
    },
    get info() {
      const cm = (v: number) => Math.round((v / Math.max(1e-6, unitsPerCm)) * 10) / 10;
      const plinthCm = { width: settings.plinthWidthCm, depth: settings.plinthDepthCm, height: cm(plinthHeight), risen: cm(plinthLift) };
      return { placed: spot !== null, unitsPerMetre: settings.metresPerUnit * 100 * unitsPerCm, lightAt, intensityWorld, reveal, plinthCm };
    },
    dispose() {
      texture.dispose();
      gpt.dispose();
      white.dispose();
      material.dispose();
      oursMaterial.dispose();
      plinthMaterial.dispose();
      plinthFill.dispose();
      plinth.geometry.dispose();
      floor.geometry.dispose();
      lightHelper.dispose();
      shadowCameraHelper.dispose();
      spotLight.dispose();
    },
  };
}

type F = ReturnType<typeof float>;
type V3 = ReturnType<typeof vec3>;

/**
 * ⛔ OUR MARBLE (23 November 2026; Carl: *"Build it."*) — a solid stone, from `p` in cm (x, height above the floor, z). The
 * GPT image is the inspiration, not a target: near-black, gold-led veins, teal clouding, a dense hairline web. The SEND
 * OPAL's recipe (D-033): formations SUBMERGED in the stone (the teal, the amber bleed), a few strong shapes (two families of
 * gold vein, the cracks between), local contrast, the polish the only thing that answers the light. Layers, deep to surface:
 * 1. the BODY — near-black, a slow warm/cold clouding (never flat black);
 * 2. the TEAL formations — submerged, mottled inside;
 * 3. the AMBER BLEED — a soft halo round the bold veins, under the surface;
 * 4. the HAIRLINE CRACKS — the zero lines of a fine fractal noise at two scales, patchy, denser near the veins, dim gold;
 * 5. the GOLD VEINS — the zero lines of a fractal noise along a diagonal grain, two families (bold and secondary), their
 *    width wandering so they swell, thin and break; CREAM in the boldest cores.
 * Everything domain-WARPED twice: a broad flow, and a fine one that makes every line jagged.
 * ⚰️ Take 1 (the same day, not shown to Carl): the veins from a single smooth noise read as RIVERS on a map (even width,
 * smooth curves), and the web from cellular noise read as POLYGONS (reptile skin); too much gold. → fractal zero lines,
 * the second warp, the cracks from fractal noise, the gold thinner and masked. ⚰️ Take 2: the fractal zero lines closed
 * into LOOPS (contour lines), the cracks too faint → take 3: the grain stretched 3.3×, the cracks isotropic, wider, brighter.
 * Lines anti-aliased by `fwidth`; the cracks fade to their average tint where finer than ~2 px (no shimmer). Its colours
 * are takes; the dials: scale, gold, web, teal.
 */
function ourMarble(pIn: unknown) {
  // (r185's types give the MaterialX noises and vector swizzles loose or wrong node types: cast at the boundary, as the
  // logo's ACES line in `hero-scene.ts`)
  const f = (n: unknown) => n as F;
  const v3 = (n: unknown) => n as V3;
  const p = v3(pIn);
  const u = { scale: uniform(1), gold: uniform(1), web: uniform(1), teal: uniform(1) };
  /** a line along the zero set of `n`: `w` its half-width (in n's units), anti-aliased */
  const line = (n: F, w: F) => {
    const fw = f(max(fwidth(n), 1e-5));
    return f(float(1).sub(smoothstep(w, w.add(fw.mul(1.5)), abs(n))));
  };
  const fbm = (q: V3, oct: number) => f(mx_fractal_noise_float(q, oct, 2.1, 0.5));

  // the GRAIN: veins run along a diagonal (the GPT image's), stretched along it
  const a = (35 * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  // (take 3: stretched 3.3× along the grain — at 1.7× the veins closed into loops, contour lines on a map)
  const q0 = v3(vec3(p.x.mul(ca).add(p.z.mul(sa)).mul(0.3), p.y, p.z.mul(ca).sub(p.x.mul(sa))).div(u.scale));
  // the stone's FLOW (broad) and its FRACTURE (fine: every line jagged)
  const flow = v3(v3(mx_fractal_noise_vec3(q0.div(180), 4, 2, 0.5)).mul(60));
  const q1 = v3(q0.add(flow));
  const fracture = v3(v3(mx_fractal_noise_vec3(q1.div(18), 3, 2.2, 0.5)).mul(4.5));
  const q = v3(q1.add(fracture));
  // the cracks run every way (not along the grain): the stone's own place, with the same flow and fracture
  const qIso = v3(p.div(u.scale).add(flow).add(fracture));

  // 1. the BODY — near-black, never flat
  const cloud = f(fbm(v3(q0.div(220).add(vec3(3.1, 0, 7.7))), 3).mul(0.5).add(0.5));
  let col = v3(mix(color(0x040405), color(0x0f0b08), smoothstep(0.4, 0.9, cloud)));
  col = v3(mix(col, color(0x061011), f(smoothstep(0.5, 0.1, cloud).mul(0.7))));

  // 2. the TEAL formations (submerged), mottled
  const tealMask = f(smoothstep(0.1, 0.42, fbm(v3(q.div(85).add(vec3(11.3, 0, -4.2))), 4)).mul(u.teal));
  const mottle = f(fbm(v3(q.div(7).add(vec3(-3.3, 0, 6.1))), 3).mul(0.5).add(0.5));
  const tealCol = v3(mix(color(0x0a2628), color(0x2c7673), smoothstep(0.35, 0.8, mottle)));
  col = v3(mix(col, tealCol, clamp(tealMask.mul(0.8), 0, 1)));

  // 5. (the veins' fields first: the bleed and the cracks read them)
  const wander = f(f(mx_noise_float(q0.div(240).add(vec3(-5.5, 0, 2.2)))).mul(0.5).add(0.5));
  const n1 = fbm(v3(q.div(170)), 3);
  const w1 = f(wander.mul(0.02).add(0.0015));
  const boldOn = f(smoothstep(0.35, 0.6, wander));
  const bold = f(line(n1, w1).mul(boldOn));
  const core = f(line(n1, f(w1.mul(0.3))).mul(smoothstep(0.55, 0.85, wander)));
  const wander2 = f(f(mx_noise_float(q0.div(110).add(vec3(1.7, 0, -8.8)))).mul(0.5).add(0.5));
  const n2 = fbm(v3(q.div(65).add(vec3(17.1, 0, 9.4))), 3);
  const second = f(line(n2, f(wander2.mul(0.014).add(0.001))).mul(smoothstep(0.3, 0.55, wander2)).mul(0.8));

  // 3. the AMBER BLEED round the bold veins (submerged)
  const bleed = f(float(1).sub(smoothstep(w1, w1.mul(5).add(0.04), abs(n1))).mul(boldOn));
  col = v3(mix(col, color(0x4a2a0a), clamp(bleed.mul(0.45).mul(u.gold), 0, 1)));

  // 4. the HAIRLINE CRACKS — two scales, patchy, denser near the veins and in the teal; to their average where too fine
  const c1 = fbm(v3(qIso.div(16).add(vec3(2.4, 0, 5.1))), 3);
  const c2 = fbm(v3(qIso.div(6).add(vec3(-7.7, 0, 1.9))), 2);
  const fine1 = f(float(1).sub(smoothstep(0.3, 0.7, fwidth(qIso.x.div(16)))));
  const fine2 = f(float(1).sub(smoothstep(0.3, 0.7, fwidth(qIso.x.div(6)))));
  const crack1 = f(mix(float(0.05), line(c1, f(float(0.02))), fine1));
  const crack2 = f(mix(float(0.03), line(c2, f(float(0.016))), fine2).mul(0.6));
  const density = f(clamp(f(smoothstep(-0.15, 0.45, f(mx_noise_float(qIso.div(80).add(vec3(9.9, 0, -2.5)))))).add(bleed.mul(0.9)).add(tealMask.mul(0.35)), 0, 1));
  const cracks = f(max(crack1, crack2).mul(density).mul(u.web));
  col = v3(mix(col, v3(mix(color(0x6a4515), color(0xb47c30), bleed)), clamp(cracks.mul(0.9), 0, 1)));

  // 5. the veins on top: secondary, bold, cream cores
  col = v3(mix(col, color(0xa86f26), clamp(second.mul(u.gold), 0, 1)));
  col = v3(mix(col, color(0xd6973a), clamp(bold.mul(u.gold), 0, 1)));
  col = v3(mix(col, color(0xf0dbb0), clamp(core.mul(u.gold), 0, 1)));

  // the base's roughness (0.5 = the dial's own): the veins a little smoother under the coat
  const roughness = f(mix(float(0.5), float(0.38), clamp(bold.add(second).add(cracks), 0, 1)));
  return { colour: col, roughness, u };
}
