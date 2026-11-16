# Stage B1-R32 - S3 framebuffer check

2026-11-16. **GO for further developer evaluation. B1 remains NO-GO.** In the single matched comparison, moving the S3 framebuffer completeness query to the first bind of each allocation reduced left p95 render-return spacing by 41%, from 29.11 to 17.20 ms. Left gaps of at least 25 ms fell from 108 to zero. Left/primary p95 pose skew fell from 41.67 to 16.67 ms. All native captures passed the existing one-unit tolerance.

## Fixture and implementation

A used R31's measured S3 candidate with the completeness check on every S3 draw. B used that same candidate with validation after the first `setRenderTarget` bind and before `clear` or scene rendering. Three's `WebGLRenderer.setRenderTarget` allocates backing storage on demand. In [r32_s3.js](r32_s3.js), `r32ValidateS3` invalidates the cached result on target `dispose` (including `RenderTarget.setSize` reallocation) and `webglcontextrestored` (when Three rebuilds its GL state). The next bind validates before writing to the target. Incomplete status still throws `Incomplete S3` through the original draw cleanup and failure path. B recorded one left completeness check through live collection and zero on primary/right. The fixture owns a single dedicated left target for the life of each session.

The runner launched A then B once with fresh run-local WebView2 profiles, the same hash-verified R31 developer host, and the same retained R28 S3 draw, shader, selection, full source density, 2x sector MSAA, native bloom, 512-pixel guard and lensing. The host verified the 8320x2160 panorama and the R31 layout and mode records matched before and after each arm. WebView2 was 144.0.3719.93. The Screensaver and Universe revisions were `f614d42b470f851e319c7617069cedfa2ed3e0c5` and `291b9fa608efc727df8a24e42201fe749ca7fa0e`. [R30 GPU results](STAGE_B1_R30_S3_GPU_COST.md) and [R31 live cadence](STAGE_B1_R31_LIVE_CADENCE_RESULTS.md).

| Context | Display | Physical size and panorama origin | Active mode |
| --- | --- | --- | ---: |
| Left | DISPLAY1 | 3840x2160 at (0,0) | 60 Hz |
| Primary | DISPLAY3 | 2560x1440 at (3840,720) | 180 Hz |
| Right | DISPLAY2 | 1920x1080 at (6400,1080) | 75 Hz |

Each arm warmed for three seconds at +6 degrees and measured eight seconds along the same +6 to +7 degree out-and-back path in `hole-26-left`, including holds at exactly +6.815 degrees on both legs. The fixture used a common start epoch, a 120 Hz virtual pose grid and fixed scene seeds and clocks. Primary published the pose before drawing. Followers rendered the latest unseen primary sequence on their own animation callbacks. The analyzer verified that every measured follower pose matched its originating primary packet. All contexts recorded the live anchor, with left/primary/right counts of 10/17/14 for A and 12/12/12 for B. No host per-frame commands or pixel readbacks ran during timing.

## Software cadence

Return intervals are median / p95 / p99 / maximum in ms. A render return is the end of the JavaScript draw call. Warmup, boundary and missed-opportunity details are in the analysis JSON.

| Context | A return intervals | B return intervals | Callbacks A / B | Render returns A / B |
| --- | ---: | ---: | ---: | ---: |
| Left | 17.60 / 29.11 / 31.97 / 36.80 | 16.70 / 17.20 / 20.52 / 24.70 | 470 / 525 | 421 / 480 |
| Primary | 12.50 / 18.60 / 21.92 / 33.20 | 16.70 / 17.30 / 17.82 / 19.80 | 643 / 481 | 643 / 481 |
| Right | 13.20 / 23.10 / 27.90 / 32.80 | 16.70 / 17.20 / 20.56 / 24.90 | 650 / 525 | 592 / 480 |

| Left measurement | A | B |
| --- | ---: | ---: |
| Browser draw wall time, median / p95 / max (ms) | 12.00 / 16.00 / 28.20 | 0.50 / 1.00 / 1.20 |
| Render-return gaps at least 25 ms | 108/420 | 0/479 |
| Callbacks with no new pose rendered | 49 | 45 |
| Primary poses skipped within observed left sequence span | 221/642 (34.4%) | 0/480 (0%) |
| Left/primary pose-time gap, median / p95 / max (ms) | 25.00 / 41.67 / 50.00 | 0.00 / 16.67 / 16.67 |
| Left/primary pose sequence gap, median / p95 / max | 2 / 3 / 4 | 0 / 1 / 1 |

