# Reach V12 production integration

27 November 2026. Local production payload and validation for owner/Aster installation review.

## Route and timing

V12 integrates all fifteen reviewed encounters into the ordinary screensaver route. It carries forward every V11 stop in the same relative order, begins at Earth and turns at M87*. The route has **144 unique destinations and 286 directed legs**, with 143 legs each way. Its ordered-ID SHA-256 is `19f3144586285edb5b5b13d81a5add7707dfc22ad14f78a8a70346e488691e20`. The [full production registry](../artifacts/v12-integration/evidence/registry.json) includes all ordered stops, labels, native jump tokens and retained development aliases.

| Destination | Production ID | After | Hold | Jump token |
| --- | --- | --- | ---: | ---: |
| N49 | `l-v12-n49` | SN 1987A | 28 s | 129 |
| N44 | `l-v12-n44` | Large Magellanic Cloud | 26 s | 130 |
| Barnard's Galaxy | `l-v12-ngc6822` | NGC 602 | 28 s | 131 |
| M31N 2008-12a | `l-v12-m31nova` | NGC 206 | 28 s | 132 |
| WLM | `l-v12-wlm` | M33 X-7 | 28 s | 133 |
| IC 342 | `l-v12-ic342` | NGC 300 | 34 s | 134 |
| NGC 404 | `l-v12-ngc404` | Sculptor Galaxy (NGC 253) | 34 s | 135 |
| NGC 4449 | `l-v12-ngc4449` | M81 | 32 s | 136 |
| NGC 5253 radio supernebula | `l-v12-ngc5253` | Centaurus A* | 38 s | 137 |
| NGC 5474 | `l-v12-ngc5474` | M101 | 30 s | 138 |
| NGC 6946 | `l-v12-ngc6946` | NGC 5474 | 50 s | 139 |
| NGC 4625 | `l-v12-ngc4625` | M106 | 32 s | 140 |
| M77 | `l-v12-m77` | Needle Galaxy (NGC 4565) | 28 s | 141 |
| NGC 4532 / DDO 137 | `l-v12-ngc4532` | Hoag's Object | 38 s | 142 |
| M60-UCD1 | `l-v12-m60ucd1` | Markarian's Chain | 36 s | 143 |

The production timing calculation walks every actual integrated leg and calls the configured travel, departure and observation rules at the minimum, midpoint and maximum draws. Cruise timing is still sampled at phase start and kept in the checkpoint. The new holds contribute 490 seconds each way. The expected round trip comprises **139,095 seconds of cruise, 16,078 seconds of observation and 2,734 seconds of departure**. Elapsed time between screensaver launches is outside these active playback estimates. [Full cycle and timing arithmetic](../artifacts/v12-integration/evidence/cycle-result.json)

| Active playback | Minimum | Expected | Maximum |
| --- | ---: | ---: | ---: |
| Earth observation to M87* arrival | 9 h 55 m 57 s | 21 h 57 m 41 s | 33 h 59 m 25 s |
| Earth observation to next Earth arrival | 19 h 50 m 04 s | **43 h 51 m 47 s** | 67 h 53 m 30 s |

## Integrated runtime and accepted treatments

The accelerated test used the production director, itinerary and encounter dispatch with bounded cruise/departure times. It completed all 286 legs in the exact outbound and reversed inbound order, then reached Earth outbound with one completed trip and an odometer equal to the sum of the legs. **1,142** saved checkpoints parsed and reconstructed, including **470** spatial samples. Each advanced to the same next state and pose as uninterrupted playback. Every new treatment used its authored duration in both directions. [Cycle evidence](../artifacts/v12-integration/evidence/cycle-result.json), [repeatable fixture](../artifacts/v12-integration/tools/test-production-cycle.mjs)

Run `node scripts/test-reach-v12-integration.mjs` from Universe to replay the production and Fireworks checks without writing evidence files. [Universe regression test](../../Universe/scripts/test-reach-v12-integration.mjs)

The production route repeated all **24** before/during/after Fireworks save cases. The CPU fixture continued after each save, confirming that elapsed events stay elapsed and the residual pulse resumes at the same point in its envelope. The three native views reproduced the expected cue and gain at each saved time, and the primary card showed the correct event or gap. [Production checkpoints](../artifacts/v12-integration/evidence/checkpoints.json), [native Fireworks restores](../artifacts/v12-integration/evidence/native-fireworks.json)

