# Reach V17 production installation results

Directive: ASTER-REACH-V17-INSTALLATION-01. Date: 2026-12-05.

**Status: V17 is accepted and installed.** Aster accepted the installation on 2026-12-05 (ASTER-REACH-V17-CLOSEOUT-01). The initial 250-destination milestone is complete: 250 unique destinations, 498 directed legs and Hercules A as the permanent turnaround at token 176.

- The accepted 105-file package is installed exactly as staged. It was not rebuilt.
- Every historical journey, the owner settings and the Windows screensaver configuration are unchanged.
- Nothing was staged, committed or pushed.
- No Reset Trip was run, and no backup or artifact was removed.

Evidence is in `artifacts/v17-install/evidence/`. The scripts are in `artifacts/v17-install/`.

## Procedure and safeguards

The [approved procedure](REACH-V17-INSTALLATION-PROCEDURE.md) was followed with the directive's three extra safeguards:

1. **Rollback path recorded before the swap.** The verified V16 rollback path and the recovery command were written to [rollback-prepared.json](../artifacts/v17-install/evidence/rollback-prepared.json) at 06:41:22. This was after the rollback copy was verified and before the staged copy and the folder swap. Recovery does not depend on the final receipt.
2. **Reach closed under any name.**
   - **What was checked.** Every process was checked by name: `TheReach*`, and the short name `THEREA~*` that Windows uses for the SCR. Processes were also checked by executable path inside the install folder, and by any command line naming the install folder or the owner's WebView2 profile.
   - **When.** The check ran at the start and again immediately before the swap.
   - **Selection format.** Windows stores the selection as the short path `…\Programs\THEREA~1\THEREA~1.SCR`.
3. **No screensaver during the swap.** The installer held the display-required execution state, which stops Windows starting a screensaver while the installer runs and does not change any setting. Immediately before the swap, it also confirmed that Windows reported no screensaver running.

**Preflight (read-only).** Every check passed:

- the staged package verified 105 of 105 files
- installed V16 verified 104 of 104
- the V16 reference copy in `artifacts/v16-integration/stage` verified 104 of 104
- the selection pointed to installed V16, active, with a 300-second timeout
- there was a live V16 journey and no V17 record
- no upgrade was pending

[Journeys at preflight](../artifacts/v17-install/evidence/preflight-journeys.json)

## Installation results

[Receipt](../artifacts/v17-install/evidence/install.json) / [Log](../artifacts/v17-install/evidence/install.log)

| Check | Result |
| --- | --- |
| Installed payload | 105 of 105 entries match `PAYLOAD-SHA256.json` |
| Manifest SHA-256 | `254D92D7C824E0B4E07ACFCFA6D112F83BE4FA1902BC1E2C6EA9EA6DE4F37BD9` |
| `TheReachScreensaver.exe` and `.scr` SHA-256 | Both `161C5D689BC795CDDE6DBD0A99BCDBB1A77730D6C6066BC0DC5D922437239EB5` |
| Install folder | `%LOCALAPPDATA%\Programs\TheReachScreensaver` (unchanged) |
| Pending upgrade | None. No `pending-upgrade.json` and no staging folder remain |
| Journeys across the swap | Byte-identical before and after |

## V16 checkpoint archive

The closed LevelDB store was first copied to `artifacts/v17-install/leveldb-before`, with every file hash-checked. The live V16 value was then archived from that copy. The live store did not change during archival.

| Item | Value |
| --- | --- |
| Key and sequence | `the-reach:journey:v16`, LevelDB sequence **34295** |
| State | Cruising to New Horizons, elapsed 167.30 s. Odometer 34,238,437,064 km, 0 round trips |
| Decoded JSON | `artifacts/v17-install/v16-checkpoint-34295.json`, 1,182 bytes, SHA-256 `26ce33006916cb9ead7bae3061020334b50c417403477e8303a60e4f15a80b36` |
| Raw LevelDB value | `artifacts/v17-install/v16-checkpoint-34295.leveldb-value`, SHA-256 `e6a22e3c6b01264260587d50cad134d6470e314ebe39b2680e81f546c8849128` |
| Verification | The archived value re-encodes to the original bytes. [Receipt](../artifacts/v17-install/evidence/archive.jsonl) |

## V16 rollback copies

| Copy | Location | Verification |
| --- | --- | --- |
| Verified copy | `%LOCALAPPDATA%\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261205T114117Z-1e0c673c1dec430ab5075723db196c20` | 104 V16 entries before the swap. All 105 recovery-manifest files after the swap and again at closeout |
| Moved original | Same path with `.original` | 104 V16 entries, and all 105 recovery-manifest files, after the swap and at closeout |
| Recovery manifest | Same path with `.manifest.json` | 105 files: the 104 payload files plus the V16 manifest |
| Earlier rollbacks | The two V15 rollback folders recorded by the V16 installation | Still match their manifest |

