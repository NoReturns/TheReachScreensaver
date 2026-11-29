# REACH V14 integration results

Local production candidate for owner and Aster review. The route has 185 destinations and 368 directed legs. Hercules A is the final outbound destination, and the return retraces the outbound stops. The staged package is in [artifacts/v14-integration/stage](../artifacts/v14-integration/stage/). Its [manifest](../artifacts/v14-integration/stage/PAYLOAD-SHA256.json) covers 100 payload files, including byte-identical self-contained Windows x64 EXE and SCR files.

## Route and stable jump tokens

- The outbound sequence through M33 X-7 retains the relative order of all 118 V13 stops in that prefix. VFTS 352 was inserted in the Large Magellanic Cloud as accepted in Stage 1. Virgo A and M87* are consecutive outbound, in that order.
- The extragalactic tail was chosen using modeled three-dimensional positions at a fixed reference epoch. It preserves the Virgo A / M87* pair and forces Hercules A to the end. With the same endpoint constraint, the selected order cuts the comparison round trip from 1.4795e24 km to 8.8463e23 km, a 40.2% reduction. The heuristic is a practical local optimization. Quipu, Sunburst Arc, J0313-1806, 3C 273 and NGC 1275 are ordinary stops. [Route order and comparison](../artifacts/v14-integration/evidence/ordering.json).
- Destination Jump verified all 185 numeric selections against their production identities. Every token from 0 through 163 matches the V13 registry. Added direct trips and return queues also ran through observation and departure. [Registry](../artifacts/v14-integration/evidence/registry.json) and [jump validation](../artifacts/v14-integration/evidence/jumps.log).

| Token | Destination | Token | Destination |
| --- | --- | --- | --- |
| 164 | VFTS 352 | 175 | Sloan Great Wall |
| 165 | Hanny's Voorwerp | 176 | Hercules A |
| 166 | Quipu | 177 | 3C 273 |
| 167 | Bullet Cluster | 178 | J0313-1806 |
| 168 | Abell 1367 orphan cloud | 179 | NGC 1052-DF2 |
| 169 | Einstein Cross | 180 | AT2017gfo / GW170817 |
| 170 | Abell 3376 | 181 | Integral Sign Galaxy (UGC 3697) |
| 171 | Supernova Refsdal | 182 | NGC 5291 |
| 172 | Sunburst Arc | 183 | NGC 6240 |
| 173 | NGC 1275 | 184 | AT2022tsd (Tasmanian Devil) |
| 174 | Boötes Void | | |

## Continuity and source preservation

- The new encounters passed 82 arrival handoffs across both clocks. The largest final-cruise to first-observation target movement was 0.098 px at 2560 x 1440. Consecutive aim changed by at most 0.00725 degrees, and relative apparent size changed by at most 0.091%. The scoped point layer persisted across each handoff. The retained V13 route separately passed 80 production arrival checks. [V14 handoffs](../artifacts/v14-integration/evidence/arrivals.json) and [V13 continuity](../artifacts/v14-integration/evidence/retained-v13-continuity.log).
- The sibling Universe checkout has the integrated runtime. All rendering and art source outside the route, director and checkpoint modules is byte-identical to the accepted Stage 4R2 source. The J0313-1806 position and both transient camera treatments are preserved. All 516 accepted public asset files match. Original artwork and scientific reference credit remain documented in [package attribution](../artifacts/v14-integration/stage/ATTRIBUTION.md). [Source comparison](../artifacts/v14-integration/evidence/source-fidelity.json).
- TypeScript, the offline web build and the self-contained native build passed. The packaged JS contains the V14 key, and review fixture markers are absent. The existing Vite chunk size advisory, MSBuild WindowsBase reference warning and WinForms DPI warning remain. Staged host checkpoint validation and one- through four-display contract fixtures passed. [Build evidence](../artifacts/v14-integration/evidence/web-build.log), [native build](../artifacts/v14-integration/evidence/native-release.log), [checkpoint fixture](../artifacts/v14-integration/evidence/journey-checkpoint.log) and [display fixtures](../artifacts/v14-integration/evidence/web-display.log).

## Accelerated playback and voyage model

The continuous accelerated traversal ran all 368 directed legs in order. It logged 1,767 checkpoint reconstructions, including 1,076 checkpoints for spatial scenes, and checked that each reconstructed director followed the same next update as the uninterrupted run. The reconstruction coverage includes cruise, observation and departure for every new stop, on both passes where applicable. Hercules A was reached outbound once, changed direction on arrival, used its full 45-second authored observation, and departed inbound for Hoag's Object. Arrival at Earth completed one round trip with the odometer equal to the sum of the recorded legs. [Cycle output](../artifacts/v14-integration/evidence/cycle-result.json) and [runner log](../artifacts/v14-integration/evidence/production-cycle.log).

The simulated camera logged 4.4232e23 km outbound and the same inbound, for an 8.8463e23 km round trip (93.51 billion light-years in the route model). These are distances from the game's representative coordinates. The longest directed leg is between J0313-1806 and the Bullet Cluster, about 1.0672e23 km. Production duration below uses each leg's destination timing, each source's observation and departure, and all authored holds, including the 968 seconds of new holds across the 21 distinct stops. The outbound clock ends on arrival at Hercules A, before its observation.

