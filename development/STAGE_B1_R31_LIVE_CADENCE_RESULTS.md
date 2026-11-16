# Stage B1-R31 - Live-cadence multi-monitor validation

2026-11-16. **REVISE before the next developer visual-acceptance stage. B1 remains NO-GO.** The candidate reproduced the R29 seam improvement in native stills. During live rendering, the left context returned 53 fewer frames over eight seconds, its p95 return interval rose from 21.70 to 29.30 ms, and its p95 pose gap from the primary increased from 16.67 to 41.67 ms. Dedicated GPU memory stayed within the developer ceiling. Physical presentation and visible stutter during motion remain unverified.

## Configuration and controls

One sequential control/candidate comparison used fresh isolated WebView2 profiles, Windows build 19045, WebView2 144.0.3719.93, and an NVIDIA RTX 4080 SUPER with driver 621.01. Screensaver was at `f614d42b470f851e319c7617069cedfa2ed3e0c5` on `dev/2026-11-15-host-checkpoint`. Universe was at `291b9fa608efc727df8a24e42201fe749ca7fa0e` on `dev/2026-11-15-rendering-checkpoint`. Existing working-tree changes were preserved. The staging script verified both R29 payload hashes and reused the R28 S3 draw and shader selection. Control kept the unmodified renderer output. Both arms used the same scene, fixed seeds and clocks, composition shift 1216, native bloom, 512-pixel guard, full-density sources and 2x sector MSAA. [R29 motion results](STAGE_B1_R29_MOTION_PERFORMANCE_RESULTS.md) and [R30 isolated S3 results](STAGE_B1_R30_S3_GPU_COST.md).

| Context | Display | Physical size and panorama origin | Windows active refresh |
| --- | --- | --- | ---: |
| Left | DISPLAY1 | 3840x2160 at (0,0) | 60 Hz |
| Primary | DISPLAY3 | 2560x1440 at (3840,720) | 180 Hz |
| Right | DISPLAY2 | 1920x1080 at (6400,1080) | 75 Hz |

The total panorama was 8320x2160. Refresh rates came from the active Windows display modes via `EnumDisplaySettingsW` before and after each arm. These are mode rates in whole Hz. Instantaneous refresh and scanout timestamps were unavailable.

The copied host sent one common start epoch to all three WebViews and collected telemetry after the 11-second render window. The primary published a new pose through a session-local `BroadcastChannel` before each draw. Followers used their own `requestAnimationFrame` callbacks and rendered the latest unseen primary sequence, following the production pattern in `ReachPanoramaSync` and `main.ts`. The host issued zero per-frame render commands. The fixture used a reduced pose packet and a frozen scene. Production voyage updates, checkpoint work and presentation at physical scanout remain outside the comparison.

Each arm warmed for three seconds at +6 degrees, then followed the same time-indexed trajectory to +7 and back over eight seconds. The path used a shared 120 Hz virtual pose grid with an approximately 100 ms hold at exactly +6.815 at each crossing. Virtual ticks define poses independently of callback frequency. The primary published the same camera pose at each corresponding virtual tick across arms, and followers used the recorded primary pose unchanged. All contexts rendered the exact live anchor. Warmup render counts for left/primary/right were 174/185/178 control and 131/200/185 candidate in equal time windows. Both arms exited 0 without GL errors or context loss. Cross-window timestamps were checked with a 0.2 ms allowance for independent rounding. Same-window interval calculations use the original timestamps.

## Render cadence and presentation limits

All intervals below are milliseconds, shown as median / p95 / p99 / maximum. Submission starts immediately before the WebGL draw path. Return means the synchronous JavaScript call finished issuing render work. The callback interval uses the browser's animation timestamp.

