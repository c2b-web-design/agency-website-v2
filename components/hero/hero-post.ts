import * as THREE from "three";
import { MeshBasicNodeMaterial, NodeMaterial, QuadMesh, RenderTarget, type WebGPURenderer } from "three/webgpu";
import { cameraFar, cameraNear, color, dot, float, Fn, int, Loop, luminance, max, min, mix, normalView, perspectiveDepthToViewZ, positionView, positionViewDirection, positionWorld, pow, saturate, screenCoordinate, screenUV, smoothstep, texture, uniform, uniformArray, uv, vec3, vec4 } from "three/tsl";
import { HERO_TEXT_ACRYLIC } from "@/components/showcase/hero-text-material";

/**
 * ⛔ THE HERO's POST-PROCESSING FOUNDATION (14 December 2026, session 2; D-101). The structural note
 * `live-work/structural-note-hero-post-foundation-14-december.md`, APPROVED by Carl (*"Approval given. Proceed"*), its four
 * rulings as recommended. STEP 1, THE PROBE: the foundation, the text's mask and the glow's blur, all at strength 0 — the
 * picture must be identical to the plain path; nothing visible is meant to change.
 *
 * THE PATH (only while an effect's window is open; the plain `renderer.render(scene, camera)` everywhere else, untouched):
 *   1. THE SCENE at the TOP LEVEL into `sceneTarget` — a copy of three r185's own hidden frame-buffer target (`Renderer.js`
 *      `_getFrameBufferTarget`, :1425: RGBA, the output buffer type, the renderer's samples, depth, no stencil, the working
 *      colour space). Three keys a render context by ATTACHMENT STATE + MRT + call depth (`RenderContexts.js:41–57`), not by
 *      the target object — so the scene's draw here meets the SAME render context, render objects and pipelines as the plain
 *      path: every warm-up already made lands. ⚰️ NOT three's `pass()`: it draws the scene NESTED (call depth 1), where no
 *      warm-up reaches (12 December, the lens).
 *   2. THE MASK: a second, NARROW draw — the text only, as STAND-INS in a scene of their own (`maskScene`, below: three keeps
 *      one lights node per scene), each through a mask material (Unreal's Custom Depth): the 9 November glow's own edge — the ice × Fresnel × glow of `heroTextMaterial`, its
 *      values from `HERO_TEXT_ACRYLIC` — into `maskTarget` (single sample, its own depth). No existing pipeline changes: the
 *      mask's materials are new, built by our own call. ⚰️ NOT MRT (the note, decision 2: an extra output re-keys every
 *      material in the scene while background warm-ups build from the renderer's live MRT).
 *   3. THE GLOW's BLUR: three's UnrealBloom ALGORITHM, written here as our own passes (high pass, five mips of separable
 *      Gaussian at half resolution, kernels 6–22, the mip sum lerped by `radius` × `strength`) — the approved dials
 *      (the 9 November sketch bench's; Carl's own values now, `HERO_GLOW`). ⛔ WHY NOT three's `bloom()` (the note's decision 3, route 1, FOUND AT THE SOURCE before the
 *      build): `BloomNode` draws its passes inside `updateBefore` of the material that uses it — NESTED (call depth 1;
 *      `Renderer.js:644`, `:1540`, `:1589`) — through a quad PRIVATE to its module (`BloomNode.js`, `_quadMesh`): no
 *      `compileAsync` (always call depth 0, `:911`) can reach the render objects it draws with. Route 2, the approved
 *      fallback: every pass an ordinary `QuadMesh` drawn at the top level and warmed on the SAME object.
 *   4. THE COMPOSITE (`scene + glow · alpha`, the 9 November formula at the hero's opaque alpha) drawn to the canvas THROUGH
 *      THREE's OWN OUTPUT PASS: the renderer's tone mapping and colour space are left alone, so three draws the composite
 *      into its frame-buffer target and converts it exactly as it converts the plain path (`NodeManager.js:904`). The
 *      identity is by construction: at strength 0 the composite writes the scene's texel unchanged (nearest-filtered).
 *      The price: one extra full-screen quad in the window (Inspector: "hero post: composite").
 *
 * ⛔ THE WARM-UP (`warm`): every quad and the mask built by `compileAsync` on the object that draws it, with its target
 * bound AT THE CALL (the render context is captured there, `Renderer.js:911`); the asynchronous node build afterwards reads
 * only the live MRT (none, here) and the target's number type (all float: the same) — so it may run while the loop draws.
 * The window is NOT opened before the warm-up is done (`draw` stays plain; the skips are COUNTED in `info.coldSkips`).
 *
 * ⛔ THE AFTERIMAGE (14 December 2026, session 3; D-101; `live-work/structural-note-hero-afterimage-14-december.md`, APPROVED by
 * Carl: *"No, just build it. if you film it i will give you feedback on it."*). The BLOBS' trails, in two bursts (their times:
 * `hero-direction.ts` `AFTERIMAGE`; the bench decides each frame). In the foundation's frame, when the trails are asked for:
 *   5. THE BLOBS' MASK: a stand-in of the blobs' mesh (`hero.blobsView`, the field's live geometry) in a scene of its own
 *      (`trailScene`), white, kept only where the scene's own depth is not nearer (the glow's 14 December rule) and above the
 *      floor (the liquid is drawn through a clipping group at `FLOOR_Y`; the stand-in is not in it), into `trailMaskTarget`
 *      (half size, single sample: the trail is soft-edged anyway).
 *   6. THE TRAIL: `trailB` = max(the scene × the mask × LAY, max(`trailA` × damp − fade, 0)) — three's `AfterImageNode` rule
 *      (the brighter of the new and the faded old), with two changes, stated: only the blobs' pixels are laid (Carl: *"no, just
 *      the blobs"*), and three's 0.1 cut-off (a trail pixel cleared in one step) is replaced by a small FIXED fade a frame,
 *      so a tail goes to zero without a snap (rules 11, 16) and a bright HDR highlight ends as soon as a dim one. Damp and
 *      fade are per 1/60 s, converted from the frame's time (`trailFrame`): a burst lasts the same at 30 or 60 fps.
 *      ⛔ THE OFF (Carl: *"What ever trails are there would complete."*): LAY = 0 stops new trails; the old decay at their rate.
 *   7. THE COMPOSITE adds the trail where it is brighter than the scene (max, as three's), then `trailB` is copied to `trailA`
 *      for the next frame (one copy: no texture swapped in a built material).
 * Two full-size half-float histories (~14 MB each at 1896 × 946). Plain whenever neither the glow nor the trails run.
 *
 * ⛔ THE LOGO's BURSTS (17 December 2026; D-101; `live-work/structural-note-logo-bursts-17-december.md`). Carl: *"Nothing external
 * does it, its purely internal, it comes from within, like a beaming smile. If the rays can go into the sky that would be
 * netter. 2, for the dark moments. gold-white in colour."* While a burst's envelope (`burst.level`, set by the bench from
 * `hero-direction.ts` `LOGO_BURSTS`) is above 0:
 *   8. THE LOGO's MASK: a stand-in of the logo (`burstObject`) in a scene of its own (`burstScene`), white where the logo is the
 *      nearest thing (the scene's depth, the glow's rule), into `burstMaskTarget` (half size). Warmed APART (`warmBurst`, once
 *      the logo exists — it does not at `warm()`); no burst is drawn before that warm-up is done (counted: `burstColdSkips`).
 *   9. THE RAYS: the mask streaked along the WORLD's UP as the camera sees it at the logo (`raysDir`, projected each frame), 32
 *      taps each weaker (`decay`), × the colour × `rays` × the level, and only OFF the logo (× 1 − its mask): they rise from its
 *      outline into the sky. Into `raysTarget` (half size). The loop in the shader (not unrolled: D3D).
 *  10. THE COMPOSITE adds, × the burst's switch: the glow FROM WITHIN over the logo's own pixels — a screen blend (the colour ×
 *      `glow` × the level × the mask × (1 − the scene)), so its dark faces lift most — and the rays.
 *
 * ⚠ OPEN FOR THE GLOW's CHUNK (not the probe's): the mask ignores the text's REVEAL (a stand-in draws its letters whole —
 * a subtext not yet revealed would glow: MEASURED, `live-work/hero-post-probe-14-december.md`); OCCLUSION by the logo (the mask has its own depth: nothing
 * else is in it) — measured in step 1.
 */