| Production timing draw | Earth to Hercules A | Round trip | Round-trip travel | Round-trip observation | Round-trip departure |
| --- | ---: | ---: | ---: | ---: | ---: |
| Minimum | 13.25 h | 26.47 h | 78,660 s | 13,065 s | 3,554 s |
| Midpoint | 29.04 h | 58.02 h | 185,835 s | 19,483 s | 3,554 s |
| Maximum | 44.84 h | 89.57 h | 293,010 s | 25,901 s | 3,554 s |

The bounds use all-minimum and all-maximum timing draws. Time spent paused, loading or with the screensaver closed is outside this model.

## Native three-monitor soak

One Windows host session ran for 490.6 seconds on a GeForce RTX 4080 SUPER with a 3840 x 2160 left display, 2560 x 1440 primary, and 1920 x 1080 right display. The host used non-activating test windows and a disposable root and WebView2 profile. It played the exact packaged web build. The first 25 seconds ran continuously from Earth. The fixture then sought production cruise checkpoints and played through arrival, observation, departure and release for all 21 new encounters. Most authored holds and departures ran at 5x. Both transients and the two Hercules A passes ran at normal playback speed. Frame sampling used no screenshot capture. [Soak summary](../artifacts/v14-integration/evidence/native-soak-summary.json) and [raw trace](../artifacts/v14-integration/evidence/native-soak.jsonl).

| Normal-speed visit | Mean FPS left / primary / right | Worst observation p99 | Longest observation interval | Largest entry interval |
| --- | --- | ---: | ---: | ---: |
| AT2022tsd | 30.00 / 30.00 / 30.00 | 38.9 ms | 40.6 ms | 202.1 ms |
| AT2017gfo / GW170817 | 30.00 / 30.00 / 30.00 | 35.2 ms | 35.6 ms | 38.4 ms |
| Hercules A, first pass | 30.00 / 30.00 / 30.00 | 35.2 ms | 35.4 ms | 38.3 ms |
| Hercules A, repeat | 30.00 / 30.00 / 30.00 | 35.1 ms | 35.5 ms | 37.0 ms |

- Mean observation cadence across all visits and displays was 29.99-30.02 FPS. The two followers held 30 FPS at both transients without the Stage 4R2 lossless capture overhead. AT2022tsd had the largest entry interval. VFTS 352 also reached 181.9 ms on entry. The 61.1 ms Hercules A p99 measured in Stage 3 did not recur in this run. The current p99 applies to the two measured turnaround holds on this machine.
- The three displays shared one panorama session. Sampled sequence skew was at most one frame, and geometry hashes matched across all displays at all 22 visits. In 36 same-sequence peer samples during observation, camera pose, target and authored progress matched. Each display deleted and detached all 22 scoped point layers and disposed their materials. The settled view had no resident scoped layer. There were zero WebGL context losses or sampled external asset URLs.
- Live WebGL texture counts stayed at 14-15 per display. Geometry counts stayed between 40 and 48, with 42-45 settled. System-wide GPU memory was 5,475-5,553 MiB. Process-tree private memory was 3,559 MiB at startup, fell to 2,845 MiB at one minute and ended at 3,314 MiB. Resource disposal and GPU counters were stable over this soak. Longer-run process-memory behavior remains unmeasured.

## Offline package, fresh journey and rollback

- A single-display browser fixture served the staged bundle over loopback with external access blocked. It restored 41 ordinary observation checkpoints covering the 21 new encounters in the applicable directions. It also exercised an empty V14 key and malformed, prior-version and preview checkpoints. The native reset fixture ran the assembled production executable against a separate profile and confirmed both a zero-stat Earth start and byte-identical V13 fixture checkpoint and marker retention. [Offline observations](../artifacts/v14-integration/evidence/single-display.json) and [native reset result](../artifacts/v14-integration/evidence/journey-reset.stderr.log).
- A fresh Earth checkpoint under `the-reach:journey:v14` has zero completed distance and zero round trips. The [fresh fixture](../artifacts/v14-integration/evidence/fresh-v14.json) is outside the payload. The staged release will create its own checkpoint when first run in an environment without a V14 key.
- The pre-validation V13 checkpoint was archived byte-for-byte as both the raw LevelDB value and UTF-8 JSON in local private rollback storage. The installed V13 payload and a private V13 payload copy passed all 100 manifest entries. Both original rollback copies passed all 101 files against their recovery receipt. Windows selection, enabled state, 300-second idle timeout, existing resume-security value, and owner settings matched the preflight. [Archive receipt](../artifacts/v14-integration/evidence/checkpoint-archive.log) and [integrity results](../artifacts/v14-integration/evidence/owner-integrity.log).
- The installed V13 checkpoint continued its Neptune cruise during the work. A read-only post-check found 59.871 seconds of continuous progress on the same leg, with unchanged odometer and round-trip totals. Only the live WebView2 journal fingerprint changed. Earlier journey records remained byte-identical and the live store had no V14 key or pending V14 reset marker. The archive retains the exact pre-validation V13 checkpoint. [Readback](../artifacts/v14-integration/evidence/owner-checkpoint-readback.log).

The staged package and integrated source are ready for owner and Aster review. Installation and activation remain at the owner review gate.
