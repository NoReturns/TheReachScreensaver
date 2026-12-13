# REACH-V18 - Beyond the Galaxies
## AUDIT-01 - Large-scale cosmic rendering architecture

2026-12-13 | Read-only technical assessment | Owner/Aster review pending

### 1. Executive findings

**Already supported.** Universe draws a three-dimensional procedural galaxy population and two progressively coarser cosmic backgrounds. It can also stage a close passage through an individual structure. The code already targets roughly 110,000 generated individual galaxies plus 420,000 aggregated samples across the two far tiers. These are configured generation budgets, not a simultaneous visible count or a performance measurement.

**Supported with adaptation.** A convincing group, wall, void or filament can use existing camera-relative rendering, deterministic sampling, analytic galaxy sprites, a few resolved galaxies and bounded local effects. The strongest near-term use of existing code is a spatially coherent region with visible depth, recognizable members and changing perspective.

**Requires new development.** The missing link is identity across scales. The far shells, local galaxy index and authored encounters do not subdivide one shared population. A bright knot cannot reliably unfold into its own members and then reassemble on reversal. A scientific endpoint also needs separate treatment of the microwave sky, last scattering and causal limits.

**Unverified or currently unknown.** No V18 timings, residency, shader latency, disk throughput, visual continuity or three-display acceptance measurements exist from this audit. The first decision is whether to test a reversible handoff in one isolated region. Defer destination selection and endpoint design.

Evidence convention throughout: existing behavior is proven by the cited code unless marked documentary or observed on disk. Adaptations and development proposals are engineering estimates. Numerical examples are calculations, not benchmarks.

### 2. Baseline and architecture inventory

Read both root AGENTS files and the host build guidance. Git status and rev-parse at entry gave the following.

- Screensaver HEAD `2f4fe7ce5adcc7a473ecec03f5099a36ef214b9a`, ahead 7 against local tracking information. Pre-existing untracked `development/v17.1-planner-sort/` preserved.
- Universe HEAD `2ce7d86678619ae245ac5cf554a254aa6d0232ab`, ahead 4, clean. Both match the brief. No remote queries.
- Windows SCRNSAVE.EXE points to the per-user short path ending in `THEREA~1\THEREA~1.SCR`. The per-user TheReachScreensaver folder's RELEASE-METADATA.txt identifies private V17.1 Local RC2, build `reach-v17.1-local-rc2`, the same Universe commit and host `2fda6b3b7cc26fe1f2bb27de7c15f6c94d72abf2`. Host diff to HEAD covers only DeveloperTools and the development roadmap. The long-path SCR SHA-256 matches its installed manifest, `FE5FEABD4913429EF77AB1401A425B6FBA35B2BD1CD1A2A092505A67468AC8C6`. This check covers metadata and that executable only. No full payload certification or live process inspection.
- Parsed `reach/ReachAudit02Order.json` and `reach/ReachTimingCatalogue.json` independently. Order has 250 entries from Earth to Hercules A. Timing has 250 destinations and 498 directed legs. This is the accepted inventory.

Paths below are relative to Universe `src/` unless marked host. Line references refer to the above commits.

| Component | Implemented responsibility and evidence |
|---|---|
| Windows host | Host `Application/ReachWebApplication.cs:126-132,356-403,920-935` selects multi-window playback and supplies per-display information. `ReachWebMultiContext` creates separate ReachWebWindow instances. A shared web bundle does not imply shared WebGL allocations. |
| Camera and synchronization | `reach/ReachPanorama.ts:88-162` applies perspective view offsets and sequences BroadcastChannel frames. `main.ts:1808-1822,1889` consumes the latest primary frame and skips unchanged follower sequences. This coordinates poses, without a hardware frame barrier. |
| Local production route | `main.ts:385-404` selects D-H for LOCAL_171. `reach/ReachPilotRoute.ts:90-150` combines the consolidated scientific catalogue, solar ephemeris, leg snapshots and preserved V17 presentation. `reach/ReachExpeditionTiming.ts:183-193` validates 139 preferred endpoints against candidate-04c-25. Candidate naming alone does not indicate dormancy. |
| Rendering | `core/Engine.ts:87-103,214-227` supplies camera, logarithmic depth and preparation. `main.ts:449-471,2174-2246` constructs and updates local sprites, far layers, clouds and stellar detail. Rectilinear view offsets are the relevant path. Developer cylindrical projection is separate. |
| Named scenes | `reach/ReachVoyageDirector.ts:1589-1652,2086-2115` selects saved/active choreography, inbound pose and observation motion. `reach/ReachStage1View.ts:259-284,788-1056` dispatches samples and materials, prepares programs, creates and releases a local scene. Despite the class name, ReachDeveloperEncounterView serves route encounters. |

