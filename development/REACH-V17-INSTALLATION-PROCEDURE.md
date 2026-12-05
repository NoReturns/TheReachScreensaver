# Reach V17 installation procedure

Directive: ASTER-REACH-V17-PROMOTION-01. Prepared 2026-12-05.

**Status: proposed for owner execution. Nothing here has been run.** V16 is
still installed and selected. This procedure installs the accepted 105-file
V17 package without rebuilding it. It starts a fresh V17 journey and leaves
every earlier journey, the settings and the Windows screensaver configuration
as they are.

The procedure uses the method the V16 installation used. The V16 scripts in
`artifacts/v16-install/` were copied to `artifacts/v17-install/` and changed
only in their versions, hashes, counts and paths:

| Script | Purpose | Writes |
| --- | --- | --- |
| [install.ps1](../artifacts/v17-install/install.ps1) | `-Preflight` checks everything without changing anything. Without the switch it archives the V16 checkpoint, makes the rollback copies, installs and verifies | `-Preflight`: only `artifacts/v17-install/evidence/preflight-journeys.json`. Install: the files described in step 4 |
| [read-journey.py](../artifacts/v17-install/read-journey.py) | Reads the journey records of a closed profile. Can archive the V16 checkpoint exactly | Only with `--archive-v16`, to a new file |
| [final-integrity.ps1](../artifacts/v17-install/final-integrity.ps1) | Closeout check after the owner checks | `artifacts/v17-install/evidence/final-integrity.json` |

The three scripts were checked without running them against owner data.
Both PowerShell scripts parse without errors under Windows PowerShell 5.1.
`read-journey.py` was tested only on copies of disposable test profiles. It read
V17 records from the integration test profiles. It also archived a V16
fixture checkpoint as decoded JSON and as the raw value, and verified the
archive.

## Fixed values

| Item | Value |
| --- | --- |
| Accepted package | `.\artifacts\v17-integration\stage`, 105 manifest entries |
| V17 manifest SHA-256 | `254D92D7C824E0B4E07ACFCFA6D112F83BE4FA1902BC1E2C6EA9EA6DE4F37BD9` |
| V17 EXE and SCR SHA-256 | `161C5D689BC795CDDE6DBD0A99BCDBB1A77730D6C6066BC0DC5D922437239EB5` |
| Installed V16 manifest SHA-256 | `BC271E5FF6029FD8E52C38E9869D540B947AAC8F9E688159EAB0CE92436FA7F3`, 104 entries |
| Installed V16 EXE and SCR SHA-256 | `7B421639D117B0CF846AC724D731B1AEC9156E4B311A3278AAF681254FFD15B2` |
| Independent V16 reference copy | `.\artifacts\v16-integration\stage` |
| Install folder | `%LOCALAPPDATA%\Programs\TheReachScreensaver` (unchanged path) |
| Owner data | `%LOCALAPPDATA%\TheReachScreensaver` (not replaced) |
| Journey keys | V16 `the-reach:journey:v16` is kept. V17 writes `the-reach:journey:v17` |

## Authorizations needed

1. **Installing V17.** This replaces the program folder, after verified
   backups.
2. **Re-pointing the Windows selection.** As in V16, the script re-applies the
   same absolute SCR path and then checks that the active flag, the five-minute
   timeout and the resume-security choice are unchanged.

Not part of this procedure:

- Reset Trip on the production journey
- removing backups, or running `Cleanup-ReachDeploymentBackups.ps1`
- editing settings
- rebuilding the package

## 1. Prepare

1. Close Reach Settings and every Reach window. Do not leave the PC idle long
   enough for the screensaver to start during the procedure, because the swap
   needs Reach closed.
2. Open Windows PowerShell 5.1 in the Screensaver repository root. Every command below runs from there. Python must be
   on `PATH`, as it was for V16.
3. Confirm no Reach process is running:

```powershell
Get-Process TheReachScreensaver, TheReachDeveloper -ErrorAction SilentlyContinue
```

The command must print nothing.

