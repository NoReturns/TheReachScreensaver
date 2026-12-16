# REACH-V18 - Saturn ring reconstruction
## SATURN-RINGS-AUDIT-01 - Technical and architectural audit

2026-12-15 | Read-only technical assessment | Owner review pending

### 1. Executive findings

**Production today (already supported).** Saturn uses the shared gas-giant body path plus a single transparent `RingGeometry` annulus with a radial noise density profile, procedural gaps, double-sided shading, ring shadow on the globe via `shadowAt`, and globe shadow on the ring via `sphereShadow`. The ring plane is the planet pole; the mesh co-rotates with Saturn's spin. Camera standoff respects ring outer radius. This is adequate for a distant “ringed planet” icon but not for a particulate, multi-scale encounter.

**Supported with adaptation.** Chariklo treatment B (`render/smallbody/rings.ts`), galaxy population handoffs (`main.ts` cloud slots, sprite/cloud crossfade), and 3I/ATLAS grain swarms (`render/comet/Coma.ts`) supply deterministic instancing, Keplerian shear, per-pixel fading, bounded swarm counts, cruise-time preparation, and disposal patterns. None should be wired into Saturn or Chariklo prematurely; Saturn needs its own isolated module that *reimplements selected techniques* at Cassini scale.

**Requires new development.** A radially accurate, gap-rich optical-depth model; differential orbital motion across ~66,000 km of annulus; seamless L0–L3 crossfades without reseeding; ring-plane and in-plane camera paths; and measured three-display performance at production observation distances. The current shader encodes only three gaps and azimuth-independent groove noise.

**Unverified.** No Saturn-specific headless performance, shimmer, seam, or memory census exists in this audit. Baseline stills from prior integration audits are cited below; no new captures were taken in this pass (audit-only scope).

Evidence convention: **code citation** = implemented behavior at Universe `9336fc95b1846584ffe75ddaaf3f96d23e5d5d5c`, Screensaver `3df1bcc79baac80c5239169c34b31a463a3ed1e6`, unless marked *documentary* or *computed*.

---

### 2. Existing implementation inventory

#### 2.1 Data and catalogue

| Item | Value / location | Notes |
|---|---|---|
| Body id | `saturn` | `src/data/solarSystem.ts` |
| Equatorial radius | 58,232 km | Rendering radius; flattening 0.09796 |
| Spin | 10.656 h | Signed relative to catalogue pole RA 40.59°, Dec 83.54° |
| Ring inner / outer | 74,500 / 140,220 km | From planet centre, km |
| Ring colour / opacity | `[0.82, 0.76, 0.66]`, 0.95 | Authored |
| Ring seed | 62 | Feeds `ringDensity` noise |
| Authored gaps (3) | centre km, half-width km: (117,500, 4,700), (133,590, 325), (90,000, 1,200) | Mapped to normalised radius in `ringGapUniforms`; shader allows 4 slots, fourth unused |
| Atmosphere | height 0.015, density 0.45 | Limb glow; separate mesh |
| Gas appearance | `kind: 'gas'`, bandFreq 11, turbulence 0.35, five band colours | Procedural `gasgiantFrag`; no Cassini cylindrical map (Jupiter-only map path) |

Major ring science boundaries (Saturn centre, approximate) for comparison — *documentary*, from Cassini/IAU nomenclature:

| Region | Approx. inner–outer (km) | In current model? |
|---|---|---|
| D ring | 66,900 – 74,500 | Partially: inner edge = C inner |
| C ring | 74,500 – 92,000 | Broad noise only |
| B ring | 92,000 – 117,580 | Broad noise + gap at 90,000 km |
| Cassini Division | 117,580 – 122,170 | Gap 117,500 km (close) |
| A ring | 122,170 – 136,775 | Broad noise |
| Encke gap | ~133,580 | Gap 133,590 km (close) |
| Keeler / narrow gaps | many | Not authored |
| F ring | ~140,180 | Outer cutoff ~140,220 km |
| G / E rings | >> outer mesh | Outside mesh |

#### 2.2 Geometry and mesh