/** the logo's bursts: the envelope drawn this frame and the dials (`HERO_BURST`) */
export type HeroBurst = {
  readonly level: { value: number };
  readonly glow: { value: number };
  readonly rays: { value: number };
  /** the rays' reach, a share of the screen's height */
  readonly length: { value: number };
  /** each tap's weight × this (the rays' fall-off along their length) */
  readonly decay: { value: number };
  readonly color: { value: THREE.Color };
  readonly warmed: boolean;
};
/** ⛔ THE BURSTS' DIALS, take 1 (the Builder's; Carl's eye on the bench): gold-white (Carl), the glow, the rays, their reach */
// ⚰️ take 1: glow 1.2, rays 1.6 — the logo washed to flat white (the stills, 17 December 2026)
// ⚰️ take 2 (the same hour): rays 0.9 on the flat mask; the source now the logo's luminance (~0.2–1): rays 2.5
export const HERO_BURST = { color: "#ffe9b8", glow: 0.45, rays: 2.5, length: 0.35, decay: 0.94 };

export type HeroPostInfo = {
  /** the warm-up finished; failures listed */
  warmed: boolean;
  warmMs: number;
  failed: string[];
  /** frames the window asked for the foundation before the warm-up was done (drawn plain instead) */
  coldSkips: number;
  /** frames drawn through the foundation */
  frames: number;
  /** … of them with the trails (the afterimage) */
  trailFrames: number;
  /** … of them with the logo's burst; and bursts asked for before its warm-up was done (drawn without it) */
  burstFrames: number;
  burstColdSkips: number;
  /** the scene target's size (drawing-buffer px) */
  size: [number, number];
  /** a throw turned the foundation off for the session (the frame drawn plain) */
  dead: string | null;
};

export type HeroPost = {
  /** THE FRAME: through the foundation when `on` (and warmed, and alive), else the plain path. `parts`: which effects run in it
   *  (default: the glow alone, as the probe and the glow were built) */
  draw(on: boolean, parts?: { glow: boolean; trails: boolean; burst?: boolean }): void;
  /** ⛔ THE LOGO's BURSTS (header, 8–10): `level` the envelope (0–1, the bench's, each frame); the dials; `warmed` once its mask is built */
  readonly burst: HeroBurst;
  /** ⛔ THE AFTERIMAGE (header, 5–7): `lay` 1 lays new trails (a burst), 0 lets them decay; set each frame by the bench */
  readonly trails: { readonly lay: { value: number } };
  /** the frame's time (s): the trails' damp and fade are converted from it */
  trailFrame(dt: number): void;
  /** the background warm-up (see the header) */
  warm(): Promise<void>;
  /** the strength drawn this frame (0 = nothing added; the bench: Carl's ceiling × nearness) */
  readonly strength: { value: number };
  /** the HEADLINE's glow (Carl's dial; 0 = none) */
  readonly headLevel: { value: number };
  /** the glow's spread: 0 keeps it to the finest blur levels, 1 leans on the widest (three's bloom `radius`) */
  readonly radius: { value: number };
  /** the SUBTEXT's glow (Carl's dial; 0 = none) */
  readonly subLevel: { value: number };
  /** the high pass: mask brightness below this does not glow (three's bloom `threshold`; 0 = all of the mask) */
  readonly threshold: { value: number };
  readonly info: HeroPostInfo;
  /** the targets, for checks (frozen-frame read-backs) */
  readonly targets: { scene: RenderTarget; mask: RenderTarget; trailMask: RenderTarget; trail: RenderTarget; burstMask: RenderTarget; rays: RenderTarget };
  dispose(): void;
};

