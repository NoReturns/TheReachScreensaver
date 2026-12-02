# Reach V15 Stage 3 results

December 2, 2026. ASTER-REACH-V15-STAGE3-01. Isolated native review.

## Baseline and scope

The two baseline checkouts matched Universe `91c5d372ff7cc8b1cc002eec8719535f5613d3d1` and Screensaver `1bbf406e5aa179b9d3482df4a9394aeca70f494a`. Universe was clean. Screensaver held the pre-existing untracked V15 reports and audit. The Stage 3 candidate lives under [artifacts/v15-stage3](../artifacts/v15-stage3/), with an independent native host, state root, mutex, disposable WebView2 profiles, and encounter-specific checkpoint keys. Each queue runs Earth to the encounter to the Moon. The comparison cruise lasts 22 seconds and preserves the complete authored observation.

[Native review launcher](../artifacts/v15-stage3/Jump-Stage3.ps1)

## Encounters

| Encounter | Presentation | Observational references |
| --- | --- | --- |
| AT2022cmc | A compact luminous source and one-sided beamed afterglow. The view slides from the source along the jet before widening. The artwork spatially resolves a schematic jet for legibility. | [Andreoni et al. discovery and astrometry](https://www.nature.com/articles/s41586-022-05465-8) |
| NGC 3079 | An edge-on dusty waist separates asymmetrical, hollow X-ray rims. A descending view crosses the waist to show the fainter lower cavity. | [Chandra superbubbles](https://chandra.cfa.harvard.edu/photo/2019/ngc3079/index.html) |
| Pictor A | A compact active nucleus, narrow X-ray jet, broad false-colour radio lobes, and a bright terminal hotspot. The view follows the axis and ends near the hotspot before pulling back. | [Chandra jet and hotspot](https://www.chandra.si.edu/photo/2000/pictor/), [Hardcastle et al. Chandra study](https://doi.org/10.1093/mnras/stv2553) |
| Holmberg II X-1 | A diffuse optical nebula frames a compact source and two distinct offset radio knots. The radio components strengthen during the close view. | [Cseh et al. resolved radio components](https://academic.oup.com/mnrasl/article/439/1/L1/1028330) |
| AT2018cow | A compact blue-white source fades once at an offset in the host galaxy. The card labels the compressed time, and the later shot keeps the host visible. | [Perley et al. optical campaign](https://doi.org/10.1093/mnras/sty3420), [late-time observations and host distance](https://academic.oup.com/mnrasl/article/512/1/L66/6544700) |

All art uses original procedural samples in the existing scoped point layer. The holds are 40, 40, 44, 39, and 39 seconds in the order above. The deep AT2022cmc coordinate envelope applies only to its review route. Distances, positions within the frames, and emission intensity are schematic where needed for visibility.

## Deferred cold-entry profiling

Stage 1 measured about 178-195 ms on cold entry. The owner observed that the hitch persisted with automatic activation disabled. Stage 2 measured 166.6-172.3 ms. Stage 3 uses the same measurement procedure. Dedicated investigation remains after all 22 encounters and before production integration. It will cover first-use shader compilation, geometry generation, GPU buffer allocation and upload, WebView2 scheduling, and encounter preparation timing. Stage 3 adds no shader prewarming, caching, or persistent background behavior. [Stage 1 timings](REACH-V15-STAGE1-BATCH2-RESULTS.md) and [Stage 2 timings](REACH-V15-STAGE2-RESULTS.md).

## Changed files

| Area | Files under the isolated review root |
| --- | --- |
| Authored scenes | [ReachV15Stage3.ts](../artifacts/v15-stage3/Universe/src/reach/ReachV15Stage3.ts), [ReachV15Stage3Samples.ts](../artifacts/v15-stage3/Universe/src/reach/ReachV15Stage3Samples.ts) |
| Queue, renderer dispatch, and checkpoint validation | `Universe/src/main.ts`, `src/reach/JourneyState.ts`, `ReachStage1.ts`, `ReachStage1View.ts`, `ReachVoyageDirector.ts` |
| Review host | `Screensaver/Program.cs`, `Application/ReachWebApplication.cs`, `Persistence/JourneyReset.cs`, `Persistence/JourneyStateStore.cs`, `VisualAssets/ReachVisualConfiguration.cs` |
| Review and validation | `Jump-Stage3.ps1`, `tools/build-review.mjs`, `capture-native.mjs`, `test-stage3.mjs`, `review_board.py`, `check-accepted-integrity.py`. Other tools reuse Stage 2. |


## Native captures

The native host captured 75 stills across the 3840 x 2160 left, 2560 x 1440 primary, and 1920 x 1080 right displays. Each set shows early approach, late approach, observation, a later observation detail, and departure. The early-approach samples were taken 17.26-18.23 seconds into the 22-second review cruise. The three views shared one panorama session per visit and were at most one published frame apart at the sampled beats. [Observation overview](../artifacts/v15-stage3/evidence/native-observations.jpg), [primary phase overview](../artifacts/v15-stage3/evidence/primary-phase-overview.jpg) and [original screenshot index](../artifacts/v15-stage3/evidence/native-capture-index.json).

The AT2018cow comparison shows the off-centre point near the start and late in the same 39-second observation. The two native stills are at 5.57 and 30.50 seconds. The host nucleus remains visible in both. [Compressed optical fade](../artifacts/v15-stage3/evidence/at2018cow-fade-comparison.jpg).

| Encounter | Early approach | Late approach | Observation | Detail | Departure | Three-display board |
| --- | --- | --- | --- | --- | --- | --- |
| AT2022cmc | [Primary](../artifacts/v15-stage3/evidence/at2022cmc-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2022cmc-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2022cmc-observation-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2022cmc-detail-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2022cmc-departure-primary.jpg) | [Panorama](../artifacts/v15-stage3/evidence/at2022cmc-panorama.jpg) |
| NGC 3079 | [Primary](../artifacts/v15-stage3/evidence/ngc3079-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/ngc3079-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/ngc3079-observation-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/ngc3079-detail-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/ngc3079-departure-primary.jpg) | [Panorama](../artifacts/v15-stage3/evidence/ngc3079-panorama.jpg) |
| Pictor A | [Primary](../artifacts/v15-stage3/evidence/pictora-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/pictora-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/pictora-observation-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/pictora-detail-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/pictora-departure-primary.jpg) | [Panorama](../artifacts/v15-stage3/evidence/pictora-panorama.jpg) |
| Holmberg II X-1 | [Primary](../artifacts/v15-stage3/evidence/holmberg2x1-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/holmberg2x1-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/holmberg2x1-observation-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/holmberg2x1-detail-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/holmberg2x1-departure-primary.jpg) | [Panorama](../artifacts/v15-stage3/evidence/holmberg2x1-panorama.jpg) |
| AT2018cow | [Primary](../artifacts/v15-stage3/evidence/at2018cow-early-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2018cow-late-approach-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2018cow-observation-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2018cow-detail-primary.jpg) | [Primary](../artifacts/v15-stage3/evidence/at2018cow-departure-primary.jpg) | [Panorama](../artifacts/v15-stage3/evidence/at2018cow-panorama.jpg) |


## Checkpoint, build, and V14 regressions

- TypeScript, the offline web bundle, and the isolated native Release build passed. The Vite size advisory and MSBuild WindowsBase and WinForms DPI warnings remain. [Typecheck](../artifacts/v15-stage3/evidence/typecheck.log), [web build](../artifacts/v15-stage3/evidence/web-build.log) and [native build](../artifacts/v15-stage3/evidence/native-build.log).
- The 75 deterministic Stage 3 reconstructions matched pose, voyage state, and the next director update across cruise, observation, and departure. Production parsing rejected the isolated checkpoints. [Stage 3 reconstruction](../artifacts/v15-stage3/evidence/stage3-reconstruction.json).
- The V14 replay matched the accepted route hash and completed 368 directed legs, 1,767 reconstructions, and 1,076 spatial reconstructions. All 185 numeric jump identities matched the V14 registry, including permanent turnaround Hercules A at token 176. [Production cycle](../artifacts/v15-stage3/evidence/production-cycle.log) and [jump verification](../artifacts/v15-stage3/evidence/stage3-reconstruction.log).
- The 82 V14 arrival checks, 80 retained V13 arrival checks, existing developer queue checks, and the stock native checkpoint validator, display contracts, and temporary reset fixture passed. [V14 arrivals](../artifacts/v15-stage3/evidence/v14-arrivals.log), [V13 continuity](../artifacts/v15-stage3/evidence/v13-continuity.log), [developer queues](../artifacts/v15-stage3/evidence/v14-dev-path.log), [checkpoint](../artifacts/v15-stage3/evidence/v14-stock-journey-checkpoint.log), [display](../artifacts/v15-stage3/evidence/v14-stock-web-display.log) and [temporary reset](../artifacts/v15-stage3/evidence/v14-stock-journey-reset.stderr.log).

- All 15 native WebView2 reloads restored the saved camera, phase, and odometer across one cruise, observation, and departure per destination. [AT2022cmc](../artifacts/v15-stage3/evidence/at2022cmc-native-resume.json), [NGC 3079](../artifacts/v15-stage3/evidence/ngc3079-native-resume.json), [Pictor A](../artifacts/v15-stage3/evidence/pictora-native-resume.json), [Holmberg II X-1](../artifacts/v15-stage3/evidence/holmberg2x1-native-resume.json) and [AT2018cow](../artifacts/v15-stage3/evidence/at2018cow-native-resume.json).
- The supplemental offline browser suite restored 41 V14 observation checkpoints and exercised four startup or recovery cases against the isolated bundle. [Offline recovery evidence](../artifacts/v15-stage3/evidence/single-display.json).
- All 1,290 files in the accepted Stage 1 and Stage 2 integrity inventory matched their preflight SHA-256 values. The inventory covers all eleven encounters in their accepted source, native host, bundle, tools, reports, and validation evidence. [Before inventory](../artifacts/v15-stage3/evidence/accepted-stage1-and-2-sha256-before.json) and [after inventory](../artifacts/v15-stage3/evidence/accepted-stage1-and-2-sha256-after.json).


## Native performance and disposal

Each cold run used a fresh native process and profile on the same RTX 4080 SUPER and three-display setup as Stage 2. The repeat resumed from a pre-entry cruise checkpoint in the same session. The cadence runs took no screenshots. The entry figures use the larger frame interval adjacent to scoped layer creation. Each cell lists left, primary, and right, in that order.

| Encounter | Cold observation FPS | Repeat observation FPS | Cold entry ms | Repeat entry ms |
| --- | ---: | ---: | ---: | ---: |
| AT2022cmc | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 177.8 / 172.2 / 172.2 | 33.4 / 33.4 / 33.4 |
| NGC 3079 | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 172.2 / 172.2 / 177.8 | 33.4 / 33.4 / 33.3 |
| Pictor A | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 177.7 / 172.3 / 177.7 | 33.3 / 33.3 / 33.3 |
| Holmberg II X-1 | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 177.9 / 172.3 / 177.8 | 33.4 / 33.3 / 33.3 |
| AT2018cow | 30.00 / 30.00 / 30.00 | 30.00 / 30.00 / 30.00 | 177.8 / 172.1 / 177.8 | 33.4 / 33.3 / 33.3 |

Mean observation interval was 33.33 ms. Observation p50, p95 and p99 were 33.3, 33.4 and 33.4-38.9 ms. The longest observation interval was 55.6 ms, and the longest sampled phase-transition interval was 38.9 ms. Full active playback through release measured 29.91-30.00 FPS.

All 30 per-display visits detached the scoped layer and disposed its geometry and material, with zero active layer bytes afterward. WebGL contexts remained live. The installed V14 process was absent at the 15 sampled points. The cold hitch persisted, and the samples leave both its cause and possible between-sample overlap unmeasured. Continuous visual motion review and a longer native soak remain open. [Native statistics and process samples](../artifacts/v15-stage3/evidence/native-performance-summary.json).

## Production integrity and exit

Read-only checks matched the installed payload, Windows selection and settings, reset markers, live LevelDB fingerprints, and the rollback archive. Both rollback copies matched all 101 recovery files. The two baseline checkouts remain at the accepted V14 commits. No Stage 3 native host or disposable browser process was running after validation. No production integration, installation, owner reset, commits, or pushes occurred. [Owner-state comparison](../artifacts/v15-stage3/evidence/owner-integrity-after.log) and [process exit check](../artifacts/v15-stage3/evidence/review-exit.log).

**Stopped for owner and Aster visual review.**