## 2. Preflight (read-only)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-install\install.ps1 -Preflight
```

It stops on the first discrepancy. It must end with "Verified accepted
candidate, installed V16, V16 reference copy and fresh V17 slot." It checks:

- **No unfinished work.** There is no pending upgrade record, no staging folder and no V17 reset marker.
- **The staged package is unchanged.** It has exactly 105 entries matching the accepted manifest hash, and its EXE and SCR are the accepted binary.
- **Installed V16.** All 104 files match the V16 manifest and binary.
- **The V16 reference copy.** All 104 files match.
- **The Windows selection.** It points to the installed SCR, and the saver is active with a 300-second timeout.
- **The live journeys.** The live V16 journey exists and there is no V17 record yet. The records are saved to `evidence/preflight-journeys.json`.
- **The upgrade plan.** `Prepare-ReachUpgrade.ps1` runs in plan-only mode.

If any check fails, stop and report it. Do not adjust the package or the scripts to make it pass.

## 3. Review before installing

Before running step 4, review:

- `evidence/preflight-journeys.json`, which shows the V16 sequence and position that will be archived
- the plan that `Prepare-ReachUpgrade.ps1` printed

## 4. Install

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-install\install.ps1
```

In order, the script:

1. **Re-runs the preflight checks.** It also checks that Reach is closed.
2. **Snapshots the journey store.** It copies the closed LevelDB store to `artifacts/v17-install/leveldb-before` and checks each file's hash.
3. **Archives the exact V16 checkpoint.** It writes `artifacts/v17-install/v16-checkpoint-<sequence>.json` (decoded) and `.leveldb-value` (raw), and confirms the archive matches the live value. It also confirms the live store did not change while the archive was made. Every journey record is saved to `checkpoints-before.jsonl`.
4. **Checks the earlier rollbacks.** Both earlier V15 rollback folders recorded by the V16 installation must still match their manifest.
5. **Makes the verified V16 rollback copy.** It runs `windows\Prepare-ReachUpgrade.ps1 -Backup` from the staged package, then confirms that all 104 V16 files in the copy under `DeploymentBackups` match.
6. **Stages the package.** It copies the staged package to `TheReachScreensaver.pending-v1.0.0` and checks all 105 files again.
7. **Swaps the folders.** It runs `windows\Complete-ReachUpgrade.ps1 -Commit`, then checks all 105 installed files. The original V16 folder is moved into `DeploymentBackups` and kept.
8. **Re-applies the same Windows selection.** It runs `Select-ReachScreensaver.ps1 -Apply -Reselect`. It then confirms that the selected SCR is the V17 binary and that the active flag, the timeout and the resume-security choice equal their values from before.
9. **Checks owner data.** The settings, `reach.ini`, `state.json`, the reset markers for V9 to V17 and `previous-screensaver.json` must be byte-identical.
10. **Checks both V16 rollback folders.** The verified copy and the moved original must match the 105-entry recovery manifest, which is 104 files plus the V16 manifest. No pending upgrade record may remain.
11. **Checks the journeys.** Every journey record must be byte-identical to the records from before the swap.
12. **Writes a receipt.** The paths, hashes and before-and-after values go to `artifacts/v17-install/evidence/install.json`.

If the script stops after the swap, do not retry it. Use the rollback below.

## 5. Fresh V17 journey and three-monitor playback

Launch the installed SCR directly, as `packaging/INSTALL.md` describes:

```powershell
$scr = Join-Path $env:LOCALAPPDATA 'Programs\TheReachScreensaver\TheReachScreensaver.scr'; $psi = [System.Diagnostics.ProcessStartInfo]::new($scr, '/s'); $psi.UseShellExecute = $false; [System.Diagnostics.Process]::Start($psi) | Out-Null
```

Check on the 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays:

- The voyage starts at Earth, with zero distance and zero round trips.
- All three displays show one aligned panorama.
- The countdown and distance appear on the primary only.
- Motion is smooth. V17 measured 30 FPS on each display during staging.

After about a minute, press **Escape**. All three windows must close. Then record the first V17 checkpoint and check the journeys:

```powershell
$db = Join-Path $env:LOCALAPPDATA 'TheReachScreensaver\WebView2Prototype\EBWebView\Default\Local Storage\leveldb'; python .\artifacts\v17-install\read-journey.py $db --earliest-v17 | Set-Content .\artifacts\v17-install\evidence\first-checkpoint.json -Encoding utf8; python .\artifacts\v17-install\read-journey.py $db
```

