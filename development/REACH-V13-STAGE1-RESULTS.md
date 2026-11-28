# Reach V13 Stage 1 results

November 28, 2026. Isolated Stage 1 implementation for owner and Aster review.

NGC 247, E0102, SNR 0540, NGC 185 and Fornax 5 are available in the review build. Production remains the accepted 144-stop V12 route. The five Stage 1 additions yield 149 stops and 296 directed legs in the placement fixture. The full V13 target of 164 stops and 326 legs remains a roadmap target.

## Owner review

Run the isolated [Stage 1 jump launcher](../artifacts/v13-stage1/Jump-V13Stage1.ps1) with NGC247, E0102, SNR0540, NGC185 or Fornax5. The optional CruiseSeconds argument defaults to eight seconds. The launcher starts from Earth, visits the selected encounter and returns toward Earth. Escape dismisses the review host. It uses a separate WebView2 profile and app-data root under the Stage 1 artifact.

| Encounter | Review verdict and evidence |
| --- | --- |
| NGC 247 | **Recommend acceptance.** A one-sided stellar underdensity defines the shot as the camera leans across its irregular rim. Sparse stars remain inside. The gap reads at a glance alongside the narrow, continuous Needle Galaxy. The outer disc extends beyond the primary's top edge at the close native pose, with the defining gap in view. [Comparison board](../artifacts/v13-stage1/evidence/galaxy-remnant-comparisons.jpg) |
| E0102 | **Recommend acceptance.** Broken amber optical filaments give way to a broader cyan X-ray inner structure with a faint outer layer. The ring-like X-ray morphology and band transition distinguish it from N49's one-sided shock and Cassiopeia A's more filled field. The upper edge of the larger X-ray shell clips in the closest primary native view. Colors, layer depths and shell spacing are illustrative. [Optical and X-ray comparison](../artifacts/v13-stage1/evidence/galaxy-remnant-comparisons.jpg) |
| SNR 0540 | **Recommend acceptance.** The inner wind nebula and unequal polar features dominate the close view. The V12 Crab Nebula comparison presents the whole remnant. The visible distinction is the wind-powered core and its axis. The upper end of the feature clips in the tight native pose. The inferred geometry is schematic. [Direct Crab comparison](../artifacts/v13-stage1/evidence/galaxy-remnant-comparisons.jpg) |
| NGC 185 | **Recommend acceptance with a contrast check.** The camera resolves several irregular central dust silhouettes against the warm stellar field. The shapes are localized to the core and come from extinction along star sightlines. The strongest silhouettes appear near closest approach and are visible in the native primary capture. [NGC 185 beside M32](../artifacts/v13-stage1/evidence/galaxy-remnant-comparisons.jpg) |
| Fornax 5 | **Conditional.** The host is visibly offset from the cluster in the establishing frame, and the cluster resolves as the camera crosses the scale gap. Compared with G1 and the M60-UCD1 encounter, the host is deliberately much more diffuse. At thumbnail scale the host is easy to miss. Keep the slot conditional on the owner and Aster finding the host-to-cluster transition legible in motion at ordinary room light. [Fornax 5 with G1 and M60-UCD1](../artifacts/v13-stage1/evidence/fornax-comparison.jpg) / [Native host](../artifacts/v13-stage1/evidence/native-fornax5-host-primary.jpg) / [Native cluster](../artifacts/v13-stage1/evidence/native-fornax5-cluster-primary.jpg) |

[Outbound and return observation captures](../artifacts/v13-stage1/evidence/outbound-and-return.jpg) / [Approach and departure captures](../artifacts/v13-stage1/evidence/approach-and-departure.jpg)

## Registry correction and placement

