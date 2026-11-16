# REACH-V9-LIVE-INTEGRATION-05 results

November 16, 2026. **OWNER-ACCEPTED for local production.** V9 is installed, Windows selects its executable, and the normal fullscreen entry point rendered and resumed the V9 journey across the three active monitors. The owner subsequently confirmed Windows idle activation, clean exit from all fullscreen windows, successful installed operation, the 112 destinations and 222 travel legs, and V9 persistence. The two bounded fullscreen runs were stopped at their timeout because desktop automation could not select their windows. No startup, navigation, or payload verification failure was observed.

## Itinerary and persistence

- Production is itinerary `solar-system-41` version 9, with 112 unique destinations and 222 travel legs, 111 outbound and 111 inbound.
- The full ordered inventory and canonical references are in [inventory.json](v9-live-evidence/inventory.json). SHA-256 of the UTF-8 JSON.stringify ordered ID array is `8f7e34c137bd6d935894087b603b2a6d4d9a19f4ae0219e48941f20bb46238e0`. The V8 ordered prefix retains SHA-256 `610c3064f5faac9f788a1dc44234a84dca961559da9caec4a1fcd921242facfd`.
- The approved inventory allowed host grouping and approximate distance order. This implementation keeps the entire V8 sequence as the prefix, with the new groups following WOH G64. The continuation is LMC, LMC X-1, LMC X-3, SMC, NGC 346, M32, M31, G1, NGC 206, Hubble's V1, M31*, M110, M33, NGC 604, NGC 300, NGC 253, M82, M81, Centaurus A, Centaurus A*, M101, M106, M51, M104, M87, M87*. The three overlapping Stage 2 entries are counted once. M87* is the turnaround. Parent-to-core legs can count zero catalogue kilometres while the camera still travels between viewing positions.
- The normal `?reach=1` path uses the production route. V9 schema 1 reads and writes only `the-reach:journey:v9`. It starts at Earth when that key is absent, rejects V8 and older cycle data, and preserves an unreadable V9 checkpoint for recovery. The V8 checkpoint key `the-reach:journey:v1` remains in its original profile. The native reset request uses `pending-journey-reset-v9.txt` and is completed only after confirming a fresh V9 Earth checkpoint with zero distance and round trips. Existing V8 reset markers remain separate.
- The native update was required for Reset Trip key/version handling and checkpoint diagnostics. The normal native host version remains 1.2.0. The Destination Jump interface and its stable V8 FROM/TO indices were retained. All Stage 1-4 developer previews remain available through their existing development gate.

## Validation

| Check | Result |
| --- | --- |
| Full bounded production cycle | PASS. Exact ordered inventory, 222 ordered legs, reverse traversal, one completed round trip, geometric odometer, and 159 independently reconstructed production phase/direction snapshots. [Result](v9-live-evidence/cycle-result.json) |
| Stage 1-4 | PASS. Existing encounters, galaxy catalogue references and cloud priority, black-hole body/host mappings, observation poses, and phase reconstructions. See test-v9-stage1.txt through test-v9-stage4.txt in the evidence directory. |
| V8 and development regressions | PASS. V8 170-leg cycle and historical migrations, journey parser, interstellar, landmark, Sagittarius A*, development queue, launcher ValidateOnly and UiSelfTest, and all Destination Jump selections. |
| Web typecheck and production build | PASS. Fresh offline output, REACH_PACKAGE=1, development-test flag cleared. Standard external outDir and large-chunk notices. [Build log](v9-live-evidence/web-production-build.txt) |
| Native Release | PASS. Self-contained win-x64, single-file EXE and SCR. Build emitted NuGet audit availability and WindowsBase dependency warnings. [Build log](v9-live-evidence/native-release-build.txt) |
| Reset Trip | PASS with the final production bundle and an isolated WebView2 profile. Fresh V9 recognition, seeded V9 restoration, reset, restart, separate V8 sentinel, settings and imagery checks. Real owner Reset Trip was unnecessary for the fresh start. |
| Browser and native rendered smokes | PASS. Mars, NGC 346, Hubble's V1, Andromeda, G1, LMC X-1, Centaurus A*, M87* and its departure toward Virgo A. Seeded synthetic checkpoints place the unmodified production bundle near those encounters. The app then advances at runtime speed. Native return checkpoint shows inbound cruise from m87star to galaxy:g25. [Native captures](v9-live-evidence/native-smoke-contact.jpg) |
| Installed native startup and resume | PASS. Direct SCR launches with /s resolved installed dist and production query on all three displays. Root checkpoint was absent on first launch and second launch loaded Earth, index 0, observe at 43.251 seconds. Panorama reported synchronized sequence 331/332, canvas 3840x2160, 2560x1440, and 1920x1080, with countdown on the primary only. [Resume log](v9-live-evidence/installed-resume-log.txt) |
| Fullscreen input exit and unattended idle trigger | PASS by owner verification. During the earlier automated smoke, native hooks reported armed. Desktop automation could not address the fullscreen windows and the bounded runs were stopped by the test harness. Windows selection and the existing 21-minute idle configuration were verified directly. |

## Licensing preflight

Pass for this local installation. The build uses the existing MIT-era local source and the retained Berk Comba / BigBrains license and notices. The reviewed upstream boundary is documented in [MIT cutoff audit](REACH-UPSTREAM-MIT-CUTOFF-01.md). The package carries Universe, Three.js, OpenTK, WebView2 and .NET notices, HYG CC BY-SA attribution, and the Apache 2.0 texts for the existing Basis and Draco decoders. No newer AGPL upstream implementation or replacement asset was imported.