The staged web bundle rendered all fifteen integrated treatments in both directions at 2560 x 1440 in the single-display fixture. The 32 observations include a separate Earth-side and resolved view of NGC 404 in each direction. The browser blocked external requests and the fixture served the packaged resources by loopback. The ordinary pages booted with no developer routing flags. [Single-display observations and resource responses](../artifacts/v12-integration/evidence/single-display.json), [single-display review board](../artifacts/v12-integration/evidence/integrated-single-display.jpg)

The integrated native outbound and return captures confirm readiness of the final three treatments. The primary view shows the Mirach sightline and separately resolved galaxy, the Fireworks spiral with SN 2004et, and the full irregular NGC 4449 body. The flanking displays show surrounding sky. The Fireworks identification and compressed-time label remain readable on the primary. The small Earth-side NGC 404 pair, restrained transient brightness and softer NGC 4449 filaments read as authored. [Outbound native board](../artifacts/v12-integration/evidence/integrated-native-outbound.jpg), [inbound native board](../artifacts/v12-integration/evidence/integrated-native-inbound.jpg), [accepted Stage 4 treatment details](REACH-V12-STAGE4-RESULTS.md)

All eight authored encounter source files match the accepted Stage 4 source. The integrated route reuses the same original geometry, camera paths, effects and holds for all fifteen. The repeated native visits reproduced the accepted V12 point counts and hashes on every view. The native replay also reproduced the sixteen V11 treatment hashes in both directions. The production timing rules and existing V11 treatment modules are unchanged. [Accepted source hashes](../artifacts/v12-integration/evidence/accepted-source-hashes.json), [native V11 treatment regression](../artifacts/v12-integration/evidence/native-retained-and-resume.json)

## Persistence and Destination Jump

Production saves use `the-reach:journey:v12`. An absent or rejected V12 checkpoint starts Earth at zero accumulated distance and zero completed round trips. The production parser rejects V11 in the V12 slot. The V11 parser rejects V12. The native Reset Trip marker is `pending-journey-reset-v12.txt`. The host waits for a fresh V12 Earth checkpoint before removing that marker. The preceding keys and markers remain available to their own versions. Developer jumps use the isolated preview route and have no journey writer. [Web checkpoint contract](../../Universe/src/reach/JourneyState.ts), [native Reset Trip](../Persistence/JourneyReset.cs), [native reset fixture](../Persistence/JourneyResetSelfTest.cs)

The staged Release native Reset Trip, checkpoint confirmation and display fixtures passed. The reset fixture restored a populated V12 voyage, protected an active fullscreen voyage, confirmed a fresh Earth checkpoint before clearing the V12 marker and preserved the V11, V10 and V9 checkpoints and markers byte for byte. In the production browser, missing storage wrote a fresh Earth checkpoint. Malformed data and V11 data in the V12 slot rendered a fresh Earth voyage while preserving the rejected bytes for recovery until Reset Trip. The flag-free bundle ignored developer jump parameters in these tests. [Native reset log](../artifacts/v12-integration/evidence/native-reset-errors.txt), [native validation](../artifacts/v12-integration/evidence/native-journey-checkpoint.txt), [production browser checks](../artifacts/v12-integration/evidence/single-display.json)

Destination Jump presents the full V12 route. Numeric tokens **0-128** preserve their V11 destinations. The new tokens are listed above. The updated inventory and director tests advanced all fifteen numeric jumps through a direct and return queue, and exercised prior production tokens and aliases. [Destination Jump test log](../artifacts/v12-integration/evidence/destination-jump-test.txt), [launcher](../DeveloperTools/Launch-DestinationJump.ps1)

The native test process saved a production cruise, closed and relaunched with the same isolated profile. The resumed V12 phase, leg duration and odometer matched, and elapsed time continued from the saved point. [Native V12 restart](../artifacts/v12-integration/evidence/native-retained-and-resume.json)

The native background host also ran all fifteen production tokens through the Destination Jump queue and returned to Earth. It checked the two-second cruise, authored hold value and departure for each token, while shortening the dwell after the card and point layer appeared. V11 and V12 sentinel checkpoints in the test profile stayed byte-identical. [Native Destination Jump evidence](../artifacts/v12-integration/evidence/native-destination-jump.json), [launcher inventory check](../artifacts/v12-integration/evidence/jump-inventory-validation.txt)

## Sustained native three-display validation