/**
 * ⛔ THE GLOW, SET BY CARL (14 December 2026, session 2; D-101) — by eye on the bench, beside the text near shot 1's end
 * (−5.58 · 0.51 · 2.15 m, turn −68.2°), both lines: *"look at the edges of the W. Too much and they are darker as one. Dial
 * it back and they are lighter as one. Get it in the right spot and you can see the shading thats created."* These are the
 * CEILING (*"When the value is set, it must not exceed that"*): the bench ramps the strength from 0 at HOME by nearness
 */
export const HERO_GLOW = { threshold: 0.134, strength: 0.5, radius: 0.2 };
/**
 * ⛔ WHERE THE RAMP STARTS (Carl, 14 December 2026, session 2; D-101): the nearness below which the glow is 0. Carl paused
 * the film at t 4.23 s (move +2.77 s), nearness 0.741: *"here the edges on the left are just becoming visible and the values
 * are at about 75% from home. If its ramped up from here we should see the effect happen."* From it, 0 → the ceiling at 1
 */
export const HERO_GLOW_RAMP_FROM = 0.741;
/**
 * ⛔ THE AFTERIMAGE's LOOK (the Builder's, delegated: Carl, 14 December 2026, session 3: *"youre at liberty to play with the
 * settings. For a human this effect will be fleeting. Pin point accuracy is not needed here, just male it fit in the time frame
 * we have."*). Per 1/60 s: `damp` the share of a trail kept a frame (three's default 0.96: a ~2 s tail, too long for the
 * windows), `fade` a fixed amount lost a frame (linear HDR), `maxHdr` the brightest value laid (so the tail's longest length is
 * known: `trailTailS`). Takes, for Carl's eye on the film
 */
export const HERO_TRAILS = { damp: 0.88, fade: 0.003, maxHdr: 4 };
/** the longest a trail lasts after the off (s): a `maxHdr` pixel decayed at 60 fps to 0 */
export function trailTailS(damp = HERO_TRAILS.damp, fade = HERO_TRAILS.fade, maxHdr = HERO_TRAILS.maxHdr) {
  let v = maxHdr;
  let n = 0;
  while (v > 0 && n < 1200) {
    v = v * damp - fade;
    n++;
  }
  return n / 60;
}

const N_MIPS = 5;
const KERNELS = [6, 10, 14, 18, 22];
const FACTORS = [1.0, 0.8, 0.6, 0.4, 0.2];

