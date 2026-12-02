# Reach V15 Stage 1 restart - ORC-1

December 2, 2026. Isolated native review for the owner and Aster.

## Baseline verification

| Repository | Verified HEAD | Starting status |
| --- | --- | --- |
| Universe | `91c5d372ff7cc8b1cc002eec8719535f5613d3d1` | Clean |
| Screensaver | `1bbf406e5aa179b9d3482df4a9394aeca70f494a` | Untracked V15 destination audit |

Both matched the accepted V14 revisions. The source copies for this review came from those revisions. The December 1 Stage 1 report was supplied during the restart and was read as historical evidence. It records the reverted attempt and its unmeasured native checks.

The [V15 destination audit](REACH-V15-DESTINATION-AUDIT.md) now assigns AM 0644-741 to Stage 1 as a future encounter, counts the stages as 6 + 5 + 5 + 6 = 22, and retains M90 in reserve. The conflicting duration bands remain provisional until route integration.

## Implementation

ORC J2103-6200 uses the existing scoped point renderer and authored camera curves. A single seeded point layer carries an irregular closed rim, breaks in the faint interior arcs, and a compact warm optical host. The card identifies the 1.284 GHz false-colour radio view and the schematic perspective. The approach grows the closed silhouette, the 44-second observation moves along the rim and provides a clear view of the host, and the departure pulls away toward the Moon. Earth and the Moon are the fixture's existing bookends. [MeerKAT follow-up](https://arxiv.org/abs/2203.10669) and [ASKAP discovery](https://doi.org/10.1017/pasa.2020.52).

The modeled encounter radius is 260 kpc and the redshift is approximately 0.55. The first native framing trial clipped the upper rim and put part of the ring behind the info card. The revised aim and slightly wider closest view keep the full rim visible in the primary observation capture.

[Native review launcher](../artifacts/v15-stage1/Jump-Orc1.ps1)

## Native screenshots

These are WebView2 surface captures from the isolated Windows host on the three physical displays. Images keep their original pixel dimensions. The board uses the physical monitor offsets. The rim sits primarily in the center display, with surrounding sky on the two followers.

| Phase | Left, 3840 x 2160 | Primary, 2560 x 1440 | Right, 1920 x 1080 |
| --- | --- | --- | --- |
| Early approach | [Left](../artifacts/v15-stage1/evidence/early-approach-left.jpg) | [Primary](../artifacts/v15-stage1/evidence/early-approach-primary.jpg) | [Right](../artifacts/v15-stage1/evidence/early-approach-right.jpg) |
| Late approach | [Left](../artifacts/v15-stage1/evidence/late-approach-left.jpg) | [Primary](../artifacts/v15-stage1/evidence/late-approach-primary.jpg) | [Right](../artifacts/v15-stage1/evidence/late-approach-right.jpg) |
| Observation | [Left](../artifacts/v15-stage1/evidence/observation-left.jpg) | [Primary](../artifacts/v15-stage1/evidence/observation-primary.jpg) | [Right](../artifacts/v15-stage1/evidence/observation-right.jpg) |
| Departure | [Left](../artifacts/v15-stage1/evidence/departure-left.jpg) | [Primary](../artifacts/v15-stage1/evidence/departure-primary.jpg) | [Right](../artifacts/v15-stage1/evidence/departure-right.jpg) |

Early and late approach were captured 20.42 and 24.15 seconds into the 26-second review cruise, at 11.27 and 5.20 ring radii. The observation still was captured at 21.63 seconds and 3.57 ring radii. The departure still is from 0.20 seconds into the departure after replaying a saved observation. Capture phase samples had at most one frame of panorama sequence skew. [Panorama board](../artifacts/v15-stage1/evidence/native-panorama-review.jpg) and [capture index](../artifacts/v15-stage1/evidence/native-capture-index.json).

## Playback, reconstruction and regressions

- The native queue entered ORC-1, held observation, departed and released its resources on all three displays. The geometry held 12,380 points and 445,680 attribute bytes per display. The capture lifecycle recorded geometry and material disposal, detachment and zero resident bytes. [Lifecycle trace](../artifacts/v15-stage1/evidence/capture-lifecycle.json).
- The deterministic ORC-1 replay passed 15 checkpoint reconstructions, five per phase, including the next director update. The observed orientation deltas across sampled arrival and departure boundaries were 0.0000024 and 0.000315 degrees. Native WebView2 reloads restored the saved cruise, observation and departure camera, phase and odometer exactly. [Deterministic replay](../artifacts/v15-stage1/evidence/orc1-reconstruction.json) and [native reloads](../artifacts/v15-stage1/evidence/native-resume.json).
- The V14 regression replay completed 368 directed legs, 1,767 reconstructions and 1,076 spatial reconstructions. It matched the accepted route hash. All 185 numeric jump tokens matched the accepted registry, including Hercules A as turnaround at token 176. The 82 V14 arrival checks, 80 retained V13 arrival checks, and existing developer queue tests passed. [Production cycle](../artifacts/v15-stage1/evidence/production-cycle.log), [jump registry comparison](../artifacts/v15-stage1/evidence/orc1-reconstruction.log), [V14 arrivals](../artifacts/v15-stage1/evidence/v14-arrivals.log) and [queue tests](../artifacts/v15-stage1/evidence/v14-dev-path.log).
- The V14 native checkpoint validator and one- through four-display contract fixtures passed. The supplemental offline browser regression covered 41 V14 observation restores and four startup or recovery cases. [Checkpoint validator](../artifacts/v15-stage1/evidence/v14-journey-checkpoint.log), [display contracts](../artifacts/v15-stage1/evidence/v14-web-display.log) and [offline browser](../artifacts/v15-stage1/evidence/single-display.json).
- TypeScript, the offline web bundle and the native Release review host built successfully. Logs include the Vite chunk advisory, the inherited WindowsBase and WinForms DPI warnings, and a NuGet vulnerability feed access warning. [TypeScript](../artifacts/v15-stage1/evidence/typecheck.log), [web build](../artifacts/v15-stage1/evidence/web-build.log) and [native Release](../artifacts/v15-stage1/evidence/native-build.log).