The stock Release candidate opened ordinary playback on 3840 x 2160, 2560 x 1440 and 1920 x 1080 physical displays. The initial run advanced from Earth to ISS. It exited after mouse movement and flushed its isolated checkpoint on page hide. That interrupted run is kept as a stock playback and input check. [Stock-run samples](../artifacts/v12-integration/evidence/stock-run-input-dismissal.jsonl)

The sustained run uses a separate native test host built from the same Release sources. Its three windows retain the physical fullscreen bounds and panorama projection. They run without activation, topmost behavior or the fullscreen input hook so the owner can work on the displays. The test WebView2 instances disable background throttling. The test host uses private app-data and a dedicated profile. Its production web bundle is hash-identical to the staged one. The first five minutes use normal progression from a fresh Earth checkpoint. The rest of the run repeats late-cruise entries from accelerated fixtures. The production route advances through the authored observation and release phases in real time. CDP measures rendered frames, observes disposal and captures selected views. [Web identity and fixture receipt](../artifacts/v12-integration/evidence/soak-host-receipt.json), [soak runner](../artifacts/v12-integration/tools/native-soak.mjs)

The owner accepted the collected data and ended the soak early. The sustained run recorded **48 min 27 s** and **72 complete encounter visits** (42 outbound and 30 inbound). All fifteen encounters played in each direction at least twice. The final completed visit left zero encounter points and bytes in every view. Each view recorded 72 allocations, 72 geometry disposals, 72 material disposals and 72 scene detachments. Post-release texture counts stayed at 36 per view and geometry counts stayed in the 72-76 range. There were no WebGL context losses. Sampled panorama sequence spread was at most one frame. [Soak summary](../artifacts/v12-integration/evidence/native-soak-summary.json), [raw run](../artifacts/v12-integration/evidence/native-soak.jsonl)

| Physical view | Mean rendered FPS | p50 / p95 / p99 interval bucket upper bounds | Longest interval | Largest entry interval |
| --- | ---: | --- | ---: | ---: |
| 3840 x 2160 | 29.99 | 34 / 40 / 40 ms | 138.8 ms | 56.5 ms |
| 2560 x 1440, primary | 30.00 | 34 / 40 / 40 ms | 138.6 ms | 82.6 ms |
| 1920 x 1080 | 29.99 | 34 / 40 / 40 ms | 137.3 ms | 137.3 ms |

The cadence sample covers 48 min 10 s. Entry intervals cover the first frame with a resident encounter layer and the following frame. The longest intervals were isolated. The mean cadence aligns with the accepted V11 native short-run measurement of 29.99 Hz. [V11 cadence reference](v11-integration-evidence/native-display-cadence.json)

| Memory metric | Warm range | Early warm median | Late warm median |
| --- | ---: | ---: | ---: |
| Whole-adapter GPU usage | 3,961-4,299 MiB | 4,267 MiB | 3,970 MiB |
| Native host and WebView2 private committed memory | 3,255-3,401 MiB | 3,287 MiB | 3,286 MiB |
| Native host and WebView2 working sets, summed | 1,807-1,913 MiB | 1,839 MiB | 1,837 MiB |

There were 49 memory samples. The warm comparison excludes the first ten minutes. Whole-adapter readings include unrelated desktop work and can shift as other windows change. The near-flat process medians, complete disposals and stable post-release counts show no accumulating encounter resources during the measured run. GPU allocator residency can persist after a scoped buffer is freed. The test does not isolate driver caching from other adapter users or measure exclusive foreground presentation for the whole period. [Memory trend](../artifacts/v12-integration/evidence/native-soak-memory.png)

## Offline release and provenance

The staged native x64 Release publish is self-contained. The production Vite build used `REACH_PACKAGE=1` with `VITE_REACH_DEV_TEST` unset. Focused developer-path, information-card, journey and interstellar tests passed. Typecheck and both builds passed with the inherited chunk-size, WindowsBase and WinForms DPI warnings. [Validation logs](../artifacts/v12-integration/evidence/)

The payload retains all 48 inspected packaged image, model and catalogue assets byte for byte from installed V11. The fifteen new scenes use original procedural geometry and authored sky treatments. No image redistribution, dependency, post-MIT upstream source or black hole renderer change was introduced. The point buffers remain scoped per encounter and are disposed through the existing point renderer. The package includes the MIT, Three.js, OpenTK, WebView2, .NET, Basis and Draco notices and the retained imagery attribution. [Offline assets](../artifacts/v12-integration/evidence/offline-assets.json), [MIT/AGPL boundary](REACH-UPSTREAM-MIT-CUTOFF-01.md), [asset attribution](../artifacts/v12-integration/stage/ATTRIBUTION.md)

