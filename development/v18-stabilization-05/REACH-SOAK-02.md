# REACH-SOAK-02 | Saturn to Rings production repair

## Cause and resolution

The retained audit is artifacts/reach-soak-02/audit.md. Preserve its storage copy, synthetic fixtures and stack evidence separately from artifacts/soak-sessions/04ece4c68ec649f6b27ddb8ee3464175. The first error was rejection of a zero-km ordinary cruise. Later exceptions read a cleared departure.

In Universe src/reach, ReachTimingRoster.ts now compares navigation anchor IDs when adding the V18 edges. Saturn and Saturn Rings share an anchor. Both directed edges are coincident. ReachTimingDefaults.json sets the expedition coincident default to 12 seconds. Correction to the initial audit: that default was previously present only in game-example. All ten pre-existing coincident directions have explicit durations which take precedence. The scientific guard in ReachExpeditionTiming.resolve is unchanged. An external timing bundle without a coincident default or these two directed rules would fail validation. The installation uses bundled settings.

ReachVoyageDirector.updateDeparture resolves and checks the incoming duration against the next index before changing elapsed time, pose, stop or departure on the boundary tick. A failure latches CruiseTimingError with pair and reason and throws once. The director ignores further updates. App.frame and App.checkpointReach in main.ts stop scheduling work and saving after this fault, including on pagehide. There is no retry or reset.

Application/ReachWebApplication.cs passes DevTools exceptions to Diagnostics/Log.cs. Each display and distinct description including stack retains its first JSON payload. Repeats are summarized on subsequent occurrences at minute intervals and at clean shutdown, with a bounded 128-entry cache. The recorder still receives individual native observations for journal aggregation. A sudden exit can lose an unflushed native count.

DeveloperTools/soak/Soak.ps1 reads plain release text. report.mjs also accepts the historical wrapped value. The structured errors total remains an observation count. The native and JavaScript channels can overlap. A terminal timing error fails immediately. After the existing 15-second missing beat alarm, another 15 seconds of recurring JS errors on that display with three independent live host and renderer samples establishes a sustained stall. Missing evidence alone remains inconclusive. The 9.5-hour requirement is unchanged.

## Validation and retention

- DeveloperTools/soak/checkpoints.mjs passed 517/517 production timing checks at the incident epoch, 160 writes and 43 invalid checkpoint cases. The injected classification error preserved the last valid departure and did not retry across 60 updates. The production director restored across Saturn departure, Rings cruise, demonstration, dwell and departure, then Mimas cruise and flyby. The reverse direction resolved to 12 seconds. Eight migration cases passed in artifacts/reach-soak-02-repair/migration.json.
- DeveloperTools/soak/test.mjs passed recorder, rotation, failure and incomplete evidence fixtures in artifacts/reach-soak-01/test-DCy3q5. Reprocessing a copy of the original session under the repair stage identified the sustained stall and the failed checkpoint separately. Native and JS counts were 423658 and 423659. LogTest.cs replayed those native counts with synthetic DevTools IDs and the original two descriptions in a short burst. Four lines including startup and the final count took 1379 bytes.
- The canonical private package is artifacts/reach-soak-02-repair/package. The stage is selected by build-local-v18-rc2.mjs --soak-02, package-local-v18-rc2.py artifacts/reach-soak-02-repair and install-v18-local-rc2.ps1 -Soak02. Preserve the previous RC2, SOAK-01 and SOAK-01B packages and backups. publish and web-dist are assembly inputs. Read.cs and its private synthetic profile support the isolated WebView2 replay in browser-replay.json. The staged leader rendered 662 iterations through the observation checkpoint with no errors.
- Universe typecheck, native publish, 127 payload entries, EXE/SCR identity, approved finale assets and timing passed. Only the binary pair, JS bundle, HTML entry, example timing file and metadata changed versus SOAK-01B. See installation-summary.json and install-verified.json for rollback paths, unchanged owner settings and nine matching LevelDB files before playback.

## Native transition PASS | Endurance INCONCLUSIVE

Session artifacts/soak-sessions/5c960cd6c4594ea3b99ed8de7744508c ran for 71.833 seconds. The native log recorded /s, the installed dist and three physical displays. The renderer IDs were 21236 left, 23496 centre leader and 21460 right. Each reported 14 beats including nine during the Rings demonstration. Mean FPS was 29.56, 29.70 and 29.67 respectively. No reported diagnostic, stall, sync anomaly, renderer replacement, context loss or checkpoint failure. See artifacts/reach-soak-02-repair/native-validation.json.

The saved Saturn departure restored writable with matching distance, trip count one and 150 estimated legs. The leader acknowledged four saves covering departure, 12-second cruise, 240-second demonstration entry and about 30 seconds of observation. Normal mouse dismissal returned 0. The host logged a second fullscreen request blocked by its single-instance guard during playback. The recorder saw 938 ms idle at startup, so automatic idle activation is unconfirmed. Short-run coverage and CPU statistics do not satisfy the endurance checks. Physical pixel quality requires owner observation. The recorder stopped and the timeout returned to 300 seconds. No overnight session was started.

### Owner observation | Deferred

The owner saw two screen flashes with approximately 3:35 remaining on the arrival countdown. They could not recall whether the flashes affected one monitor or all three. The owner accepted the transition repair and deferred investigation of the flashes.

## REACH-SOAK-03 | Deferred memory audit

The original pre-fault ISS to Saturn dwell medians rose from 2003 to 3808 MiB private RAM, 4275 to 7815 MiB private commit and 2073 to 3597 MiB dedicated GPU memory. Some destinations released allocations. Separate normal traversal from exception-driven retention in a future audit. No leak conclusion or optimization in SOAK-02.
