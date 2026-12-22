# RC4 certification on Windows 11

**History.** The repaired candidate passed: [RC5 certification](RC5-CERTIFICATION.md). This record is unchanged below.

December 21, 2026. **Verdict: not certified.** The program passed; the installer has two release-blocking defects. A new candidate is
needed. All faults found are in the installer scripts, so the program and the web files can stay as they are.

| | |
|---|---|
| Package | `TheReachScreensaver-2.0.0-Setup.exe` `41718bea...`, ZIP `33c785e8...`; checked on the host and again inside the machine |
| Machine | VirtualBox `TheReach-v1.1-Cert`, Windows 11 Home build 26300, 4 processors, 8 GB, standard user, WebView2 155.0.4283.45 |
| Isolation | No network adapter; the only shared folder is read-only (a write was refused); shared clipboard switched off |
| Not judged | Smoothness and appearance. 3D acceleration is off; the voyage ran at about 65% of real time and the machine sometimes stalled |

## Defects

| ID | Defect | Blocks 2.0.0? |
|---|---|---|
| **INSTALL-03** | After **Cancel during an upgrade**, every later Setup refuses: "Reach is running, or the existing per-user installation could not be backed up". The cancel message had promised that Setup can be run again. The old version keeps working. Only a PowerShell command frees it | **Yes** |
| **INSTALL-01**, reopened | Setup does not notice a running Reach when Reach was selected through its own Setup or Start menu, which is the recommended way. It installed over a running preview. Nothing was lost in this run | **Yes**: test A4 failed, and RC4 claims this fixed |
| **INSTALL-04** | A **first** installation that is killed or loses power cannot be repeated. Setup refuses, `-Recover` answers "No rollback backups exist", and deleting only the staging folder leads to "Runtime error (at 53:1026)" | Rare, but fix it with INSTALL-03 |
| **INSTALL-05** | After any upgrade, the uninstaller cannot offer to remove old backups. About 1 GB stayed in the test. Nothing is deleted wrongly | No; small, fix it in the same candidate |
| **INSTALL-02**, confirmed | After a rollback, Windows still lists 2.0.0 although v1.2.0 is installed. Uninstalling works | No |

v1.2.0 contains the same code for INSTALL-03, -04 and -05, and did not detect a running screensaver either. None is new in RC4.

**Causes**

- INSTALL-03: `Prepare-ReachUpgrade.ps1` writes `pending-upgrade.json` before the files are copied. Setup's own cancel removes the
  staging folder but not that record, and the next run stops at "An unfinished Reach upgrade record exists".
- INSTALL-01: PowerShell calls the process `TheReachScreensaver.scr`. The check asks for `TheReachScreensaver` and `THEREA~*`. Reach's own
  selection stores the long name; pressing OK in Windows' dialog stores the short one, which is found. The sandbox rehearsal used only
  the short name.
- INSTALL-04: the staging folder and an empty program folder remain. The empty folder is then backed up as an empty list, which the
  last step rejects.
- INSTALL-05: `Complete-ReachUpgrade.ps1` leaves `pending-upgrade.json.<id>.previous`; `Cleanup-ReachDeploymentBackups.ps1` does not know that name.

**Way out for a user with INSTALL-03**, tested: run
`powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover`, then Setup again.

Cosmetic: a Start menu folder page showing "(Default)", whose choice has no effect; a blank icon in Windows' app list; a failed imagery
download shows the full size as progress, and leaves the keyboard on Reset Trip (its question defaults to No).

## Results

Evidence names refer to `artifacts/rc4-vm-cert/shots` and `logs` (local, not in Git).

