# Reach V15 consolidation results

December 2, 2026. ASTER-REACH-V15-CONSOLIDATION-01.

The isolated integration candidate is under `artifacts/v15-consolidation`. Its developer launcher accepts any of the 22 canonical V15 IDs or an ordered list. With no destination argument it runs the entire review queue. The native host and browser profile are scoped to the candidate, and the review ends at the Moon. [Developer launcher](../artifacts/v15-consolidation/Review-V15.ps1), [canonical queue](../artifacts/v15-consolidation/queue.json)

## Source provenance and merge

The source started from the verified V14 host `1bbf406e5aa179b9d3482df4a9394aeca70f494a` and Universe `91c5d372ff7cc8b1cc002eec8719535f5613d3d1`. The five accepted definition files and five corresponding sample files were copied byte-for-byte. Stage 4 contained the Stage 3 and 4 modules. ORC-1, Batch 2 and Stage 2 were merged from their separate accepted roots. [Source hashes](../artifacts/v15-consolidation/evidence/accepted-source-hashes.json), [source-input manifest](../artifacts/v15-consolidation/evidence/source-inputs.txt)

| Source | Encounter coverage | Accepted evidence |
| --- | ---: | --- |
| `v15-stage1` | 1 | [ORC-1 restart](REACH-V15-STAGE1-RESTART-RESULTS.md) |
| `v15-stage1-batch2` | 5 | [Batch 2](REACH-V15-STAGE1-BATCH2-RESULTS.md) |
| `v15-stage2` | 5 | [Stage 2](REACH-V15-STAGE2-RESULTS.md) |
| `v15-stage3` | 5 | [Stage 3](REACH-V15-STAGE3-RESULTS.md) |
| `v15-stage4` | 6 | [Stage 4](REACH-V15-STAGE4-RESULTS.md) |
| `v15-cold-entry-fix` | Point-program preparation and fallback | [Accepted shader proof](REACH-V15-COLD-ENTRY-FIX-RESULTS.md) |

- `ReachV15Preview.ts` and `ReachVoyageDirector.ts` register unified `v15:l-v15-<id>` preview tokens, authored point aim, and batch-specific hold dispatch through the accepted definitions. The V14 route keeps the 185-stop registry and its existing numeric jump tokens.
- `ReachStage1.ts` merges information-card and camera dispatch. `ReachStage1View.ts` merges all samples and activation radii. Batch 2 had reused effects 49 and 50 for NGC 3314 foreground dust and Cloud-9 H I brightening. Those effects now use 53 and 54. The original shader arithmetic and Stage 3/4 effects 49-52 are preserved and verified in source. `main.ts` carries forward NGC 55's suppression of the inherited farther sprite and its cloud contribution for the accepted nearer Cepheid anchor.
- `JourneyState.ts` merges the V15 landmark and authored-departure validation and preserves the accepted deep-transient coordinate allowance in preview queues. `main.ts` uses one isolated checkpoint key per ordered queue. The combined route, including its key and token grammar, is developer-only. The production parser rejects its checkpoints.
- `Engine.ts` and `ReachStage1View.ts` retain the accepted asynchronous preparation. They compile the exact upcoming point material against the scene-pass target, reflect after readiness, and reuse it at activation. Geometry generation and uploads still occur at entry. The single pending material per context retains the accepted two-second deadline, disposal and fallback. Program-key probes, timing hooks and batch-specific profile switches are absent from the ordinary bundle.
- The isolated native changes are in `Program.cs`, `ReachWebApplication.cs`, `JourneyStateStore.cs`, `JourneyReset.cs`, and `ReachVisualConfiguration.cs`. They constrain this executable to the V15 queue and use a separate mutex, state folder and WebView2 paths. The nonactivating option is used by the test harness. The interactive launcher runs the probe-free bundle.

[Queue registration](../artifacts/v15-consolidation/Universe/src/reach/ReachV15Preview.ts), [voyage dispatch](../artifacts/v15-consolidation/Universe/src/reach/ReachVoyageDirector.ts), [app dispatch](../artifacts/v15-consolidation/Universe/src/main.ts), [point materials](../artifacts/v15-consolidation/Universe/src/reach/ReachStage1View.ts), [checkpoint validation](../artifacts/v15-consolidation/Universe/src/reach/JourneyState.ts), [source verification](../artifacts/v15-consolidation/evidence/source-verification.log)

## Encounter preservation and checkpoints