Rollback, if needed, from the Screensaver repository root with Reach closed:

```powershell
& .\artifacts\v17-integration\stage\windows\Complete-ReachUpgrade.ps1 -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261205T114117Z-1e0c673c1dec430ab5075723db196c20"
```

## Historical journey retention

All nine historical journey records keep their LevelDB sequence and value hash. They were checked at four points:

- across the swap
- after fresh playback
- after resume
- at the closeout integrity check

The four isolated jumps left all ten live records, including V17, unchanged.

| Key | Sequence | Position |
| --- | ---: | --- |
| v1 | 23256 | Cruise to Tethys |
| v9 | 28190 | Cruise to star c83130, 1 round trip |
| v10 | 29545 | Cruise to Sgr A* |
| v11 | 30623 | Cruise to l-lich |
| v12 | 30910 | Cruise to Rhea |
| v13 | 31287 | Observing Neptune |
| v14 | 33380 | Cruise to galaxy g2 |
| v15 | 33798 | Cruise to Haumea |
| v16 | 34295 | Cruise to New Horizons |

## Owner settings and Windows configuration

| Item | Before | After |
| --- | --- | --- |
| `SCRNSAVE.EXE` | The 8.3 short form of `%LOCALAPPDATA%\Programs\TheReachScreensaver\TheReachScreensaver.scr` (`…\Programs\THEREA~1\THEREA~1.SCR`) | Same. It now resolves to the V17 SCR (hash checked) |
| `ScreenSaveActive` | 1 | 1 |
| `ScreenSaveTimeOut` | 300 | 300 |
| `ScreenSaverIsSecure` | 0 | 0 |
| Owner files: `settings.json`, `reach.ini`, `state.json`, `Installation/previous-screensaver.json` | Hashes recorded | Byte-identical |
| Reset markers V9 to V17 | Absent | Absent |

Re-applying the selection reported "Reach is already selected" and left the previous-selection backup unchanged.

## Playback and resume

The installed SCR was launched directly with `/s` on the production profile. All three displays were active: 3840 x 2160, 2560 x 1440 (primary) and 1920 x 1080. Rendered frame rate counts frames actually drawn. [Results](../artifacts/v17-install/evidence/native.jsonl)

| Check | Result |
| --- | --- |
| Fresh V17 journey | Pass. "Checkpoint at document start: absent". The saved state shows Earth, version 17, 0 km and 0 round trips. The card reads Earth, 0 km, and the HUD reads "Distance Travelled: 0 km" |
| First checkpoint | **Still available**, so no investigation was needed. Sequence 34297 shows Earth, observe, elapsed 0, odometer 0 and 0 round trips. [first-checkpoint.json](../artifacts/v17-install/evidence/first-checkpoint.json) |
| Three-display presentation | Three views at the expected sizes, with one shared session. The primary card and HUD appear on the 2560 x 1440 display only. [Screenshots](../artifacts/v17-install/evidence/) `resume-*.jpg` |
| Frame rate | 30.0 rendered FPS on each display, p95 33.4-33.5 ms, worst 33.5 ms, no frames over 50 ms. GPU 38% |
| Escape | Closed all three windows with exit code 0. The log shows "closing all windows: keyboard", the page-hide checkpoint flush and three window closes |
| Resume | The relaunch restored the saved Earth observation exactly: elapsed 17.95 s, same phase and distance. After Escape it saved elapsed 26.61 s at sequence 34302 |

## Destination Jump

Each jump ran the installed EXE with `--reach-dev-route 0 <token> 2 /s` and its own new `REACH_STAGED_JUMP_ROOT` profile under `artifacts/v17-install/installed-jump-*`.

| Token | Card | Distance | Rendered FPS per display | Journey keys in jump profile |
| ---: | --- | --- | --- | ---: |
| 231 | Arrokoth | About 43.8 AU (simulated position) | 30 / 30 / 30 | 0 |
| 246 | Africa Nebula | About 31,000 light-years | 30 / 30 / 30 | 0 |
| 249 | SDSS J1531+3414 | About 3.7 billion light-years | 30 / 30 / 30.2 | 0 |
| 176 | Hercules A | About 2 billion light-years (light-travel distance) | 30 / 30 / 30 | 0 |

All pages carried `reachStagedJump=17`, and each jump closed with Escape. All ten production journey records were identical before and after. [Isolation receipt](../artifacts/v17-install/evidence/jump-isolation.json)

## Settings and embedded preview

