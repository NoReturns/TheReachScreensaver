# Stage B1-R30 - Isolated S3 GPU cost

2026-11-16. **Performance verdict: GO for a bounded live-cadence developer check. B1 remains NO-GO.** On the tested machine, the additional S3 pass cost **3.73 ms median, 4.59 ms p95 and 4.78 ms maximum**. The full left-frame median increased by **3.13 ms**. The observed peak dedicated memory was **4531 MiB**, 589 MiB below the 5 GiB developer ceiling.

## Execution state

Screensaver was at `f614d42b470f851e319c7617069cedfa2ed3e0c5` on `dev/2026-11-15-host-checkpoint`. Universe was at `291b9fa608efc727df8a24e42201fe749ca7fa0e` on `dev/2026-11-15-rendering-checkpoint`. The existing working-tree changes and prior evidence were preserved. The machine reported Windows build 19045, NVIDIA GeForce RTX 4080 SUPER with driver 621.01, and WebView2 runtime 144.0.3719.93.

Both arms used the native 8320x2160 desktop. In physical panorama coordinates the left monitor was 3840x2160 at (0,0), the primary was 2560x1440 at (3840,720), and the right was 1920x1080 at (6400,1080). The fixture retained `hole-26-left`, composition shift 1216, native bloom, a 512-pixel guard, 2x sector MSAA, and the R28 source density and rendering equations. Control and candidate scene and camera state keys matched for all contexts and ticks, including fixture seeds and shader clocks. The candidate retained the exact R29 copy of the R28 selector, S3 target and draw. [R28 shared-source proof](STAGE_B1_R28_SHARED_SOURCE_PROOF.md) and [R29 motion and performance results](STAGE_B1_R29_MOTION_PERFORMANCE_RESULTS.md).

The measured run used fresh isolated WebView2 sessions, control then candidate. Each arm completed 108 batches of three frames, with 12 warmup and 96 measured frames per monitor. Matched pairs visited +6.0, +6.2, +6.4, +6.6, +6.815 and +7.0 degrees, repeating that schedule eight times during measurement. Each left pair used one full-frame time query and one component measurement at the same pose. Primary and right used full-frame queries on both ticks. The host dispatched left, primary and right in order. Both arms exited 0.

Two startup attempts produced zero rendering or timing samples. The first was rejected by the host's sandbox directory naming rule. After correcting the runner, the restricted launch reached native display enumeration and failed to initialize the WebView2 controller with `0x8000FFFF`. The measured run used the local desktop outside that restriction, with its own sandbox profiles and payloads. [First startup record](r30-runs/run-5d9f0d281a734042868b37f6a87d8683/control/r30-run.json) and [WebView2 startup evidence](r30-runs/run-723c7e6c9958489cb040a15603ce6d1f/control/run-6d28d9d2d86c42ceb8fccb2db383b790/logs/).

## GPU timing

WebGL2 `EXT_disjoint_timer_query_webgl2` supplied all elapsed GPU measurements. The S3 interval brackets target bind, clear, scene rendering and restore, including work enqueued during the multisample target transition. The left remainder sums the intervals before and after that draw on the same component tick. Control uses the corresponding split at the lens pass entry. Queries within a context never nest or overlap. The full-frame and component rows come from adjacent matched-pose frames, so individual elapsed intervals can vary with scheduling. Percentiles use linear interpolation.

| GPU interval | Samples per arm | Control median / p95 / max (ms) | Candidate median / p95 / max (ms) |
| --- | ---: | ---: | ---: |
| Left full frame | 48 | 27.73 / 29.88 / 32.35 | 30.86 / 33.09 / 36.09 |
| Left remainder | 48 | 27.53 / 30.45 / 30.65 | 27.43 / 29.41 / 31.80 |
| Left before S3 boundary | 48 | 17.51 / 19.69 / 19.98 | 16.96 / 18.81 / 20.43 |
| Left after S3 boundary | 48 | 10.23 / 11.78 / 12.39 | 10.11 / 12.17 / 14.07 |
| Additional left S3 draw | 48 candidate | None | 3.73 / 4.59 / 4.78 |
| Primary full frame | 96 | 26.91 / 32.45 / 38.10 | 26.52 / 30.90 / 32.29 |
| Right full frame | 96 | 13.44 / 17.42 / 22.39 | 12.25 / 16.06 / 16.85 |

**PROVEN for this run.** All 336 control and 384 candidate queries were valid. No observed disjoint flags, GL errors or context losses occurred. The extra draw cost 2.24-4.78 ms across all component frames and 3.80 ms median (4.15 ms p95, 4.18 ms max, eight samples) at +6.815 degrees. The median of the paired left full-frame differences was +3.30 ms. The median paired difference for the remainder was +0.28 ms. Subtracting the corresponding same-yaw S3 component time from each full-frame difference left a median of -0.44 ms across 48 pairs. The intervals support an approximately 3-4 ms recurring GPU cost for the additional pass under the sampled conditions.

