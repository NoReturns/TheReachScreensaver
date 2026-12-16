# REACH-V18-SATURN-RINGS-S2: implementation

Isolated development only. Nothing in production imports these modules. An ordinary production build was checked for their identifiers (see VALIDATION.md).

## Files

Universe (all new and untracked unless stated):

| File | Role |
|---|---|
| `src/render/saturn/near/treatments.ts` | Corridor constants, the three treatments, size bins (power law, factor 2 in radius), cell grids and draw distances |
| `src/render/saturn/near/glsl.ts` | Shaders: the L0 field (thin sheet and slab), corridor L1 swarms, L2 impostors, L3 meshes, clearance probe |
| `src/render/saturn/near/RingTraversal.ts` | The corridor renderer: frame placement in double precision, cell lanes, draw blocks, clearance measurement |
| `src/render/saturn/near/choreography.ts` | The fixture camera path (pure function of treatment, observation length and clock) |
| `src/dev/saturn-traverse.ts`, `saturn-traverse.html` | The S2 development fixture page |
| `src/render/saturn/SaturnRings.ts` (S1 file, changed) | `CHUNK`, `LIGHT`, `WAKE_CANT` and `swarmFragment` exported, and `uniforms` made readable, so S2 reuses the S1 tables, light and swarm look. No S1 output changes (VALIDATION.md, S1 regression) |

Screensaver:

| File | Role |
|---|---|
| `DeveloperTools/Launch-DestinationJump.ps1` (changed) | `-SaturnRings traverse-a`, `traverse-b` or `traverse-c` launches the windowed host on build `host-s2`. S1 modes are unchanged and still use `host` |
| `DeveloperTools/v18-saturn-rings/build.mjs` (changed) | Optional second argument `saturn-traverse` builds the S2 page |
| `DeveloperTools/v18-saturn-rings/traverse.mjs` | Stills and motion captures of the S2 fixture |
| `DeveloperTools/v18-saturn-rings/measure-s2.mjs` | S2 measurements |
| `DeveloperTools/v18-saturn-rings/s1regress.mjs` | S1 output of the current tree against the accepted S1 build |
| `DeveloperTools/v18-saturn-rings/s2board.py` | Comparison boards from captures |
| `DeveloperTools/v18-saturn-rings/hostpath.mjs` (changed) | `--modes` option to check the S2 Planner recipes |
| `DeveloperTools/v18-saturn-rings/memprobe.mjs` (changed) | `--pose traverse@<t>` measures the S2 page (S1 renderer alone, then each treatment). S1 usage is unchanged |
| `DeveloperTools/v18-saturn-rings/session.mjs` (changed) | Pages gain `front()` (bring to front), so a measurement can drive several pages in one session |

The accepted S1 source is preserved as a snapshot with SHA-256 sums: `artifacts/v18-saturn-rings/baseline-s1-source/`. The accepted S1 build `artifacts/v18-saturn-rings/host` and all S1 evidence are untouched.

## Frames and precision

The corridor anchor co-orbits at 128,500 km. Its local frame is x radially outward, y prograde and z north. The fixture computes the camera's position in that frame in double precision. Every near-field shader works relative to the camera in the local frame, so metre-scale particles keep full float32 precision, about 130,000 km from Saturn's centre. The fixture lowers its own camera's near plane to 0.2 mm. Production keeps `CAMERA_NEAR_KM`.

## Levels

- **L0 field** replaces the S1 sheet in the traversal fixture. It is one full-view triangle, ray-cast per pixel.
  - **Thin branch.** Far from the layer it evaluates the S1 sheet formula: the same tables, `layerLight`, sector keep and wake-frame surrogate. It also takes the corridor cells into account.
  - **Slab branch.** Near the layer it integrates the slab of the treatment's thickness along each ray, in 36 exponentially spaced steps. Single scattering uses the Sun attenuated through the material above each point. The S1 multiple-scattering term is distributed through the thickness.
  - **Hand-over.** The two branches blend by camera height, from 200 to 20 layer thicknesses above the layer.
  - **Depth.** The field writes the depth where the ray meets the layer, so Saturn's globe occludes it correctly.
- **L1 corridor swarms.** Four cells (a 2 × 2 grid, 4,800 × 2,400 km) of S1 swarms at the S1 density, lane width and slot spacing.
  - Shared edges have complementary 400 km ramps, so the cell weights sum to one. Outer edges use 600 km ramps into the sheet's surrogate texture.
  - Swarms fade out where they would exceed 40–120 px on screen, giving way to the finer octaves.
  - Swarms seen from inside or just above the layer are attenuated by the material in front of them.
- **L2 particles.** Ray-cast triaxial ellipsoids on camera-facing quads, with true log depth.
  - **Placement.** Size bins sit on sheared cell grids around the camera: 16 slots per cell, occupancy set from the bin's share of the optical depth.
  - **Identity.** A particle's identity is a hash of its cell, layer, bin and slot. The cell grid shears with the flow, so a particle never changes identity when the camera moves.
  - **Visibility.** A particle is drawn individually within the distance where it spans 5 px on a 1080-pixel, 50° reference view. That distance is fixed, so it does not depend on window size or panorama slice. It fades out over the last 40% of that distance.
  - **Optical depth.** The haze gives up exactly the drawn particles' share of optical depth, by bin and distance.
  - **Coverage.** Anti-aliased coverage is normalized to the disc area. Only pixels more than half covered write depth.
- **L3 fragments.** The same particles within the distance where they span 44 px are drawn as instanced displaced icospheres (642 vertices) instead of impostors.
  - **Hand-over.** At that distance the displacement is zero and the shading is identical to L2, which shades its ellipsoids with the same irregularity as a normal perturbation. The displacement grows as the camera approaches.
  - L2 and L3 are complementary per particle and per frame.
- **Motion.** Epicycle and vertical oscillation from Hill's equations, Keplerian shear (through the cell grid), wake displacement and tumbling. All are on the presentation clock, 60× faster than real time.
- **Wakes.** One field gives the haze its density and displaces the particles by the same profile. The displacement follows the local phase gradient, so it never folds. Two overlapping generations crossfade as the flow shears each pattern.
- **Clearance.** Particles within three clearance radii of the glide line are moved radially out of a tube around it (A 1.5 m, B 3 m, C 6 m, plus each particle's bounding radius). A one-pixel MIN-blended probe measures the smallest camera-to-particle distance (`__saturn.clearance()`).

## Draw order

The globe and stars come first. Then, in order: the L0 field (premultiplied over), the S1 sector and corridor swarms, the L2 particles and the L3 fragments.

Particles and fragments are opaque. Each carries the haze between itself and the camera, and replaces the field's full-ray haze where it covers a pixel.

## Fixture switches (development only)

The switches are page query parameters, also reachable through the `__saturn` page API:

| Switch | Effect |
|---|---|
| `treatment=a,b,c` | Chooses the treatment |
| `t=` | Sets the clock |
| `hold=1` | Holds the clock |
| `l0=sheet` | S1 renderer only |
| `unresolved=1` | All haze: no L2 or L3 |
| `thick=0` or `thick=1` | Forces the L0 branch |
| `nol1=1` | Hides the corridor swarms |
| `nofine=1` | No fine structure |
| `linear=1` | No tone mapping or bloom, for measurement |
| `dev=x,y,z` | Particle light study |
| `wakek=` | Wake contrast |

The page API also offers `look(camera, forward)`, a fixed local-frame camera for stills.
