# Reach V17 foundation results

**ASTER-REACH-V17-FOUNDATION-01 | December 4, 2026 | Accepted by Aster**

The foundation corrects the saved-distance limit, moves the release validation tools into version control, and prepares stage previews for V17. It adds no destination. The installed V16 production package, checkpoints, settings, rollback archives and Windows screensaver selection were not changed. The paired Universe commit is `98af9e6867244a8721dff1bb9bb42cc27d27b69d`.

## Corrections

### Cumulative distance in saved journeys

The checkpoint parser rejected any journey with more than 1e25 km of completed travel. One V16 round trip covers 1.8395e24 km, so a continuous journey reaches that limit in its sixth trip, after about 16.7 days of cumulative playback. A rejected checkpoint keeps its stored bytes, but the next start begins a fresh voyage at Earth that cannot save.

The accepted total is now:

    completedKm <= (roundTrips + 1) * 2 * stops * 1e25 km

A completed round trip has `2 * (stops - 1)` legs, and the existing 1e25 km limit still applies to each leg. The director completes the last leg and increments the trip count in the same update, so a valid total cannot exceed the bound at a trip boundary. Every total accepted before is still accepted. The checkpoint schema, the V16 journey key, the 1,000,000-trip cap and the other malformed-data checks are unchanged.

### Validation tools

| Tool | Purpose |
| --- | --- |
| Universe `scripts/test-reach-production-cycle.mjs` | Replays one complete production round trip, rebuilds its checkpoints, and checks totals above the former limit. |
| Universe `scripts/reach-production-release.json` | Independently recorded production counts, route order and token checksums for the replay. |
| [`DeveloperTools/native`](../DeveloperTools/native) | Runs an isolated host fullscreen with a disposable profile and checks cadence, restoration, jumps, previews and shutdown. |
| [`DeveloperTools/release/package-manifest.py`](../DeveloperTools/release/package-manifest.py) | Writes or checks a package's `PAYLOAD-SHA256.json`. |

Two stale Universe assertions were corrected: 164 to 230 production stops, and itinerary version 10 to 16. Usage is in the [developer tools guide](../DeveloperTools/README.md#production-replay-native-checks-and-package-manifest).

### V17 stage previews

The host checks the syntax of developer queue tokens, and the Universe bundle decides which destinations exist. Universe recognises `v17-stage1` to `v17-stage4` with empty stop lists. The launcher selects a staged V17 package with 250 stops when one exists, then V16, then V15. Staged production jumps still accept numeric tokens only.

## Validation

| Check | Result |
| --- | --- |
| Production replay | 230 destinations, 458 legs, 2,333 restorations (1,636 authored encounters). Order, checksum, legs, steps and timing matched the V16 integration receipt. |
| Totals above 1e25 km, simulated | 14 checkpoints in observation, flyby, departure and cruise restored, advanced and saved again. Totals stayed valid through 10,000 accumulated trips. |
| Totals above 1e25 km, native host | A 1.2e25 km journey restored mid-cruise, completed its leg, saved 1.2014e25 km and retained it after a clean exit and restart. |
| Malformed checkpoints | Invalid totals, trip counts and legs were rejected. A rejected checkpoint stayed byte-identical. |
| Migration suites | Journey (V1-V3), V4, V9, V12, V13 integration and V13 continuity passed. |
| Destination jumps | All 230 tokens passed in simulation. Tokens 87, 217 and 229 passed natively. |
| Stage previews | All V16 stage previews resolved in simulation. CK Vulpeculae and the V11 SN 1987A preview played natively with no journey key written. |
| Token gate | Twelve malformed queues stopped in the host. Well-formed unknown V17 destinations were rejected by the bundle. |
| Native cadence | 29.93-30.08 FPS across 1920x1080, 2560x1440 and 3840x2160. |
| Package manifest | The tool reproduced the accepted 104-file V16 manifest byte for byte. |
| Owner state | 9,683 fingerprint entries matched before and after. |

Local evidence is under the ignored `artifacts/v17-foundation` directory.

## Deviations and side effects

- Ordinary playback and unstaged previews append to the owner's daily log and read the owner's display settings, even with a disposable WebView2 profile. The host resolves that folder independently of the environment.
- The host now passes V12-V16 stage tokens to the bundle as well as V17. It previously stopped after V11. Production bundles still refuse stage previews.
- The one-off V16 gallery, review-fix, checkpoint-scan and rollback modes of the replay were not promoted.
- The harness uses Windows PowerShell 5.1 in place of `pwsh`.
- The existing V9 integration suite rewrites two tracked files in `development/v9-live-evidence`. They were restored after the run.

## Remaining limitations and deferred items

- Installed V16 keeps the former limit. The correction ships with V17, which begins its own journey. No V16 maintenance release is planned.
- The V17 launcher path is covered by launch plans only until a V17 destination exists.
- Physical single-display playback and the host's journey-reset fixture were not run. The reset code is unchanged.
- Deferred by the authorization: astronomical distance conventions, checkpoint coordinate limits, stage registry restructuring, Magellanic Stream visual changes and historical gallery remediation.
