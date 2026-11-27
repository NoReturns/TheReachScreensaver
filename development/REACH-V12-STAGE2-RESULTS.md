# Reach V12 Stage 2 results

27 November 2026. Cumulative isolated developer review for owner/Aster.

Stage 2 adds NGC 4625, M60-UCD1, WLM and IC 342. The developer loop now visits eight V12 encounters, with Earth as origin and M87* as turnaround. The four accepted Stage 1 treatments carry forward with the same geometry, camera paths and 28, 38, 28 and 26 second holds.

## Owner Destination Jump

Run one PowerShell command per visit. The default eight-second cruise starts from Earth. Each queue plays the target encounter and its departure before returning to Earth. Escape closes the review. The launcher resolves the Stage 2 offline bundle and writes its review profile and state beneath that host. [Cumulative jump launcher](../artifacts/v12-stage2/Jump-V12Stage2.ps1)

```powershell
$jump = (Resolve-Path '.\artifacts\v12-stage2\Jump-V12Stage2.ps1').Path
& $jump NGC4625
& $jump M60UCD1
& $jump WLM
& $jump IC342
```

| Target | Developer token | Authored hold |
| --- | --- | ---: |
| NGC 4625 | `v12-stage2:l-v12-ngc4625` | 32 s |
| M60-UCD1 | `v12-stage2:l-v12-m60ucd1` | 36 s |
| WLM | `v12-stage2:l-v12-wlm` | 28 s |
| IC 342 | `v12-stage2:l-v12-ic342` | 34 s |

The same launcher accepts `M77`, `NGC4532`, `M31Nova` and `N44` through their original Stage 1 tokens.

## Treatments and recommendations

