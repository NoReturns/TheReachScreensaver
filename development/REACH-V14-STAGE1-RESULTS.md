# Reach V14 Stage 1 results

November 29, 2026. Isolated development build for owner and Aster review.

Bullet Cluster, Quipu, Hanny's Voorwerp and VFTS 352 are available in the Stage 1 review build. The compact route visits the four scenes in both directions, with M87* as its test turnaround. The placement fixture has 168 destinations and 334 directed legs. It retains all 164 V13 identities in order and every numeric jump mapping, including M87* at 118. Sunburst Arc remains the provisional production turnaround preference. [Accepted audit](REACH-V14-DESTINATION-AUDIT.md) / [Stage 1 jump launcher](../artifacts/v14-stage1/Jump-V14Stage1.ps1)

For an individual review, pass `Bullet`, `Quipu`, `HannysVoorwerp` or `VFTS352` to the launcher. It uses an eight-second approach by default, the authored observation hold and a two-second review departure. Escape dismisses the review host. The launcher uses a dedicated WebView2 profile and the host uses a workspace-local settings and journey root and a separate fullscreen mutex.

## Encounter treatments

| Encounter | What to review | Hold |
| --- | --- | ---: |
| **Bullet Cluster** | Warm galaxy concentrations establish the field. The rose bow shock and wake appear before the cyan lensing mass contours, so the gas displacement reads in the same frame. The contours show inferred projected mass. Palette, thickness and individual galaxies are illustrative. | 45 s |
| **Quipu** | Follow the spine past a series of warm cluster knots, then pull back as its branches emerge. The shot uses an original compressed schematic, with illustrative cluster positions and linking populations. Confirm that the links remain readable at ordinary room brightness. | 47 s |
| **Hanny's Voorwerp** | The inclined host IC 2497 establishes a bright stellar core and dust lane. The camera exposes a detached green oxygen-emission cloud with a dark cavity and warm knots. The band reveal compresses the presentation. The cloud depth is schematic. | 43 s |
| **VFTS 352** | Two hot blue stars share an opaque surface. The side view shows the contact waist and the later view carries one lobe partly across the other. The scene advances a portion of the orbit at a compressed rate. Color and surface texture are illustrative. | 42 s |

## Provisional route placement

| Encounter | Adopted ICRS position and distance | Outbound neighbors in fixture | Modeled in / out leg |
| --- | --- | --- | ---: |
| VFTS 352 | 84.618567, -69.188647 deg, 50 kpc | Tarantula / SN 1987A | 2.61 / 2.12 kly |
| Bullet Cluster | 104.612083, -55.9725 deg, 1,040 Mpc | Cosmic Horseshoe / Tadpole | 6.05 / 3.78 Gly |
| Quipu | 73.55, -9.05 deg, 181 Mpc, representative survey viewpoint | Tadpole / Hoag | 0.93 / 1.16 Gly |
| Hanny's Voorwerp | 145.265625, +34.729197 deg, 199 Mpc | Hoag / NGC 4532 | 0.75 / 0.62 Gly |

These are anchor-to-anchor distances in the existing odometer model. The wide Quipu observation uses a compressed local framing scale of 24 Mpc. All 16 directed legs adjacent to the four new stops use the existing 240-900 s cruise band with a 570 s midpoint. Bullet's position after the Horseshoe is useful for testing a large deep-route leg. Exact placement and total voyage duration remain final-integration decisions. [Placement fixture and replay](../artifacts/v14-stage1/evidence/checkpoints.json)

## Playback and reconstruction

- The compact review route completed all 10 directed legs. The fixture parsed, restored and advanced **72** cruise, observation and departure checkpoints in both directions. Restored poses, phase clocks and odometer state matched the continuing run. The production V13 parser rejected the isolated review states.
- The placement fixture completed all **334** directed legs. Its complete V13 subsequence, 164 numeric token resolutions and accepted ordered-ID hash matched the production evidence. All four isolated queue tokens exercised cruise, observation and departure. Invalid and cross-stage selections were rejected. [Stage 1 replay](../artifacts/v14-stage1/evidence/reconstruction.log)
- **16** scripted arrival boundaries passed across both directions and review and 570-second midpoint cruise clocks. The largest one-frame target shift at 2560 x 1440 was **0.083 px**, orientation change **0.006 degrees** and scale change **0.14%**. The point layer stayed resident through the handoff. A development pass found a 2.23-degree snap when the flight aimed at the landmark center. Live and restored V14 flights now use the authored observation aim. Bullet and Quipu use wider preview-only local checkpoint bounds for their departure envelopes. [Arrival samples](../artifacts/v14-stage1/evidence/arrival-continuity.json)
- The V13 production replay retained **164 destinations, 326 legs, 1,518 reconstructions including 830 spatial samples**, and its 50 h 42 min 31 s midpoint. It ran against the isolated candidate source. [V13 production replay](../artifacts/v14-stage1/evidence/v13-regression.log)