Appendix A's order and identity columns were already correct. Its position cells copied the historical numeric jump token. I independently compiled REACH_PRODUCTION_ROUTE.stops and REACH_DESTINATION_JUMP_STOPS, matched both arrays to the accepted V12 evidence, then corrected 68 position cells and the description of the evidence registry's index field. The table now runs from Earth at position 0 to M87* at position 143. The V12 ordered-ID SHA-256 is 19f3144586285edb5b5b13d81a5add7707dfc22ad14f78a8a70346e488691e20. The issue was documentation-only. [Corrected inventory](REACH-V13-DESTINATION-AUDIT.md#appendix-a-complete-v12-outbound-registry)

| Destination | J2000 RA, Dec in degrees | Adopted distance | Outbound neighbors | Approximate in/out leg lengths | Hold |
| --- | --- | --- | --- | --- | ---: |
| SNR 0540 | 85.04668, -69.33172 | 50 kpc | WOH G64 / Large Magellanic Cloud | 13.35 / 4.30 kly | 30 s |
| E0102 | 16.01039, -72.03131 | 61 kpc | Small Magellanic Cloud / NGC 346 | 4.05 / 4.87 kly | 34 s |
| Fornax 5 | 40.58825, -34.10191 | 147 kpc | NGC 602 / NGC 6822 | 355.85 / 1,725.09 kly | 36 s |
| NGC 185 | 9.74154, +48.33738 | 620 kpc | M32 / Andromeda | 542.50 / 592.64 kly | 32 s |
| NGC 247 | 11.78564, -20.76040 | 3.40 Mpc | NGC 253 / NGC 404 | 946.99 / 10,489.84 kly | 30 s |

The leg lengths come from the staged odometer and accepted neighbor coordinates. They are path estimates between targets under the existing model. All 20 directed legs incident on one of the new stops classified as interstellar, with the existing 240-900 second production travel range and a 570 second midpoint. Native review jumps used an eight-second cruise. Stage 1 appearance and checkpoint replay use the authored holds, with a review-only departure. The coordinate radii in code are framing scales. [Route, coordinates and timing fixture](../artifacts/v13-stage1/evidence/checkpoints.json)

## Info-card correction

The owner reported that the card expanded and shrank during observation. The placement path recomputed available width and height from the moving landmark's projected position and apparent radius each frame. The UI used those values for line wrapping and transform scale. V13 Stage 1 now reserves a viewport-bounded card area at the left edge for the entire authored shot, while retaining the regular opacity fade. This is local to the isolated Stage 1 encounters. At 2560 x 1440, all 30 sampled browser observations across five encounters and both directions measured 340 px wide. Position, width, height and scale had zero variation within each encounter and direction. [Layout checks](../artifacts/v13-stage1/evidence/info-card-layout.json)

## Validation

- The compact preview completed 12 directed legs through the five encounters and M87*. It reconstructed and advanced 90 saved cruise, observation and departure samples in both directions. V12's production parser rejected these preview checkpoints.
- The placement preview completed all 296 legs, retained all 144 V12 stops in their original order and turned at M87*. Every V12 numeric jump token resolved to its accepted destination. All five new developer tokens passed cruise, observation and departure. Invalid and cross-stage tokens were rejected. The existing Destination Jump regression also passed all 144 production indices, 15 V12 direct and return queues, and retained earlier direct trips.
- The V12 production fixture passed its 286 legs, 1,142 checkpoint reconstructions and 24 Fireworks cases against the isolated implementation. The card, journey and interstellar regressions passed. The final web typecheck, offline build and native Release build passed. The inherited Vite chunk-size, WindowsBase and WinForms DPI warnings remain.
- The single-display browser produced 57 captures at 2560 x 1440, including both directions and seven V12 comparison controls. The probe reported live WebGL, no external resources and empty journey storage. [Browser observations](../artifacts/v13-stage1/evidence/browser-captures.json)
- Native review was isolated to the review host and its workspace profiles. The installed V12 payload matched all 100 entries from the accepted manifest. Both rollback copies matched their 100 manifest entries and retained all 101 files including the manifest itself. The checkpoint archive, Windows selection and hashed live settings and journey-store files matched before and after final testing. [Integrity checks](../artifacts/v13-stage1/evidence/owner-integrity-after.json)

## Native three-monitor cadence and residency

The final build ran five separate isolated native WebView2 visits on the physical 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays, using one shared panorama session and primary per launch. The timing fixture used non-activating fullscreen-sized windows and disabled background throttling, as in the V12 sustained comparison. A stock-input run before the card fix also reached observation and exercised mouse dismissal. The final evidence measures short native visits on one adapter. It does not establish an overnight soak or exclusive foreground performance. [V12 baseline](REACH-V12-INTEGRATION-RESULTS.md#sustained-native-three-display-validation)

| Encounter | FPS range across views | Worst p95 / p99 / max interval | Worst cold entry | Points / GPU attribute bytes per view | Aggregate private MiB active / released | Whole-adapter GPU MiB before / active / released |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [NGC 247](../artifacts/v13-stage1/evidence/native-ngc247.json) | 29.97-29.97 | 33.4 / 38.9 / 66.7 ms | 66.7 ms | 19,235 / 692,460 | 3,064 / 2,976 | 1,593 / 3,363 / 3,370 |
| [E0102](../artifacts/v13-stage1/evidence/native-e0102.json) | 29.97-29.97 | 33.4 / 38.9 / 72.3 ms | 72.3 ms | 19,450 / 700,200 | 3,312 / 3,214 | 1,785 / 3,609 / 3,629 |
| [SNR 0540](../artifacts/v13-stage1/evidence/native-snr0540.json) | 29.91-30.00 | 33.4 / 38.9 / 72.3 ms | 66.6 ms | 14,901 / 536,436 | 3,464 / 3,311 | 1,773 / 3,600 / 3,607 |
| [NGC 185](../artifacts/v13-stage1/evidence/native-ngc185.json) | 29.94-29.97 | 33.4 / 33.6 / 66.7 ms | 66.7 ms | 19,100 / 687,600 | 3,120 / 3,045 | 1,784 / 3,596 / 3,602 |
| [Fornax 5](../artifacts/v13-stage1/evidence/native-fornax5.json) | 30.00-30.00 | 33.4 / 33.5 / 61.1 ms | 61.1 ms | 14,501 / 522,036 | 3,127 / 3,097 | 1,816 / 3,640 / 3,647 |

Across the fifteen windows, mean rendered cadence ranged from 29.91 to 30.00 FPS. The largest cold-entry interval was 72.3 ms and the longest measured interval was 72.3 ms. Cold entry includes the interval leading to the first frame with the layer and the next interval. The counters include screenshot collection. Per-view attribute bytes are the three Float32 arrays uploaded by the encounter and exclude driver overhead. All fifteen encounter layers detached and disposed their geometry and material, and the scoped byte count returned to zero. Process memory counts the host and its WebView2 descendants. Whole-adapter readings also include other desktop processes and driver pools.

The information card remained on the primary and held its measured bounds at the sampled observation beats. The isolated profiles had empty journey storage, and all WebGL contexts remained live. [Three-display representative captures](../artifacts/v13-stage1/evidence/native-panorama-review.jpg)

## Source scope and attribution

All implementation changes are confined to the local [V13 Stage 1 artifact](../artifacts/v13-stage1). The Universe base is c6ed8ec109fb36a7f59f2de7be9c92e6460f9501 and the host base is 5ccf149937bdde600a3a8f750f6d4224727c1882. The isolated host restricts entry to the five Stage 1 jump tokens, redirects its state paths and supports non-activating capture windows at the physical fullscreen bounds. The original V12 source repositories and installed V12 payload were outside these edits.

- [ReachV13Stage1.ts](../artifacts/v13-stage1/Universe/src/reach/ReachV13Stage1.ts) owns the landmark definitions, proposed insertion anchors, captions, holds and camera keyframes. [ReachV13Stage1Samples.ts](../artifacts/v13-stage1/Universe/src/reach/ReachV13Stage1Samples.ts) authors each original point field.
- [ReachVoyageDirector.ts](../artifacts/v13-stage1/Universe/src/reach/ReachVoyageDirector.ts), [JourneyState.ts](../artifacts/v13-stage1/Universe/src/reach/JourneyState.ts) and [ReachStage1.ts](../artifacts/v13-stage1/Universe/src/reach/ReachStage1.ts) wire isolated routing, checkpoint bounds, cards and poses. [ReachStage1View.ts](../artifacts/v13-stage1/Universe/src/reach/ReachStage1View.ts) adds the band weights, local absorption and cluster detail handoff to the existing point path. [ReachInfoCard.ts](../artifacts/v13-stage1/Universe/src/reach/ReachInfoCard.ts) and [main.ts](../artifacts/v13-stage1/Universe/src/main.ts) apply the fixed Stage 1 card area.
- [Program.cs](../artifacts/v13-stage1/Screensaver/Program.cs), [ReachWebApplication.cs](../artifacts/v13-stage1/Screensaver/Application/ReachWebApplication.cs), [JourneyStateStore.cs](../artifacts/v13-stage1/Screensaver/Persistence/JourneyStateStore.cs) and [ReachVisualConfiguration.cs](../artifacts/v13-stage1/Screensaver/VisualAssets/ReachVisualConfiguration.cs) supply isolation in the host copy. The 50 packaged models, data, textures, imagery and Basis resources in the compared folders matched V12 by SHA-256. [Source and asset receipt](../artifacts/v13-stage1/evidence/asset-and-source-scope.json)
- Research and archive images informed original procedural geometry. The bundle uses existing MIT and dependency terms. The review host includes the retained documentation attribution and notices. [Attribution](../artifacts/v13-stage1/host/ATTRIBUTION.md) / [MIT boundary](REACH-UPSTREAM-MIT-CUTOFF-01.md)
- NGC 247 shape, distance and anchor use the ESO view, stellar population study and SIMBAD position. [ESO](https://www.eso.org/public/news/eso1107/) / [Underdensity study](https://doi.org/10.1093/mnras/stu1327) / [Catalogue position](https://simbad.cds.unistra.fr/simbad/sim-id?Ident=NGC+247)
- E0102 uses the published optical expansion centre and the SMC distance. The optical knots and X-ray rings are based on different observed gas structures. [Expansion centre](https://arxiv.org/abs/2101.05288) / [X-ray study](https://arxiv.org/abs/astro-ph/0003355) / [Optical image](https://esahubble.org/images/heic2102a/)
- SNR 0540 is anchored on J0540-6919 and uses a schematic inner wind nebula. [Pulsar catalogue position](https://fermi.gsfc.nasa.gov/ssc/data/access/lat/3rd_PSR_catalog/3PC_HTML/J0540-6919.html) / [Multiwavelength study](https://doi.org/10.1088/0004-637x/780/1/50)
- NGC 185 is anchored on the catalogue optical centre. Local extinction follows the observed central dust distribution qualitatively. [Catalogue position](https://simbad.cds.unistra.fr/simbad/sim-basic?Ident=NGC+185) / [Hubble field and description](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-18/)
- Fornax 5 uses its Hubble field centre and the Fornax dwarf distance. The host-to-cluster depth and intensity are authored for the staged zoom. [Hubble position and host](https://esahubble.org/images/heic1425f/) / [Fornax 5 variable stars and distance](https://doi.org/10.1088/0004-637x/701/2/1323)

The [development roadmap](REACH-DEVELOPMENT-ROADMAP.md) records the future game foundation and separately designed hierarchical work. Stage 1 ends at review with Fornax 5 conditional. Production promotion, Stage 2, deployment, installation and Git writes remain outside this authorization.

**Stop for owner and Aster review.**