All 22 identities, cards, holds, activation radii, and position/color/sample-parameter SHA-256 digests match their accepted source candidates. Tests compared 528 pose samples over both directions and the full authored progress range. They also reconstructed 330 single-encounter checkpoints and 66 checkpoints in the all-22 order across cruise, observation and departure, comparing both the restored camera and the next update. The ordinary V14 parser rejected the V15 checkpoints. [Content parity results](../artifacts/v15-consolidation/evidence/content-parity.json), [checkpoint evidence](../artifacts/v15-consolidation/evidence/checkpoint-reconstruction.json)

## Native soak, preparation and repeat performance

The continuous native soak ran for about 20 min 13 s after its first sample on one host, one disposable WebView2 profile, and one panorama session. It used 12-second developer cruise legs and the full authored holds. All 22 encounters rendered and disposed on the 3840 x 2160, 2560 x 1440, and 1920 x 1080 views. That gives 66 first draws and 66 releases. Every activation matched the primary sequence. Every first point draw occurred at positive opacity with the accepted point count. [Native soak](../artifacts/v15-consolidation/evidence/soak.json), [timeline](../artifacts/v15-consolidation/evidence/soak-timeline.jsonl), [checks](../artifacts/v15-consolidation/evidence/native-verification.log)

Across the soak, adjacent entry intervals were 33.30 / 33.40 / 33.40 / 33.50 ms (min / median / p95 / max). Renderer callbacks through the first draw took 2.90 / 5.00 / 11.30 / 11.80 ms. The full holds averaged 29.999-30.003 FPS per display. Preparation took 10.6-252.9 ms, with sampled renderer gaps at most 33.5 ms and synchronous program queries up to 2.9 ms during reflection. All 66 prepared program keys and IDs matched at activation, with zero link calls at first draw. The 22 V15 entries share one point-material configuration per context. Three.js assigns fresh internal shader IDs after disposal, so the exact-key comparison pairs preparation and draw within each visit. [Renderer metrics](../artifacts/v15-consolidation/evidence/native-entry-analysis.json), [native summary](../artifacts/v15-consolidation/evidence/native-summary.json)

| Independent 22-second control | Cold entry (ms) | Repeat entry (ms) |
| --- | ---: | ---: |
| ORC-1 | 33.4-33.4 | 33.3-33.4 |
| Infinity Galaxy | 33.4-33.4 | 33.3-33.4 |

The repeat tests restored a pre-entry cruise checkpoint in the same session after normal disposal. Entry time uses the larger of the preceding and following renderer intervals. Shader diagnostics stayed enabled. Timing is based on the WebView2 renderer's frames and GL wall intervals. Panel scanout and observer acceptance remain outside this consolidation measurement.

### Disposal and memory

Each encounter detached its point layer and disposed geometry, material and the scoped Three.js program. Peak live point attributes were 1,066,968 bytes on a view. At most one upcoming material was held per view and the final sample had zero pending materials and zero active layer bytes. Baseline renderer counts at the first and final releases were:

| View | Geometry first / final | Textures first / final | Programs first / final |
| --- | ---: | ---: | ---: |
| 1920 x 1080 | 44 / 44 | 15 / 15 | 22 / 22 |
| 2560 x 1440 | 44 / 44 | 15 / 15 | 22 / 22 |
| 3840 x 2160 | 43 / 43 | 15 / 15 | 21 / 21 |

These counters describe scoped WebGL resources. WebView2 process private bytes and driver-cache residency were outside the measurement. The timeline also contains sampled JS heap for inspection. [Release records and memory](../artifacts/v15-consolidation/evidence/soak.json), [time series](../artifacts/v15-consolidation/evidence/soak-timeline.jsonl)

The saver monitor recorded 0 active samples out of 672. 0 display activations had an active-saver sample within 2.4 seconds. The per-entry overlap classification is in the renderer metrics. [Saver monitor](../artifacts/v15-consolidation/evidence/soak-saver.jsonl)

An independent launch of the ordinary bundle established the expected panorama layout and displayed ORC-1 with an isolated checkpoint. Its live pages exposed zero validation probes. [Uninstrumented smoke](../artifacts/v15-consolidation/evidence/ordinary.json), [left image](../artifacts/v15-consolidation/evidence/ordinary-orc1-3840x2160.jpg), [primary image](../artifacts/v15-consolidation/evidence/ordinary-orc1-2560x1440.jpg), [right image](../artifacts/v15-consolidation/evidence/ordinary-orc1-1920x1080.jpg)

### All-encounter playback