## Captures and presentation

| Encounter | Physical primary-display sequence | Review notes |
| --- | --- | --- |
| Bullet Cluster | [Galaxies, gas and mass contours](../artifacts/v14-stage1/evidence/bullet-review.jpg) | Both mass concentrations and the upstream bow fit at the sampled peak. The right-hand contour lies near the edge. |
| Quipu | [Spine and wider branch view](../artifacts/v14-stage1/evidence/quipu-review.jpg) | The wider view separates the main branches. A far upper tip remains close to the frame edge in the 1440p primary slice. |
| Hanny's Voorwerp | [Host and oxygen reveal](../artifacts/v14-stage1/evidence/hannysvoorwerp-review.jpg) | The two subjects separate clearly. Some of the inclined host's outer disc leaves the primary frame during the close green-cloud beat. |
| VFTS 352 | [Contact waist and partial eclipse](../artifacts/v14-stage1/evidence/vfts352-review.jpg) | The contact seam and occultation read at different phases. The LMC star field is prominent, and the reported temperatures only guide the illustrative color. |

[Single-display review board](../artifacts/v14-stage1/evidence/single-display-review.jpg) / [Physical panorama board](../artifacts/v14-stage1/evidence/native-panorama-review.jpg)

The browser fixture captured 44 frames at 2560 x 1440, including cruise, observation and departure in both directions, and four retained comparison scenes. The Stage 1 card kept the same bounds within each encounter and direction. Browser playback used a temporary profile with external requests blocked. Native captures used faster review cruises and the full authored holds. Their diagnostic queue label is part of the review harness. [Browser observations](../artifacts/v14-stage1/evidence/browser-captures.json) / [Card layout](../artifacts/v14-stage1/evidence/info-card-layout.json)

## Physical three-monitor performance

The isolated native WebView2 host ran one full visit per encounter at 3840 x 2160, 2560 x 1440 and 1920 x 1080. Each visit used physical fullscreen bounds, non-activating review windows and disabled background throttling. The reported Quipu and VFTS 352 visits include their final framing adjustments.

