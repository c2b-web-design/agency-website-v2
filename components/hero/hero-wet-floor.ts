import * as THREE from "three";
import { MeshBasicNodeMaterial, type RenderTarget, type WebGPURenderer } from "three/webgpu";
import { cameraPosition, float, mx_noise_vec3, positionWorld, reflector, screenUV, smoothstep, texture, uniform, vec2, vec3 } from "three/tsl";

/**
 * ⛔ THE WET FLOOR's REFLECTION OF THE LOGO (12 December 2026; D-101; the structural note
 * `live-work/structural-note-wet-floor-reflection-12-december.md` v1.0, option A). Carl, on the close-ups (§A 5 of
 * `hero-closeup-fixes-11-december.md`: no logo in the wet floor): *"i know how light behaves undewater - will it be
 * expensive?"* … *"Build it, we can see what it costs afterwards."* … *"Authorised to use and yes, proceed"*.
 *
 * WHAT: three's own reflection camera (`reflector()`, r185 `ReflectorNode`): a camera mirrored in the floor renders THE LOGO
 * ONLY (its own layer, `WET_FLOOR_LAYER`: never the steam, rain, text, cloth or floor) into a texture at `RES` of the
 * screen, every frame the wet layer is drawn — and it is drawn only while the floor is WET (the scene's window: the rain's
 * first landing → the marble's entrance). The WET LAYER, a disc on the floor over the rain's own disc, ADDS that picture:
 * - broken by the rain's RIPPLES (a smooth noise of the floor, drifting on the story's clock: `rippleCm`, `rippleAmp`);
 * - STRETCHED into streaks toward the viewer (`TAPS` samples along the screen's vertical, `streak` apart — the wet street
 *   at night);
 * - by FRESNEL (water's F0 `f0` ≈ 0.02, Schlick): strong at the low close-ups, almost nothing looking down (shot 7, HOME);
 * - fading at the rain disc's rim (`edge`).
 * It only ADDS light (additive; the background's colour taken off the picture first), so it cannot darken anything (NO
 * BLACK holds). It reflects the logo's live colour, red → blue, for nothing (the same material, drawn twice).
 * ⚠ COST: a second draw of the logo every wet frame, at `RES`. MEASURED at 0.5 (take 1): no difference in the steam's burst
 * or under the cloth; the rain after the steam often a 30 → 20 fps step; the first wet frames a hitch (worst 100–167 ms
 * against 67 off). Take 2 (Carl: *"implement the fix first. decide which one is best"*): `RES` 0.25, and the warm-up
 * makes the reflection's FIRST REAL RENDER (`warm`: the logo, in its opaque material, into the sized target, once its
 * pipeline for that target is built) — so the first wet frame finds the target allocated and the pipeline used.
 * Values are takes.
 */
export const WET_FLOOR_LAYER = 5;
/** the reflection's size against the screen, and the streak's samples (shader constants). ⛔ 12 December 2026, take 2:
 *  0.5 → 0.25 — MEASURED at 0.5 (`hero-wet-floor-cost-12-december.mjs`, 953 × 473): the rain after the steam often stepped
 *  30 → 20 fps; the picture is rippled and streaked, so a quarter loses nothing that shows */
const RES = 0.25;
const TAPS = 8;

export type HeroWetFloorSettings = {
  /** the reflection drawn at all */
  on: boolean;
  /** its strength (× the Fresnel) */
  strength: number;
  /** water's reflectance looking straight down (Schlick's F0) */
  f0: number;
  /** the ripples' size (cm) and how far they push the picture (screen fraction) */
  rippleCm: number;
  rippleAmp: number;
  /** the ripples' drift (per second) */
  rippleSpeed: number;
  /** the streak: the gap between its samples (screen fraction) */
  streak: number;
  /** the rain disc's soft rim (share of its radius) */
  edge: number;
};
export const HERO_WET_FLOOR_DEFAULTS: HeroWetFloorSettings = { on: true, strength: 1, f0: 0.02, rippleCm: 5, rippleAmp: 0.006, rippleSpeed: 0.8, streak: 0.006, edge: 0.3 };

export type HeroWetFloor = {
  readonly mesh: THREE.Mesh;
  settings: HeroWetFloorSettings;
  /** the story's delta; the wet window (0–1); the rain's disc (world x, z; its radius in cm and the scale) — kept when null;
   *  `keep` (0–1): the MARBLE's share (its entrance) — the reflector keeps rendering the logo for the marble's own reflection
   *  (`hero-marble.ts` `setLogoReflection`) after the wet window */
  update(delta: number, wet: number, disc: { x: number; z: number; radiusCm: number; unitsPerCm: number } | null, keep?: number): void;
  /** ⛔ the reflector's picture (the logo, mirrored in the floor, at `RES` of the screen) and its clear colour (the scene's
   *  background): read by the marble after the wet window */
  readonly picture: THREE.Texture;
  readonly background: THREE.Color;
  /** the background warm-up: the wet layer, and the logo into the reflection's target (its own pipeline) */
  warm(renderer: WebGPURenderer, scene: THREE.Scene, logo: THREE.Mesh | null, opaque: THREE.Material | null): Promise<void>[];
  /** ⛔ THE TARGET SIZED BEFORE THE FRAME (18 December 2026; D-101): called each frame before the draw (`HeroScene.compute`) */
  fit(renderer: WebGPURenderer): void;
  readonly info: { wet: number; drawn: boolean; size: [number, number] };
  dispose(): void;
};