- **Primitive:** `RingGeometry(inner, outer, 384, 24)` — 384 radial subdivisions, **24 azimuthal** segments (15° per segment).
- **Orientation:** `rotation.x = -π/2` then parent `group` quaternion = body spin → ring plane = equatorial.
- **Placement:** Vertices in planet-local km; `modelMatrix` = body position + spin.
- **Frustum culling:** disabled (`frustumCulled = false`).
- **Render order:** 4 (after atmosphere 3, before corona 5).
- *Computed:* ~18,432 triangles per ring draw (384 × 24 × 2).

#### 2.3 Shaders and materials

| File | Role |
|---|---|
| `render/shaders/rings.vert` | Passes world position and cylindrical radius `length(position.xy)` |
| `render/shaders/rings.frag` | `ringDensity`, fine radial `snoise`, limb shadow, opposition/backscatter, unlit-face transmission |
| `render/shaders/common.glsl` | `ringDensity(r01, seed, gaps[4])` — multi-octave radial noise + three broad envelope terms + up to four gaps |
| `render/shaders/lighting.glsl` | `shadowAt` — analytic ring-plane intersection for **surface** shadowing (multiplicative `(1 - d × 0.92)`) |
| `render/BodyRenderer.ts` | Constructs `ringsMat`, pushes `uRing` / `uRingGaps` / `uRingNormal` into all `lit` uniforms when `settings.rings && settings.shadows` |

**Lighting model (rings.frag):** lit/unlit hemisphere split using ring normal; diffuse on lit side; unlit side scaled by `0.35 × (1 - dens×0.6)`; opposition term `pow(cos, 3)×0.15`; colour noise by radius. No azimuthal structure except grooves tied only to `r01`.

**Not present:** Keplerian angular velocity, self-shadow between ring particles, spiral density waves, spokes, propellers, or resolved moon wake structure.

#### 2.4 Pipeline integration

- **Renderer:** WebGL2, logarithmic depth buffer (`core/Engine.ts`), ACES tonemapping, double-sided transparent pass with **`depthWrite: false`** (standard transparency).
- **Settings:** `RenderSettings.rings` gates visibility (`BodyRenderer` update).
- **Host:** No Saturn-specific native code; web bundle only.
- **Reach voyage:** `saturn` profile `planet`; timing `observation` 30–120 s hold (`ReachTimingCatalogue.json`).

#### 2.5 Camera and choreography

| Mode | Behavior | Ring implication |
|---|---|---|
| Reach arrival | `camera.placeAt(body, view × body.radius × 4)`; `autoOrbit = 0.012` rad/s | ~232,900 km from centre; ~4× equatorial radius; ring angular width ~16° |
| Explorer `goTo` / `goToBacklit` | `dist1 ≥ max(3.6R, 2.2 × ringOuter)` | ~308,500 km minimum — full rings visible |
| Tour `goToVantage` | User-supplied distance; `minD` uses `max(R×dist, 1.15×outer)` | Prevents clipping inside outer edge |
| Small-body scenes (Chariklo) | Authored bearings/distances incl. near ring plane | **Not** used for Saturn production |

No production path approaches within the B ring, crosses the ring plane slowly, or views edge-on at close range. Reverse traversal (Journey Home) uses the same standoff logic.

#### 2.6 Transparency, depth, and aliasing

| Issue | Cause | Observed risk |
|---|---|---|
| Sorting | Single mesh, `depthWrite: false` | Less critical for one coplanar sheet; fails if multiple translucent ring layers coexist |
| Azimuth aliasing | 24 segments | Edge-on silhouette shows a **faceted** ring when apparent thickness grows |
| Radial aliasing | 384 segments | Usually sufficient at default distances; shimmer on slow orbit at grazing angles |
| Z-fighting | Coplanar sheet with planet | Mitigated by log depth; inner C ring can intersect atmosphere visually |
| Multi-display | Same pose, independent WebGL contexts | Ring shader is deterministic; **particle** rings will need Chariklo-style seam tests |

#### 2.7 Performance and visual shortcomings (inferred)