#### Existing cosmic-web systems

- `core/Universe.ts:106` and `galaxy/galaxies.ts:157-329` build GalaxyIndex. The Milky Way and approximate named catalogue include Local Group galaxies and Virgo members. The generated component occupies 2.5-250 Mpc from the Sun. It seeds 1,100 nodes plus a Virgo node, budgets 42% for clustered members and 40% for filaments, connects two or three neighbours with scattered bowed links and fills a noise-weighted field. Environment biases luminosity and morphology. Virgo's inclusion does not establish observed filament membership. Pairwise neighbour search here is a construction cost.
- `galaxy/FarUniverse.ts` FAR_TIERS, FarTier.buildWeb, buildNoise, place and fade create independent Sun-centred fields. The 5-2,600 Mpc tier targets 260,000 aggregate points using 8,000 nodes, grid neighbour search and filaments. The 1,500-13,800 Mpc tier targets 160,000 noise-selected knots. Both use elliptical sprite parameters. Rejection limits and shell cuts matter. Neither tier contains resolved member lists.
- Camera distance from the Sun controls the blends in `main.ts:2235-2245`. Local sprites fade out at 300-700 Mpc. Cluster aggregates fade in at 120-350 and out at 3,200-6,500 Mpc. Outer knots fade in at 1,500-3,500 Mpc. These are different from object distance and shell bounds. Independent seeds allow repeatable scenery but no conservation of membership or brightness across tiers. Treatment-specific attenuation exists. These layers are real rendering paths, not a measured all-sky density field.

### 3. Existing encounters

For this section filenames are under `reach/`. The scientific records identify what was measured and which proxy is used. Their embedded references establish the implementation's stated provenance. This audit did not re-reduce survey data. Presentation radii below are local scaling parameters. They cannot substitute for observed extent or calibrated navigation distance.

**Common point path, already supported.** ReachDeveloperEncounterView.update subtracts the camera from the centre in pc and divides by presentation radius. create uses a fixed RNG seed, collects position, colour and size/weight/channel triples, then converts to Float32 buffers. The vertex shader projects local rays onto a sky shell with pixel-size limits (`ReachStage1View.ts:720-734,876-893,999-1024`). Thus motion yields genuine parallax even where drawn depth is common. Additive points alone cannot provide general opaque occlusion. Eligibility and phase control opacity. Sample counts below refer to drawing primitives. Revision 2 observation motion follows the authored demonstration for these preferred visits. See `ReachRecipeRevisions.ts`, `ReachExpeditionTiming.ts:110-175` and the named camera recipes.

**Quipu.** `ReachRepresentativeWaypoints.ts:201-220` uses CLASSIX Abell 496 at z=0.0326 and records 428 Mpc end-to-end separately. `ReachV14Stage1.ts:13-15,29,59-63` uses a compressed 24 Mpc unit. `ReachV14Stage1Samples.ts:70-113` builds a nine-node spine and four branches, with 19 distinct authored sites and 18 segments. Each site contributes 41 samples plus a core, each segment 184 samples, hence 4,110 points. No survey IDs bind these knots. The camera tracks across and retreats to reveal branching. `recipes/CameraObservation04C21.ts` adds an overview shift and up to 1.8 degrees of arc. Reuse the staged reveal and varying link widths. Larger networks need indexed nodes and spatial culling.

