# Reach V18 Local RC2 — installation results

**Task:** REACH-V18-LOCAL-RC2 — Finale promotion (FINALE-04) + private R3 finale assets  
**Date:** 2026-12-18  
**Status:** Installed for private owner daily-use testing. No public distribution.

## Owner acceptance

Owner granted **visual and functional acceptance of FINALE-04** and authorized promotion into the installed screensaver with expedition lifecycle and **2700 s / 20 s / 2700 s** integrated R3 cosmic-scale finale timing. Owner subsequently authorized a **non-distributable private-local** payload including the accepted R3 finale bytes already used in the FINALE-03 private candidate (`cmb-512.f16`, `web.bin`, `web.json`), subject to existing asset-use restrictions.

## Identity

| Item | Value |
| --- | --- |
| Installed label | **V18 Local RC2** (`RELEASE-METADATA.txt`, web `BUILD_ID` `reach-v18-local-rc2`) |
| Installed payload manifest | `C0D45463BE96AB15EE0732D19C713027402D72EC8DA8E2967D1610C8998AED07` (**127** files; includes `dist/cmb-journey/`) |
| Prior RC2 manifest (no finale bytes) | `4BB95425704C4FD0B058C00AA3A5AC6EC5692C56196F42E0278ADF889F75CC0C` (123 files) |
| EXE/SCR SHA-256 | `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF` (unchanged host binary; web-only swap) |
| Production successor digest | `aa7e949646bf88e43979f3ee1d461e2057fb721c3216bd73e4527ef0025edc36` |
| Staged package | `artifacts/v18-local-rc2/package` |
| Install script | `DeveloperTools/release/install-v18-local-rc2.ps1` |
| Finale asset provenance doc | `docs/PRIVATE-FINALE-ASSET-SHA256.json` (on disk in install tree) |
| Most recent deployment backup | `pre-inno-v1.0.0-20261218T235713Z-dd28b059915244a192418d095c09fccf` (+ `.original`) — RC2 without finale bytes |
| Journey/settings backup (finale asset upgrade) | `artifacts/v18-local-rc2/journey-backup-20261218T185713Z` |
| Rollback reference packages | RC1 `artifacts/v18-local-rc1/package`; RC3 `artifacts/v17.1-local-rc3/package` |

## Accepted R3 finale assets (hash match)

Reference tree: `artifacts/v18-finale-03-private-local/dist/cmb-journey` (same bytes as `development/v18-batch11-stage04/assets`).

| File | SHA-256 |
| --- | --- |
| `dist/cmb-journey/cmb-512.f16` | `100D659A4F1336FA2AA143E99AADEF96F4180B2967EEC03C5774082E7696DA31` |
| `dist/cmb-journey/web.bin` | `E438D98298F58E4DD5DF1025626660D60B7DD4DEA4DA58476F19819A530E5454` |
| `dist/cmb-journey/web.json` | `A9657AB7E0D8DDDF6F78A29B89434A54D15C7906588E9DBF0CDDC938BD975BC8` |

Installed and staged payloads verified with `verify-v18-local-rc2-finale-assets.mjs` **PASS**.

## Production configuration

Bundled `screensaver-power` expedition rules (`docs/timing-v17.1.example.json` on disk):

- `cosmicScaleFinale.enabled`: **true**
- `expeditionFinaleLifecycle`: **true** (terminal stop → Earth return → finale → next expedition)
- Durations: **2700 / 20 / 2700** seconds
- `allowSkipOnError`: **true** (remains enabled; assets present so presentation should load rather than skip)

Optional owner `timing-v17.1.json` was **absent**; bundled defaults apply.

## Settings preservation

`ScreenSaveTimeOut` **3300** (55 minutes). Owner file hashes **unchanged** across finale-asset upgrade (`installation-summary.json`). No journey reset. `ResetRequested: false`.

## Bounded verification (2026-12-18)

- Staged and installed `PAYLOAD-SHA256.json` inventory **PASS** (127 files)
- `DESTINATION-JUMPS.json` **259** stops **PASS**
- `verify-v18-local-rc2-timing.mjs` **PASS**
- `verify-v18-local-rc2-finale-assets.mjs` on staged package and installed tree **PASS**
- Deployment rollback tree verified against manifest **PASS**
- No full 90-minute finale playback

## Licensing / release obligations

- **Private owner-local install only** — not for publication or redistribution.
- **WMAP redistribution clearance outstanding** — do not claim clearance; public-release and production-candidate packaging still **exclude** `dist/cmb-journey` (see `package-local-v18-rc1.py` and production gates unchanged).
- This install deliberately includes git-ignored WMAP-derived bytes for the owner’s machine only, with provenance recorded in `docs/PRIVATE-FINALE-ASSET-SHA256.json`.
- Host product version string still reads V17.1 Local RC3 lineage; release identity is `RELEASE-METADATA.txt` + web build id.

## Rollback

**To immediately prior installed payload (RC2 without finale bytes):**

```powershell
& "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261218T235713Z-dd28b059915244a192418d095c09fccf"
```

**To RC1 web payload (earlier promotion):**

```powershell
& "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261218T235256Z-1d01e37fff3f46828ecb3bf0611b03ac"
```

Use the exact `Backup` path from `artifacts/v18-local-rc2/installation-summary.json` when it differs.

## Destination Planner

`Launch-DestinationJump.ps1 -V18ProductionSuccessor` accepts manifests for RC3, V18 Local RC1, **V18 Local RC2 with finale assets** (`C0D45463…`), and the prior RC2 manifest without assets (`4BB95425…`).