| Staged artifact | Verified value |
| --- | --- |
| Folder | [V12 production stage](../artifacts/v12-integration/stage/) |
| Manifest | [PAYLOAD-SHA256.json](../artifacts/v12-integration/stage/PAYLOAD-SHA256.json), 100 verified entries |
| Manifest SHA-256 | `43BB85E533834F870CCA7C8726B527A9EBF12B41782981A95E5159B237DB878` |
| Matching EXE/SCR SHA-256 | `E453705EE1A82B045E94B3A1B46C45DA707563FBFA7362F17F0CCF753110E9C6` |

## Rollback and installation preparation

The verified V11 payload copy is in `artifacts/v12-integration/private-rollback/v11-payload`. It matches all 100 payload entries and its manifest. The exact V11 checkpoint value was archived separately from the package and Git. The read-only LevelDB inventory was stable across extraction. The archive preserves the value's original code units and verified byte-for-byte round-trip encoding. Its UTF-8 archive SHA-256 and the source sequence are in the receipt. [V11 backup receipt](../artifacts/v12-integration/evidence/v11-backup.json), [checkpoint archive receipt](../artifacts/v12-integration/evidence/checkpoint-archive.json)

The verified V11 web bundle restored the exact archived string in a separate profile and advanced within the saved phase while retaining its destination, direction and odometer. A V12 slot in the same test profile remained unchanged. [Rollback restoration evidence](../artifacts/v12-integration/evidence/single-display.json)

The upgrade and recovery scripts completed a workspace-only rehearsal. They verified all 100 entries after the V12 swap, then all 100 after restoring V11. The verified V11 copy and the moved V11 original both matched the original manifest. The staged payload, checkpoint archive and registry settings stayed intact. A final read-only check compared the installed V11 manifest and files, the short-path selection's file identity, Windows settings, Reach settings and the live V9-V11 checkpoint values. [Rehearsal receipt](../artifacts/v12-integration/evidence/install-rehearsal.json), [owner-state verification](../artifacts/v12-integration/evidence/owner-preservation.json)

After installation is authorized:

1. Close all Reach windows. Verify the installed V11 binaries and staged V12 payload against their manifests. If V11 has advanced, archive the current exact V11 value to a new private file and verify the readback. Keep the existing archive. Use the same storage origin, `https://reach.example`, and preserve the exact value under `the-reach:journey:v11`. Do not substitute a reserialized checkpoint. The read-only [archive tool](../artifacts/v12-integration/tools/checkpoint-archive.py) accepts the production LevelDB directory and a new output path. Compare the live file fingerprints before and after its read.
2. Record Windows selection, activation, the 300-second idle timeout, resume security, and Reach settings. Use the staged package's existing `Prepare-ReachUpgrade.ps1 -Backup` procedure, copy the verified V12 payload into the pending Programs directory, then use `Complete-ReachUpgrade.ps1 -Commit`. The scripts keep the original V11 directory and a separate manifest-verified copy. Keep the selected path and compare selected file identity because Windows can store it as a short path. [Package installation and recovery](../packaging/INSTALL.md)
3. Open the selected SCR in ordinary fullscreen and confirm a new Earth checkpoint with version 12, zero distance and zero completed trips. Check a single display and all three physical views, Escape dismissal, restart/resume, Settings and embedded preview, automatic five-minute idle activation and unchanged resume security. Exercise confirmed and cancelled Reset Trip with owner approval and confirm older keys survive. Verify the payload hashes and settings after the check.
4. If rollback is required, close every Reach window and run `Complete-ReachUpgrade.ps1 -Recover -BackupPath <recorded V11 backup>`. Verify the restored V11 manifest and Windows file identity. Ordinarily V11 resumes its untouched key. If the key is missing or differs from the designated rollback point, restore the private archived string to the V11 key via the same origin and profile, then verify its hash before launching V11. Keep the separate V12 history.

## Known limits and installation recommendation

The owner accepted the shortened soak. Its non-activating test windows and reduced late-cruise fixtures enable repeated visits while other desktop work continues. The stock release's overnight idle behavior and selected install path still need post-install verification. The measured isolated frame delays and the accepted low-contrast details in the authored treatments do not block installation review.

The staged payload is recommended for owner/Aster installation approval, subject to the post-install checks above. Installed V11, its exact journey and the five-minute Windows timeout remain in place. No public installer was published and no Git changes were committed or pushed.

**Stop for owner/Aster installation review.**