| Area | Assessment |
|---|---|
| GPU cost today | One ring draw, modest triangle count; fragment cost scales with screen coverage and `ringDensity` branches |
| CPU | No per-frame ring logic beyond uniforms |
| Memory | One ring geometry + shader material per `BodyView` |
| Visual | Reads as a **smooth dusty sheet**; Cassini division suggested but B/A texture and small gaps missing; no particle depth; no shear when zooming; moons do not sculpt rings in render |
| Dependencies | Shared `BodyRenderer` and gap uniform layout; four-gap shader cap; pole = ring plane assumption (true for Saturn to first order) |

#### 2.8 Baseline evidence (*documentary*, not re-captured this audit)

- Integration frames: `artifacts/v17-audit02-integration/.../moons-saturn-inbound.jpg`, `moons-saturn-outbound.jpg` — distant ringed planet context.
- Cylindrical panorama material fixture listed Saturn/rings among visible subjects (`development/cylindrical-stage-a1/README.md`).
- V16 visual audit: Saturn rings marked **UNVERIFIED** for current limb/card comparison (`REACH-V16-VISUAL-INTEGRITY-AUDIT.md`).
- Audit 04: tokens A2, camera O, 1.126° spin over 120 s hold (`REACH-V17-AUDIT-04-SOLAR-SYSTEM.md#saturn`).

---

### 3. Transferable techniques from accepted V18 systems

#### 3.1 Large-scale galaxy rendering (patterns only)

| Technique | Source | Saturn ring use |
|---|---|---|
| Deterministic population | `GalaxyIndex` seeds, `Rng` | Seed ring particles by `(cellId, ordinal)` not frame order |
| Spatial selection | `containing`, 18-radius cloud wanted set, 3 cloud slots | **Annulus cells** active set; cap live cells like `reachGalaxyCloudSlots` |
| Multi-scale representation | Sprites ↔ `GalaxyCloud` crossfade | L0 sheet ↔ L1 swarm crossfade by camera distance and screen pixels per km |
| Handoff overlap | `smoothstep` bands in `galaxy.vert` / cloud fade | Complementary weights summing to ~1 in overlap band |
| Prepare during cruise | `GalaxyCloud.prepare`, stage view program warmup | Build ring cell buffers before observation; bounded wait per loading policy |
| Cleanup | `cloud.dispose` | Drop ring cell GPU buffers on departure |

Do **not** import galaxy shaders or share a generic “ring module” with Chariklo in stage 1.

#### 3.2 Chariklo treatment B (reference implementation)

File: `src/render/smallbody/rings.ts` (+ `OrbitingRings` in `SmallBody.ts`).

| Technique | Detail |
|---|---|
| Representation | Instanced quads, 340k + 50k swarms |
| Motion | Keplerian `angle = f(orbit radius, time)` with `TURN = 480` s |
| Anti-shimmer | `perPixel` km/px; hold/mean fade; `exp` coverage; no stored positions |
| Density | Radial profile × longitude patches (`crowding`) |
| Lighting | `scattered` thin-layer phase function; `bodyShade`; `shadowAt` |
| Blending | Custom `One` / `OneMinusSrcAlpha`, `depthWrite: false` |

**Scale mismatch:** Chariklo spans ~15 km azimuthally at 390k instances. Saturn's A ring alone is ~14,600 km wide; naive uniform density would imply orders of magnitude more instances for the same km spacing. Saturn requires **hierarchical cells** and **aggregate swarms** at medium range.

#### 3.3 3I/ATLAS treatment A

| Technique | Detail | Saturn ring use |
|---|---|---|
| Bounded swarms | `FAR_SWARMS` 140k + `NEAR_SWARMS` 120k | Hard caps per active annulus sector |
| Distance representation | `reach` radius releases resource when subpixel | `ringReachKm` disposes L1/L2 when encounter ends |
| Transparency safeguards | Early discard, phase HG, bounded gas march steps | Cap overdraw layers; reject subpixel contributions |
| Cruise load | `Coma.load` fetch `.bin` during approach | Optional precomputed density tables for ring regions |
| Exposure | Distance-based `gain` | Separate from navigation; presentation-only brightening if needed |

---

### 4. Recommended rendering architecture (L0–L3)

#### 4.1 Representation levels