Opening Screen Saver Settings made Windows start the installed V17 SCR with `/p`:

- The preview attached a 152 x 112 WebView2 child to the Settings preview window.
- It used the isolated `WebView2Preview` profile, not the fullscreen journey.
- It loaded the installed `dist`.
- Closing Settings destroyed the preview, and no Reach process remained.

The dialog was closed without applying anything. The only error in that session was the missing `favicon.ico`. The same error appears 108 times in the December 1-4 V16 logs.

## Closeout integrity check

`final-integrity.ps1` printed PASS. It found:

- all 105 installed files
- both V16 rollback folders against the 105-entry recovery manifest
- unchanged owner files and Windows values
- an intact V16 archive
- nine retained journeys byte-identical
- a valid V17 checkpoint: sequence 34302, Earth, 0 km
- an installed jump registry matching the V17 replay: version 17, 250 stops, token 176 Hercules A, 498 legs and a 290,084 s modeled round trip
- no Reach or test browser process running

[final-integrity.json](../artifacts/v17-install/evidence/final-integrity.json)

## Automatic idle activation

**Pass.** A read-only watcher waited while the owner left the PC idle. [idle-activation.json](../artifacts/v17-install/evidence/idle-activation.json)

| Check | Result |
| --- | --- |
| Activation | At 07:00:44, after the five-minute timeout, Windows started `…\THEREA~1\THEREA~1.SCR /s`. Its parent was `winlogon.exe`, so no tool started it |
| Displays | Three views: DISPLAY1 3840 x 2160, DISPLAY2 1920 x 1080 and DISPLAY3 2560 x 1440 |
| Exit | The owner pressed a key after 60 s. The log shows "closing all windows: keyboard", the page-hide checkpoint flush and three window closes |
| Journey | V17 continued from the saved Earth observation and is now cruising to the ISS, at sequence 34308. The nine historical journeys are still byte-identical |
| Errors | Only the existing `favicon.ico` miss, once per display |

## Outstanding non-blocking owner check

- **Embedded preview appearance.** The preview's operation was verified from the process and the log, but its 152 x 112 picture was not inspected visually. Aster classed this as a non-blocking owner check, and the preview is not to be launched again for it.

## Deviations and limitations

1. **The first fresh run was interrupted.** The checker's idle guard saw two idle minutes and started fresh playback while Forza Horizon 6 held the foreground.
   - **What still passed.** The card, the three-display and session checks, and the frame-rate measurement all passed. The fresh journey and its zero-distance first checkpoint were saved.
   - **What failed.** The simulated Escape could not reach Reach, because the game kept the foreground. The host then ended, without its close sequence, when the checker exited.
   - **Impact.** The V17 journey stayed valid, the historical journeys were unchanged, and no process remained.
   - **Fix.** The checker now closes the windows gracefully if Escape cannot be delivered.
   - **Retest.** With the owner present and the game closed, resume and the jumps were run with the idle wait skipped. Escape worked every time.
2. **Fixes to the copied helpers.** Escape is sent by a copy of the V16 input helper, `native-input.ps1`. Its C# 7 `out uint` declarations would not compile under Windows PowerShell 5.1, so they were rewritten in older syntax. Its behaviour is unchanged. The V16 checker's `pwsh.exe` calls were changed to `powershell.exe`, because PowerShell 7 is not installed.
3. **Frame rate measured by rendered frames.** The checker counts rendered panorama frames rather than V16's render-call count, as established at V17 integration.
4. **Accepted limitations.** These remain as accepted:
   - the brief frame-rate dip after arriving at the Radcliffe Wave
   - 67P's late-departure restore that can show only sky
   - the mars-surface test failure
   - unmeasured performance on weaker GPUs
   - no single-display smoke test
   - the unused miles fallback
   - the Turkish label
5. **Production logs.** The installation sessions wrote ordinary production entries to `%LOCALAPPDATA%\TheReachScreensaver\logs\reach-20261205.log`.
6. **Development policy.** The interrupted first run led to the [development fullscreen testing policy](REACH-DEVELOPMENT-ROADMAP.md#development-fullscreen-testing-policy). Under it, native fullscreen validation needs the owner's explicit authorization for that testing session, and desktop inactivity alone is not authorization.

## Deferred maintenance

The deferred maintenance items in the [roadmap](REACH-DEVELOPMENT-ROADMAP.md) are unchanged. Examples are the unused "miles" fallback distances, the Turkish label, a study of scalable volumetric quality, and the 250-destination visual integrity review.

## Gallery

The complete 250-destination gallery stays local under the ignored artifacts folder, in `artifacts/v17-integration/REACH-V17-GALLERY.html`, with 250 images in `gallery-images/`. It is not part of version control.
