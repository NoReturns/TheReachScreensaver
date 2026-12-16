# Saturn rings S1: architecture and representation transition

## Isolation

| Surface | S1 |
|---|---|
| Production `BodyRenderer`, shaders, catalogue (`solarSystem.ts`), itinerary, camera director, journey | **Unchanged.** No existing Universe file is modified. |
| Chariklo (`render/smallbody/rings.ts`) and Batches 1-3 | Unchanged. No ring framework is shared. The Saturn code re-implements selected patterns (procedural instancing, per-pixel fade, thin-layer scattering) in new files. |
| Where the candidate runs | Only from the development page `saturn-rings.html`. Ordinary builds take `index.html` alone, so the page and the `render/saturn` module are not in them (checked: see VALIDATION.md). |
| Host | Unchanged. The windowed review uses the existing `--reach-dev-astronomy /w` path. The recipe key `saturn-rings-<mode>@1` selects the mode, and the Planner's timing profile gives the observation time. |

## Files

Universe (new, untracked):
- `src/render/saturn/profile.ts`: the radial optical-depth model, colour and dust, and GPU table construction.
- `src/render/saturn/SaturnRings.ts`: L0 sheet, L1 sector, transition weights, the globe shadow patch, allocation report
  and disposal.
- `src/dev/saturn-rings.ts` and `saturn-rings.html`: the fixture page. It holds nine compositions, the review tour and
  the presentation clock, and exposes an automation surface (`window.__saturn`).

Screensaver:
- `DeveloperTools/Launch-DestinationJump.ps1`: new `-SaturnRings control|candidate|transition` switch (modified).
- `DeveloperTools/v18-saturn-rings/` (new): `build.mjs`, `session.mjs`, `capture.mjs`, `measure.mjs`,
  `calibrate.mjs`, `perf.mjs`, `hostpath.mjs`, `review.sh`, `board.py`.
- `development/v18-saturn-rings/` (new): this record.

## The fixture

The fixture draws Saturn with the production `BodyView` (globe, atmosphere, and in control mode the production
rings), through the production `Engine`: log depth, ACES tone mapping, bloom, and the panorama view contract. A seeded
background of faint stars is the same in both modes. In candidate mode:
- the production ring mesh is hidden;
- the globe material's ring-shadow line is replaced, in this fixture's material only, by `satRingShadow`, which reads
  the candidate's transmission tables;
- `SaturnRings` is added.

Every frame is a pure function of (fixture, mode, presentation clock t). The clock is the only timing authority: seconds
since the review started, or a held value for captures. Nothing is integrated frame to frame and no random state is
kept, so any t can be rebuilt exactly after any history.

| Fixture | Composition |
|---|---|
| `saturn-default` | The Reach arrival: 4 R out, along the Sun direction plus 0.25 pole, orbiting 0.012 rad/s |
| `saturn-wide` | The whole system, 322,000 km out, 24° above the ring plane |
| `saturn-division` | 44,000 km from the A ring, 38° above it, looking in across the Encke gap and the Cassini Division to the B ring and Saturn |
| `saturn-shadow` | Lit face from behind Saturn (150°): Saturn's shadow across the rings |
| `saturn-backlit` | Unlit face, 18° below the plane near the anti-Sun direction: the C ring and Cassini Division glow, the B ring goes dark |
| `saturn-edge`, `saturn-edge0` | 0.35° above the plane, and exactly in it (the ring nearly vanishes; its shadow on the globe remains) |
| `saturn-graze` | 320 km above the B ring, co-orbiting the sector, looking along the orbit |
| `saturn-transition` | A 90 s cycle that descends from 40,000 km to 220 km above the sector centre and climbs back, with holds at each end |

All fixtures use a 16° solar elevation (sunlit face) unless noted. This is fixture geometry, not a date.

## L0: the continuous sheet

- **Geometry:** a 720 × 32 annulus in the ring plane. It circumscribes the modeled extent (66,000-141,400 km), so no
  polygon edge is ever drawn. The ring fades out inside the mesh at both ends. Each fragment computes its exact radius
  from the interpolated position, so chords cannot facet.
- **Tables:** `exp(−tau/mu)` is tabulated at 1/mu = 1, 2, 4 … 128 (two RGBA half-float textures, 16,384 texels, 4.6
  km per texel). Each texel is the box average of 8 sub-samples. Coarser mip levels, built on the CPU, average
  transmission, not optical depth. A gap narrower than a pixel therefore still passes light in proportion to its width,
  instead of disappearing as it would if tau were averaged and then exponentiated. Between channels, ln T is
  interpolated linearly in 1/mu, which is exact for a single tau. `textureGrad` uses the radial footprint of the
  fragment.
- **Light:** for the lit face, Chandrasekhar's thin-layer single scattering `mu0/(mu0+mu)(1−T(1/mu+1/mu0))`; for the
  unlit face, its diffuse transmission `mu0/(mu0−mu)(T(1/mu0)−T(1/mu))`. Both get a multiple-scattering term. The
  particle phase function is a backscattering ice law with an opposition surge, mixed with a forward Henyey-Greenstein
  dust lobe (g = 0.7) by the dust share. A saturating response `mix(0.3, 1, 1−exp(−0.45 tau))` makes dense material
  brighter on the lit face. It is modeled, and calibrated by eye to Cassini natural-colour contrast between the B, A
  and C rings. The display gain is 2.6 (illustrative calibration against the lit globe).