export function createHeroWetFloor(floorY: number, camera: THREE.Camera, background: THREE.Color): HeroWetFloor {
  const settings: HeroWetFloorSettings = { ...HERO_WET_FLOOR_DEFAULTS };
  const u = {
    strength: uniform(0),
    f0: uniform(settings.f0),
    rippleCm: uniform(settings.rippleCm),
    rippleAmp: uniform(settings.rippleAmp),
    streak: uniform(settings.streak),
    edge: uniform(settings.edge),
    time: uniform(0),
    centre: uniform(new THREE.Vector2()),
    radius: uniform(1),
    unitsPerCm: uniform(1),
    // the background (linear), taken off the picture: the reflection's clear is the scene's background colour
    bg: uniform(new THREE.Vector3(background.r, background.g, background.b)),
  };
  const reflection = reflector({ resolutionScale: RES });
  // the mirrored camera: made now (three clones the scene's camera once, keyed by it) so it sees ONLY the logo's layer;
  // and its target made now, so the streak's extra samples read the same picture (a `sample()` clone keeps three's
  // default texture: only the node itself is repointed each frame)
  const base = (reflection as unknown as { reflector: { getVirtualCamera(c: THREE.Camera): THREE.Camera; getRenderTarget(c: THREE.Camera): RenderTarget } }).reflector;
  const mirrored = base.getVirtualCamera(camera);
  mirrored.layers.set(WET_FLOOR_LAYER);
  const target = base.getRenderTarget(mirrored);

  // ⛔ THE RIPPLES: a smooth noise of the floor (cm), drifting — the picture pushed by it in screen space
  const cm = positionWorld.xz.div(u.unitsPerCm);
  const ripple = mx_noise_vec3(vec3(cm.x.div(u.rippleCm), cm.y.div(u.rippleCm), u.time)).xy.mul(u.rippleAmp);
  const at = screenUV.flipX().add(ripple);
  reflection.uvNode = at;
  // ⛔ THE STREAK: `TAPS` samples toward the logo on screen, each weaker (the light smeared toward the viewer)
  let sum = reflection.rgb.mul(1);
  let weights = 1;
  for (let k = 1; k < TAPS; k++) {
    const w = 1 - k / TAPS;
    sum = sum.add(texture(target.texture, at.sub(vec2(0, u.streak.mul(k)))).rgb.mul(w));
    weights += w;
  }
  const picture = sum.div(weights).sub(u.bg).max(0);
  // ⛔ FRESNEL (Schlick, water's F0)
  const toEye = cameraPosition.sub(positionWorld).normalize();
  const cosT = toEye.y.clamp(0, 1);
  const fresnel = u.f0.add(float(1).sub(u.f0).mul(float(1).sub(cosT).pow(5)));
  // the rain disc's rim
  const r = positionWorld.xz.sub(u.centre).length();
  const disc = float(1).sub(smoothstep(u.radius.mul(float(1).sub(u.edge)), u.radius, r));

  const material = new MeshBasicNodeMaterial();
  material.colorNode = picture.mul(fresnel).mul(disc).mul(u.strength);
  material.transparent = true;
  material.blending = THREE.AdditiveBlending;
  material.depthWrite = false;
  material.name = "hero wet floor (the logo's reflection)";
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "hero wet floor";
  mesh.rotation.x = -Math.PI / 2;
  // just above the floor's glow (`hero-floor.ts`, its plane at the floor), drawn straight after it (its order −1)
  mesh.position.y = floorY + 0.5;
  mesh.renderOrder = -0.5;
  mesh.add(reflection.target);
  mesh.visible = false;

  // ⛔ THE TARGET SIZED AND REBUILT BEFORE THE FRAME (18 December 2026; D-101). Carl's overlay, twice: "Destroyed texture …
  // used in a submit" after the page changed size. MEASURED (`live-work/scripts/hero-resize-fault-18-december.mjs`, every
  // resize at HOME, 6 errors in 3; its "label" mode names each GPU texture by the calls that made it):
  //  - Three r185's reflector resizes its target to the drawing buffer × RES INSIDE the frame (`ReflectorNode.updateBefore` →
  //    `_updateResolution`), after the marble (which reads this picture, `setLogoReflection`) has queued a draw with the OLD
  //    texture. ⚰️ Take 1 sized it here first: the fault stayed, now on a texture of the NEW size —
  //  - because a resize FREES the GPU texture, and the first thing to touch it in the frame is a draw that READS it: three
  //    creates it then as a plain sampled texture (`Bindings.updateForRender`), and the reflector's render re-creates it as a
  //    render target, destroying the one that draw had bound.
  // So: sized here, before any draw, by three's own sum (`Math.round(buffer × RES)`, so its own resize finds nothing to do:
  // `RenderTarget.setSize` returns early on an unchanged size), and — only when the size changed — REBUILT AS A RENDER
  // TARGET at once (`renderer.initRenderTarget`), so no draw ever meets a freed picture. ⚠ Three's sum is copied, not asserted:
  // if a three update changes it, the two disagree and the fault returns — the harness above finds that.
  const fitSize = new THREE.Vector2();
  const fit = (renderer: WebGPURenderer) => {
    renderer.getDrawingBufferSize(fitSize);
    const w = Math.max(1, Math.round(fitSize.x * RES));
    const h = Math.max(1, Math.round(fitSize.y * RES));
    if (target.width === w && target.height === h) return;
    target.setSize(w, h);
    renderer.initRenderTarget(target);
  };

  let wetNow = 0;
  return {
    fit,
    mesh,
    settings,
    update(delta, wet, d, keep = 0) {
      wetNow = Math.max(0, Math.min(1, wet));
      u.time.value += delta * settings.rippleSpeed;
      u.f0.value = settings.f0;
      u.rippleCm.value = settings.rippleCm;
      u.rippleAmp.value = settings.rippleAmp;
      u.streak.value = settings.streak;
      u.edge.value = settings.edge;
      u.strength.value = settings.strength * wetNow;
      if (d) {
        u.centre.value.set(d.x, d.z);
        u.radius.value = d.radiusCm * d.unitsPerCm;
        u.unitsPerCm.value = d.unitsPerCm;
        mesh.position.x = d.x;
        mesh.position.z = d.z;
        mesh.scale.setScalar(d.radiusCm * d.unitsPerCm);
      }
      // drawn (and so the mirrored camera rendering) while wet — ⛔ AND, since 16 December 2026 session 2, while the MARBLE is in
      // (`keep`; structural note `live-work/structural-note-logo-reflection-16-december.md` option A, Carl: *"A implement
      // it"*): the marble reads this reflector's picture for its own logo reflection. Dry but kept, the wet layer adds NOTHING
      // (its strength × wet = 0) and is shrunk to a dot (no fragments), never culled — drawn only so three's reflector renders
      // its camera each frame (it renders when a drawn material uses it). ⚠ So the logo is drawn a SECOND time every frame
      // from the marble's entrance to the end and at HOME (quarter screen): to be priced (D-108)
      const keepNow = Math.max(0, Math.min(1, keep));
      const dryKept = wetNow === 0 && keepNow > 0;
      mesh.visible = settings.on && u.radius.value > 1 && (wetNow > 0 || keepNow > 0);
      mesh.frustumCulled = !dryKept;
      if (dryKept) mesh.scale.setScalar(1);
      if (wetNow === 0) u.time.value = 0;
    },
    warm(renderer, scene, logo, opaque) {
      const ps: Promise<void>[] = [];
      const keep = [mesh.visible, mesh.frustumCulled] as const;
      mesh.visible = true;
      mesh.frustumCulled = false;
      try {
        ps.push(renderer.compileAsync(mesh, camera, scene));
      } finally {
        mesh.visible = keep[0];
        mesh.frustumCulled = keep[1];
      }
      if (logo) {
        // the target at the size the first wet frame will ask for (three's `_updateResolution`: the drawing buffer × RES),
        // so that frame does not reallocate it
        fit(renderer);
        // the logo as the rain shows it: its OPAQUE material (the opening's fade is never reflected)
        const asLogo = <T>(call: () => T): T => {
          const keepMat = logo.material;
          const keepVis = logo.visible;
          if (opaque) logo.material = opaque;
          logo.visible = true;
          try {
            return call();
          } finally {
            logo.material = keepMat;
            logo.visible = keepVis;
          }
        };
        const bound = renderer.getRenderTarget();
        renderer.setRenderTarget(target);
        let built: Promise<void>;
        try {
          built = asLogo(() => renderer.compileAsync(logo, mirrored, scene));
        } finally {
          renderer.setRenderTarget(bound);
        }
        // …then ONE REAL RENDER into it (the mirrored camera sees the logo's layer only), off the story's frames
        ps.push(
          built.then(() => {
            const was = renderer.getRenderTarget();
            renderer.setRenderTarget(target);
            try {
              asLogo(() => renderer.render(scene, mirrored));
            } finally {
              renderer.setRenderTarget(was);
            }
          }),
        );
      }
      return ps;
    },
    picture: target.texture,
    background: background.clone(),
    get info() {
      return { wet: wetNow, drawn: mesh.visible, size: [target.width, target.height] as [number, number] };
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      target.dispose();
      reflection.dispose();
    },
  };
}
