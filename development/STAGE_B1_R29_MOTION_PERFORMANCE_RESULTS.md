# Stage B1-R29 - targeted motion and performance proof

2026-11-16. **REVISE before advancing the performance gate. B1 remains NO-GO.** The accepted R28 candidate held the +6.815-degree seam correction through the sampled crossing, and the galaxy stayed visible. Dedicated memory was within R20's developer ceiling. The left GPU-time p95 increased from 39.27 to 54.62 ms. This run leaves sustained performance unresolved.

## Scope and controls

Starting checkpoints were Screensaver `dev/2026-11-15-host-checkpoint` at `f614d42b470f851e319c7617069cedfa2ed3e0c5` and Universe `dev/2026-11-15-rendering-checkpoint` at `291b9fa608efc727df8a24e42201fe749ca7fa0e`. R28's owner verdict authorized further developer testing. The staged payload preserves its exact S3 shader, separate source binding and 3244x2675 RGBA16F 2x MSAA source settings. New maintained files are `r29_browser.js`, `r29_prepare.py`, `r29_run.ps1`, `r29_analyze.py` and this report. The host edit was made in an isolated copy. Production files, retained evidence and existing working-tree changes were preserved. [R27 design](STAGE_B1_R27_SHARED_SOURCE_DESIGN.md), [R28 proof](STAGE_B1_R28_SHARED_SOURCE_PROOF.md), [owner manifest](R28_OWNER_VISUAL_REVIEW/MANIFEST.md).

One paired experiment used 27 yaw samples in each arm, with 0.2-degree spacing from +4 to +9 and the exact +6.815 anchor inserted. Control and candidate each used fresh isolated WebView2 processes and eight warmup frames per context at +4. The three native contexts were captured serially per pose. Camera, scene-state keys, fixture clocks, native bloom, 512-pixel guard and cylinder geometry matched. The timed full render included the ordinary sources, cube, lens, post and final crop. The candidate rendered one additional S3 target before the lens pass on the left. Native frames came from the timed draws. Padded raw and OutputPass captures used a subsequent draw from the same sources, with source refresh guarded. No ON/OFF sequence was used. [Preparation and exact pose list](r29-runs/run-acab5a62695d46a4ad053c09139628f0/r29-preparation.json).

Both arms exited 0 with all 27 matched samples valid. The repeat controls at +4, +6.815 and +9 and all offscreen trace-parity controls passed the R28 thresholds. Maximum recorded control repeat delta was one encoded unit. Candidate repeat maxima were zero. The 162 native PNGs and 18 repeat PNGs retain original physical resolution. Build and staged bundle syntax checks passed, with the existing WindowsBase and DPI manifest warnings. [Control manifest](r29-runs/run-acab5a62695d46a4ad053c09139628f0/control/run-55349e00df984f04b935cb48ec2c6cb5/r29-run.json), [candidate manifest](r29-runs/run-acab5a62695d46a4ad053c09139628f0/candidate/run-af262d7045994d99b62cb93bbd5a71ec/r29-run.json).

## Sampled seam and galaxy findings

**Proven in the captured sweep.** The known left/primary discontinuity improved around the crossing. The exact +6.815 measurement reproduced R28. Native luma counts measure adjacent physical pixels. Same-ray counts compare identical virtual coordinates in both padded guards or the same 400 offscreen probe coordinates.

| Measure | Control | Candidate |
| --- | ---: | ---: |
| +6.6 native rows above 20 luma | 46 | 2 |
| +6.8 native rows above 20 luma | 55 | 7 |
| +6.815 native rows above 20 luma | 59 | 3 |
| +6.815 native luma at y1034 | 47.269 | 1.928 |
| +7.0 native rows above 20 luma | 18 | 2 |
| Total native rows above 20 across the sweep | 331 | 146 |
| R7 probe source-choice mismatches across the sweep | 3863 | 0 |
| R7 probe RGB failures across the sweep | 3057 | 0 |
| Padded left/primary raw failures across the sweep | 9959 | 4 |
| Padded left/primary OutputPass failures across the sweep | 9694 | 2 |

At +6.815 all 400 candidate rays chose S3 on both sides, with identical UV, deflected directions, linear RGB and raw lens values. At +6.8 and +7.2, three individual adjacent rows crossed above the threshold in the candidate where the control was below it. The corresponding same-ray padded raw and OutputPass strips passed at both poses. These crossings and the inherited peak near +4.6 are adjacent-pixel observations. A steep scene gradient can cross the join even when both contexts agree on the ray. The primary/right native join and same-ray padded strips had zero differences across both arms, and candidate native RGB stayed within one unit of control throughout primary and exactly matched on right. [Per-pose metrics](r29-runs/run-acab5a62695d46a4ad053c09139628f0/analysis/summary.json), [native variant deltas](r29-runs/run-acab5a62695d46a4ad053c09139628f0/analysis/native-variant-deltas.json).