**Sloan Great Wall.** `ReachDeepStructures.ts:36-48` uses Abell 1773 in SCl 027 at z=0.0765 as a proxy. `ReachV14Stage3.ts:10-12,40,69-73` and `ReachV14Stage3Samples.ts:49-72` present a finite, corrugated sheet in 24 Mpc units. Of 9,200 attempts some fail the edge cut. There are also 56 multi-point galaxy concentrations and 410 exterior tracers. The low view rises to expose breadth and thinness. Reuse the cross-section reveal, taper and sparse exterior. There is no survey sampling mask or measured wall mesh.

**Bootes Void.** `ReachDeepStructures.ts:5-20` records the Kirshner survey-fit centre at z about 0.0517 and a historical 62 Mpc model radius. `ReachV14Stage3.ts:7-9,39,64-68` uses a 24 Mpc presentation unit. `ReachV14Stage3Samples.ts:9-47` attempts 124 galaxy sites on each side, clears the near entry, adds 3,200 rim samples and 16 interior galaxy sites. The camera approaches through the opening and withdraws with the far rim visible. Both this and Sloan use `recipes/CameraObservation04C7.ts` with an 18 s ramp and 2 degree cap. Reuse negative space and depth cues. The opening is camera-composed and cannot be interpreted as a measured void boundary from arbitrary bearings.

**Slug Nebula.** `ReachPilotAstronomy.ts:28-48` uses UM 287 CO redshift 2.2825, a projected 460 kpc emission span and 98 kpc companion separation. `ReachV17Stage4.ts:53-62,134-136` uses 160 kpc units. `ReachV17Layers.ts:22-30` leaves the point builder empty. `ReachV17Stage4Layers.ts:514-611` traces a thread and spur inside a back-face sphere, using the Keck projection, assumed depth, procedural clumps, quasar glare, attenuation and false colour. Up to 110 steps per intersecting fragment with skips and early exit. The camera emerges along the thread toward the lamp, then settles to an overview with a 1.5 degree cap (`recipes/CameraObservation04C22.ts`). Reuse the bounded volume for local emitting gas. Scaling it across the sky or equating luminous gas with all cosmic matter would be costly and misleading.

#### Groups, clusters and related scenes

| System and source | Evidence, presentation and reuse limit |
|---|---|
| Local Group, Virgo, individual galaxies | `../galaxy/galaxies.ts` CATALOG, `ReachGalaxyEncounter.ts:8-51` and `ReachGalaxyMemberCatalogue.ts` distinguish galaxy models, named vantages and member placement. FOV and model radius determine framing, optionally face-on or inclined. Good for individual approaches. A host association does not create a complete group. |
| Stephan's Quintet | `ReachVoyageDirector.ts:299-304`, `ReachEncounterImages.ts:48-56`, `ReachEncounterImageView.ts:12-82` and Universe root `NOTICE.md:113` identify a NASA/ESA/CSA/STScI derivative on one scaled, faded textured plane. The g56 model is at 90 Mpc. The caption separates foreground NGC 7320 from the interacting four. Preserve the observation angle for such imagery. No independent member parallax. Cartwheel and Cosmic Horseshoe share this image architecture. |
| Markarian's Chain | `ReachRepresentativeWaypoints.ts:39-50` uses M86 at 16.9 Mpc. `ReachStage1.ts:67-68,184-193` and `ReachStage1View.ts:132-153` compose seven enlarged, compressed members with 2,750 samples each in a 290 kpc frame. Lateral parallax plus a small 04C17 arc. Useful group staging, illustrative depths. |
| Bullet Cluster | `ReachDeepStructures.ts:63-73`, `ReachV14Stage1.ts:30,54` and its Samples file, bullet(), place two optical peaks, 84 surrounding galaxy sites, inferred mass contours and displaced X-ray gas in a 680 kpc frame. Member redshift proxy 0.296. A moving overview and 04C21 settle separate the components. Reuse multi-band contrast, never interpret drawn contours as a solved mass volume. |
| Abell 3376 and Abell 1367 | `ReachDeepStructures.ts:22-35,50-61`, `ReachV14Stage2.ts:19-24,33-35,75-84` and its Samples file, clusterField, radioRelics and orphan. Cluster redshifts anchor reconstructed opposing radio arcs around a 43-site field and isolated gas with peripheral galaxies respectively. Camera tracks frame the relic pair or pass the cloud in 810 and 47 kpc units. Suitable local phenomena, sparse contextual membership. |
| Cluster lenses | Refsdal in MACS J1149 and Sunburst use the same Stage2 shot and sample files, refsdal and sunburst, at 48 and 113 kpc scales. Dragon Arc at Abell 370 uses `ReachV16Stage2.ts:15-22` and its Samples file, dragon, at 145 kpc. Authored views preserve observed multiplicity or arc alignment with reconstructed points. Arbitrary camera positions would need new lens treatment. |
| Intergalactic gas and close systems | Virgo's projected 120 kpc M86/NGC 4438 bridge uses `ReachV16Stage4.ts:27-32,70` and Samples.virgo. NGC 1275 uses `ReachV14Stage3.ts:38` and its Perseus filament samples at 35 kpc. Both use staged views of local filaments. `ReachV17Stage4.ts:22-42,126-130` and its Layers file frame 3C 75's paired jets and J1531's 19 stellar knots between two galaxies at 40 and 14 kpc scales. Observed projected forms guide assumed depth. These are local effects, not group catalogues. |