Expected results:

- `first-checkpoint.json` shows `earth`, elapsed `0`, odometer `0` and round trips `0`.
- The full listing shows a V17 record.
- The V16 record and the V9 to V15 records keep their `sequence` and `sha256` from `checkpoints-before.jsonl`.

LevelDB compaction can drop older values, so the earliest V17 record that remains may not be the very first save. If it does not show elapsed 0 at Earth, inspect it before continuing.

## 6. Graceful exit and resume

Run the step 5 launch command again. The voyage must continue from the
saved Earth observation, not restart. Press **Escape** after about 30 seconds,
then run the second journey command again. The V17 record must show a higher
sequence and a later elapsed time. The V16 and older records must be
unchanged.

## 7. Isolated Destination Jump

`REACH_STAGED_JUMP_ROOT` gives each jump its own disposable profile and log folder. **Never run a jump without it.** Without it, the jump uses the production profile.

Run one token at a time: 231 (Arrokoth), 246 (Africa Nebula), 249 (SDSS J1531+3414) and 176 (Hercules A). Exit each jump with any key. For each token, replace `246` in both places:

```powershell
$exe = Join-Path $env:LOCALAPPDATA 'Programs\TheReachScreensaver\TheReachScreensaver.exe'; $jump = New-Item -ItemType Directory -Path .\artifacts\v17-install\installed-jump-246; $psi = [System.Diagnostics.ProcessStartInfo]::new($exe, '--reach-dev-route 0 246 2 /s'); $psi.UseShellExecute = $false; $psi.WorkingDirectory = Split-Path $exe; $psi.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $jump.FullName; [System.Diagnostics.Process]::Start($psi) | Out-Null
```

Each jump must:

- travel from Earth to the destination
- show its card with the right name
- create no journey key in its own profile

Afterwards, the production journey listing from step 5 must be unchanged from the end of step 6.

## 8. Settings, preview and idle activation

These steps follow `packaging/INSTALL.md`, "Owner acceptance after approval", steps 4 and 5. **Do not use Reset Trip.**

1. Open Screen Saver Settings with `control.exe desk.cpl,screensaver,@screensaver`. Reach must be selected, and its embedded preview must render without a countdown. Closing Settings must end the preview.
2. Leave the PC idle for the five-minute timeout. Check automatic activation, alignment across the three displays and input exit from a secondary display. Then check that the next launch restores the checkpoint.
3. Review today's file in `%LOCALAPPDATA%\TheReachScreensaver\logs` for missing assets or blocked requests.

## 9. Closeout check

With Reach closed:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-install\final-integrity.ps1
```

It must print the PASS line. It re-checks:

- the Windows selection and settings
- the owner files
- all 105 installed files
- both V16 rollback folders against the 105-entry recovery manifest
- the V16 archive
- the retained V9 to V16 journeys, byte for byte
- a valid V17 checkpoint
- the installed jump registry against the V17 replay: version 17, 250 stops, token 176 Hercules A, 498 legs and a 290,084 s modeled round trip
- that no Reach or test browser process is still running

## Rollback

Close Reach. Then restore the verified V16 copy recorded in `artifacts/v17-install/evidence/install.json`. Run the recovery from the staged package, not from the install folder it replaces:

```powershell
$record = Get-Content .\artifacts\v17-install\evidence\install.json -Raw | ConvertFrom-Json; & .\artifacts\v17-integration\stage\windows\Complete-ReachUpgrade.ps1 -Recover -BackupPath $record.Backup
```

Recovery copies and hash-checks the backup before moving V17 aside, and it
keeps both. The install path is unchanged, so the Windows selection still
resolves. Confirm that the installed SCR hash is
`7B421639D117B0CF846AC724D731B1AEC9156E4B311A3278AAF681254FFD15B2` again.
V16 reads only its own key, so its journey resumes where it stopped. The V17
record stays as an unused entry. If the V16 checkpoint ever needs examining,
the archive from step 4 holds its exact value.

## After installation

Record the results in `development/REACH-V17-INSTALLATION-RESULTS.md`. Update
the roadmap's current-production section, then make the version-control
closeout. Both happen only after owner and Aster review. Pushing remains the
owner's action.