| Context | Signal | Control | Candidate |
| --- | --- | --- | --- |
| Left | Animation callback | 16.60 / 22.30 / 27.80 / 33.30 | 16.65 / 27.80 / 33.40 / 38.90 |
| Left | Submission start | 16.70 / 21.71 / 26.70 / 29.80 | 17.50 / 27.80 / 30.60 / 33.80 |
| Left | Render return | 16.70 / 21.70 / 26.62 / 29.90 | 17.00 / 29.30 / 31.70 / 40.10 |
| Primary | Animation callback | 16.70 / 22.20 / 27.80 / 27.90 | 11.10 / 22.20 / 22.30 / 27.80 |
| Primary | Submission start | 16.60 / 20.45 / 21.10 / 21.30 | 12.90 / 18.30 / 21.57 / 27.90 |
| Primary | Render return | 16.60 / 20.55 / 21.19 / 21.30 | 12.80 / 18.28 / 21.54 / 28.10 |
| Right | Animation callback | 16.60 / 16.80 / 27.80 / 27.90 | 11.10 / 22.30 / 27.80 / 33.30 |
| Right | Submission start | 16.70 / 21.45 / 26.41 / 37.60 | 13.40 / 22.30 / 27.41 / 30.90 |
| Right | Render return | 16.60 / 21.55 / 26.44 / 37.60 | 13.40 / 22.50 / 27.41 / 31.00 |

| Context | Callbacks, control / candidate | Render returns, control / candidate | Callback gaps >=1.5 mode periods | Render-return gaps >=1.5 mode periods |
| --- | ---: | ---: | ---: | ---: |
| Left | 598 / 487 | 480 / 427 | 26/597 / 77/486 | 10/479 / 96/426 |
| Primary | 512 / 634 | 512 / 634 | 466/511 / 488/633 | 482/511 / 531/633 |
| Right | 607 / 658 | 492 / 588 | 29/606 / 95/657 | 50/491 / 58/587 |

**PROVEN in this comparison.** Left render-return gaps at or above 25 ms increased from 2.1% to 22.5%. Left p95 was 21.61 and 21.82 ms on the outbound and return legs in control, and 28.85 and 29.56 ms in candidate. The largest candidate left return gap was 40.10 ms during the return near +6.05. The primary and right rendered more often in the candidate arm. This concurrent scheduling difference can contribute to the left-side result and limits attribution to the S3 draw alone.

**Presentation limitation.** There was no reliable per-window presentation or scanout signal in this fixture. Counts are gaps covering multiple nominal refresh opportunities in a software timeline. They cannot count repeated or dropped physical presentations, and primary's 180 Hz mode illustrates why callback or render counts are unsuitable for that inference. No screen video was captured during timing. The measured gaps and sequence skips indicate a higher risk of visible left-side stutter or mismatch with the primary. Actual visibility and physical scanout drift remain unknown.

## Inter-context synchronization

Left skipped 31 of 511 primary sequences within its observed control span and 206 of 633 in candidate (6.1% vs 32.5%). Right skipped 20 of 512 and 46 of 634 (3.9% vs 7.3%). A skip means a newer pose superseded an earlier primary sequence before the follower rendered it. The left follower's median channel delivery time was 9.80 ms control and 7.50 ms candidate. Its median render-call wall time rose from 0.50 to 11.70 ms. The larger pose lag appears in the render-return stream even though median packet delivery improved.

For the inter-context comparison, the analyzer sampled the most recent returned frame in each context at each common virtual tick. It compared the retained primary sequence and associated virtual pose times.

| Context pair | Absolute pose-time gap, control median / p95 / max (ms) | Candidate median / p95 / max (ms) | Primary sequence gap at p95, control / candidate |
| --- | --- | --- | ---: |
| Left/primary | 16.67 / 16.67 / 33.33 | 25.00 / 41.67 / 50.00 | 1 / 3 |
| Primary/right | 16.67 / 16.67 / 33.33 | 8.33 / 16.67 / 33.33 | 1 / 1 |
| Left/right | 0.00 / 16.67 / 25.00 | 16.67 / 33.33 / 50.00 | 1 / 2 |

Left p95 pose age at these probes increased from 33.33 to 50.00 ms. Right p95 stayed at 33.33 ms, and primary moved from 16.67 to 25.00 ms. This shows larger transient skew involving the left context. It provides no measurement of accumulated drift in physical presentation.

## GPU and memory