- **Saturn's shadow:** an analytic oblate-ellipsoid test (the globe's own equatorial radius and flattening), with a
  penumbra from the Sun's disc.
- **Coverage:** `1 − T(1/mu)` with premultiplied blending, so stars and the globe behind are attenuated by the same
  transmission.

## L1: the representative B-ring sector

- **Sector:** 104,400-105,600 km by 1.6° of azimuth (±0.8°), which is 1,200 km by 2,930 km, centred at 105,000 km in the
  B3 core. It co-orbits at the Keplerian rate of its centre. The sector's local frame is the ring frame (x, pole, z),
  with azimuth measured prograde from x and the sector centre at 40° plus Ω·t.
- **Population:** lanes of particles. Each lane is a ring of radius r_L, turning at Ω(r_L), holding `around`
  equally spaced particles (85,725 at the selected budget). A particle's identity is (lane, index around the lane), and
  its jitter, size, tone, height and elongation are hashed from that identity. **Residency** is a window of `slots`
  per lane. Each frame the CPU computes, in double precision, which particle fills slot 0 and its fractional position
  (one float pair per lane). When the shear carries a particle out of one end of the window, its slot passes to the
  particle entering at the other end. A swarm's weight is zero exactly where it enters or leaves, so no swarm pops,
  none is reseeded, and orbital motion never removes a swarm at a cell boundary. Identity is independent of where the
  camera is.
- **Swarms:** each is an elongated Gaussian cloud in the ring plane: 0.95-1.35 × its size along the trailing
  self-gravity wake direction (21°), 0.62 × across it, and 0.12 × thick. Its covariance is projected across the line of
  sight and smoothed by half a pixel, and the quad follows the projected ellipse. The cloud's total content is fixed,
  so its integrated opacity is the same at any distance and from any direction (anti-shimmer). There is no per-instance
  buffer: everything follows from `gl_InstanceID`, the lane table and the clock.
- **Light:** a swarm is lit as part of its layer: the sheet's light per unit of blocked light, with the same tables.
  It also gets a per-swarm tone (1 ± 0.2, mean one; `L1_TONE`), sunward relief (illustrative), and, when it spans more than 10-40 pixels,
  resolved sub-grains (illustrative, mean opacity kept). Saturn's shadow and the far side of the sheet attenuate it.
- **Motion:** Keplerian differential motion between lanes, shown **40× faster** (`shear=40`, illustrative and stated
  on the card). Real shear at this scale is metres per second, invisible at kilometre pixels. The sector itself
  co-orbits at the true rate.

## The transition

One weight decides where swarms carry material:
`w = sectorWeight(r, azimuth) × scaleWeight(km per pixel / swarm size)`.
- `sectorWeight` is a smooth bump over the whole sector: zero at its perimeter, one only at the centre.
- `scaleWeight` is 1 while a swarm spans 6 or more pixels and 0 below about 2.4 pixels.
- The sheet (per fragment) and each swarm (at its slot position) evaluate the same function. Where w > 0 the sheet
  keeps `1 − 0.6 w` of the optical depth, and the swarms carry `0.6 w` of it.
- Outside the sector, the sheet shows an unresolved-clumping texture in the swarms' own frame: value noise elongated
  1.15 : 0.62 along the canted (21°) trailing wake direction, at the swarm size. It fades in with the same
  `scaleWeight`, so granularity appears at the same distances everywhere. Inside the sector the swarms replace it with
  depth, parallax and motion. Without it, the first S1 iteration showed a distinct patch. The texture co-orbits with the
  sector centre and is not sheared.

**Optical reconciliation (measured, not assumed).** Complementary weights alone were not enough. At full L1 weight the
first calibration rendered the sector **12% darker** than L0 alone, and it let **3×** as much background light through.
Clumped swarms block less light than a uniform layer of the same mean optical depth (Poisson gaps), and the varied tone
and relief composite darker. `calibrate.mjs` measured both effects. The swarms now carry 2.0× their nominal share and
are lit up to 1.2× brighter in proportion to their weight (`L1_CALIBRATION`). Results are in VALIDATION.md.

**Texture reconciliation (seen, then fixed).** The luminance gate passed, but the first final evidence run still showed
the sector at the graze pose. It appeared as an oval patch of coarser, more contrasty clumps, and the B ring's radial
bands washed out inside it. Two causes were found:
- each swarm's brightness varied ±50% (`0.5 + tone`), much more than the sheet's surrogate texture;
- the surrogate was axis-aligned noise, not wake-shaped.

The fix had two parts. The surrogate now uses the swarms' wake frame. The per-swarm spread is a named constant,
`L1_TONE = 0.2` (1 ± 0.2), chosen at the graze pose:
- 0.5 left an obvious patch;
- 0.3 left its far edge visible;
- 0.2 removed the patch and kept the radial bands running through the swarm field, also at the 220 km closest approach.

The tone has a mean of one, so the luminance calibration is unchanged; it was re-measured (VALIDATION.md). Superseded
evidence is kept as `*-s1a` beside the final set.

## Panorama

Each display renders the same camera with the host's view-offset contract. The rings have no screen-space state, so
the slices stitch exactly to one wide view (VALIDATION.md).

## Lifecycle

`SaturnRings.dispose()` releases its geometries, materials and lane texture. The GPU tables (`RingTextures`) belong to
the view and are released separately. In the fixture they stay alive while the patched globe material refers to them.
Nothing is allocated per frame except the 1.3 KB lane table upload.