export function createHeroPost(renderer: WebGPURenderer, scene: THREE.Scene, camera: THREE.Camera, maskObjects: () => THREE.Object3D | null, trailObject: () => THREE.Mesh | null, floorY: number, burstObject: () => THREE.Mesh | null = () => null): HeroPost {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const w0 = Math.max(1, size.x);
  const h0 = Math.max(1, size.y);

  // 1. THE SCENE's TARGET — three's own frame-buffer target's settings (the header). Nearest: the composite copies texels
  const sceneTarget = new RenderTarget(w0, h0, {
    depthBuffer: renderer.depth,
    stencilBuffer: renderer.stencil,
    type: renderer.getOutputBufferType(),
    format: THREE.RGBAFormat,
    colorSpace: THREE.ColorManagement.workingColorSpace as THREE.ColorSpace,
    generateMipmaps: false,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    samples: renderer.samples,
    // ⛔ ITS DEPTH AS A TEXTURE (14 December 2026; Carl: *"put the fix in"*): the mask tests the text against what is in front
    // of it (below). The 12 December lens carried one on this same target with no change in the loop's builds — re-measured
    depthTexture: new THREE.DepthTexture(w0, h0),
  });
  sceneTarget.texture.name = "hero post: scene";

  // 2. THE MASK — single sample, half float (the 9 November mask was the scene pass's half-float MRT), its own depth.
  // ⛔ AT HALF RESOLUTION (Carl, 14 December 2026: *"do the savings now"*): the blur starts at half (`bright`), so a full-res
  // mask was read at every other pixel anyway — measured 0.8–0.9 ms a frame at full resolution (the probe record)
  const maskTarget = new RenderTarget(Math.max(1, Math.floor(w0 * 0.5)), Math.max(1, Math.floor(h0 * 0.5)), { depthBuffer: true, type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  maskTarget.texture.name = "hero post: mask";
  const s = HERO_TEXT_ACRYLIC;
  // the SAME edge as `heroTextMaterial`'s `glowMRT` (N·V in view space, the Fresnel, the ice, the glow)
  const facing = saturate(dot(normalView, positionViewDirection));
  const edge = color(s.glowColor).mul(pow(float(1).sub(facing), uniform(s.power))).mul(uniform(s.glow));
  // ⛔ TWO DIALS, ONE A LINE (Carl, 14 December 2026: *"As i have mentioned the subtext is snaller. we may need 2 dials"*):
  // the headline's mask × `headLevel`, the subtext's × `subLevel` — each the glow's strength for that line (0 = none). The
  // blur is linear in its input (threshold 0), so each line's glow scales with its own dial
  const headLevel = uniform(1);
  const subLevel = uniform(1);
  const maskColour = vec4(edge.mul(headLevel), 1);
  const subMaskColour = vec4(edge.mul(subLevel), 1);
  // one mask material PER SOURCE MATERIAL: it carries the source's `positionNode` (the headline's depth growth, `squash`), so
  // the mask follows the letters' shape; made when the stand-ins are (the warm-up), so each is warmed
  const maskMaterials = new Map<THREE.Material, MeshBasicNodeMaterial>();
  const maskMaterialFor = (src: THREE.Material) => {
    let m = maskMaterials.get(src);
    if (!m) {
      m = new MeshBasicNodeMaterial();
      // ⛔ THE SOURCE's OWN FADE AND DISCARD (14 December 2026): its light's fade (`userData.glowFade`, set by `hero-scene.ts`)
      // scales the mask, and its `maskNode` drops the same letters — the glow appears as the letters do, never before
      const base = /subtext/i.test(src.name) ? subMaskColour : maskColour;
      const fade = (src.userData as { glowFade?: Parameters<typeof base.mul>[0] }).glowFade;
      m.colorNode = fade ? vec4(base.rgb.mul(fade), 1) : base;
      // ⛔ NOT THROUGH WHAT IS IN FRONT (14 December 2026; found on Carl's still in the dance: the letters' glow showed as
      // ghosts THROUGH a blob passing in front of the text — the mask held the text alone, with no depth of the scene). Each
      // mask pixel is kept only where the scene's own depth there is not nearer than the letter: compared as distances along
      // the view (`perspectiveDepthToViewZ`), with 0.2% + 0.5 units of slack for the letter meeting its own depth
      const sceneDepth = texture(sceneTarget.depthTexture!, screenUV).x;
      const sceneDist = perspectiveDepthToViewZ(sceneDepth, cameraNear, cameraFar).negate();
      const unhidden = positionView.z.negate().lessThanEqual(sceneDist.mul(1.002).add(0.5));
      const discard = (src as unknown as { maskNode?: { isNode?: boolean; and(b: unknown): unknown } | null }).maskNode;
      (m as unknown as { maskNode: unknown }).maskNode = discard?.isNode ? discard.and(unhidden) : unhidden;
      const pos = (src as unknown as { positionNode?: { isNode?: boolean } | null }).positionNode;
      if (pos?.isNode) (m as unknown as { positionNode: unknown }).positionNode = pos;
      m.side = src.side;
      m.fog = false;
      m.name = `hero post: the text's mask (${src.name || "text"})`;
      maskMaterials.set(src, m);
    }
    return m;
  };

  // 3. THE GLOW's BLUR — three's UnrealBloom algorithm (`BloomNode.js`), our own passes
  // the strength DRAWN this frame (the bench sets it: Carl's ceiling × nearness; 0 = nothing added)
  const strength = uniform(0);
  const radius = uniform(HERO_GLOW.radius);
  const threshold = uniform(HERO_GLOW.threshold);
  // ⛔ WITH A DEPTH BUFFER, though nothing tests depth (MEASURED 14 December, `hero-post-warm-miss-14-december.mjs`): three
  // r185's `compileAsync` sets the render context's depth from the RENDERER (`renderContext.depth = this.depth`, `:911` ff.),
  // the draw from the TARGET — a depthless target warmed as "depth24plus" and drew as "": every pass rebuilt at first use
  const halfTarget = (name: string) => {
    const t = new RenderTarget(1, 1, { depthBuffer: true, type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    t.texture.name = name;
    return t;
  };
  const bright = halfTarget("hero post: bright");
  const horizontal = Array.from({ length: N_MIPS }, (_, i) => halfTarget(`hero post: h${i}`));
  const vertical = Array.from({ length: N_MIPS }, (_, i) => halfTarget(`hero post: v${i}`));
  const glowTarget = halfTarget("hero post: glow");

  // ⛔ EACH QUAD IN ITS OWN SCENE (MEASURED 14 December): drawn bare, a quad's render list is keyed by the QUAD
  // (`_renderScene`: `_renderLists.get(scene, camera)`) but warmed under three's empty module scene (`compileAsync`'s
  // `sceneRef`): two lists, two lights nodes, two render objects — the warm-up missed. A Scene makes both the same
  const quad = (name: string, fragment: NodeMaterial["fragmentNode"]) => {
    const m = new NodeMaterial();
    m.fragmentNode = fragment;
    m.name = name;
    const q = new QuadMesh(m);
    q.name = name;
    const holder = new THREE.Scene();
    holder.name = name;
    holder.add(q);
    return { q, holder };
  };
  type Quad = ReturnType<typeof quad>;
  const drawQuad = (x: Quad) => renderer.render(x.holder, x.q.camera);
  // the high pass (three's `luminosityHighPass`; threshold 0: the mask is already the selection)
  const highPass = quad(
    "hero post: high pass",
    Fn(() => {
      const input = texture(maskTarget.texture, uv());
      const a = smoothstep(threshold, threshold.add(0.01), luminance(input.rgb));
      return mix(vec4(0), input, a);
    })(),
  );
  // the separable Gaussian (three's `_getSeparableBlurMaterial`): the loop IN THE SHADER (a JS-unrolled loop is inlined by
  // D3D: the 10 November 130 s compile); one pass a direction a mip
  const invSizes = Array.from({ length: N_MIPS }, () => uniform(new THREE.Vector2(1, 1)));
  const blur = (src: THREE.Texture, mip: number, dir: [number, number], name: string) => {
    const k = KERNELS[mip];
    const sigma = k / 3;
    const coefficients = Array.from({ length: k }, (_, i) => (0.39894 * Math.exp((-0.5 * i * i) / (sigma * sigma))) / sigma);
    const weights = uniformArray(coefficients, "float");
    const direction = uniform(new THREE.Vector2(dir[0], dir[1]));
    return quad(
      name,
      Fn(() => {
        const at = uv();
        // (the element read as a float: three's typings give `uniformArray`'s elements an untyped node)
        const weight = (i: Parameters<typeof weights.element>[0]) => float(weights.element(i) as unknown as number);
        const sum = texture(src, at).rgb.mul(weight(0)).toVar();
        Loop({ start: int(1), end: int(k), type: "int", condition: "<" }, ({ i }) => {
          const offset = direction.mul(invSizes[mip]).mul(float(i));
          sum.addAssign(texture(src, at.add(offset)).rgb.add(texture(src, at.sub(offset)).rgb).mul(weight(i)));
        });
        return vec4(sum, 1);
      })(),
    );
  };
  const blurs: { q: Quad; target: RenderTarget }[] = [];
  let input: THREE.Texture = bright.texture;
  for (let i = 0; i < N_MIPS; i++) {
    blurs.push({ q: blur(input, i, [1, 0], `hero post: blur h${i}`), target: horizontal[i] });
    blurs.push({ q: blur(horizontal[i].texture, i, [0, 1], `hero post: blur v${i}`), target: vertical[i] });
    input = vertical[i].texture;
  }
  // the mips' sum (three's `compositePass`): each mip × lerp(factor, 1.2 − factor, radius), × strength
  const glowSum = quad(
    "hero post: glow sum",
    Fn(() => {
      const mips = vertical.map((t, i) => texture(t.texture, uv()).mul(mix(float(FACTORS[i]), float(1.2 - FACTORS[i]), radius)));
      return mips[0].add(mips[1]).add(mips[2]).add(mips[3]).add(mips[4]).mul(strength);
    })(),
  );

  // 5–7. THE AFTERIMAGE (header): the blobs' mask, the two histories, the trail and the copy
  const trailMaskTarget = new RenderTarget(1, 1, { depthBuffer: true, type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  trailMaskTarget.texture.name = "hero post: the blobs' mask";
  const history = (name: string) => {
    const t = new RenderTarget(w0, h0, { depthBuffer: true, type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    t.texture.name = name;
    return t;
  };
  const trailA = history("hero post: trail (last frame)");
  const trailB = history("hero post: trail");
  const lay = uniform(0);
  const damp = uniform(HERO_TRAILS.damp);
  const fade = uniform(HERO_TRAILS.fade);
  const maxHdr = uniform(HERO_TRAILS.maxHdr);
  const glowOn = uniform(1);
  const trailOn = uniform(0);
  // the blobs' mask material: white where the blob is the nearest thing (the scene's depth) and above the floor
  const trailMaskMaterial = new MeshBasicNodeMaterial();
  {
    const sceneDepth = texture(sceneTarget.depthTexture!, screenUV).x;
    const sceneDist = perspectiveDepthToViewZ(sceneDepth, cameraNear, cameraFar).negate();
    const unhidden = positionView.z.negate().lessThanEqual(sceneDist.mul(1.002).add(0.5));
    (trailMaskMaterial as unknown as { maskNode: unknown }).maskNode = unhidden.and(positionWorld.y.greaterThanEqual(floorY));
    trailMaskMaterial.colorNode = vec4(1, 1, 1, 1);
    trailMaskMaterial.side = THREE.DoubleSide;
    trailMaskMaterial.fog = false;
    trailMaskMaterial.name = "hero post: the blobs' mask";
  }
  const trailScene = new THREE.Scene();
  trailScene.name = "hero post: the blobs' mask";
  let trailStandIn: THREE.Mesh | null = null;
  const syncTrail = (forceVisible: boolean) => {
    const src = trailObject();
    if (!src) return false;
    if (!trailStandIn) {
      trailStandIn = new THREE.Mesh(src.geometry, trailMaskMaterial);
      trailStandIn.name = "hero post: stand-in for the blobs";
      trailStandIn.matrixAutoUpdate = false;
      trailStandIn.matrixWorldAutoUpdate = false;
      trailScene.add(trailStandIn);
    }
    if (trailStandIn.geometry !== src.geometry) trailStandIn.geometry = src.geometry;
    trailStandIn.matrixWorld.copy(src.matrixWorld);
    trailStandIn.visible = forceVisible || worldVisible(src);
    trailStandIn.frustumCulled = forceVisible ? false : src.frustumCulled;
    maskCamera.copy(camera as THREE.PerspectiveCamera, false);
    maskCamera.updateMatrixWorld(true);
    return true;
  };
  const trailPass = quad(
    "hero post: trail",
    Fn(() => {
      const fresh = min(texture(sceneTarget.texture, uv()).rgb, vec3(maxHdr)).mul(texture(trailMaskTarget.texture, uv()).r).mul(lay);
      const kept = max(texture(trailA.texture, uv()).rgb.mul(damp).sub(fade), vec3(0));
      return vec4(max(fresh, kept), 1);
    })(),
  );
  const trailCopy = quad(
    "hero post: trail copy",
    Fn(() => vec4(texture(trailB.texture, uv()).rgb, 1))(),
  );
  /** the trails ran last frame (else `trailA` is stale: cleared before the next run) */
  let trailLive = false;

  // 8–10. THE LOGO's BURSTS (header): the logo's mask, the rays; the composite adds them
  const burstMaskTarget = new RenderTarget(1, 1, { depthBuffer: true, type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  burstMaskTarget.texture.name = "hero post: the logo's mask";
  const raysTarget = new RenderTarget(1, 1, { depthBuffer: true, type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  raysTarget.texture.name = "hero post: the logo's rays";
  const burstLevel = uniform(0);
  const burstGlow = uniform(HERO_BURST.glow);
  const burstRays = uniform(HERO_BURST.rays);
  const burstLength = uniform(HERO_BURST.length);
  const burstDecay = uniform(HERO_BURST.decay);
  const burstColor = uniform(new THREE.Color(HERO_BURST.color));
  const burstOn = uniform(0);
  // the rays' step a tap, in uv (the projected up × the reach ÷ the taps; set each frame in `burstDir`)
  const raysStep = uniform(new THREE.Vector2(0, 0.01));
  const RAY_TAPS = 32;
  const burstMaskMaterial = new MeshBasicNodeMaterial();
  {
    const sceneDepth = texture(sceneTarget.depthTexture!, screenUV).x;
    const sceneDist = perspectiveDepthToViewZ(sceneDepth, cameraNear, cameraFar).negate();
    (burstMaskMaterial as unknown as { maskNode: unknown }).maskNode = positionView.z.negate().lessThanEqual(sceneDist.mul(1.002).add(0.5));
    burstMaskMaterial.colorNode = vec4(1, 1, 1, 1);
    burstMaskMaterial.side = THREE.DoubleSide;
    burstMaskMaterial.fog = false;
    burstMaskMaterial.name = "hero post: the logo's mask";
  }
  const burstScene = new THREE.Scene();
  burstScene.name = "hero post: the logo's mask";
  let burstStandIn: THREE.Mesh | null = null;
  const syncBurst = (forceVisible: boolean) => {
    const src = burstObject();
    if (!src) return false;
    if (!burstStandIn) {
      burstStandIn = new THREE.Mesh(src.geometry, burstMaskMaterial);
      burstStandIn.name = "hero post: stand-in for the logo";
      burstStandIn.matrixAutoUpdate = false;
      burstStandIn.matrixWorldAutoUpdate = false;
      burstScene.add(burstStandIn);
    }
    if (burstStandIn.geometry !== src.geometry) burstStandIn.geometry = src.geometry;
    burstStandIn.matrixWorld.copy(src.matrixWorld);
    burstStandIn.visible = forceVisible || worldVisible(src);
    burstStandIn.frustumCulled = forceVisible ? false : src.frustumCulled;
    maskCamera.copy(camera as THREE.PerspectiveCamera, false);
    maskCamera.updateMatrixWorld(true);
    return true;
  };
  // THE WORLD's UP AS SEEN AT THE LOGO: its centre and a point above it projected; the step a tap in uv (pixel-true: aspect)
  const upA = new THREE.Vector3();
  const upB = new THREE.Vector3();
  const burstDir = () => {
    const src = burstObject();
    if (!src) return;
    if (!src.geometry.boundingBox) src.geometry.computeBoundingBox();
    src.geometry.boundingBox!.getCenter(upA).applyMatrix4(src.matrixWorld);
    upB.copy(upA).add(new THREE.Vector3(0, 100, 0));
    upA.project(camera);
    upB.project(camera);
    const w = sceneTarget.width, h = sceneTarget.height;
    let dx = (upB.x - upA.x) * w, dy = (upB.y - upA.y) * h;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) { dx = 0; dy = 1; } else { dx /= len; dy /= len; }
    // the reach in pixels (a share of the height) ÷ the taps, back to uv. ⛔ A RENDER TARGET's uv runs DOWN the screen (ndc's y
    // up): y negated — MEASURED, take 1 without it streaked the rays DOWN from the logo (the stills, 17 December 2026)
    const px = (burstLength.value * h) / RAY_TAPS;
    raysStep.value.set((dx * px) / w, (-dy * px) / h);
  };
  const raysPass = quad(
    "hero post: the logo's rays",
    Fn(() => {
      const at = uv();
      const sum = float(0).toVar();
      const wt = float(1).toVar();
      // ⛔ JITTERED (take 2; three's `radialBlur` does the same): each pixel's taps start up to one step along (interleaved
      // gradient noise on the screen's pixel) — take 1's 32 even taps showed as stacked copies of the silhouette
      const ign = float(52.9829189).mul(screenCoordinate.x.mul(0.06711056).add(screenCoordinate.y.mul(0.00583715)).fract()).fract();
      Loop({ start: int(1), end: int(RAY_TAPS), type: "int", condition: "<" }, ({ i }) => {
        // toward the logo: down the up direction from this pixel. ⛔ THE SOURCE IS THE LOGO's OWN LIGHT (take 2): the mask × the
        // scene's luminance there, so its highlights throw the strongest streaks (shafts, not take 1's flat extruded block)
        const q = at.sub(raysStep.mul(float(i).add(ign)));
        sum.addAssign(texture(burstMaskTarget.texture, q).r.mul(luminance(texture(sceneTarget.texture, q).rgb).clamp(0, 2)).mul(wt));
        wt.mulAssign(burstDecay);
      });
      const off = float(1).sub(texture(burstMaskTarget.texture, at).r);
      return vec4(burstColor.mul(sum.mul(burstRays).mul(burstLevel).mul(off).div(float(RAY_TAPS / 4))), 1);
    })(),
  );
  let burstWarmed = false;
  let burstWarming = false;
  /** the burst's warm-up threw: not tried again (the bursts then never draw; listed in `info.failed`) */
  let burstFailed = false;

  // 4. THE COMPOSITE — the 9 November formula's opaque case, in LINEAR: three's own output pass converts it.
  // ⛔ NOT STRAIGHT TO THE CANVAS (the ~1 ms saving, Carl's "do the savings now", 14 December 2026 — FOUND AT THE SOURCE,
  // not taken): a canvas pipeline's key reads the renderer's LIVE output colour space and sample count when it is built
  // (`WebGPUUtils.js` `getCurrentColorSpace` :184, `getSampleCountRenderContext` :232), and a background build happens
  // later — with the output switched off only around the composite's draw (as `RenderPipeline` does) the warm-up builds
  // the wrong pipeline and the draw rebuilds it on the frame; holding the switch across the build would corrupt the scene's
  // own warm-ups and frames meanwhile
  const composite = quad(
    "hero post: composite",
    Fn(() => {
      // ⛔ THE GLOW NOT SCALED BY THE SCENE's ALPHA (14 December 2026; Carl: *"at default theres a square box visible"*): a
      // transparent object blended over the opaque background leaves the alpha BELOW 1 in its footprint (three's normal
      // blending), and three's output pass divides it back out — invisible in the plain picture. `glow × alpha` dimmed the
      // glow inside every such quad: its edges showed as a box. Now the 9 November rule: the glow added WHOLE (premultiplied)
      // and the alpha RAISED by its brightest channel where it lands (a + max(g)·(1 − a)) — at glow 0 exactly the scene
      // ⛔ AND THE TRAIL (14 December 2026, session 3): added where it is BRIGHTER than the scene (three's `max`), as the glow is
      // added (premultiplied, the alpha raised where it lands); each part × its switch, so a part not drawn this frame adds 0
      const c = texture(sceneTarget.texture, uv());
      const g = texture(glowTarget.texture, uv()).rgb.mul(glowOn);
      const t = max(texture(trailB.texture, uv()).rgb.sub(c.rgb), vec3(0)).mul(trailOn);
      // ⛔ THE LOGO's BURST (header, 10): the glow from within (a screen blend over the logo's own pixels) and the rays
      const within = burstColor.mul(burstGlow).mul(burstLevel).mul(texture(burstMaskTarget.texture, uv()).r).mul(vec3(1).sub(c.rgb.clamp(0, 1)));
      const b = within.add(texture(raysTarget.texture, uv()).rgb).mul(burstOn);
      const add = g.add(t).add(b);
      const m = max(add.r, max(add.g, add.b)).clamp(0, 1);
      return vec4(c.rgb.add(add), c.a.add(m.mul(c.a.oneMinus())).clamp(0, 1));
    })(),
  );

  const passes: { q: Quad; target: RenderTarget }[] = [{ q: highPass, target: bright }, ...blurs, { q: glowSum, target: glowTarget }];

  // sizes follow the drawing buffer (the root zoom: DPR × zoom, `hero-bench.tsx`)
  const fit = () => {
    renderer.getDrawingBufferSize(size);
    const w = Math.max(1, size.x);
    const h = Math.max(1, size.y);
    if (sceneTarget.width === w && sceneTarget.height === h && bright.width > 1) return;
    sceneTarget.setSize(w, h);
    trailA.setSize(w, h);
    trailB.setSize(w, h);
    let rx = Math.max(1, Math.floor(w * 0.5));
    let ry = Math.max(1, Math.floor(h * 0.5));
    bright.setSize(rx, ry);
    maskTarget.setSize(rx, ry);
    trailMaskTarget.setSize(rx, ry);
    burstMaskTarget.setSize(rx, ry);
    raysTarget.setSize(rx, ry);
    glowTarget.setSize(rx, ry);
    for (let i = 0; i < N_MIPS; i++) {
      horizontal[i].setSize(rx, ry);
      vertical[i].setSize(rx, ry);
      invSizes[i].value.set(1 / rx, 1 / ry);
      rx = Math.max(1, Math.floor(rx / 2));
      ry = Math.max(1, Math.floor(ry / 2));
    }
  };

  // ⛔ THE MASK IS ITS OWN SCENE OF STAND-INS (MEASURED 14 December, `hero-post-warm-miss-14-december.mjs`, run 2). Three r185
  // keeps ONE lights node PER SCENE (`Lighting.js` `getNode(scene)`), rewritten by every draw of that scene: drawn from the
  // hero's scene, the mask (0 lights) and the scene (3) took turns in the one node, and the background warm-ups build from
  // whatever it holds at that moment — the mask warmed with 3 lights, rebuilt at its draw (a second camera did not separate
  // them: run 2). So the mask draws `maskScene`: for each text mesh a STAND-IN — the SAME geometry, its mask material, the
  // source's world matrix and world visibility copied each use (`syncMask`). Its own lights node (none), its own render list:
  // the warm-up and the draw meet the same render objects. ⚰️ Run 1: an override material on the hero's scene, by layer.
  const maskScene = new THREE.Scene();
  maskScene.name = "hero post: the mask";
  const maskCamera = new THREE.PerspectiveCamera();
  maskCamera.name = "hero post: the mask's camera";
  const standIns = new Map<THREE.Mesh, THREE.Mesh>();
  const worldVisible = (o: THREE.Object3D) => {
    for (let x: THREE.Object3D | null = o; x; x = x.parent) if (!x.visible) return false;
    return true;
  };
  const syncMask = (forceVisible: boolean) => {
    const seen = new Set<THREE.Mesh>();
    maskObjects()?.traverse((o) => {
      const src = o as THREE.Mesh;
      if (!src.isMesh) return;
      seen.add(src);
      let p = standIns.get(src);
      if (!p) {
        p = new THREE.Mesh(src.geometry, maskMaterialFor(Array.isArray(src.material) ? src.material[0] : src.material));
        p.name = `hero post: stand-in for ${src.name || "text"}`;
        p.matrixAutoUpdate = false;
        p.matrixWorldAutoUpdate = false;
        maskScene.add(p);
        standIns.set(src, p);
      }
      if (p.geometry !== src.geometry) p.geometry = src.geometry;
      p.matrixWorld.copy(src.matrixWorld);
      p.renderOrder = src.renderOrder;
      p.visible = forceVisible || worldVisible(src);
      p.frustumCulled = forceVisible ? false : src.frustumCulled;
    });
    for (const [src, p] of standIns) {
      if (seen.has(src)) continue;
      maskScene.remove(p);
      standIns.delete(src);
    }
    maskCamera.copy(camera as THREE.PerspectiveCamera, false);
    maskCamera.updateMatrixWorld(true);
  };
  // the clear: 0 (the renderer's clear colour is shared) — set and PUT BACK around each use
  const clearColor = new THREE.Color();
  const withClearZero = <T>(call: () => T): T => {
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(clearColor);
    renderer.setClearColor(0x000000, 0);
    try {
      return call();
    } finally {
      renderer.setClearColor(clearColor, alpha);
    }
  };

  const info: HeroPostInfo = { warmed: false, warmMs: -1, failed: [], coldSkips: 0, frames: 0, trailFrames: 0, burstFrames: 0, burstColdSkips: 0, size: [w0, h0], dead: null };

  const plain = () => renderer.render(scene, camera);

  const throughPost = (parts: { glow: boolean; trails: boolean; burst?: boolean }) => {
    fit();
    const bound = renderer.getRenderTarget();
    const trails = parts.trails && syncTrail(false);
    const burst = !!parts.burst && burstWarmed && syncBurst(false);
    try {
      // 1. the scene, at the top level
      renderer.setRenderTarget(sceneTarget);
      renderer.render(scene, camera);
      if (parts.glow) {
        // 2. the mask
        renderer.setRenderTarget(maskTarget);
        syncMask(false);
        withClearZero(() => renderer.render(maskScene, maskCamera));
        // 3. the blur
        for (const p of passes) {
          renderer.setRenderTarget(p.target);
          drawQuad(p.q);
        }
      }
      if (trails) {
        // 5. the blobs' mask; 6. the trail (the last frame's history cleared first if the trails did not run then)
        if (!trailLive) {
          renderer.setRenderTarget(trailA);
          withClearZero(() => renderer.clear());
        }
        renderer.setRenderTarget(trailMaskTarget);
        withClearZero(() => renderer.render(trailScene, maskCamera));
        renderer.setRenderTarget(trailB);
        drawQuad(trailPass);
      }
      if (burst) {
        // 8. the logo's mask; 9. the rays
        renderer.setRenderTarget(burstMaskTarget);
        withClearZero(() => renderer.render(burstScene, maskCamera));
        burstDir();
        renderer.setRenderTarget(raysTarget);
        drawQuad(raysPass);
        info.burstFrames++;
      }
      // 4. the composite, through three's own output pass
      burstOn.value = burst ? 1 : 0;
      glowOn.value = parts.glow ? 1 : 0;
      trailOn.value = trails ? 1 : 0;
      renderer.setRenderTarget(bound);
      drawQuad(composite);
      // 7. the history for the next frame
      if (trails) {
        renderer.setRenderTarget(trailA);
        drawQuad(trailCopy);
        info.trailFrames++;
      }
      trailLive = trails;
      info.frames++;
    } finally {
      renderer.setRenderTarget(bound);
    }
  };

  // the burst's mask, warmed apart (header, 8): the stand-in shown for the gather only, against its own target
  async function warmBurst() {
    burstWarming = true;
    const bound = renderer.getRenderTarget();
    try {
      fit();
      if (!syncBurst(true)) return;
      renderer.setRenderTarget(burstMaskTarget);
      const p = withClearZero(() => renderer.compileAsync(burstScene, maskCamera));
      renderer.setRenderTarget(bound);
      syncBurst(false);
      await p;
      burstWarmed = true;
    } catch (e: unknown) {
      burstFailed = true;
      info.failed.push(`the logo's mask: ${String(e).slice(0, 120)}`);
    } finally {
      renderer.setRenderTarget(bound);
      burstWarming = false;
    }
  }

  return {
    draw(on, parts = { glow: true, trails: false }) {
      // ⛔ THE BURST's MASK WARMED once the logo exists (header, 8): started from the first frame that has it
      if (!burstWarmed && !burstWarming && !burstFailed && burstObject()) void warmBurst();
      if (parts.burst && !burstWarmed) {
        info.burstColdSkips++;
        parts = { ...parts, burst: false };
      }
      if (!on || info.dead || (!parts.glow && !parts.trails && !parts.burst)) {
        trailLive = false;
        return plain();
      }
      if (!info.warmed) {
        info.coldSkips++;
        trailLive = false;
        return plain();
      }
      try {
        throughPost(parts);
      } catch (e) {
        // ⛔ A THROW TURNS THE FOUNDATION OFF FOR THE SESSION and the frame is drawn plain (the 9 November rule: the renderer's
        // state is put back first — `throughPost`'s finally, `withClearZero`'s finally)
        info.dead = String(e).slice(0, 300);
        console.error("[hero post] the foundation failed; drawing plain", e);
        plain();
      }
    },
    async warm() {
      const t0 = performance.now();
      fit();
      const builds: Promise<void>[] = [];
      const bound = renderer.getRenderTarget();
      const at = (target: RenderTarget | null, call: () => Promise<void>, label: string) => {
        renderer.setRenderTarget(target);
        try {
          builds.push(call().catch((e: unknown) => void info.failed.push(`${label}: ${String(e).slice(0, 120)}`)));
        } finally {
          renderer.setRenderTarget(bound);
        }
      };
      // the mask: every stand-in shown (and not culled) for `compileAsync`'s synchronous gather only
      if (maskObjects()) {
        syncMask(true);
        at(maskTarget, () => withClearZero(() => renderer.compileAsync(maskScene, maskCamera)), "mask");
        syncMask(false);
      } else info.failed.push("mask: no objects yet");
      // the blur's passes, each against its own target; the composite against the canvas (three's frame-buffer target)
      for (const p of passes) at(p.target, () => renderer.compileAsync(p.q.holder, p.q.q.camera), p.q.q.name);
      // the afterimage: the blobs' mask (its stand-in shown for the gather only), the trail, the copy
      if (syncTrail(true)) {
        at(trailMaskTarget, () => withClearZero(() => renderer.compileAsync(trailScene, maskCamera)), "the blobs' mask");
        syncTrail(false);
      } else info.failed.push("the blobs' mask: no blobs' mesh");
      at(trailB, () => renderer.compileAsync(trailPass.holder, trailPass.q.camera), trailPass.q.name);
      at(trailA, () => renderer.compileAsync(trailCopy.holder, trailCopy.q.camera), trailCopy.q.name);
      at(raysTarget, () => renderer.compileAsync(raysPass.holder, raysPass.q.camera), raysPass.q.name);
      at(null, () => renderer.compileAsync(composite.holder, composite.q.camera), composite.q.name);
      await Promise.all(builds);
      info.warmMs = Math.round(performance.now() - t0);
      info.warmed = true;
    },
    trails: { lay },
    burst: {
      level: burstLevel,
      glow: burstGlow,
      rays: burstRays,
      length: burstLength,
      decay: burstDecay,
      color: burstColor,
      get warmed() {
        return burstWarmed;
      },
    },
    trailFrame(dt) {
      const k = Math.max(0, dt) * 60;
      damp.value = Math.pow(HERO_TRAILS.damp, k);
      fade.value = HERO_TRAILS.fade * k;
      maxHdr.value = HERO_TRAILS.maxHdr;
    },
    strength,
    radius,
    headLevel,
    subLevel,
    threshold,
    get info() {
      return { ...info, size: [sceneTarget.width, sceneTarget.height] as [number, number] };
    },
    targets: { scene: sceneTarget, mask: maskTarget, trailMask: trailMaskTarget, trail: trailB, burstMask: burstMaskTarget, rays: raysTarget },
    dispose() {
      // ⛔ every target and material is ours to free (9 November: `RenderPipeline.dispose()` freed only its quad)
      for (const t of [sceneTarget, maskTarget, bright, glowTarget, ...horizontal, ...vertical, trailMaskTarget, trailA, trailB, burstMaskTarget, raysTarget]) t.dispose();
      burstMaskMaterial.dispose();
      for (const m of maskMaterials.values()) m.dispose();
      trailMaskMaterial.dispose();
      for (const p of [...passes, { q: composite }, { q: trailPass }, { q: trailCopy }, { q: raysPass }]) (p.q.q.material as THREE.Material).dispose();
    },
  };
}