### 4. Galaxy representation and LOD

| Representation | Classification | Code and boundary |
|---|---|---|
| Individual resolved galaxy | Already supported | `galaxy/GalaxyModel.ts`, `render/GalaxyCloud.ts:28-80,109-130` sample a seeded analytic density model with additive blobs and selected dust treatments. `main.ts:1716-1746` allocates 40k-160k samples per ordinary cloud, 260k for the Milky Way, at most three live clouds with target priority. Resolved here means a visual reconstruction, not every star. |
| Simplified distant galaxy | Already supported | `render/GalaxySprites.ts:28-80` and `render/shaders/galaxy.vert, galaxy.frag` use the same orientation and spiral parameters, projected ellipticity, magnitude, boost and disc detail. |
| Billboard or sprite | Already supported | One GL point per galaxy, fragment-generated image and hardware point-size cap. Separate fixed photographic planes for selected targets. A plane has no internal change of perspective. |
| Single luminous point | Already supported visually | galaxy.frag:105-106 blends to a Gaussian as apparent radius falls from 5 to 1.5 pixels. It still pays the sprite vertex cost. A dedicated compact point format would be new. |
| Instanced galaxy population | Supported with adaptation | The current Points batch already avoids per-galaxy calls. `render/LandmarkSprites.ts:64-76` demonstrates instanced planes with per-item attributes. A galaxy-specific instanced quad path could support large footprints or edge clipping. No general population of instanced full GalaxyModels was found. |

**Continuity is partial.** galaxy.vert uses smoothstep from 6 to 12 radii, while GalaxyCloud fades out over 8-18. These weights overlap without summing to one. The three-slot budget can leave a nearby sprite dimmed without its own cloud. Far aggregates use the same close suppression without a corresponding far cloud. A point whose centre leaves a view can clip at its boundary despite a large footprint. These are risks inferred from code, not observed defects. `main.ts:2185-2197` also adjusts opacity for specific images and treatments. Preserve those exceptions. A seamless two-way transition requires testing alignment, contrast, total light, residency and seams.

### 5. Population feasibility and cost model

Estimates use decimal MB, one full local-style batch per view and N filled records. GalaxyIndex stores 61 bytes per slot (three vectors, radius, magnitude, axis ratio, two spiral scalars, uint seed and byte type). GalaxySprites adds 24 bytes for float index, type, seed and spiral vector. Other attributes share CPU storage. GPU attributes total 18 floats or 72 bytes. FarTier omits the two source spiral scalars. The table models incremental payload, excluding existing scenery, objects, generation scratch, driver copies, textures, render targets and validation.