| Level | Intent | Recommended implementation |
|---|---|---|
| **L0** | Distant continuous bands | Evolve current `RingGeometry` + shader **or** replace with single draw radial texture / analytic Fourier density (1D τ(r) from science tables). Keplerian motion **optional** at L0 (phase shearing as UV offset). |
| **L1** | Resolved particulate field | Instanced swarms in **active annulus cells** only; each swarm = aggregate of many cm–m particles; Chariklo-like shader family **new file** |
| **L2** | Individual orbiting particles | Same cell system, finer instance budget when `kmPerPixel` below threshold; larger quads become visible “rocks” with size distribution tail |
| **L3** | Nearby 3D ice/rock | Small mesh pool (tens–hundreds) for encounter moments; illustrative unless tied to named propeller structures |

**Coexistence strategy:** **Progressive refinement with overlap**, not four always-on pipelines.

```
Camera distance / km per pixel
────────────────────────────────────────────────────────────►
[L0 ████████████████░░░░]  crossfade band
         [L1 ████████████████████░░░]
                 [L2 ██████████████░░]
                         [L3 ██]  (optional)
```

- One **deterministic state** `(cellKey, ordinal) → orbit phase, size class, optical depth contribution`.
- L0 modulates **integrated** τ and colour; L1/L2 **explain** the same τ when resolved (conservation in overlap band).
- L3 only when cell occupancy and camera height above ring plane permit without overdraw budget breach.

#### 4.2 Transitions (no popping)

| Mechanism | Requirement |
|---|---|
| Crossfade weights | Smooth functions of `log10(kmPerPixel)` and optionally distance to ring plane |
| Identity | Particle ordinals fixed from seed(`saturnRingsV1`, cell, n); time only advances phase |
| Residency hysteresis | Cells stay loaded briefly after leaving view to avoid churn |
| Multi-display | Same seeds and time; verify 2.5 px seam criterion (Chariklo 02R2) |
| Restore | Cold journey resume must reproduce phases from voyage clock only |

#### 4.3 Motion and science hooks

- **Keplerian shear:** `Ω(r) ∝ r^(-3/2)`; dominant for L1+.
- **Radial τ(r):** tabulate from literature (C, B, A, divisions); gaps as narrow dips; **artist widening** only where subpixel.
- **Particle size distribution:** power-law tail for L2/L3; bimodal population (large ice + frost) *modeled*, not asserted as resolved truth.
- **Illumination:** reuse `scattered`/`shadowAt`/`sphereShadow` split; ring shadow on globe already uses density integral — align L0 opacity with same τ field.

#### 4.4 Camera encounter coverage (future choreography)

Stages should test: (1) equatorial default (current), (2) elevated oblique, (3) near ring-plane grazing, (4) shallow passage above B ring (not through planet shadow without intent). **Production camera edits are out of scope** until visual acceptance of isolated fixture.

---

### 5. Scientific reference inventory