| Test | Result | What was seen | Evidence |
|---|---|---|---|
| A1 Setup | Pass | 2.0.0, no administrator prompt, no warning (the file was not downloaded) | a101-a105 |
| A2 Selection untouched | Pass | No screensaver selected before or after | a106 |
| A2a Files | Pass | 136 listed, 0 wrong, 0 extra, 2.0.0 | a106 |
| A3 Start menu selection | Pass | Message shown; waiting time of 420 s unchanged | a107, a108 |
| A4 Setup while the preview runs | **Fail** | Preview from 13:58:52, Setup started 13:59:06 and finished over it. Check saw 0 processes | a110-a117, snapshot |
| A5 Preview | Pass | Earth, readable countdown and card | a121 |
| A6 Stop and continue | Pass | Closed in 0.6 s; 6:21 left, then 6:08 | a124-a127 |
| A7 Reset Trip | Pass | From the ISS back to Earth, 0 km; log confirms | a153-a158 |
| A7a Idle start | Pass | By itself after the chosen 2 minutes | a137 |
| A7b Leave Earth, stop by key | Pass | ISS, 6,804 km | a7b-19, a140 |
| A7c Idle start continues | Pass | ISS, 6,804 km | a142 |
| A7d After restarting Windows | Pass | By itself, ISS, 6,804 km | a147 |
| A7e Log | Pass | One `/s` line for each start | a150 |
| A7f Files after use | Pass | 0 wrong, 0 extra | a150 |
| A8 Uninstall from Windows Settings | Pass | Program, shortcut and entry gone; 399 data files unchanged | a166-a172 |
| A9 Uninstall while selected | Pass | Refused with a clear message | a160 |
| Extra: reinstall over kept data | Pass | 0 wrong, 0 extra | a173 |
| B1-B3 v1.2.0 with a journey | Pass | ISS, 6,790 km, countdown moved to the right | b107, b108 |
| B4 Upgrade | Pass | 0 wrong; selection, waiting time and settings kept; one entry | b110, b111 |
| B5 Fresh expedition | Pass | Earth, 0 km, countdown still on the right | b116 |
| B6 Old journey | Pass | 0 of 195 files changed | b118 |
| B7 Rollback | Pass | v1.2.0 files, 0 wrong | b118 |
| B8 Old journey continues | Pass | ISS, 6,790 km | b119 |
| B9 Version | As predicted | Files and Settings window 1.2.0, Windows 2.0.0 | b118, b120 |
| B10 Uninstall after rollback | Pass | Files, entry and shortcut gone; data kept | b124 |
| R1 Upgrade killed, `-Recover`, retry | Pass | v1.2.0 never damaged; retry gives 2.0.0; old journey unchanged | r101-r104 |
| R2 Upgrade cancelled, retry | **Fail** | INSTALL-03. After `-Recover` it works | r120-r122, r150, snapshot |
| R3 First installation killed, retry | **Fail** | INSTALL-04 | r110-r112, r130, r131 |
| R4 First installation cancelled, retry | Pass | Cleans up; retry gives 0 wrong | r140-r142 |
| C1 Portable plan and install | Pass | 137 files; nothing selected; no entry, no shortcut | c101 |
| C2 Portable select and preview | Pass | Earth | c102, c103 |
| C3 Second install | Pass | Refused: folder exists | c102 |
| C4 Portable uninstall | Pass | Earlier screensaver and waiting time back; data kept | c104 |
| C5 From the extracted folder | Pass | Settings window opens | c104 |
| D1 No network | Pass | 0 adapters in every part, all playback offline | d111 |
| D2 No WebView2 | Pass | Message naming the Evergreen Runtime, also as a screensaver; nothing left running | d112, d113 |
| D3 Settings without WebView2 | Pass | Opens | d113 |
| D4 WebView2 back | Pass | Earth | d121 |
| Extra: imagery download offline | Pass | "Failed: 26 image(s). Retry is available"; bundled pictures stay | a131 |

Of the 35 tests in the guide, 34 pass and A4 fails. Of the four recovery tests added here, two fail.

## Not covered

- A computer that never had WebView2, and Microsoft's standalone installer (the guide's optional step).
- Windows 10, several displays, frame rate and appearance.
- Windows' "unknown publisher" warning, which appears for downloaded files.
- Setup was used by hand for the clean installation and with `/SILENT` for the later ones; both run the same scripts.

The taskbar stayed visible once (b112). That start came from a hidden test script, which may not bring a window to the front. In all
starts by Windows, Reach covered the screen.

## State afterwards

- The virtual machine is switched off, in the state it was found in, with its earlier shared folder and clipboard setting. Added snapshots:
  "State before RC4 certification 2026-12-21", "2.0.0 files ready", "v1.2.0 with a journey at the ISS" and two named "RC4 FAIL".
- RC4's hashes are unchanged. On the main computer RC3 is unchanged (137 listed, 0 wrong), with the same screensaver selected.

## Next

1. A new candidate that repairs INSTALL-01, -03, -04 and -05 in `packaging/windows`, with its own name and hashes. RC4 is kept.
2. Its rehearsal gets the long process name, a cancelled upgrade, a killed first installation and the backup clean-up after an upgrade.
3. Repeat on this machine: A1 to A4, A8, A9, B4 to B10, R1 to R4 and part C. If the program and web files are byte for byte the same,
   the playback results above can be cited, but the new package is certified by its own run.