**LIKELY.** The R29 +15.35 ms left p95 increase was predominantly workload scheduling or timing variation around a smaller repeatable S3 cost. The R30 left p95 increase was +3.20 ms, the largest isolated S3 interval was 4.78 ms, and primary/right p95 fell in R30. In R29 both scheduling controls had higher p95 despite unchanged source render counts. **UNKNOWN.** R30 cannot reconstruct the exact cause of individual R29 tail samples. The cadence, sampled yaw range and surrounding capture work differed between the two runs.

## Scheduling and CPU submission

The target was one three-monitor batch every 250 ms. The next deadline used the actual batch start and host completion, avoiding catch-up bursts. Before submitting a frame, the browser polled earlier elapsed queries for that context. All prior results were available at the next submission and all final collections completed. There were zero deferred frames and zero 250 ms host dispatch overruns.

| Host measurement (ms) | Control | Candidate |
| --- | ---: | ---: |
| Actual batch spacing min / median / p95 / max | 249.92 / 252.49 / 265.47 / 265.93 | 249.94 / 252.24 / 265.44 / 266.50 |
| Deadline lateness median / p95 / max | 2.55 / 15.47 / 15.93 | 2.25 / 15.47 / 16.50 |
| Host batch dispatch median / p95 / max | 5.36 / 6.52 / 6.69 | 5.33 / 6.55 / 7.38 |
| Left browser CPU submission median / p95 / max | 0.50 / 0.80 / 1.00 | 1.00 / 1.23 / 1.40 |

The query availability check measures carryover within each context. GPU work from the three contexts, desktop compositing and other processes can still share the adapter. Elapsed queries measure GPU-side intervals that can include scheduling waits. The paced fixture samples roughly four batches per second, with no R29 readback or source-tracing work in the frame loop. These timings establish the repeated incremental cost on this setup. Actual production presentation cadence and GPU headroom under sustained load remain unknown.

## Dedicated GPU memory

| Windows dedicated GPU process memory (MiB) | Samples | Median | Sampled peak | Range |
| --- | ---: | ---: | ---: | ---: |
| Control host and recorded WebView2 PIDs | 16 | 4271.95 | 4271.95 | 4205.32-4271.95 |
| Candidate host and recorded WebView2 PIDs | 16 | 4531.28 | 4531.29 | 4531.10-4531.29 |
| Candidate minus control | | +259.34 | +259.34 | |

The Windows `GPU Process Memory(*)\Dedicated Usage` counter was filtered to the host and WebView2 PIDs during the warmed measurement window. There was one invalid counter reading after candidate shutdown, excluded from the table. The valid candidate samples were stable and within the ceiling. Peak means the largest counter sample, so unsampled transients remain unknown. The process-level increase includes session allocation differences and cannot establish exact S3 residency.

The candidate added one 3244x2675 RGBA16F target with depth and 2x MSAA, about 298 MiB nominal resolved and multisample backing on the R28 model. Sector instances increased from 3/3/2 to 4/3/2, and the additional left scene render issued 14 draw calls on every fixture frame. Primary and right reused existing targets. [R20 developer resource bounds](R20_STATIC_SOURCE_PARITY_VALIDATION.md).

## Evidence and next action

Developer-only changes are [r30_gpu.js](r30_gpu.js), [r30_prepare.py](r30_prepare.py), [r30_run.ps1](r30_run.ps1), [r30_analyze.py](r30_analyze.py) and this report. The fixture host and bundles were staged under `C:\Storage\Screensaver\artifacts\r30-build-99bb937506b14c2cbda54d1f279aa1a3`. The build and JavaScript syntax check passed. The preparation verified the retained R29 payload, browser and host hashes, and the runner verified the copied arm payloads. Production files and installed state were preserved.

Run evidence is under `C:\Storage\Screensaver\development\r30-runs\run-27a417b81dfc4b0fa02fd33bf24d35f0`. The [analysis](r30-runs/run-27a417b81dfc4b0fa02fd33bf24d35f0/r30-analysis.json) includes paired deltas, per-context scheduling, anchor distributions and filtered memory samples. The [control](r30-runs/run-27a417b81dfc4b0fa02fd33bf24d35f0/control/run-1185c4d5eceb4d9d8e160880a4f885d6/) and [candidate](r30-runs/run-27a417b81dfc4b0fa02fd33bf24d35f0/candidate/run-bc644fd3fac84b62b52f9eeaac0a1bc0/) each retain raw queries, frame state keys, host schedule, counters, logs and execution records.

**One next action.** Run one short matched control/candidate developer check at native presentation cadence on the same three monitors. Measure actual presentation intervals and missed frames while crossing +6.815 degrees to determine whether the 3-4 ms added work affects visible motion.