| Topic | Authoritative sources | Use in Reach |
|---|---|---|
| Ring regions and radii | [NASA Saturn Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html); [Cassini overview papers](https://science.nasa.gov/mission/cassini/) | L0 radial τ table, gap placement |
| Cassini Division | French & Nicholson (2000); Porco et al. Cassini ISS | Gap depth and width |
| Optical depth / photometry | Esposito et al. (2002) *Planetary Rings*; Colwell et al. (2009, 2010) | Normalisation of L0/L1 brightness |
| Particle composition | Cuzzi et al. (2010) *Saturn's rings*; water ice spectroscopy | Colour and phase |
| Size distribution | Zebker et al.; Caltech/JPL ring occultation studies | L2/L3 size power law |
| Thickness | Tiscareno et al. (2007) vertical structure | Ring plane thickness limit for L3 |
| Spiral waves / wakes | Tiscareno (2013) *Annual Review* | Optional azimuthal structure in L1 (labeled modeled) |
| Pan / Daphnis gaps | Cassini propeller/gap images | Named narrow gaps if authored |

**Measured vs artistic**

| Measured / constrained | Artistic / illustrative |
|---|---|
| Major radii, Cassini & Encke positions (order 10 km) | Opposition surge strength, unlit transmission |
| Water-ice dominated colour trend | Groove noise not tied to specific waves |
| Order-unity optical depth in B ring | Exact gap depths when subpixel |
| Keplerian shear | Any L3 boulder mesh not tied to propeller ID |
| Ring shadow obscuring globe | Spokes, transient clouds |
| ~10 m mean thickness scale | Vertical extent of swarm quads for lighting |

Card copy should reuse existing motion/scale fields; distinguish **observed**, **reconstructed**, and **modeled** in one line.

---

### 6. Alternative approaches and tradeoffs

| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| **A. Tune L0 shader only** | Minimal risk, fast | No particulate encounters, no shear | Insufficient for stated V18 goals |
| **B. L0 + L1 hybrid (recommended POC)** | Matches roadmap; bounded cost | Requires cell system + crossfade | **First implementation stage** |
| **C. Volume ray-march ring slab** | Correct self-shadowing | Expensive over 65k km annulus at 4K×3 | Research optional, not primary |
| **D. Prebaked Cassini RGBA ring texture** | Accurate appearance at L0 | Poor for ring-plane motion, offline asset weight, licensing | Supplement L0 only |
| **E. Share Chariklo `OrbitingRings` with params** | Code reuse | Violates “Chariklo-specific” constraint; scale mismatch | **Rejected** for integration |
| **F. CPU particle system** | Simple logic | Breaks 30 FPS at 10⁵+ particles | **Rejected** |

---

### 7. Performance and technical risk assessment

#### 7.1 Targets (from project policy)

- Three fullscreen displays (4K + 1440p + 1080p typical owner setup).
- **30 FPS** sustained (33.3 ms typical); Chariklo acceptance allowed ≤50 ms rare spikes on three displays.
- Ordinary-workload acceptance: no closing apps; measure Reach tree + pressure separately.

#### 7.2 Proposed initial budgets (*engineering estimates*, require experiment)

| Resource | L0 only (today) | Proposed L0+L1 ceiling (first POC) | Notes |
|---|---|---|---|
| Draw calls (rings) | 1 | 1 + ≤8 cell batches | Merge cells where possible |
| Instances (active) | 0 | ≤120,000 visible swarms | Chariklo-scale per densest sector, not full annulus |
| Triangles (L3) | 0 | ≤50,000 | Only in closest fixture poses |
| GPU memory increment | < 5 MB | ≤150 MB per view | Must dispose on departure |
| CPU selection | O(1) | O(cells in view) with coarse grid | Avoid per-particle CPU |

#### 7.3 Risk matrix

| Risk | Severity | Mitigation |
|---|---|---|
| Transparent overdraw | High | Cell culling, subpixel discard, cap instances, L0 fallback |
| FP precision at km scales | Medium | Camera-relative coordinates (existing); cell origins as doubles |
| Multi-display desync | Medium | Deterministic seeds; shared voyage clock; seam harness |
| Identity on reverse leg | Medium | No time reseed; phase from `voyageSeconds` only |
| Shader compile stall | Low–Med | Prepare during cruise (AGENTS loading policy) |
| Scope creep to moons/E ring | Med | Saturn rings only per roadmap |

#### 7.4 Assumptions requiring experiment

1. L0/L1 crossfade without brightness double-count at default observation distance.
2. 120k instances in one annulus sector meets 30 FPS on three displays with SwiftShader/ANGLE and owner GPU.
3. Cassini division readable without azimuthal texture at L0 alone.
4. Ring shadow on globe matches when L1 τ field replaces scalar `uOpacity`.
5. Long screensaver session: no instance buffer leak after repeated Saturn visits.

---

### 8. Staged implementation plan (for Claude, isolated)

| Stage | Scope | Authorization |
|---|---|---|
| **S0** | This audit | Complete |
| **S1** | Disposable `development/v18-saturn-rings/` fixture; L0 τ(r) upgrade + one L1 cell on B ring; headless A/B vs production | **Next authorized** |
| **S2** | Multi-cell L1, crossfade, Keplerian shear, three-display seam script | After S1 gates |
| **S3** | L2 tail, optional L3 propeller demo pose | Owner visual gate |
| **S4** | Camera choreography proposals (not production route) | Separate |
| **S5** | Production integration behind flag | Separate; both repos + host bundle |

#### 8.1 Visual comparison fixtures (S1)

| Fixture | Camera intent | Purpose |
|---|---|---|
| `saturn-default` | Match Reach: ~4R, sunlit, slight pole tilt | Regression vs today |
| `saturn-wide` | ~2.2× outer radius | Full system composition |
| `saturn-division` | Zoom where Cassini division spans ≥30 px | Gap readability |
| `saturn-graze` | Low elevation, 500–2000 km above ring plane | L1 particulate (isolated) |
| `saturn-edge` | Edge-on, outer A ring | Thickness + L0 faceting check |

#### 8.2 Destination Planner (owner visual preference)

When S1 build exists:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRingsCandidate <build-id> -ObservationSeconds 240
```

(Exact switch names to be defined in S1 README; pattern follows Batch 2/3.)

#### 8.3 Native capture

Not required for S1 technical gates (headless default). Owner fullscreen batch deferred per AGENTS policy.

---

### 9. Explicit acceptance criteria

**S1 technical (headless)**

- [ ] Deterministic: two runs same pose → identical ring pixel hash (excluding AA noise tolerance ≤1 LSB).
- [ ] Three-display seam: ring feature positions within **2.5 px** across guards (Chariklo 02R2 bar).
- [ ] Frame pacing: typical **33.3 ms**, ≤2 frames >50 ms per 120 s observation on three slices.
- [ ] Memory: ring resources dispose; geometry/program counts return to pre-visit baseline.
- [ ] No changes to `chariklo` code path, Batch 2 builds, or production `solarSystem.ts` without integration authorization.

**S1 visual (owner)**

- [ ] Cassini division and Encke gap **recognizable** at `saturn-division` fixture.
- [ ] B ring reads as **particulate or structured**, not uniform plastic, at `saturn-graze`.
- [ ] Globe ring-shadow at least as convincing as production at `saturn-default`.

**Integration (later)**

- [ ] Ordinary-workload memory acceptance per AGENTS.md.
- [ ] Journey Home reverse leg matches forward ring appearance at same clock.

---

### 10. Recommended scope for Claude's first isolated visual implementation (S1)

**In scope**

- New module under Universe `src/render/saturn/` (name tentative) **only wired from isolated fixture entry**, not `BodyRenderer` production path initially.
- Scientifically informed 1D τ(r) driving L0 (replace or parallel `ringDensity` for fixture).
- One annulus cell (e.g. B ring 100,000–110,000 km) at L1 with ≤120k instances, Keplerian shear, Chariklo-inspired shader **copied patterns, new code**.
- Headless capture scripts in Screensaver `DeveloperTools/v18-saturn-rings/`.
- Performance script modeled on `v18-batch02/perf.mjs` (control = production Saturn).

**Out of scope**

- Editing Chariklo `rings.ts`, shared ring framework, production itinerary, camera director, moons wake interaction, E-ring, spoke dynamics, installation.

---

### 11. Blockers and next authorized stage

| Blocker | Owner / process action |
|---|---|
| No isolated build flag or planner entry yet | Authorize **REACH-V18-SATURN-RINGS-S1** (implementation) |
| Performance unknown at target instance counts | Run S1 perf harness on ordinary desktop |
| Production camera never grazes ring plane | Accept fixture-only grazing for visual sign-off first |
| Four uniform gaps insufficient for science | Extend gap model in fixture (texture or uniform buffer) before integration |
| V16 Saturn visual UNVERIFIED | Optional baseline capture from installed RC when convenient |

**Next authorized stage:** **REACH-V18-SATURN-RINGS-S1** — isolated L0+L1 proof on B-ring sector, headless evidence, owner Destination Planner review. Stop before production `BodyRenderer` integration.

---

### 12. Stop statement

This audit is documentation only. No reconstruction code, shader edits, Chariklo changes, installations, commits, or remote operations were performed. Unrelated working trees preserved (Screensaver `development/v17.1-planner-sort/` untracked).