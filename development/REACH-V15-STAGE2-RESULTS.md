# Reach V15 Stage 2 results

December 2, 2026. ASTER-REACH-V15-STAGE2-01. Isolated development and visual review.

## Baseline and scope

Universe matched the accepted V14 commit `91c5d372ff7cc8b1cc002eec8719535f5613d3d1` with a clean worktree. Screensaver matched `1bbf406e5aa179b9d3482df4a9394aeca70f494a` with the pre-existing untracked V15 audit and review documents. The five Stage 2 encounters run in [a separate review build](../artifacts/v15-stage2/) with the accepted Stage 1 Batch 2 native workflow. Each encounter uses its own Earth-to-encounter-to-Moon queue, checkpoint key, and disposable WebView2 profile. The host uses a batch-local state root and mutex.

[Native review launcher](../artifacts/v15-stage2/Jump-Stage2.ps1)

## Encounters

| Encounter | Approach and observation | Observational references |
| --- | --- | --- |
| Arp 194 | Three stellar bodies establish the system. The view lowers along a chain of bright, separately resolved knots and diffuse ionized gas, then widens toward the southern galaxy. | [Zasov et al. tidal bridge study](https://arxiv.org/abs/1607.08761), [NASA Hubble multi-band view](https://science.nasa.gov/asset/hubble/interacting-galaxies-group-arp-194/) |
| JO206 | A tilted disc leads into a long, one-sided wake. The camera advances from the disc toward the fanned tendrils, where changes in curvature, length, and branching distinguish individual strands. | [GASP H I and H-alpha study](https://arxiv.org/abs/1906.03686), [ESA Hubble view](https://esahubble.org/images/potw2323a/) |
| IC 3418 | The small host gives way to spaced blue-white clusters and short wakes. The camera follows successive fireball heads down the stellar chain. | [Kenney et al. fireball study](https://arxiv.org/abs/1311.5501), [VIVA atlas](https://www.astro.yale.edu/viva/papers/viva_atlas.pdf) |
| NGC 4485 / 4490 | The larger inclined disc and compact companion frame a broad, patchy lane. The view crosses clusters in the lane before lifting toward the smaller galaxy. | [ESA/Webb bridge observations](https://esawebb.org/images/potm2511a/) |
| Mice Galaxies | The close pair leads to two separate tails, one narrow and nearly straight in projection and one fainter and curved. The camera moves between the cores, then lifts to show both tails. | [NASA Hubble view](https://science.nasa.gov/asset/hubble/the-mice-ngc-4676-colliding-galaxies-with-tails-of-stars-and-gas/), [Barnes interaction models](https://home.ifa.hawaii.edu/users/barnes/research/interaction_models/mice/) |

The radii, depths, and brightness are authored for legibility. Arp 194's bridge represents optical starlight and ionized hydrogen emission. JO206 emphasizes long gas filaments, while IC 3418 emphasizes young stellar clusters and their individual wakes. The Mice use a narrow straight/curved tail pair and a core-to-tail reveal. Reach's existing Antennae treatment has a bright star-forming overlap and broad curved streams. Artwork uses the existing seeded point renderer and V14 authored camera curves. The 22-second cruise is a review setting. The full authored holds are 39, 41, 36, 38, and 40 seconds in the order above.

## Deferred cold-entry profiling

The six accepted Stage 1 encounters showed approximately 178-195 ms cold-entry intervals. The owner reported that the hitch persisted after temporarily disabling automatic screensaver activation. Stage 2 uses the same cold and repeat measurement procedure and records installed-process samples at each visit. [ORC-1 timings](REACH-V15-STAGE1-RESTART-RESULTS.md#native-performance) and [Stage 1 batch timings](REACH-V15-STAGE1-BATCH2-RESULTS.md#native-performance-and-installed-screensaver-overlap).

After all 22 V15 encounters are complete, profile first-use shader compilation, geometry generation, GPU buffer allocation and upload, WebView2 scheduling, and encounter preparation timing before production integration. Stage 2 contains no cold-entry changes, prewarming, or resident rendering behavior.

## Changed files

| Area | Files in the isolated review root |
| --- | --- |
| Scene definitions and samples | [ReachV15Stage2.ts](../artifacts/v15-stage2/Universe/src/reach/ReachV15Stage2.ts) and [ReachV15Stage2Samples.ts](../artifacts/v15-stage2/Universe/src/reach/ReachV15Stage2Samples.ts) |
| Web queue, rendering, and checkpoint wiring | `Universe/src/main.ts`, `Universe/src/reach/JourneyState.ts`, `ReachStage1.ts`, `ReachStage1View.ts`, `ReachVoyageDirector.ts` |
| Native argument and state isolation | `Screensaver/Program.cs`, `Application/ReachWebApplication.cs`, `Persistence/JourneyReset.cs`, `Persistence/JourneyStateStore.cs`, `VisualAssets/ReachVisualConfiguration.cs` |
| Review and validation | `Jump-Stage2.ps1`, `tools/build-review.mjs`, `capture-native.mjs`, `test-stage2.mjs`, `review_board.py`, `check-owner-integrity.ps1`, and `check-stage1-integrity.py`. Other tools reuse the Stage 1 Batch 2 harness. |


## Native captures

The isolated native host captured 75 stills across the 3840 x 2160 left, 2560 x 1440 primary, and 1920 x 1080 right displays. Each set contains early approach, late approach, observation, a later observation detail, and departure. The maximum sampled panorama sequence skew was 1 frame. [Observation overview](../artifacts/v15-stage2/evidence/native-observations.jpg) and [original screenshot index](../artifacts/v15-stage2/evidence/native-capture-index.json).

| Encounter | Early approach | Late approach | Observation | Detail | Departure | Three-display board |
| --- | --- | --- | --- | --- | --- | --- |
| Arp 194 | [Primary](../artifacts/v15-stage2/evidence/arp194-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/arp194-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/arp194-observation-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/arp194-detail-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/arp194-departure-primary.jpg) | [Panorama](../artifacts/v15-stage2/evidence/arp194-panorama.jpg) |
| JO206 | [Primary](../artifacts/v15-stage2/evidence/jo206-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/jo206-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/jo206-observation-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/jo206-detail-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/jo206-departure-primary.jpg) | [Panorama](../artifacts/v15-stage2/evidence/jo206-panorama.jpg) |
| IC 3418 | [Primary](../artifacts/v15-stage2/evidence/ic3418-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ic3418-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ic3418-observation-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ic3418-detail-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ic3418-departure-primary.jpg) | [Panorama](../artifacts/v15-stage2/evidence/ic3418-panorama.jpg) |
| NGC 4485 / 4490 | [Primary](../artifacts/v15-stage2/evidence/ngc4490-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4490-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4490-observation-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4490-detail-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4490-departure-primary.jpg) | [Panorama](../artifacts/v15-stage2/evidence/ngc4490-panorama.jpg) |
| Mice Galaxies | [Primary](../artifacts/v15-stage2/evidence/ngc4676-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4676-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4676-observation-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4676-detail-primary.jpg) | [Primary](../artifacts/v15-stage2/evidence/ngc4676-departure-primary.jpg) | [Panorama](../artifacts/v15-stage2/evidence/ngc4676-panorama.jpg) |


## Checkpoint, build, and V14 regressions

- TypeScript, the offline web build, and the isolated native Release build passed. Build logs include the inherited chunk-size, WindowsBase, and DPI advisories. [Typecheck](../artifacts/v15-stage2/evidence/typecheck.log), [web build](../artifacts/v15-stage2/evidence/web-build.log) and [native build](../artifacts/v15-stage2/evidence/native-build.log).
- The 75 deterministic Stage 2 reconstructions matched camera, voyage state, and the next update across cruise, observation, and departure. The production parser rejected the isolated checkpoints. [Stage 2 reconstruction](../artifacts/v15-stage2/evidence/batch-reconstruction.json).
- The full V14 cycle replay matched the accepted ordered route hash and completed 368 legs, 1,767 reconstructions, and 1,076 spatial reconstructions. All 185 numeric jump tokens matched the accepted V14 registry. Hercules A remained the permanent turnaround at token 176. [Production cycle](../artifacts/v15-stage2/evidence/production-cycle.log) and [jump identity assertions](../artifacts/v15-stage2/evidence/stage2-reconstruction.log).
- The 82 V14 arrival checks, 80 retained V13 arrival checks, existing developer queue tests, and the stock V14 checkpoint, display, and temporary reset fixtures passed. [V14 arrival checks](../artifacts/v15-stage2/evidence/v14-arrivals.log), [V13 continuity](../artifacts/v15-stage2/evidence/v13-continuity.log), [developer queues](../artifacts/v15-stage2/evidence/v14-dev-path.log), [checkpoint validator](../artifacts/v15-stage2/evidence/v14-stock-journey-checkpoint.log), [display contracts](../artifacts/v15-stage2/evidence/v14-stock-web-display.log) and [temporary reset fixture](../artifacts/v15-stage2/evidence/v14-stock-journey-reset.stderr.log).

- All 15 native WebView2 reloads matched the saved camera pose, phase, and odometer. Each destination exercised one saved cruise, one observation, and one departure. [Arp 194](../artifacts/v15-stage2/evidence/arp194-native-resume.json), [JO206](../artifacts/v15-stage2/evidence/jo206-native-resume.json), [IC 3418](../artifacts/v15-stage2/evidence/ic3418-native-resume.json), [Cocoon](../artifacts/v15-stage2/evidence/ngc4490-native-resume.json) and [Mice](../artifacts/v15-stage2/evidence/ngc4676-native-resume.json).
- The supplemental offline browser suite restored 41 V14 observation checkpoints and exercised four startup or recovery cases against the new bundle. [Offline evidence](../artifacts/v15-stage2/evidence/single-display.json).
- All 849 checked source, host and bundle, tooling, report, and evidence files in the two accepted Stage 1 batches matched their before and after SHA-256 inventories. [Stage 1 integrity](../artifacts/v15-stage2/evidence/stage1-integrity-after.log).


## Native performance and disposal

A fresh native host and profile ran each cold visit on the three physical displays without screenshot capture. Each repeat used the same host and resumed from a saved pre-entry cruise checkpoint. The sample GPU was an NVIDIA GeForce RTX 4080 SUPER. The 22-second review cruise and full observation duration match the Stage 1 Batch 2 measurement procedure. Entry time is the larger of the adjacent frame intervals around point-layer creation. Table rows list left, primary, and right values in that order.

| Encounter | Cold observation FPS | Repeat observation FPS | Cold entry ms | Repeat entry ms |
| --- | ---: | ---: | ---: | ---: |
| Arp 194 | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 172.2 / 172.2 / 172.3 | 33.4 / 33.3 / 33.4 |
| JO206 | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 172.2 / 172.2 / 172.2 | 33.4 / 33.4 / 33.4 |
| IC 3418 | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 172.2 / 166.7 / 166.6 | 33.4 / 33.4 / 33.4 |
| NGC 4485 / 4490 | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 172.2 / 166.7 / 172.2 | 33.4 / 33.3 / 33.4 |
| Mice Galaxies | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 172.3 / 172.2 / 172.3 | 33.4 / 33.4 / 33.4 |

Observation mean frame interval was 33.33 ms. The p50, p95, and p99 were 33.3, 33.4, and 33.4-38.9 ms. The longest observation interval was 55.7 ms and the longest sampled phase transition interval was 33.5 ms. Full active playback through layer release measured 29.91-30.00 FPS.

All 30 cold and repeat display visits released their scoped point layer. Geometry and materials disposed and detached on each display, with zero active layer bytes afterward. Contexts remained live. The installed V14 process was absent at all 15 process samples. Those samples leave brief overlapping activity between samples unmeasured. The cold hitch remained, with no causal attribution from this run. Continuous visual motion assessment and a longer soak remain open for review. [Native statistics and process samples](../artifacts/v15-stage2/evidence/native-performance-summary.json).

## Production integrity and exit

Read-only checks matched the installed V14 payload, Windows settings and selection, reset markers, live LevelDB fingerprints, and rollback archive. Both preserved rollback copies matched all 101 recovery files. The active production contract remains 185 destinations and 368 directed legs, with Hercules A at token 176. The two V14 baselines remained at their accepted commits. No Stage 2 host or disposable browser process was running after the tests exited. [Owner-state comparison](../artifacts/v15-stage2/evidence/owner-integrity-after.log) and [process exit check](../artifacts/v15-stage2/evidence/review-exit.log).

No production route integration, installation, owner journey reset, commits, or pushes occurred.

**Stopped for owner and Aster visual review.**
