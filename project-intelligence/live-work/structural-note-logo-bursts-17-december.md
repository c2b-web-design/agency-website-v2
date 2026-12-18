# Structural note: the logo's light bursts and rays (17 December 2026; D-101)

> ⚰️ **DISCARDED, 18 December 2026 (Carl).** God rays discarded (*"discard the godrays"*) and the streak version REMOVED
> (*"Remove the streak burst"*): `hero-post.ts` back to `3f99b4c`, `LOGO_BURSTS` / `logoBurstAt` and the bench's dials gone; the
> code is in `34784d9`. The problem it answered (the gold dark on the arc and the descent) is OPEN — D-101, 18 December.
> Kept as the record; nothing below describes the code.

Carl: *"Its risen on its plinth, like a gold medal winning athlete. Nothing external does it, its purely internal, it comes
from within, like a beaming smile. If the rays can go into the sky that would be netter. 2, for the dark moments. gold-white
in colour."* Then: *"yes, procedd then build it"*. That is the go for this note and the build. Written per CLAUDE.md 5a before
the build; Carl routes it to the Architect if he wishes.

## The decision

Two bursts of gold-white light from within the logo, one at each dark moment, measured by
`scripts/hero-gold-dark-moments-17-december.mjs`: the arc at +2.2 to +5.5 s after the landing, darkest 32 against a lit
78–94; the descent at +11.4 to +13.5 s, about 40. Each burst does two things:
1. **The glow from within.** The logo's own pixels are lifted toward gold-white by a screen blend, which lifts the dark faces
   most.
2. **The rays.** The logo's silhouette is streaked along the world's up as the camera sees it at the logo, so the rays
   rise from its outline toward the sky. Rays are added off the logo only, not over it.

Both scale with the burst's envelope, a smooth rise and fall over its window. They are nothing outside the windows.

**Where.** `hero-post.ts`, in the existing post-processing foundation, built as the afterimage is (its approved note,
14 December):
- **The logo's silhouette.** A stand-in of the logo's mesh in a scene of its own (`burstScene`), white, kept only where the
  logo is the nearest thing (the scene's depth: the glow's 14 December rule). It is drawn into `burstMaskTarget` at half
  size, single sample.
- **The rays.** One quad: 32 samples of the silhouette along the up direction, each weaker. It is drawn into `raysTarget`
  at half size.
- **The composite** (the existing quad) adds the glow over the logo and the rays off it, each × its switch, so a frame without
  the burst adds 0.
- **Timing.** The windows live in `hero-direction.ts` (`LOGO_BURSTS`, seconds after the landing: one source with the camera).
  The bench sets the envelope each frame, and the foundation runs while it is above 0, as it does for the glow and the
  trails.

**Why not three's `radialBlur`.** It is the same algorithm, but it streaks toward a fixed screen point. The rays here run along
one direction, the projected world up. Drawn as our own quad, it is warmed by `compileAsync` like every other pass. This is
the foundation's rule; three's `bloom` was rejected for the same reason.

**Why not three's `GodraysNode`.** It needs a light that casts shadows, and Carl's burst has no external light. A light inside
a solid logo cannot shine out.

## Alternatives rejected

- **An emissive term in the logo's own material.** That would re-key the approved, most expensive material in the scene, and
  its glow would be bounded by the logo's own surface, with nothing to streak. The post-processing route leaves the logo's
  material untouched.
- **A real light and raymarched rays (`GodraysNode`).** It contradicts *"nothing external"*. It also needs every occluder to
  cast shadows and a cube shadow map per frame.
- **Rays everywhere, over the logo as well.** The logo would be washed out. The rays come off it, the glow is on it.

## What it couples to

- `createHeroPost` gains one argument, the logo (`() => hero.logo`), and `draw`'s `parts` gains `burst`. The call site is
  `hero-bench.tsx`.
- **The composite changes,** so it is rebuilt. It is warmed in `warm()` as before, and the new silhouette and rays passes are
  warmed there too.
- **Two half-size half-float targets** (~1.8 MB each at 1896 × 946).
- **What the existing structure provides, preserved (5b).**
  - The plain path, when no effect's window is open: untouched.
  - The glow and the trails: their passes are unchanged. Their composite reads two more textures × 0 when no burst runs.
  - The warm-up's cold-skip rule: unchanged. A burst before the warm-up draws plain.
  - The logo itself: drawn as before. The stand-in only reads its geometry and world matrix.
- **Cost: priced after the build (D-108).** It runs only in the two windows, and in them it adds a logo draw at half size
  plus one 32-sample quad.
