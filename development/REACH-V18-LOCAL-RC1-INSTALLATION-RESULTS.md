# Reach V18 Local RC1 — installation results

**Task:** REACH-V18-LOCAL-RC1 — Owner Installation  
**Date:** 2026-12-18  
**Status:** Installed for owner daily-use testing (private local release, not public).

## Identity

| Item | Value |
| --- | --- |
| Installed label | **V18 Local RC1** (`RELEASE-METADATA.txt`, web `BUILD_ID` `reach-v18-local-rc1`) |
| Production successor digest | `6955b46f7d77660ea9446304076865cd0a95fb0e6c5e86213351dc95e58319e7` |
| Screensaver commit | `c0c4460780def266b1084b7477258d4bb6ff1aa4` (working tree includes install tooling) |
| Universe commit | `327cbb2d86ef35cc24d381eb2f3174624fc468f4` |
| Host product version (file) | `17.1.0-local.3+833dbac…` (unchanged ReachLocal171 binary; payload identifies V18) |
| Installed payload manifest | `DE2ED6B4757F8DDCA1FD4696EEE3C3532FA254798366843542AD865B2E46A92F` (123 files) |
| EXE/SCR SHA-256 | `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF` |
| Staged package | `artifacts/v18-local-rc1/package` |
| Install script (versioned) | `DeveloperTools/release/install-v18-local-rc1.ps1` |
| Installation receipt | `artifacts/v18-local-rc1/installation.json` |
| Journey backup | `artifacts/v18-local-rc1/journey-backup-20261218T142938Z/` (leveldb + owner settings hashes) |

## Scope delivered on disk

259-stop `REACH_PRODUCTION_ROUTE` web payload: V18 batches 1–3, accepted stellar photospheres, Boötes, DESI-only Coma, Saturn ring traversal, legacy Sloan Great Wall. Uncleared WMAP / Sloan upgrade markers and Batch 11 CMB finale assets are **not** in the installed package. CMB R2 accepted development package remains at `artifacts/v18-integration/planner-host-cmb-r2-accepted-261218`.

## Settings preservation

Windows `SCRNSAVE.EXE` unchanged (short path to installed `.scr`). `ScreenSaveActive=1`, `ScreenSaveTimeOut=3300` (55 minutes), `ScreenSaverIsSecure=0`. `reach.ini`, `settings.json`, `state.json`, and `Installation/previous-screensaver.json` hashes unchanged across swap (see installation receipt).

## Journey migration

Pre-install leveldb copied under `journey-backup-20261218T142938Z`. After installation, a **~12 s** authorized `/s` panorama session on three displays started without error; primary status reported **sequence 109** with countdown visible — **consistent with resumed voyage**, not a fresh Earth start. `pagehide checkpoint` delivered on Escape exit. No pending reset marker. If a future launch shows Earth at zero, treat the leveldb backup as authoritative rollback for journey bytes.

## Verification performed

- V17.1 Local RC3 reference package (`artifacts/v17.1-local-rc3/package`) manifest check **PASS**
- Deployment rollback backup created at `pre-inno-v1.0.0-20261218T192947Z-d4060be0c7554f6390e1dd86c8c0f5a0` (+ `.original`)
- Installed payload manifest check **PASS** (123 files)
- `DESTINATION-JUMPS.json` **259** stops
- Brief `/s` launch on 3840×2160 / 2560×1440 / 1920×1080 **PASS** (kernel, ISS, panorama alignment)
- Production successor route validation (`list-destination-jumps.mjs --production-successor --validate`) **PASS**
- No prolonged certification session (per owner stop directive)

## Destination Planner

Isolated production-successor planner host remains at `artifacts/v18-production-candidate/planner-host`.  
`Launch-DestinationJump.ps1 -V18ProductionSuccessor -ValidateOnly` was updated to accept the V18 Local RC1 installed manifest in addition to RC3.

## Rollback to V17.1 Local RC3

1. Close all Reach / screensaver windows.
2. From the **V18 or RC3** package `windows` folder (or repo `packaging/windows`), with Reach closed:

```powershell
& .\Complete-ReachUpgrade.ps1 -Recover -BackupPath 'C:\Users\chaos\AppData\Local\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261218T192947Z-d4060be0c7554f6390e1dd86c8c0f5a0'
```

3. Verify `SCRNSAVE.EXE` still resolves to the installed `.scr`, timeout **3300**, and owner settings unchanged.
4. Optional full restore reference: `artifacts/v17.1-local-rc3/package` (manifest `57FBB42B…`, 111 files).
5. Journey restore from `journey-backup-20261218T142938Z` only if checkpoint corruption is observed.

## Outstanding limitations

- Host **product version string** still reads V17.1 Local RC3; release identity is via `RELEASE-METADATA.txt` and web `reach-v18-local-rc1`.
- Batch 11 CMB / particle-horizon finale **not** in production install.
- Sloan licensing clearance (OBL-002) and WMAP redistribution remain open for any public release.
- `Launch-DestinationJump.ps1` without `-V18ProductionSuccessor` still expects the 250-stop RC3 registry.
- Stabilization-05R native certification items (encounter battery, endurance) intentionally not re-run.
- Native host republish at `18.0.0-local.1` blocked in this session by duplicate-assembly publish errors; web-only promotion matches prior RC2→RC3 practice.