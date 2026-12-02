# Reach V15 Stage 4 results

December 2, 2026. ASTER-REACH-V15-STAGE4-01. Isolated native review candidate.

## Review build

[Native review launcher](../artifacts/v15-stage4/Jump-Stage4.ps1) accepts Infinity, LEDA074886, RBH1, N6946BH1, NGC4214, and NGC1569. Each queue leaves Earth, visits one encounter, and continues toward the Moon. The native host uses a Stage 4 mutex, its own state directory, disposable WebView2 profiles, and a distinct checkpoint key for each encounter. The default review cruise is 22 seconds and uses the full authored observation.

Stage 4 derives from the accepted isolated Stage 3 source. The production checkouts began at Screensaver `1bbf406e5aa179b9d3482df4a9394aeca70f494a` and Universe `91c5d372ff7cc8b1cc002eec8719535f5613d3d1`.

## Encounters

| Encounter | Observation | Astronomical references |
| --- | --- | --- |
| Infinity Galaxy (Cosmic Owl) | A single system. Blue and amber stellar light defines two unequal rings around warm nuclei. A pink-white front links the rings. The view enters wide, crosses the front, and pulls back. Both papers describe the same merger. The third black hole interpretation competes with a starburst and jet-interaction explanation for the central emission. | [van Dokkum et al.](https://doi.org/10.3847/2041-8213/addcfe), [Li et al.](https://arxiv.org/abs/2506.10058) |
| LEDA 074886 | The view holds the rounded rectangular stellar envelope in frame, closing in on a slim, misaligned disc before widening along the silhouette. The 21 Mpc anchor follows the discovery paper. | [Graham et al.](https://doi.org/10.1088/0004-637X/750/2/121), [Subaru observation](https://www.nao.ac.jp/en/results/2012/03/19/2314.html) |
| RBH-1 | An amber and cyan emission streak runs from a compact galaxy to a bright gas feature. The close pass follows the line to the terminal arc. The card gives the strong kinematic case for a runaway supermassive black hole alongside the edge-on star-forming galaxy interpretation. The terminal feature depicts line-emitting gas. | [JWST kinematics](https://arxiv.org/abs/2512.04166), [competing interpretation](https://arxiv.org/abs/2602.10682), [JWST pointing](https://www.stsci.edu/jwst-program-info/download/jwst/pdf/3149/) |
| N6946-BH1 | The approach establishes the Fireworks spiral context. The camera holds a fixed comparison pose while the optical source fades to leave an amber infrared residual, then pulls back. The card identifies the wavelength mapping and compressed time. The failed-supernova and dust-obscured merger interpretations remain open. | [Optical disappearance](https://academic.oup.com/mnras/article/468/4/4968/3098190), [JWST infrared counterpart](https://www.ipac.caltech.edu/publication/2024ApJ...964..171B), [follow-up pointing](https://www.stsci.edu/jwst-program-info/download/jwst/pdf/12571/) |
| NGC 4214 | The view skims the interlocking, irregular ionized rims around the cavities, then crosses to compact younger knots. Faint blue-white stellar light keeps the cavities in their galactic setting. | [MacKenty et al.](https://arxiv.org/abs/astro-ph/0007150), [H-alpha kinematics](https://academic.oup.com/mnras/article/524/4/4907/7221352) |
| NGC 1569 | The disturbed, elongated stellar body comes into view first. A close pass resolves the clustered A components and nearby B against a broken dust lane and wisps of red gas. | [Hubble observations](https://science.nasa.gov/asset/hubble/starburst-galaxy-ngc-1569/), [Aloisi et al.](https://assets.science.nasa.gov/content/dam/science/missions/hubble/releases/2008/11/STScI-01EVSRMEPCKD4605ZRKC8TCRBK.pdf) |

All artwork uses original deterministic point sampling. Colour, point sizes, and relative spacing are schematic. Deep scene positions use approximate comoving distances and the cards give observed redshift. The holds are 48, 42, 46, 49, 45, and 45 seconds in the order above.

RBH-1's tidal-feature explanation was also considered. The compact emission knot, sharp velocity change and abrupt drop in brightness beyond the tip weigh against it. The encounter depicts the continuous emission and ends at the gas knot. [JWST and HST analysis](https://arxiv.org/html/2512.04166v2), [follow-up interpretation](https://arxiv.org/html/2601.18986v2)

## Implementation

| Area | Files in the isolated review tree |
| --- | --- |
| Encounters and authored camera paths | [ReachV15Stage4.ts](../artifacts/v15-stage4/Universe/src/reach/ReachV15Stage4.ts), [ReachV15Stage4Samples.ts](../artifacts/v15-stage4/Universe/src/reach/ReachV15Stage4Samples.ts) |
| Queue, checkpoint parser, and point-layer dispatch | `Universe/src/main.ts`, `Universe/src/reach/JourneyState.ts`, `ReachVoyageDirector.ts`, `ReachStage1.ts`, `ReachStage1View.ts` |
| Native queue and state isolation | `Screensaver/Program.cs`, `Application/ReachWebApplication.cs`, `Persistence/JourneyReset.cs`, `Persistence/JourneyStateStore.cs`, `VisualAssets/ReachVisualConfiguration.cs` |
| Review and evidence | `Jump-Stage4.ps1`, `tools/build-review.mjs`, `capture-native.mjs`, `test-stage4.mjs`, `review_board.py`, `check-accepted-integrity.py`. Other checks reuse the Stage 3 tools. |

## Native observations

[Observation overview](../artifacts/v15-stage4/evidence/native-observations.jpg) and [primary phase overview](../artifacts/v15-stage4/evidence/primary-phase-overview.jpg) show the six encounters. Each panorama includes early approach, late approach, observation, detail, and departure. N6946-BH1 has an additional transition capture on each display.

The native host captured 93 stills on the 3840 x 2160 left, 2560 x 1440 primary, and 1920 x 1080 right displays. Each set shared one panorama session. The sampled views differed by at most one published frame. Early approach was captured at 16.49-17.89 seconds into the 22-second cruise, including Infinity at 17.88 seconds. [Original screenshot index](../artifacts/v15-stage4/evidence/native-capture-index.json)

| Encounter | Three-display phase board | Native reload |
| --- | --- | --- |
| Infinity Galaxy | [Panorama](../artifacts/v15-stage4/evidence/infinity-panorama.jpg) | [Saved states](../artifacts/v15-stage4/evidence/infinity-native-resume.json) |
| LEDA 074886 | [Panorama](../artifacts/v15-stage4/evidence/leda074886-panorama.jpg) | [Saved states](../artifacts/v15-stage4/evidence/leda074886-native-resume.json) |
| RBH-1 | [Panorama](../artifacts/v15-stage4/evidence/rbh1-panorama.jpg) | [Saved states](../artifacts/v15-stage4/evidence/rbh1-native-resume.json) |
| N6946-BH1 | [Panorama](../artifacts/v15-stage4/evidence/n6946bh1-panorama.jpg) | [Saved states](../artifacts/v15-stage4/evidence/n6946bh1-native-resume.json) |
| NGC 4214 | [Panorama](../artifacts/v15-stage4/evidence/ngc4214-panorama.jpg) | [Saved states](../artifacts/v15-stage4/evidence/ngc4214-native-resume.json) |
| NGC 1569 | [Panorama](../artifacts/v15-stage4/evidence/ngc1569-panorama.jpg) | [Saved states](../artifacts/v15-stage4/evidence/ngc1569-native-resume.json) |

The three N6946-BH1 comparisons use the same saved camera pose at 6.40, 22.13, and 33.90 seconds of observation. The close crops show the bright white source, the transition, and the amber infrared residual. [Temporal comparison](../artifacts/v15-stage4/evidence/n6946bh1-band-comparison.jpg)

All 18 native WebView2 reloads restored the saved camera, phase, and odometer. Each encounter was reloaded from one cruise, one observation, and one departure checkpoint.

## V14 production regressions

- The production replay matched the accepted V14 route fingerprint. It covered 185 destinations, 368 directed legs, 1,767 checkpoint reconstructions, and 1,076 spatial reconstructions. It also checked the original NGC 6946 historical-supernova sequence. All 185 numeric jumps retained their accepted identities, including Hercules A at token 176 as permanent turnaround. [Production replay](../artifacts/v15-stage4/evidence/production-cycle.log), [registry verification](../artifacts/v15-stage4/evidence/stage4-reconstruction.log)
- Passed 82 V14 arrival boundaries, 80 V13 arrival boundaries, and the developer queue and panorama sync checks. The separate V13 full replay covered its 326 directed legs. [V14 arrivals](../artifacts/v15-stage4/evidence/v14-arrivals.log), [V13 arrivals](../artifacts/v15-stage4/evidence/v13-arrivals.log), [V13 replay](../artifacts/v15-stage4/evidence/v13-continuity.log), [developer queues](../artifacts/v15-stage4/evidence/v14-dev-path.log)
- The accepted stock native host passed checkpoint validation, display fixtures, and reset in temporary state. The Stage 4 offline bundle passed 41 ordinary V14 observation restores and four startup or recovery cases in a disposable single-display browser profile. [Checkpoint](../artifacts/v15-stage4/evidence/v14-stock-journey-checkpoint.log), [display](../artifacts/v15-stage4/evidence/v14-stock-web-display.log), [reset fixture](../artifacts/v15-stage4/evidence/v14-stock-journey-reset.stderr.log), [offline recovery](../artifacts/v15-stage4/evidence/single-display.json)

## Build and deterministic reconstruction

TypeScript, the offline web build, and the isolated native Release publish passed. The Vite chunk-size advisory and native WindowsBase and WinForms DPI warnings remain. The executable and screensaver builds have the same SHA-256. [Web build](../artifacts/v15-stage4/evidence/web-build.log), [native build](../artifacts/v15-stage4/evidence/native-build.log), [build hashes](../artifacts/v15-stage4/evidence/build-sha256.log)

All 90 Stage 4 reconstructions matched pose, phase, odometer, and the next update through cruise, observation, and departure. The production parser rejected the isolated Stage 4 checkpoints. [Deterministic reconstruction](../artifacts/v15-stage4/evidence/stage4-reconstruction.json)

## Preservation of the sixteen accepted encounters

The Stage 1, Stage 1 Batch 2, Stage 2, and Stage 3 locations matched all 1,725 preflight SHA-256 entries, covering accepted source, native executables, offline bundles, tools, and evidence. The check verifies byte preservation of the accepted candidates. [Before inventory](../artifacts/v15-stage4/evidence/accepted-stage1-to-3-sha256-before.json), [after inventory](../artifacts/v15-stage4/evidence/accepted-stage1-to-3-sha256-after.json), [isolated source delta](../artifacts/v15-stage4/evidence/source-delta.log)

## Native performance and disposal

The timing runs used the Stage 3 procedure on the RTX 4080 SUPER with the same three displays. Cold entry used a fresh native host and WebView2 profile. Repeat entry restored a pre-entry cruise checkpoint in the same session. Timing runs took no screenshots. Entry time is the larger of the two frame intervals adjacent to scoped layer creation.

Each cell lists left, primary, and right in that order. Cold and repeat observation both averaged 30.00 FPS to two decimals on every display.

| Encounter | Cold entry (ms) | Repeat entry (ms) |
| --- | ---: | ---: |
| Infinity Galaxy | 188.9 / 183.4 / 188.9 | 33.4 / 33.4 / 33.4 |
| LEDA 074886 | 183.4 / 177.8 / 183.3 | 33.3 / 33.4 / 33.4 |
| RBH-1 | 177.8 / 177.8 / 177.9 | 33.4 / 33.3 / 33.4 |
| N6946-BH1 | 183.3 / 183.4 / 183.3 | 33.4 / 33.4 / 33.4 |
| NGC 4214 | 183.2 / 177.8 / 177.8 | 33.3 / 33.4 / 33.4 |
| NGC 1569 | 183.3 / 183.3 / 183.2 | 33.3 / 33.4 / 33.3 |

Mean observation interval was 33.33 ms. Observation p50, p95, and p99 intervals were 33.3, 33.4, and 33.4-38.9 ms. The longest observation interval was 61.2 ms, and the longest sampled phase-transition interval was 33.5 ms. Full active playback averaged 29.92-30.00 FPS per visit.

All 36 measured display visits detached the point layer, disposed its geometry and material, and returned to zero active layer bytes. The WebGL contexts stayed live. The stock V14 process was absent at all 18 sampled points. The sampling leaves possible between-sample overlap unmeasured. [Performance and disposal records](../artifacts/v15-stage4/evidence/native-performance-summary.json)

Cold entry measured 177.8-188.9 ms, compared with 172.1-177.9 ms in Stage 3. The cause remains open. Dedicated investigation stays deferred to separate authorization after visual acceptance. Stage 4 retained the established layer lifecycle and cache behavior. [Stage 3 timings](REACH-V15-STAGE3-RESULTS.md)

## Production integrity and review handoff

The installed V14 payload and Windows selection matched preflight. Owner settings, reset markers, live LevelDB fingerprints, the recovery archive, and both 101-file rollback copies matched. Both production checkouts retained their V14 revisions. The isolated native host and its disposable browser processes exited, and the diagnostic port closed. [Owner integrity](../artifacts/v15-stage4/evidence/owner-integrity-after.log), [process exit](../artifacts/v15-stage4/evidence/review-exit.log)

Native stills were inspected across the authored phases. Continuous visual motion and a longer soak remain open. The Stage 4 candidate is isolated from the production route and owner journey.

**Stopped for owner and Aster visual review.**