| Stop | Hold (s) | Points per display | Entry interval across displays (ms) |
| --- | ---: | ---: | ---: |
| `l-v15-orc1` | 44 | 12,380 | 33.3-33.4 |
| `l-v15-ngc3314` | 38 | 13,350 | 33.4-33.4 |
| `l-v15-cloud9` | 35 | 12,600 | 33.4-33.4 |
| `l-v15-ngc4651` | 40 | 13,150 | 33.4-33.4 |
| `l-v15-ngc55` | 38 | 10,266 | 33.4-33.4 |
| `l-v15-am0644` | 40 | 13,600 | 33.4-33.4 |
| `l-v15-arp194` | 39 | 14,075 | 33.4-33.4 |
| `l-v15-jo206` | 41 | 13,792 | 33.3-33.4 |
| `l-v15-ic3418` | 36 | 10,500 | 33.4-33.4 |
| `l-v15-ngc4490` | 38 | 14,170 | 33.3-33.4 |
| `l-v15-ngc4676` | 40 | 15,780 | 33.3-33.4 |
| `l-v15-at2022cmc` | 40 | 8,525 | 33.3-33.4 |
| `l-v15-ngc3079` | 40 | 13,650 | 33.4-33.4 |
| `l-v15-pictora` | 44 | 15,696 | 33.3-33.4 |
| `l-v15-holmberg2x1` | 39 | 8,785 | 33.3-33.4 |
| `l-v15-at2018cow` | 39 | 11,722 | 33.3-33.4 |
| `l-v15-infinity` | 48 | 29,638 | 33.4-33.4 |
| `l-v15-leda074886` | 42 | 18,677 | 33.4-33.4 |
| `l-v15-rbh1` | 46 | 15,030 | 33.3-33.4 |
| `l-v15-n6946bh1` | 49 | 13,581 | 33.3-33.4 |
| `l-v15-ngc4214` | 45 | 18,985 | 33.4-33.4 |
| `l-v15-ngc1569` | 45 | 19,965 | 33.4-33.5 |

## V14 regression and production-state checks

- TypeScript, both offline web bundles, and the native Release build passed. The build retains the existing Vite size advisory, WindowsBase reference warning, and WinForms DPI warning. [TypeScript](../artifacts/v15-consolidation/evidence/typecheck.log), [ordinary bundle](../artifacts/v15-consolidation/evidence/web-build.log), [native build](../artifacts/v15-consolidation/evidence/native-build.log), [artifact hashes](../artifacts/v15-consolidation/evidence/build-identity.json)
- The V14 production replay matched the accepted route fingerprint across 185 stops, 368 directed legs, 1,767 checkpoint reconstructions and 1,076 spatial reconstructions. The 185 numeric jump identities matched, including Hercules A as permanent turnaround at token 176. V14 arrival checks passed 82 boundaries, retained V13 checks passed 80, and queue and panorama contract checks passed. [V14 replay](../artifacts/v15-consolidation/evidence/test-production-cycle.log), [jump registry verification](../artifacts/v15-consolidation/evidence/test-consolidation.log), [V14 arrivals](../artifacts/v15-consolidation/evidence/test-arrivals.log), [V13 arrivals](../artifacts/v15-consolidation/evidence/v13-arrivals.log), [queue and panorama checks](../artifacts/v15-consolidation/evidence/test-reach-dev-path.log)
- The ordinary candidate bundle passed 41 offline single-display V14 restores and four startup/recovery fixtures. An isolated copy of the stock host passed the existing native checkpoint, display and temporary reset fixtures. All four consolidation host launches exited with code 0 and a closed diagnostic port. The final process check found no consolidation host or browser child. [Offline restores](../artifacts/v15-consolidation/evidence/v14-offline.log), [stock native self-tests](../artifacts/v15-consolidation/evidence/v14-native-status.log), [native verification](../artifacts/v15-consolidation/evidence/native-verification.log), [process closeout](../artifacts/v15-consolidation/evidence/process-closeout.json)
- The installed V14 payload, Windows selection, owner settings, live LevelDB fingerprints, journey archive, and both 101-file rollback copies matched preflight. All 2,638 fingerprinted files across the accepted V15 batches and shader proof matched. Both production source revisions remained at the V14 baseline. [Owner and rollback integrity](../artifacts/v15-consolidation/evidence/owner-after.log), [accepted inputs integrity](../artifacts/v15-consolidation/evidence/accepted-after.log)

## Remaining limitations and review gate

The correction covers the point material. Secondary meshes such as the SMC X-1 donor and VFTS 352 contact surface, and other renderer passes, retain their current first-use paths. Fullscreen cold restore, extension absence and late preparation retain the accepted normal-render fallback. This is a developer queue. Production itinerary placement and final integrated-route acceptance remain for a later review.

Stop for owner and Aster review before production route integration.
