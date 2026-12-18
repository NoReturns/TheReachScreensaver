# Reach V18 Local RC2 — installation results

**Task:** REACH-V18-LOCAL-RC2 — Finale promotion (FINALE-04)  
**Date:** 2026-12-18  
**Status:** Installed for private owner daily-use testing. No public distribution.

## Owner acceptance

Owner granted **visual and functional acceptance of FINALE-04** and authorized promotion into the installed screensaver with expedition lifecycle and **2700 s / 20 s / 2700 s** integrated R3 cosmic-scale finale timing.

## Identity

| Item | Value |
| --- | --- |
| Installed label | **V18 Local RC2** (`RELEASE-METADATA.txt`, web `BUILD_ID` `reach-v18-local-rc2`) |
| Installed payload manifest | `4BB95425704C4FD0B058C00AA3A5AC6EC5692C56196F42E0278ADF889F75CC0C` (123 files) |
| EXE/SCR SHA-256 | `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF` (unchanged host binary; web-only promotion) |
| Production successor digest | `aa7e949646bf88e43979f3ee1d461e2057fb721c3216bd73e4527ef0025edc36` |
| Staged package | `artifacts/v18-local-rc2/package` |
| Install script | `DeveloperTools/release/install-v18-local-rc2.ps1` |
| Prior deployment backup (RC1) | `pre-inno-v1.0.0-20261218T235256Z-1d01e37fff3f46828ecb3bf0611b03ac` (+ `.original`) |
| Journey/settings backup | `artifacts/v18-local-rc2/journey-backup-20261218T185256Z` |
| Rollback reference packages | RC1 `artifacts/v18-local-rc1/package`; RC3 `artifacts/v17.1-local-rc3/package` |

## Production configuration

Bundled `screensaver-power` expedition rules (`docs/timing-v17.1.example.json` on disk):

- `cosmicScaleFinale.enabled`: **true**
- `expeditionFinaleLifecycle`: **true** (terminal stop → Earth return → finale → next expedition)
- Durations: **2700 / 20 / 2700** seconds (validated; limits raised to 7200 s for outward/return checkpoint and path profile parsing)
- Ordinary destination cruise/observation bounds unchanged (600–2700 s travel, category observation ranges preserved)

Optional owner `timing-v17.1.json` was **absent**; bundled defaults apply.

## Settings preservation

`ScreenSaveTimeOut` **3300** (55 minutes). `reach.ini`, `settings.json`, `state.json`, and `Installation/previous-screensaver.json` SHA-256 hashes **unchanged** across swap (see installation receipt). No journey reset. `ResetRequested: false`.

## Bounded verification (2026-12-18)

- Staged and installed `PAYLOAD-SHA256.json` inventory **PASS** (123 files)
- `DESTINATION-JUMPS.json` **259** stops **PASS**
- `verify-v18-local-rc2-timing.mjs` on installed timing example **PASS**
- `list-destination-jumps.mjs --production-successor --validate` **PASS**
- Deployment rollback tree verified against manifest **PASS**
- No full 90-minute finale playback; no prolonged certification suite

## Licensing / release obligations

- **Private owner-local install only** — do not publish package or redistribute.
- **WMAP redistribution clearance outstanding** — RC2 retains public-release exclusion gates; no WMAP-derived payload files in install tree.
- Sloan / Batch 11 CMB finale assets remain **development-only**, not integrated into this install.
- Host product version string still reads V17.1 Local RC3 lineage; release identity is `RELEASE-METADATA.txt` + web build id.

## Rollback

**To immediately prior installed payload (RC1):**

```powershell
& "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261218T235256Z-1d01e37fff3f46828ecb3bf0611b03ac"
```

(Use the exact `Backup` path from `artifacts/v18-local-rc2/installation.json` if it differs.)

**Journey bytes:** `artifacts/v18-local-rc2/journey-backup-20251218T185256Z` only if checkpoint corruption is observed — not required when hashes are unchanged.

## Destination Planner

`Launch-DestinationJump.ps1 -V18ProductionSuccessor` accepts installed manifests for RC3, V18 Local RC1, and **V18 Local RC2** (`4BB95425…`).