Sparse `EXT_disjoint_timer_query_webgl2` measurements sampled one in eight rendered callbacks. Queries covered complete WebGL draws within each context and used asynchronous polling with no waits for availability. All 186 control and 208 candidate queries were valid, with no reported disjoints or unresolved queries. At most one query per context was pending after a submission. Availability was observed on later callbacks or during collection, which gives a polling bound. Actual GPU completion intervals for individual frames remain unavailable.

| Context | Samples, control / candidate | GPU elapsed median / p95 / max, control (ms) | Candidate (ms) |
| --- | ---: | --- | --- |
| Left | 60 / 54 | 3.17 / 5.29 / 15.16 | 3.58 / 11.55 / 16.90 |
| Primary | 64 / 80 | 3.04 / 11.42 / 14.18 | 2.95 / 10.96 / 13.99 |
| Right | 62 / 74 | 1.34 / 10.04 / 12.30 | 1.34 / 1.94 / 11.60 |

GPU intervals are from concurrent contexts under a different submission pattern from R30. The primary and right cadence shifts and sparse sampling limit attribution from these distributions. The left browser draw wall time was 0.50 / 0.80 / 1.00 ms control and 11.70 / 15.80 / 24.40 ms candidate (median / p95 / max). Wall time can include driver or command-buffer waits. The copied candidate performs a synchronous S3 framebuffer completeness check inside every draw. Its contribution to the observed delay is unknown.

Warmed Windows dedicated GPU process memory, summed over host and WebView2 PIDs, was 4327.93 MiB median and 4327.94 MiB sampled peak in control, and 4654.09 MiB median and 4668.46 MiB sampled peak in candidate (five samples per arm). The median increase was 326.16 MiB, with 451.54 MiB of headroom to the 5 GiB developer ceiling at the sampled peak. One invalid sample per arm occurred during shutdown, outside the measurement window. Sampling cannot establish unsampled peaks or exact per-target residency.

## Native visual evidence

Eighteen full-resolution canvas PNGs retain the normal native output for three poses and all three contexts. They were read and encoded after timing ended. The comparison sheet uses unscaled physical-pixel crops across the left/primary join and part of the interior galaxy ROI. Reviewing the three poses shows the secondary galaxy arc retained at the R29 candidate appearance, with no apparent pop between these stills. At +6.815 all three candidate native RGB buffers were pixel-identical to R29. Control also matched R29 within one encoded unit across all three. No new source-density reference or per-ray trace was rendered.

| Yaw | Left/primary rows above 20 encoded luma, control / candidate | Left/primary difference at y1034, control / candidate | Primary/right rows above 20, control / candidate |
| --- | ---: | ---: | ---: |
| +6.78 | 57 / 9 | 36.273 / 1.000 | 0 / 0 |
| +6.815 | 59 / 3 | 47.269 / 1.928 | 0 / 0 |
| +6.86 | 56 / 4 | 41.128 / 1.928 | 0 / 0 |

These are adjacent physical pixels in matched-pose stills. They establish the local seam improvement and galaxy appearance. The captured stills leave transient image jumps, source switches and compositor timing during the measured motion unobserved. [Native crop sheet](r31-runs/run-c09f85857d6b4ca799890c06aa823fa0/r31-native-join-review.png).

## Evidence and next action

Developer-only files added were [r31_browser.js](r31_browser.js), [r31_prepare.py](r31_prepare.py), [r31_run.ps1](r31_run.ps1), [r31_analyze.py](r31_analyze.py) and this report. Both staged JavaScript syntax checks and the isolated host build passed. No production or installed files changed. The [run evidence](r31-runs/run-c09f85857d6b4ca799890c06aa823fa0/) includes hashed preparation records, raw callback and pose traces, GPU queries, native captures, Windows mode results and raw memory counters. The [analysis JSON](r31-runs/run-c09f85857d6b4ca799890c06aa823fa0/r31-analysis.json) includes gap counts, distributions and per-context synchronization metrics.

**One next action.** Run one matched live-cadence comparison of the retained candidate and the same candidate with its S3 framebuffer completeness check performed once at target initialization. Preserve the draw, MSAA, selection and pixels. Use left render-return gaps and left/primary sequence skew to determine whether the per-frame check contributes to the R31 regression before visual acceptance.
