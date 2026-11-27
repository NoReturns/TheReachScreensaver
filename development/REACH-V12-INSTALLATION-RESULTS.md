# Reach V12 local installation

November 27, 2026. The accepted local production payload is installed in `%LOCALAPPDATA%\Programs\TheReachScreensaver`. Windows keeps the same selected SCR path and registry value type. The selected path resolves to the installed V12 binary. [Installation receipt](../artifacts/v12-install/evidence/install.json)

The owner accepted the installation. The linked receipts, captures and checkpoint archives remain in the ignored local artifacts directory.

## Payload and route

| Verified item | Result |
| --- | --- |
| Staged, pending and installed payload | 100 manifest entries verified at each step |
| Installed EXE and SCR SHA-256 | `E453705EE1A82B045E94B3A1B46C45DA707563FBFA7362F17F0CCF753110E9C6` |
| Installed manifest SHA-256 | `43BB85E533834F870CCA7C8726B527A9EBF12B41782981A95E5159B237DB878` |
| Production route | 144 distinct destinations, 286 round-trip legs |
| Origin and turnaround | Earth and M87* |
| Expected active round-trip playback | 43 h 51 m 47 s |
| Ordered-ID SHA-256 | `19f3144586285edb5b5b13d81a5add7707dfc22ad14f78a8a70346e488691e20` |

The installed manifest matches the stage used for the accepted 286-leg traversal. It includes all fifteen approved encounters. The receipt records the installed file verification. [Staged manifest](../artifacts/v12-integration/stage/PAYLOAD-SHA256.json), [integrated route registry](../artifacts/v12-integration/evidence/registry.json), [accepted traversal and timing](REACH-V12-INTEGRATION-RESULTS.md#route-and-timing)

## Fresh journey and installed playback

The live profile had no V12 checkpoint at the swap. The first ordinary launch wrote `the-reach:journey:v12` at the start of Earth observation with zero elapsed time, accumulated distance and completed round trips. The previous V11 checkpoint retained its existing key. Mouse movement dismissed the initial run during Earth observation. The checkpoint was saved, and the validation continued from that point. [Fresh checkpoint record](../artifacts/v12-install/First-start.jsonl)

| Installed playback check | Observed result |
| --- | --- |
| Ordinary launch and Earth departure | The selected SCR ran with `/s` and no Reach, WebView2 or developer environment overrides. Earth entered departure and then the ordinary ISS cruise. |
| Physical panorama | 3840 x 2160, 2560 x 1440 and 1920 x 1080 canvases used one panorama session per launch and one primary. Restart startup logs were sampled at different times. Their sequence spread was 1.05 frames after timestamp alignment. |
| Escape and checkpoint flush | A foreground-checked Windows Escape event closed all three windows and flushed the ISS cruise checkpoint. |
| Restart and continued cruise | Relaunch read the same saved V12 cruise. The next Escape saved the same leg at a later point with its odometer and trip count unchanged. |

The host loaded the installed offline bundle and recognized 26 verified local Enhanced imagery assets. WebView2 reported the inherited missing local favicon. The production canvases continued to render. [Earth departure](../artifacts/v12-install/evidence/earth-departure.json), [first playback](../artifacts/v12-install/evidence/First-playback.json), [restart and timestamp alignment](../artifacts/v12-install/evidence/Restart-playback.json)

## Settings, preview and isolated checks

| Check | Observed result |
| --- | --- |
| Installed Settings | The selected SCR opened its Settings dialog. The visual mode, reset status, Reset Trip and Close controls were present. The dialog closed cleanly. |
| Installed embedded preview | The SCR attached a child window to an owned WinForms parent and rendered a 440 x 275 Earth view. It used the separate `WebView2Preview` profile and exited when the parent closed. |
| Reset Trip cancellation | A native Settings fixture with isolated app data processed the No response. It left neither an isolated nor a live pending reset marker. |
| Reset Trip confirmation | The installed executable passed its isolated WebView2 reset fixture. It confirmed a fresh V12 Earth checkpoint before clearing the fixture marker and retained the older keys and markers. |
| Installed Destination Jump | The installed EXE reached NGC 404 from Earth using token 135. All three views shared the jump session, and the isolated profile reported empty journey storage. The live checkpoint stayed byte-identical. |

[Settings](../artifacts/v12-install/evidence/settings.json), [embedded preview](../artifacts/v12-install/evidence/embedded-preview.json), [preview capture](../artifacts/v12-install/evidence/embedded-preview.png), [isolated cancellation](../artifacts/v12-install/evidence/isolated-cancel.json), [isolated confirmation](../artifacts/v12-install/evidence/isolated-reset.log), [installed jump](../artifacts/v12-install/evidence/installed-jump-smoke.json)

### Unintended reset request

The initial automation opened the installed Settings dialog and invoked Reset Trip against live app data while attempting to test cancellation. The V12 marker appeared during that attempt. `ConfigurationDialog` reaches `JourneyReset.Schedule()` only when the modal confirmation returns Yes. The automation did not capture which input produced that response. The verification used a live dialog where an isolated fixture was appropriate. [Settings confirmation](../Application/ConfigurationDialog.cs), [marker implementation](../Persistence/JourneyReset.cs)

The marker was quarantined before ordinary fullscreen could consume it. The installed ISS checkpoint remained byte-identical. A subsequent isolated No response left no marker. The installed binary's isolated confirmation fixture passed again at closeout. It restored a populated V12 checkpoint, required a fresh V12 Earth checkpoint before acknowledging the reset, and retained the earlier version keys and markers. No production Reset Trip defect was reproduced. The closeout check found no pending reset marker in live app data. [Marker recovery](../artifacts/v12-install/evidence/reset-marker-recovery.json), [closeout reset fixture](../artifacts/v12-install/closeout-reset.log)

## Rollback

The upgrade retained both the verified V11 copy and the moved original under `%LOCALAPPDATA%\TheReachScreensaver\DeploymentBackups`. The earlier integration copy also remains available. V11 had advanced since integration, so a fresh exact archive was written and verified by readback. Closeout verified the archive hash and all 101 files in each rollback copy again. The local receipt records the exact backup, manifest and private archive paths. [Rollback and archive receipt](../artifacts/v12-install/evidence/install.json)

For an authorized rollback, close Reach and use the documented `Complete-ReachUpgrade.ps1 -Recover -BackupPath` procedure with the verified V11 copy. The live V11 checkpoint stays under `the-reach:journey:v11`. The private archive is available if the live value needs restoration. [Recovery procedure](../packaging/INSTALL.md)

## Final owner state

Windows retained the selected SCR path and value type, active state, five-minute idle timeout and resume security. Reach settings and the previous selection backup match their pre-install receipts. The V11, V10 and V9 checkpoints match their pre-install hashes and sequences. The legacy V8 record predates deployment and matched its post-restart fingerprint. The live V12 journey still matches its last ISS cruise save byte for byte. Closeout also verified the installed payload again. [Final verification](../artifacts/v12-install/evidence/final-verification.json), [production key inventory](../artifacts/v12-install/evidence/production-key-inventory.json)

V12 remains installed and selected. Automatic activation after five minutes of inactivity is pending owner testing.

**Stop for owner/Aster review.**