NGC 604's unchanged local JPEG matches the official [ESA/Hubble opo9627c image](https://esahubble.org/images/opo9627c/). Alignment found 607 geometric inliers and 0.985 grayscale correlation, with the local image rotated, cropped and resized. The official credit is Hui Yang (University of Illinois) and NASA/ESA. The inconsistent Commons NGC 3132 credit was superseded by the official source. The existing local JPEG retains SHA-256 `0487bc8bbfece099ef701315c07a589e5925a4f57c25a557dd3ea5d6e3434259`. Both it and NGC 346 retain their original local asset bytes. Their full credits, applicable CC BY 4.0 terms and modifications are in the offline notices. [Image comparison](v9-live-evidence/ngc604-comparison.json), [NGC 346 original](https://esahubble.org/images/heic2502a/), [ESA/Hubble usage terms](https://esahubble.org/copyright/).

## Local installation and rollback

Build ID `reach-v9-live-20261116-05`. Host source base `f614d42b470f851e319c7617069cedfa2ed3e0c5` and Universe base `291b9fa608efc727df8a24e42201fe749ca7fa0e` plus the working tree changes. Installed at `%LOCALAPPDATA%\Programs\TheReachScreensaver`. All 97 manifest-listed files matched their staged hashes. The manifest itself is the 98th file.

| Installed file | SHA-256 |
| --- | --- |
| TheReachScreensaver.scr and TheReachScreensaver.exe | `5BF36E6EC0C2DD0E3AC2A59788BBFB1162CF8EA2A3310A689E0F3CA5914493D1` |
| dist/index.html | `5FEC9918C1910F3AAA04F275DE1F934E7BB215577C2A5F0619FB81BAB556C973` |
| dist/assets/index-Bw1TSF23.js | `4BA707B99AB753C1EA0DD09ED73427FFFEE637FC2443692AC33EECD79F4469D3` |
| V9-BUILD.json | `BB723789127F6B24D55B82B729751898D735F75C55146AB2F27D88AC648CD266` |
| PAYLOAD-SHA256.json | `C013DE07964C6B95A67E8B7E7532E8169B9D407C8A25D09713C8CE7EDD2EF11F` |

Windows' existing short-path selection `%LOCALAPPDATA%\Programs\THEREA~1\THEREA~1.SCR` resolves to the installed V9 SCR by file identity. Selection, active flag 1, timeout 1260 seconds, resume security 0 and registry types matched the baseline. No production web override was present. Owner settings.json, reach.ini and legacy state.json hashes matched. The deployment scripts retained the original installed directory and the verified V8 install copy.

Rollback with Reach closed, using the existing recovery mechanism.

```powershell
& 'C:\Storage\Screensaver\packaging\windows\Complete-ReachUpgrade.ps1' -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261116T231301Z-885a19ee9e514c4e9fa771b3bbc8f03d"
```

Recovery verifies the stored V8 manifest and retains the displaced payload. Verify Windows' selected short path resolves to the restored SCR afterward. The rollback does not require replacing the live WebView2 profile. The separate, verified 1,995-file pre-launch backup of installed files, owner profiles, preferences and deployment metadata is at `C:\Storage\Screensaver\artifacts\v9-live\protected-v8-backup`. Its manifest SHA-256 is `18DA75E5A81F3DE16ED0C478EBEE5F50CEFA29D01C4F198937DE847F153030E2`.

## Exact source files changed in this task

- Universe runtime: `src/reach/JourneyState.ts`, `src/reach/ReachVoyageDirector.ts`, `src/data/landmarkImages.ts`.
- Universe tests: `scripts/test-reach-v9-integration.mjs` (new), `scripts/test-reach-v9-stage1.mjs`, `scripts/test-reach-v9-stage2.mjs`, `scripts/test-reach-v9-stage3.mjs`, `scripts/test-reach-v9-stage4.mjs`, `scripts/test-reach-v4.mjs`, `scripts/test-reach-journey.mjs`, `scripts/test-reach-interstellar.mjs`, `scripts/test-reach-landmark.mjs`.
- Universe documentation: `NOTICE.md`, `README.md`.
- Screensaver: `Application/ReachWebApplication.cs`, `Persistence/JourneyReset.cs`, `Persistence/JourneyResetSelfTest.cs`, `DeveloperTools/list-destination-jumps.mjs`, `DeveloperTools/README.md`, `README.md`, `CREDITS.txt`, `packaging/ATTRIBUTION.md`, `packaging/Basis-LICENSE.txt`, `packaging/Draco-LICENSE.txt`.
- This report and [local validation evidence](v9-live-evidence/). Build outputs and protected backup are under ignored `artifacts/v9-live`. The established upgrade scripts were used without source changes. Other dirty changes predate this task.

## Remaining defects

Weak galaxy identities, sampling boundaries, generic clusters, missing jets and binary companion framing remain accepted visual debt. Stage 3 accelerated transition stalls reached 50 ms. Stage 4 recorded initial-window stalls of 94.4 ms for LMC X-1, 83.4 ms for Centaurus A*, and 116.6 ms for M87*. Normal-speed native smokes establish rendering and progression for those exercised windows. GPU timing and sustained multi-monitor lensing behavior were outside this verification. No public installer, release, push or commit was made.

## Checkpoint evidence retention

Generated builds, raw captures, temporary source snapshots and machine-specific deployment logs remain local. Some historical report links point to those local files.