| Encounter | Approach, observation and departure | Comparison and recommendation |
| --- | --- | --- |
| **NGC 4625 ultraviolet disc** | Approach a compact golden optical spiral on an oblique axis. Broken cyan and violet arms appear around it as the camera backs out. The optical centre stays in view on departure. The outer emitting groups reach about four optical radii in the model. | **Recommend acceptance.** Cartwheel presents concentric rings and Fornax A expands into separated radio lobes. NGC 4625 retains a central spiral and reveals irregular, open UV arms. The false-color view is named in the card. Faint outer knots are easier to read at native size than on the contact sheet. [Optical frame](../artifacts/v12-stage2/evidence/single-ngc4625-outbound-0.12-primary.jpg), [UV frame](../artifacts/v12-stage2/evidence/single-ngc4625-outbound-0.83-primary.jpg), [GALEX image](https://science.nasa.gov/photojournal/hello-to-arms/), [discovery paper](https://arxiv.org/abs/astro-ph/0506357) |
| **M60-UCD1** | Establish a small satellite alongside the broad elliptical M60. The camera makes a staged, logarithmic push to the satellite. An unresolved-light point gives way to an old stellar core and envelope during the close pass. The departure takes the view back through the pair. | **Recommend acceptance.** G1 has a diffuse, isolated globular presentation and M32 is established against Andromeda's disc. Here the same satellite grows from a pinpoint beside its host into a resolved, dense body, then returns to the paired composition. A close still alone can resemble a dense cluster. The scale transition carries the identity. [Host and satellite](../artifacts/v12-stage2/evidence/single-m60ucd1-outbound-0.12-primary.jpg), [resolved core](../artifacts/v12-stage2/evidence/single-m60ucd1-outbound-0.48-primary.jpg), [discovery and scale](https://doi.org/10.1088/2041-8205/775/1/l6) |
| **WLM** | Approach an inclined, diffuse irregular stellar sheet. A lateral move shifts sparse foreground stars against older background stars and scattered young associations. The full asymmetric footprint returns on departure. | **Recommend acceptance with an owner contrast check.** The isolated, asymmetric star sheet is less concentrated than the V11 LMC and SMC views. There is no bright core to anchor the eye. Some individual stars and the far end of the sheet will be subdued on displays with limited near-black contrast. [WLM wide](../artifacts/v12-stage2/evidence/single-wlm-outbound-0.12-primary.jpg), [WLM resolved](../artifacts/v12-stage2/evidence/single-wlm-outbound-0.48-primary.jpg), [Webb resolved-star observation](https://science.nasa.gov/blogs/webb/2022/11/09/beneath-the-night-sky-in-a-galaxy-not-too-far-away/) |
| **IC 342 infrared reveal** | Start on the Earth-facing optical sightline with a faint galactic core behind a nearby diagonal dust and star field. The false-color infrared view reveals the more distant spiral while the foreground moves faster in the lateral sweep. The widening departure retains both depth cues. | **Recommend acceptance.** V11 M64 and Centaurus A feature dust within their own hosts. Here the colored spiral is the distant target and the dust in front is an explicitly compressed Milky Way sightline. The dust's low surface brightness is intentional. The infrared arms are schematic rather than a reconstruction of the archive image. [Optical obscuration](../artifacts/v12-stage2/evidence/single-ic342-outbound-0.12-primary.jpg), [infrared reveal](../artifacts/v12-stage2/evidence/single-ic342-outbound-0.83-primary.jpg), [Hubble central field](https://esahubble.org/images/potw1727a/), [Spitzer infrared view](https://www.spitzer.caltech.edu/image/sig11-010-a-twisted-dust-web-in-the-galaxy-ic-342) |

- [Single-display observations and return views](../artifacts/v12-stage2/evidence/single-review-board.jpg)
- [Outbound and return approaches and departures](../artifacts/v12-stage2/evidence/directional-transitions.jpg)
- [Native three-display review board](../artifacts/v12-stage2/evidence/native-review-board.jpg)
- [V11 comparisons, including G1 and M32](../artifacts/v12-stage2/evidence/v11-comparisons.jpg)

## Implementation and asset provenance

- [ReachV12Stage2.ts](../artifacts/v12-stage2/Universe/src/reach/ReachV12Stage2.ts) adds the anchors, visible spectrum labels, observation timing and direction-dependent camera keys. WLM uses the local catalogue anchor. NGC 4625 uses the GALEX catalogue position. The M60-UCD1 model uses the observed projected separation of about 6.6 kpc and the approximately 24 pc half-light radius as scale references. The host depth and apparent envelope are illustrative. IC 342 uses the SIMBAD sky position with an approximate 3.1 Mpc distance. [GALEX atlas](https://w0.ned.ipac.caltech.edu/level5/GALEX_Atlas/Gildepaz2.html), [M60-UCD1 observations](https://arxiv.org/abs/1307.7707), [IC 342 position](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=IC++342)
- [ReachV12Stage2Samples.ts](../artifacts/v12-stage2/Universe/src/reach/ReachV12Stage2Samples.ts) builds original seeded point layers. Positions retain parallax in the same basis as the camera. [ReachStage1View.ts](../artifacts/v12-stage2/Universe/src/reach/ReachStage1View.ts) reuses the existing scoped point buffer and adds progress-driven UV emission, an infrared foreground sightline approximation and a distance-driven unresolved-light handoff for the UCD. IC 342's foreground and host occupy distinct depths. The dust mask is evaluated against the foreground plane. The renderer uses the existing shared 30 FPS schedule.
- [ReachVoyageDirector.ts](../artifacts/v12-stage2/Universe/src/reach/ReachVoyageDirector.ts) adds the cumulative preview and Stage 2 tokens. [JourneyState.ts](../artifacts/v12-stage2/Universe/src/reach/JourneyState.ts) permits the isolated checkpoints and their coordinates. The native review executable only accepts the eight isolated V12 jump queues and uses separate profile, settings and log paths. [Native guard](../artifacts/v12-stage2/Screensaver/Program.cs)
- The astronomical references informed original procedural geometry. The bundle adds no observational images, catalogue downloads or research derivatives. The existing MIT notices, credits and decoder notices travel with the offline developer host. The pinned MIT/AGPL boundary was respected. [MIT cutoff record](REACH-UPSTREAM-MIT-CUTOFF-01.md), [offline asset identity check](../artifacts/v12-stage2/evidence/offline-assets.json)

## Restoration, cleanup and regression

- The cumulative preview completed its intended 18 legs and returned to Earth. All **144** cruise, observation and departure replays across eight encounters and both directions reconstructed and continued within fixture tolerances. The V11 production parser rejected the V12 states. All eight isolated queues traversed cruise, observation and departure. [Cumulative checkpoint evidence](../artifacts/v12-stage2/evidence/checkpoints.json)
- The accepted Stage 1 geometry and camera definition files matched byte for byte. The full Stage 1 route was replayed in the new environment. All 72 reconstruction checkpoints, authored durations and recorded poses produced the same checkpoint file hash as the accepted build. The cumulative renderer reproduced all four accepted Stage 1 point counts and point-buffer hashes in Edge. [Stage 1 reconstruction receipt](../artifacts/v12-stage2/evidence/stage1-regression.json), [Stage 1 renderer check](../artifacts/v12-stage2/evidence/stage1-point-regression.json)
- The Edge single-view and three-view fixtures sampled approach, observation and departure in both directions for each new encounter. Each layer was released and rebuilt three times per direction and layout. Rebuilt attribute hashes matched. The old geometries and materials disposed and detached, encounter buffer bytes dropped to zero, texture counts stayed stable, and journey storage stayed empty. Both browser layouts passed synchronization and WebGL context checks. [Single-view metrics](../artifacts/v12-stage2/evidence/browser-single-metrics.json), [three-view metrics](../artifacts/v12-stage2/evidence/browser-panorama-metrics.json)
- Existing developer path, information card, journey and interstellar tests passed. The offline web build and typecheck passed. The native Debug build passed with existing WindowsBase and WinForms DPI warnings. Vite reported the existing chunk-size warning. [Focused outputs](../artifacts/v12-stage2/evidence/)
- The installed V11 manifest, all 100 payload entries and the Windows screensaver selection matched the acceptance receipt. The cumulative decoder retained the accepted 129-stop V11 ordered-ID checksum `362f37531b721c488ef4a044036ac7dec37c9d2e3e1200ad9b90a0e6e21883ca`. [Read-only V11 integrity check](../artifacts/v12-stage2/evidence/v11-integrity.json)

## Cadence and GPU residency

### Browser samples

Edge used one 2560 x 1440 canvas, then the matching three-view layout using ANGLE D3D11 on an RTX 4080 SUPER. The steady moving samples cover the UV and infrared reveals and the closer WLM and M60-UCD1 views. The three-view interval columns use the worst of the sampled displays. Cold intervals cover late cruise into observation after releasing the preceding layer. GPU memory totals are whole-adapter snapshots and include display surfaces and other processes. Attribute bytes are the sum of the uploaded point buffers per view.

| Encounter | Single / mean three-view FPS | Three-view p95 / max interval | Max cold interval single / three-view | Points / attribute bytes per view | Three-view GPU MiB active / departure |
| --- | --- | --- | --- | --- | --- |
| NGC 4625 | 30.00 / 30.00 | 33.4 / 33.5 ms | 33.6 / 33.5 ms | 15,676 / 564,336 | 3758 / 3757 |
| M60-UCD1 | 30.00 / 30.00 | 33.4 / 38.8 ms | 33.5 / 33.5 ms | 16,901 / 608,436 | 3794 / 3794 |
| WLM | 30.00 / 30.00 | 33.4 / 33.5 ms | 33.5 / 33.5 ms | 3,613 / 130,068 | 3769 / 3775 |
| IC 342 | 30.00 / 30.00 | 33.4 / 33.5 ms | 33.7 / 33.6 ms | 18,552 / 667,872 | 3761 / 3761 |

IC 342 had the largest allocation at about 1.91 MiB of encounter attributes across three views before driver overhead. CPU render-return p95 was 0.30-0.40 ms in the three-view samples. The M60-UCD1 close pass produced the longest observation interval at 38.8 ms. These samples cover short windows on one GPU. Sustained driver residency remains unmeasured. [Browser evidence](../artifacts/v12-stage2/evidence/browser-panorama-metrics.json), [accepted developer cadence](B1_DEVELOPER_BASELINE.md)

### Native three-display playback

The four new Jump queues ran on the physical 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. The primary carried the encounter card and defining feature. M60's host remains visible off to the left during the close pass. NGC 4625's faint outer knots approach the top of the primary at the reveal. WLM's far end passes into the right display. The native IC 342 captures show the foreground dust before the spiral appears. All three windows stayed within one shared pose sequence at the sampled phases, with live WebGL contexts and empty journey storage. [Native review board](../artifacts/v12-stage2/evidence/native-review-board.jpg), [IC 342 before and after](../artifacts/v12-stage2/evidence/native-ic342-reveal.jpg)

| Jump | Native sequence rate across views | Whole-adapter GPU MiB before launch / observing / departing | Raw evidence |
| --- | --- | --- | --- |
| NGC 4625 | 29.95-30.28 Hz | 2051 / 3859 / 3927 | [UV native](../artifacts/v12-stage2/evidence/native-ngc4625-status.json) |
| M60-UCD1 | 29.85-30.18 Hz | 2309 / 4104 / 4086 | [UCD native](../artifacts/v12-stage2/evidence/native-m60ucd1-status.json) |
| WLM | 30.20 Hz | 2338 / 4098 / 4087 | [WLM native](../artifacts/v12-stage2/evidence/native-wlm-status.json) |
| IC 342 | 29.92-30.25 Hz | 2354 / 4136 / 4101 | [IC 342 native](../artifacts/v12-stage2/evidence/native-ic342-status.json) |

The native rate is a short observation sample. The captures cover cruise, early observation, the defining beat and departure. NGC 4625's whole-adapter snapshot was 68 MiB higher in early departure than in observation. These snapshots include the retained display surfaces and other GPU activity. Late-departure resource disposal and reconstruction checks isolate the encounter layer.

## Projected production timing

These are active playback hours using V11 cruise and departure ranges. Each insertion adds an interstellar cruise of 240-900 seconds and a 10-second departure per direction. The eight authored holds contribute 250 seconds each way. The full-roster projection retains the audit's estimates of 40-100 seconds for the three remaining Group A encounters and 24 seconds for the four remaining B/C encounters. Existing stop order and the M87* turnaround are retained in both projections. [Timing inputs](../artifacts/v12-stage2/evidence/timing-projection.json), [V11 timing baseline](REACH-V11-INTEGRATION-RESULTS.md#expected-journey-timing)

| Future route scenario | Destinations / round-trip legs | Earth to M87* min / expected / max | Round trip min / expected / max |
| --- | --- | --- | --- |
| Eight authored additions | 137 / 272 | 9h 22m 47s / 20h 46m 01s / 32h 09m 15s | 18h 43m 44s / 41h 28m 27s / 64h 13m 10s |
| Full conditional V12 roster | 144 / 286 | 9h 55m 33s / 21h 58m 47s / 34h 02m 01s | 19h 49m 16s / 43h 53m 59s / 67h 58m 42s |

The full expected round trip is 24 seconds longer than the Phase A estimate. The longer authored holds are partly offset by WLM's 28-second spatial treatment instead of the audit's 70-second midpoint for a standard galaxy hold. [Phase A timing](REACH-V12-DESTINATION-AUDIT.md#proposed-route-and-timing)

**Stop for owner/Aster review.**