## Changed files

Everything under [the review root](../artifacts/v15-stage1/) is isolated from the installed payload and the two baseline checkouts.

| Area | Files |
| --- | --- |
| Encounter data, poses and samples | [ReachV15Orc1.ts](../artifacts/v15-stage1/Universe/src/reach/ReachV15Orc1.ts), [ReachV15Orc1Samples.ts](../artifacts/v15-stage1/Universe/src/reach/ReachV15Orc1Samples.ts) |
| Review queue, renderer dispatch and checkpoint wiring | `Universe/src/main.ts`, `Universe/src/reach/JourneyState.ts`, `ReachStage1.ts`, `ReachStage1View.ts`, `ReachVoyageDirector.ts` |
| Native review argument, paths and session isolation | `Screensaver/Program.cs`, `Screensaver/Application/ReachWebApplication.cs`, `Screensaver/Persistence/JourneyReset.cs`, `JourneyStateStore.cs`, `Screensaver/VisualAssets/ReachVisualConfiguration.cs` |
| Adapted V14 tooling | `Jump-Orc1.ps1`, `tools/build-review.mjs`, `review-capture.txt`, `capture-native.mjs`, `test-orc1.mjs`, `single-display.mjs`, `check-owner-integrity.ps1` |
| Repository documentation | `development/REACH-V15-DESTINATION-AUDIT.md` and this report |

## Native performance

The isolated host rendered two full ORC-1 observations on the GeForce RTX 4080 SUPER with screenshots disabled. The repeat used the same native session and a saved pre-entry cruise checkpoint. The installed V14 screensaver process was also running during this sampling window and remained under Windows control.

| Display | Observation FPS cold / repeat | Observation mean ms cold / repeat | Observation p50 / p95 / p99 ms cold | Observation p50 / p95 / p99 ms repeat | Entry ms cold / repeat |
| --- | ---: | ---: | ---: | ---: | ---: |
| Left | 30.00 / 30.00 | 33.33 / 33.33 | 33.3 / 33.4 / 33.5 | 33.3 / 33.4 / 33.4 | 177.7 / 33.4 |
| Primary | 30.00 / 30.00 | 33.33 / 33.33 | 33.3 / 33.4 / 33.5 | 33.3 / 33.4 / 33.5 | 177.8 / 33.4 |
| Right | 30.00 / 30.00 | 33.33 / 33.33 | 33.3 / 33.4 / 33.4 | 33.3 / 33.4 / 33.4 | 177.8 / 33.3 |

The full active intervals, from layer creation to release, averaged 29.92 FPS cold and 30.00 FPS on repeat across all three displays. Mean interval was 33.42 ms cold and 33.33 ms on repeat. Entry is the larger of the two intervals adjacent to layer creation. The cold stall occurred during cruise. The longest cold observation intervals were 55.5 ms left, 61.1 ms primary and 55.6 ms right. The longest repeat interval was 33.7 ms. Arrival and departure phase changes measured 33.2-33.4 ms. Both visits released the layer on every display, and the WebGL contexts stayed live. [Raw trace and per-display statistics](../artifacts/v15-stage1/evidence/native-performance.json).

The cold entry and isolated cold observation intervals are timing evidence of potential visible hitches. Continuous visual motion review and a longer soak were outside this two-visit measurement. Room-light legibility and visual acceptance remain for the owner and Aster.

## Production integrity

The staged V14 stock binary passed the isolated reset fixture using the candidate web bundle. An initial run picked up the older soak harness and failed its fresh-checkpoint assertion. The correct staged executable passed the checkpoint and display fixtures as well. [Stock reset fixture](../artifacts/v15-stage1/evidence/v14-stock-journey-reset.stderr.log), [stock checkpoint validator](../artifacts/v15-stage1/evidence/v14-stock-journey-checkpoint.log) and [stock display fixtures](../artifacts/v15-stage1/evidence/v14-stock-web-display.log).

Read-only comparisons matched the installed package manifest and every payload entry, Windows selection, settings, reset markers and rollback archive. Both rollback copies passed all 101 files against their recovery receipt. The live WebView2 journal rolled forward while installed V14 was running. Read-only V14 checkpoint samples showed 60.002 seconds of cruise progress on the same leg, with matching odometer and round-trip totals. The isolated host used its own mutex, WebView2 profile, state directory and preview checkpoint key. [Owner integrity readback](../artifacts/v15-stage1/evidence/owner-integrity-after.log), [first checkpoint sample](../artifacts/v15-stage1/evidence/owner-live-v14-sample-1.json) and [later checkpoint sample](../artifacts/v15-stage1/evidence/owner-live-v14-sample-3.json).

No production integration, installation, owner journey reset, commits or pushes occurred. The historical Stage 1 results file remains intact.

**Stopped for owner and Aster visual review.**