The analyzer sampled the latest returned pose on each side at common virtual ticks. The 25 ms threshold is 1.5 times the left mode period. Callback counts, skipped pose sequences and gap counts describe software opportunities. Physical presentation timestamps were unavailable, so physical drops, scanout skew and visible motion remain unverified.

**Proven in this run.** B returned 59 more left frames, used much less synchronous browser draw time, and held closer to the primary timeline. A reproduced R31's S3 candidate behavior closely (29.11 vs 29.30 ms left p95 return spacing). **Likely causal contribution.** The framebuffer query is the rendering-path difference and can account for a substantial part of the R31 slowdown under this setup. The two arms ran sequentially, and primary/right returned 162/112 fewer frames in B, reducing competing submissions. The comparison cannot partition the improvement between removal of the synchronous check and changes in cross-context scheduling.

## GPU timing and memory

Sparse WebGL2 `EXT_disjoint_timer_query_webgl2` queries covered full draws once per eight renders, with asynchronous polling. All 208 A queries and 181 B queries were valid. Both runs exited 0, with zero observed GL errors, context losses, disjoint results, skipped queries or unresolved queries.

| Context | Samples A / B | A GPU elapsed median / p95 / max (ms) | B GPU elapsed median / p95 / max (ms) |
| --- | ---: | ---: | ---: |
| Left | 53 / 60 | 3.65 / 12.30 / 12.84 | 3.59 / 3.85 / 6.71 |
| Primary | 81 / 61 | 2.83 / 10.06 / 13.52 | 2.89 / 2.92 / 3.16 |
| Right | 74 / 60 | 1.34 / 1.85 / 11.40 | 1.35 / 1.89 / 4.60 |

Windows dedicated GPU process memory, summed over recorded host and WebView2 PIDs, was 4653.79 MiB median / 4662.23 MiB peak in A and 4653.80 MiB median / 4653.80 MiB peak in B. Each arm had five measurement-window samples and one invalid shutdown reading outside that window. Sampled peaks were below the 5 GiB developer ceiling. GPU elapsed queries can include scheduling waits. B still submits the same S3 pass per left draw. These samples leave sustained utilization, power and thermals unknown.

## Native image parity

Eighteen lossless native captures covered +6.78, +6.815 and +6.86 degrees on all displays after timing. State keys also matched the corresponding R31 S3 stills. Across 42,163,200 paired pixels, eight of nine A/B images were byte-identical. The primary at +6.78 differed by one encoded unit in one pixel. Both arms matched the retained R31 candidate within one unit at every pose, with exact matches across all three displays at +6.815. The existing native repeatability threshold passed. This check exercised native output. The prior raw-buffer tolerance of `max(0.002, 1% of the larger channel magnitude)` remains the R28 gate for raw probes, which were outside this run.

The left/primary join had 9, 3 and 4 rows above 20 encoded-luma difference at the three poses in both arms, matching R31's corrected output. The primary/right join had zero such rows at every pose. The physical-pixel crop review showed matching galaxy arc and join appearance, consistent with the retained R22 appearance in R28. [Native crop review](r32-runs/run-8c47b685045a4258b3f9840b613b185a/r32-native-join-review.png) and [R28 visual proof](STAGE_B1_R28_SHARED_SOURCE_PROOF.md).

## Validation and next action

Developer files are [r32_s3.js](r32_s3.js), [r32_prepare.py](r32_prepare.py), [r32_analyze.py](r32_analyze.py) and this report. Both staged bundle syntax checks passed. An isolated JavaScript fixture verified initial validation, reuse, disposal, failed validation and retry, and revalidation after a simulated restoration event. Native rendering observed no real context-loss or resize event. The measured host and candidate hashes were verified against R31. The run used isolated payloads, and production and installed state were preserved. [Raw A evidence](r32-runs/run-8c47b685045a4258b3f9840b613b185a/control/run-1c80ea7fa915454a829d7f05cd9a6fb7/) and [raw B evidence](r32-runs/run-8c47b685045a4258b3f9840b613b185a/candidate/run-e1dd275706a8424f94235a0dbbd5bfc2/). [Full analysis](r32-runs/run-8c47b685045a4258b3f9840b613b185a/r32-analysis.json).

**One next action.** After owner review, evaluate B in an isolated multi-monitor motion session with synchronized observation of both joins and sustained GPU utilization and power logging.