The secondary galaxy remained visible and moved across the sampled join region at the full-density S3 appearance. The interior probe spans x3520..3839, y986..1025. Across all samples, 46,511 candidate probe rays selected S3 in both contexts with exact source RGB agreement. The retained R28/R22 independent references establish the source-density comparison at their own poses. This sweep establishes agreement with the primary's full-density sector in the positive-yaw interval. No independent reference was rendered at these new poses.

The interior probe included 1,744 ray samples within one degree of the lower angular limit and 457 within one degree of the upper limit, based on the recorded half-float directions. Source selection changed as the feature moved. The only interior probe RGB failure was at +5.2, x3831/y1000, on a ray with azimuth about -94.7 degrees, outside the shared domain. It showed the same left S0 versus primary cube difference in both arms. The candidate crop sequence showed no visible flash, split or new feature pop in the inspected samples. The 0.2-degree sampling and serialized capture leave between-sample behavior and physical scanout unverified. [Native crop contact sheet](r29-runs/run-acab5a62695d46a4ad053c09139628f0/analysis/seam-review-contact.png), [short review video](r29-runs/run-acab5a62695d46a4ad053c09139628f0/analysis/yaw-sweep.avi).

## Performance and resource judgment

Twenty-seven `EXT_disjoint_timer_query_webgl2` results per context per arm were available, with no reported disjoint flag. GPU values are query elapsed intervals for the full render. CPU values are submission wall time, measured separately with `performance.now()`. Readbacks, PNG encoding and source tracing occur outside the measured interval. These separate WebView2 sessions sample one ordered sweep, and their query intervals can include scheduling variation. They do not establish a live frame rate or isolate the additional pass's GPU time.

| Context | CPU control median / p95 ms | CPU candidate median / p95 ms | GPU control median / p95 ms | GPU candidate median / p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Left | 0.90 / 1.00 | 1.20 / 1.50 | 35.91 / 39.27 | 37.78 / 54.62 |
| Primary | 0.70 / 1.07 | 0.70 / 1.00 | 32.73 / 37.76 | 32.41 / 44.96 |
| Right | 0.70 / 1.07 | 0.70 / 1.00 | 15.42 / 17.58 | 14.65 / 21.69 |

The left arm medians differ by +1.86 ms and the median of paired per-yaw differences is +3.28 ms. Left p95 increased by 15.35 ms, and the candidate's maximum query interval was 62.15 ms. Primary and right also showed higher tails despite unchanged source-pass counts. The left's extra work was one target and a measured 14 draw calls per frame. The larger tail increase matters to an advancement decision, with its attribution to the sector draw still uncertain.

Windows GPU Process Memory Dedicated Usage was summed for the recorded host and WebView2 PIDs over the middle portion of each warmed sweep. Control median was 4343 MiB (4 samples, range 4342-4433). Candidate median was 4795 MiB (5 samples, range 4787-4828), a +452 MiB process-level difference. The recorded allocation remains nine total perspective targets and about 298 MiB nominal incremental backing for the one 2x target. The process difference includes other session allocations. The candidate stayed below the observed R20 5 GiB developer ceiling in this short run. This establishes short-run memory headroom on this setup. The timing tail leaves acceptable sustained cost unproven. [R20 resource ceilings](R20_STATIC_SOURCE_PARITY_VALIDATION.md), [R29 performance samples and summaries](r29-runs/run-acab5a62695d46a4ad053c09139628f0/analysis/summary.json).

Lossless evidence includes [control native PNGs](r29-runs/run-acab5a62695d46a4ad053c09139628f0/control/run-55349e00df984f04b935cb48ec2c6cb5/captures) and [candidate native PNGs](r29-runs/run-acab5a62695d46a4ad053c09139628f0/candidate/run-af262d7045994d99b62cb93bbd5a71ec/captures), with raw strips, route traces and timer records in each arm's `metrics` directory. The AVI is a review comparison of cropped native pixels at 8 samples per playback second. Its lossy encoding and chosen playback rate are for review only.

**One next action.** After owner review, use a short paced GPU-only measurement around +6 to +7 with separate brackets for the S3 draw and the rest of the frame. Use the accepted R28 selection to determine whether the measured tail is attributable to the added pass before advancing the candidate.