| Galaxies | CPU MB/view | GPU MB/view | Three views CPU + GPU MB, separate copies | Vertex submissions across three views/frame | Assessment |
|---:|---:|---:|---:|---:|---|
| 100 | 0.0085 | 0.0072 | 0.0471 | 300 | Already supported in form. Use sprites and a selected close subject. |
| 1,000 | 0.085 | 0.072 | 0.471 | 3,000 | Already supported in form. One local field, test overlap in the core. |
| 10,000 | 0.85 | 0.72 | 4.71 | 30,000 | Supported with adaptation. Useful first regional test, batch by visibility. |
| 100,000 | 8.5 | 7.2 | 47.1 | 300,000 | Comparable to existing local capacity. Additional dense region needs culling, preparation and measured headroom. |
| 1,000,000 | 85 | 72 | 471 | 3,000,000 | Requires new development for a defensible production plan. Treat as indexed population, keep a bounded visible subset. |

- One enabled Points object ordinarily means one draw per view per pass at every row. Local plus two active far batches would mean three per view before clouds, other layers or postprocessing. Geometry has frustum culling disabled. Shader rejection saves fragment work after submission. With K visible cell batches and L material variants the upper estimate is K times L draws per view per pass. Merge adjacent ranges when submission cost dominates.
- GPU work depends on coverage. At 100,000 in-view sprites, 4 by 4 versus 32 by 32 pixel squares imply 1.6 versus 102.4 million candidate fragments per view before clipping/discards. Blending and spiral evaluation can dominate. Instancing reduces submission overhead but adds quad vertices and cannot cure overdraw. A 32-byte compact instance would cost 32 MB per million per copy before indices or staging.
- Full clouds cost 28 bytes per sample per CPU or GPU copy. Even 100 at 40,000 samples each imply 112 MB per copy and about 100 draws per view, outside the slot policy. The local encounter point format is 36 bytes per sample plus temporary JS arrays. Repeating Markarian's 2,750 samples for 10,000 members would require 990 MB per typed copy alone.
- CPU construction includes RNG, noise rejection, neighbour search and attribute packing. `GalaxyIndex.containing` and `main.ts:1720-1731,1948-1953` perform two linear passes roughly every 0.12 s of accumulated updates. At a million local entries this implies about 16.7 million row visits/s/view at ideal cadence for those passes alone. Far batches do not enter these local scans. Use spatial candidates for promotion. Keep offline topology generation separate from playback.
- Program count tracks material variants and contexts, not population size. A shared program can span all rows. Cold link, upload, first draw and compilation of a distinct volume or dust variant remain unknown. `ReachStage1View.ts:785-859,891-899` prepares upcoming materials during cruise under rectilinear, valid-context and KHR_parallel_shader_compile conditions. The one-second eligibility wait is bounded. Sample generation in create can still be synchronous. Treat prepared shaders and ready geometry as separate milestones.

### 6. Coordinates, extreme scales and the Journey Home

**Already supported.** `reach/ReachAstronomicalDistance.ts:77-97` uses present-epoch comoving navigation for redshift records. `reach/ReachCosmology.ts` distinguishes lookback, light-travel, luminosity and angular-diameter measures with H0=70, matter 0.30, lambda 0.70 and radiation omitted. `reach/ReachNavigation.ts:46-52` bounds anchors at 15 Gpc, local offsets at 1 Mpc and presentation at 3 Gpc, with separate cruise bounds. `reach/JourneyState.ts:449-453` also checks phase and legacy exceptions. Numeric capacity is not scientific validation.

`core/Universe.ts:84,347-369` switches system origins using a delta and converts local km to scene pc. Engine holds its render camera at zero. `core/constants.ts:4,18-20` defines near 0.001 km, far 1e13 km and sky radius 1e12 km. Even one parsec exceeds the far plane. Direction projection, local scaling and logarithmic depth make the current view possible. Log depth improves depth distribution only. It cannot extend clipping, restore lost coordinate bits or disambiguate translucent layers projected to one shell.