| Encounter | Mean FPS across displays | Worst p95 / p99 | Largest interval at entry | Scoped points per view |
| --- | ---: | ---: | ---: | ---: |
| [Bullet Cluster](../artifacts/v14-stage1/evidence/native-bullet.json) | 29.94 | 33.4 / 33.5 ms | 139.0 ms | 15,531 |
| [Quipu](../artifacts/v14-stage1/evidence/native-quipu.json) | 29.91-29.93 | 33.4 / 33.5 ms | 144.4 ms | 4,110 |
| [Hanny's Voorwerp](../artifacts/v14-stage1/evidence/native-hannysvoorwerp.json) | 29.94 | 33.4 / 38.9 ms | 139.1 ms | 14,931 |
| [VFTS 352](../artifacts/v14-stage1/evidence/native-vfts352.json) | 29.89-29.93 | 33.5 / 39.0 ms | 161.1 ms | 4,700 plus one mesh |

The three views shared a panorama session per visit and matched within one frame at the sampled beats. All encounter point geometries and materials detached and disposed. The VFTS 352 opaque mesh also disposed on all three displays. The sampled WebGL contexts stayed live, the review journey stores were empty, and the native capture samples recorded zero external resource URLs. The largest entry intervals exceeded the accepted sustained V13 run's worst comparable 101.2 ms entry interval, though the run designs differ. These short cold visits support the 30 FPS cadence target on this setup and show a visible entry hitch. Sustained V14 voyage performance remains unmeasured. [V13 performance baseline](REACH-V13-INTEGRATION-RESULTS.md#sustained-native-three-monitor-voyage)

TypeScript, the isolated offline web bundle and the native Release review build passed. The inherited web chunk advisory, WindowsBase reference warning and WinForms DPI warning remain. [TypeScript](../artifacts/v14-stage1/evidence/typecheck.log) / [Web build](../artifacts/v14-stage1/evidence/web-build.log) / [Native build](../artifacts/v14-stage1/evidence/native-build.log)

## Installed V13 preservation

The installed V13 package matched all 100 manifest entries. Windows selection and the live settings and journey fingerprints matched the pre-run record. The V12 checkpoint archive retained its hash, and both rollback trees matched all 101 files in the saved recovery manifest. Production installation, reset, commit, push and Stage 2 were outside this run. [Before fingerprints](../artifacts/v14-stage1/evidence/owner-integrity-before.json) / [After fingerprints](../artifacts/v14-stage1/evidence/owner-integrity-after.json)

## Source and attribution

- The isolated Universe source starts at `69fe1b7d5613189262f88873b60cd3bc770acb59`. The native harness derives from the isolated V13 Stage 1 capture host. Its local Release build uses the established screensaver player and a separate argument whitelist, local state root and mutex. [Isolated source and tools](../artifacts/v14-stage1/)
- [ReachV14Stage1.ts](../artifacts/v14-stage1/Universe/src/reach/ReachV14Stage1.ts) defines the four anchors, cards, holds and poses. [ReachV14Stage1Samples.ts](../artifacts/v14-stage1/Universe/src/reach/ReachV14Stage1Samples.ts) authors the seeded point layers. [ReachV14ContactSurface.ts](../artifacts/v14-stage1/Universe/src/reach/ReachV14ContactSurface.ts) solves an equal-mass Roche potential for the binary's surface and reuses the local binary depth projection.
- [ReachVoyageDirector.ts](../artifacts/v14-stage1/Universe/src/reach/ReachVoyageDirector.ts), [JourneyState.ts](../artifacts/v14-stage1/Universe/src/reach/JourneyState.ts), [ReachStage1.ts](../artifacts/v14-stage1/Universe/src/reach/ReachStage1.ts), [ReachStage1View.ts](../artifacts/v14-stage1/Universe/src/reach/ReachStage1View.ts) and [main.ts](../artifacts/v14-stage1/Universe/src/main.ts) connect the scoped routes, restore logic, camera, existing point renderer, card framing and shared panorama phase.
- Bullet Cluster morphology follows the relative placement of optical galaxies, bow shock and lensing peaks. The anchor uses the SIMBAD X-ray position. Credit NASA/CXC and the Chandra observing team, NASA/ESA/CSA/STScI and the Webb team, and Clowe and collaborators. [Position](https://simbad.harvard.edu/simbad/sim-id?Ident=Bullet+cluster) / [Chandra composite](https://www.chandra.harvard.edu/photo/2006/1e0657/index.html) / [Lensing study](https://arxiv.org/abs/astro-ph/0608407) / [Webb observations](https://science.nasa.gov/missions/webb/nasa-webb-pierces-bullet-cluster-refines-its-mass/)
- Quipu follows the chain-and-branch topology in Boehringer and collaborators' CLASSIX-based study. The route uses the midpoint of the reported sky bounding ranges and a rounded distance near the mean redshift. The schematic uses authored tracers. [Scientific study, Table 1 and topology](https://arxiv.org/html/2501.19236v1)
- Hanny's Voorwerp uses the Hubble field center and optical morphology and the study's oxygen-line and faded-nucleus interpretation. Credit NASA, ESA, W. Keel and the Hubble and Galaxy Zoo study teams. [Hubble field and credits](https://esahubble.org/images/heic1102a/) / [Ionization analysis](https://doi.org/10.1088/0004-6256/144/2/66)
- VFTS 352 uses SIMBAD/Gaia astrometry and the VLT/FLAMES Tarantula Survey fit. The potential, 17.55-solar-radius separation, near-equal mass ratio and 55.6-degree reference inclination inform the original contact mesh. The path varies the displayed inclination modestly and the shader approximates limb brightness. Credit Almeida and collaborators, the VLT/FLAMES survey team and ESO. [Astrometry](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=VFTS+352&protocol=html) / [Fit and light curves](https://arxiv.org/html/1509.08940v1) / [ESO visual reference](https://www.eso.org/public/news/eso1540/)

The new geometry and shaders are original. Observational imagery, survey tables, illustrations and post-MIT upstream material were outside the asset set. The public assets matched the V13 source copy by SHA-256. Reference attribution is documented here and existing bundled notices are retained. [Review package attribution](../artifacts/v14-stage1/host/ATTRIBUTION.md) / [Source and asset comparison](../artifacts/v14-stage1/evidence/source-scope.json)

**Stop for owner and Aster review.**