**Precision limit.** galaxy.vert subtracts uCamPc from absolute Float32 positions. At component magnitudes 250 Mpc, 1 Gpc and 13.8 Gpc, binary32 spacing is 16, 64 and 1,024 pc respectively (2 to the power floor(log2(x)) minus 23 in the exponent). At 13.8 Gpc even binary64 absolute km spacing is about 67 million km. Use double-precision cell origins, subtract the camera before float conversion and keep local offsets separate through descent. GalaxyCloud.uCenterRel and ReachDeveloperEncounterView.relative provide precedents. A general nested regional origin system is new.

| Extreme subject | Feasibility boundary |
|---|---|
| Largest observable scales | Existing distant knots give scale context. The 13,800 Mpc outer cutoff and UNIVERSE_RADIUS_PC constant are renderer conventions. No redshift-dependent survey completeness, physical boundary or validated horizon follows from them. |
| Microwave background | Requires new development. [ESA Planck observations](https://www.esa.int/media/the-cosmic-microwave-background-temperature-and-polarisation-en-229136) describe angular anisotropies of early light. Direction sampling is reusable. A licensed sky map would need frame, mask, units, resolution and colour interpretation. Translating an Earth sky map cannot supply observations from a remote viewpoint. |
| Last scattering | Requires a separately validated early-universe model or sourced distances including radiation. The observed sky samples our past light cone. A spatial reconstruction beyond the measured directions would need explicit qualification. Existing Slug gas shading has no such authority. |
| Particle horizon | A causal limit, distinct from the last-scattering visual limit. See [Ellis and Uzan on cosmological horizons](https://arxiv.org/pdf/1612.01084#page=10). No luminous wall or catalogue shell follows from the definition. The meaning of an encounter remains open. |

No endpoint treatment is selected. A prior high-redshift subject such as J0313 at z=7.642 (`ReachV14Stage3.ts:19-21`) is a local reconstruction, not a cosmological transfer model.

**Journey Home feasibility.** `ReachVoyageDirector.ts:1512-1532,1694,2086-2103` already turns back, advances inbound and handles authored poses. `camera/CameraController.ts` and director.updateDeparture use the current flight clock. The ordered return revisits stops and need not decrease distance monotonically. It supplies temporal continuity, without guaranteeing a continuous hierarchy of scenery.

1. Regional aggregate to member field needs parent IDs, deterministic partitioning and a consistent light budget. Preserve recognizable neighbours while a selected knot expands. Reverse by evaluating the same state from pose, including after a cold restore.
2. Member to resolved galaxy can reuse model basis, pitch, seed and cloud slots. Preserve the centre, screen velocity, projected major axis and brightness through the overlap. Retain a lower-detail fallback until the next level is ready.
3. Milky Way to stellar neighbourhood can reuse index zero, `reach/ReachV16Stage2Samples.ts:46` milkyWay(model), `galaxy/ProcStars.ts:11-31,77-110,136-205` deterministic cell IDs and the real catalogue near the Sun. The exterior encounter samples the model independently. Verify that local arms and the direction of the Sun remain aligned as the overlay fades.
4. Neighbourhood to Solar System to Earth can reuse system-relative km, local bodies and existing ephemeris snapshots. Check the projected Sun and Earth across origin changes. Never derive a planet offset by differencing two rounded cosmic positions.

A future test must check inbound and outbound translation, orientation, angular size, luminance, velocity and restore equivalence. Preserve the current departure alignment marker and saved recipe choice. No new clock, checkpoint fields, route redesign or timing proposal is needed for the isolated experiment.

### 7. Candidate approaches and tradeoffs

| Approach | Scenic value | Constraint and appropriate use |
|---|---|---|
| Observational positions | Real neighbours, separations and sightlines anchor groups and superclusters. | [DESI DR1](https://data.desi.lbl.gov/doc/releases/dr1/) is a candidate source for redshifts and large-scale structure products. Check footprint, quality flags, duplicates, masks, selection functions, peculiar velocities, licence and attribution before adoption. Missing coverage cannot establish a void. |
| Constrained procedural members | Controlled richness, colour, morphology and sparse depth cues with small disk footprint. | Condition on measured envelopes and density statistics. Freeze seeds by stable object or cell ID. Mark invented members as illustrative and avoid filling known underdensities. |
| Density field | Reveals connected ridges, sheets and negative space across regions. | Smoothing can erase real gaps. A 512 cubed one-byte grid alone is about 134 MB. Prefer sparse bricks or offline sampling. Density does not imply visible glowing gas. |
| Filament paths and wall surfaces | Variable widths, junctions and folds create readable changing silhouettes. | Sample around a spine or warped sheet. Avoid visible graph edges and opaque tubes. Bound volumetric work to justified emission. |
| Batched points and instanced quads | Points carry the distant majority. Selected quads support oriented shapes near seams. | Keep projected area under control. Larger quads require careful view offsets, texture filtering and ordering. Compare them only if point clipping or size limits matter. |
| Grid or octree with distance LOD | Cull empty space, promote near members and aggregate unresolved populations. | A grid is simple for the first region. Adaptive trees help deep density contrasts but complicate neighbour transitions, disk layout and stable identity. |
| Hybrid | Measured anchors, reconstructed topology and tagged local detail provide depth without claiming a complete survey. | Requires explicit provenance, consistent transforms, overlap suppression and ownership of duplicate sources. Recommended for investigation. |

For groups, separate near and far silhouettes with visible parallax around one identifiable member. For clusters, vary core concentration and let diffuse outskirts remain legible. At supercluster scale show the relationship between distinct cluster cores. Follow a filament obliquely past a junction. Approach a wall grazing its edge, then expose its thickness. Enter a void with the far side still visible. An interconnected region should preserve the same junction when viewed through adjacent cells. These are test criteria for scenic depth, not new catalogue entries.

### 8. Recommended development architecture

**Supported with adaptation at the renderer, new at the data boundary.** Keep the existing host and voyage director. Prototype a bounded regional layer in Universe. Start with a coarse grid and compact typed batches. Introduce deeper hierarchy only when measured visibility and density warrant it.

- Keep the fixed Earth-referenced scientific record separate from the local rendering transform. Record source, frame, units, distance convention, uncertainty, selection mask, stable identity and whether each property is observed, reconstructed, modeled or illustrative. Preserve observed historical appearance. Do not advance galaxies with travel distance or model cosmological drift. Use a brief existing card field for the motion or scale qualification.
- Derive aggregates from the same children used at close range. Store total linear light, extent, centroid and representative identity. Keep bright named members explicit and deduct their contribution from residual aggregates. Seed procedural members by dataset revision, cell and persistent ordinal, independent of load order, view or travel direction. Assign boundary objects once.
- Use projected footprint and screen error calculated from the common panorama pose. Give promotion and demotion an overlap band with complementary weights. Keep the visual blend deterministic on restore. Use hysteresis for residency, avoid changing visible identity with cache history. Cull per slice with a footprint margin. Prevent double rendering against the generic web during a regional blend.
- Pack small contiguous offline blocks and a coarse resident index. Read sequentially in departure/cruise, avoid many HDD seeks, preallocate buffers and bound upload work per frame. Retain a complete coarse scene if data arrive late. Coordinate visible promotion across displays so a delayed follower cannot expose a seam. Current pose messages alone do not confirm resource readiness. Test a common readiness decision before considering any protocol change.
- Keep shader families few and reuse exact material defines for warmup. Preserve bounded initial readiness, cancellation, context-loss recovery and disposal. Avoid synchronous catalogue parsing, expensive validation and variant creation at arrival. No dependence on online downloads or an SSD.

### 9. Proposed V18 stages

Each stage needs separate authorization. No stage implies a destination quota.

1. Establish a disposable regional test and a matched control. Gate on identity, reversibility and evidence of depth in one view.
2. Compare one versus three virtual panorama slices, forced slow preparation, cold restore and director-driven motion. Gate on consistent selection and bounded fallback without a second clock.
3. Sweep the five investigation scales, separately varying density, screen coverage and live working set. Stop scaling when a measured bottleneck calls for partitioning. Require evidence before adding a tree, worker, instanced shader or denser volume.
4. Evaluate a small rights-cleared scientific sample against the synthetic control. Review selection bias, distance uncertainty, projection and artistic interpretation. Admit a future subject only for distinct visual experience, scientific value and practical cost.
5. Investigate reversible descent through the Milky Way and local coordinates in isolation. Keep cosmological endpoint science as an independent review. Neither depends on altering the current return route.
6. Only after review, consider production integration, focused compatibility checks, ordinary-workload acceptance and owner visual review. Require separate authorization for any native fullscreen session, deployment or change to owner data.

### 10. Risks, dependencies and evidence still needed

- **Performance unknown.** Compare control and candidate on the owner's usual application-heavy HDD desktop. Before launch inventory applications, installed/available RAM, commit/limit, compression, paging, CPU, dedicated/shared GPU memory and utilization. Do not close applications, clear caches, change settings or force reclamation.
- Capture matched pre-launch, startup, steady playback, preparation, arrival, shutdown and recovery samples. Repeat to quantify background drift. Record full host and WebView2 browser, renderer and GPU process tree, private commit, private and shared working sets, physical pages counted once and total system pressure. Determine separately whether the existing 83.7 MB coefficient buffer is shared or repeated. Separate transient read, validation, decode and upload peaks from residency. Do not add logical GPU bytes to system RAM as a physical consumption claim.
- Measure CPU build and selection times, bytes read and seek stalls, garbage collection, GPU time where available, active points, draws, covered pixels, first program use, missed frames, frame interval percentiles and maxima per slice, primary/follower sequence lag and cleanup. Compare full-duration approaches separately from jumps and accelerated diagnostics. No new numerical acceptance threshold is asserted.
- **Scientific and artistic uncertainties.** Which structures have sufficient measured depth, which reconstructions merit explicit scale compression, and can viewers follow the same galaxy without labels? Check sky orientation and redshift distortions before interpreting filaments. Review redistribution separately from private use. Owner visual acceptance and survey suitability remain open.
- **Compatibility risks.** Existing route bounds, recipe pinning, local storage keys, migration and host reset behavior remain untouched. A later shared-contract proposal must trace both writer and reader plus host confirmation and use isolated fixtures. Maintain Settings, embedded preview isolation, offline packaging and native input exit.

### 11. First isolated proof of concept

**Recommendation for review only.** Test one synthetic patch containing a forked filament, a sparse side and a recognizable inclined galaxy. Use 10,000 deterministic members as an investigation size. No new destination, real survey asset or production route edit.

Use a disposable, offline, headless fixture with an isolated profile and no production writes. Compare an unpartitioned sprite reference against coarse cells derived from those same members. Replay a fixed oblique camera path from an unresolved knot into the chosen galaxy and back, with a short lateral baseline. Exercise the Gaussian, resolved sprite and one cloud. Cross a cell boundary and put the selected galaxy across a panorama seam. Replay from a mid-transition cold start and delay one slice's preparation.

Record IDs, positions, projected centre and major axis, integrated linear light, per-cell membership, visible count, readiness, frame cost and allocation peaks. Compare corresponding poses on reversal and restart. Require stable identity, no duplicated members, continuous framing and no visible flash, hole, seam or arrival stall relative to control. Confirm depth from differential motion of foreground and background. A failed transition should diagnose the representation or preparation problem before expanding scale. A successful synthetic run would establish feasibility only.

**Stop at owner/Aster architectural review.** This report is the sole requested change. No implementation, catalogue expansion, rebuild, native launch, test suite, installation, staging, commit or remote operation was performed.
