# V18 RC5: The Reach Screensaver 2.0.0

Built December 21, 2026. Installer [certified on Windows 11](RC5-CERTIFICATION.md) and installed on the owner's computer on December 22, 2026.
**Do not publish yet:** the overnight soak and NATIVE-01 are open. The ephemeris was cleared on December 22.

## Files

In `artifacts/v2.0.0-rc5` (ignored by Git; this is the canonical build). RC4 is kept beside it.

| File | SHA-256 |
|---|---|
| `TheReachScreensaver-2.0.0-Setup.exe`, 304 MB | `b14288817024a9ddd2a2bf77ebfbeeaeba892ee54f6eef1e24431027d5298315` |
| `TheReachScreensaver-2.0.0-win-x64.zip`, 349 MB | `26774be361465c22d78c6fd26d090c6d90c73a27922d1c970f4f7eca8b39128e` |
| `PAYLOAD-SHA256.json`, 137 files | `E80A789F9C5F8273CA4EA04A51E5CFD9825599E45AE071E373FEB3045673F116` |
| Program, EXE and SCR | `199850CE8055543340332F2D834509B0E61F0DF990F0AF554CB4472DB4A6D61E`, the same as RC4 |

Sources: program Screensaver `c6b7602`, packaging Screensaver `291689e`, web files Universe `9814929`. Build ID `reach-v2.0.0`.

## Changes from RC4

Only the installer scripts, their install guide and the package's own records. [File comparison](rc5/payload-equivalence.json).

| Defect | Now |
|---|---|
| INSTALL-01 | Setup finds a running Reach under every name Windows gives it |
| INSTALL-02 | After a rollback Windows lists the version that is installed |
| INSTALL-03 | Setup can be run again after a cancelled or interrupted upgrade |
| INSTALL-04 | Setup can be run again after an interrupted first installation |
| INSTALL-05 | The uninstaller can remove old backups after an upgrade |

Everything else in [RC4.md](RC4.md) (voyage, recipes, saved journeys, offline playback, rights) concerns files that are identical in RC5.

## Installation on the owner's computer

December 22, 2026, Windows 10 Home 22H2, over V18 Local RC3. [Log](rc5/main-pc-installation.txt).

| Check | Result |
|---|---|
| Setup | First start refused, nothing changed (INSTALL-06, below). Second start: code 0, 41 s |
| Installed files | List `E80A789F...`, 137 listed, 0 wrong, 0 extra; program `199850CE...`, build ID `reach-v2.0.0` |
| Journey, settings, imagery, logs, old backups | 14,185 entries compared before and after, 0 changed or missing |
| Screensaver selection, waiting time, sign-in setting | Unchanged; the selection opens the installed program |
| Windows' list of apps | 2.0.0. It said 1.2.0 before, because RC3 was put in place by script |
| Way back | RC3 kept as a verified backup, 0 wrong |
| Journey backup | `artifacts/rc5-main-install/journey-backup-20261222T110051Z`, compared with the original |

**INSTALL-06:** Setup was first started from PowerShell 7, whose module path hides `Get-FileHash` from the Windows PowerShell that Setup
uses. Setup refused before changing anything. Started with Windows' normal module path it ran without a fault.
[Details](RC5-CERTIFICATION.md#limitations).

**Not verified by the installation:** RC5 has not yet been seen playing on this computer. The saved journey was in its second expedition,
cruising to Epsilon Aurigae (stop 91). RC5 uses the same journey store as RC3, and synthetic RC3 journeys continue on these web
files. The first ordinary start must show the voyage going on from there. If it shows Earth and distance zero, stop and restore.

Back to RC3, with Reach closed:

```powershell
powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261222T110055Z-37ad954c4b014584b0f1cbf8960d3800"
```

Run it from Windows PowerShell, not from PowerShell 7, for the same reason.

## Overnight soak

**Owner decision, December 23, 2026.** RC5 operational stability is accepted. Memory and performance remediation remain
closed. No engineering action is required. Keep RC5. No RC6, additional instrumentation or investigation of the
5.8 MiB rise in dedicated GPU memory between the first and sixth hourly medians.

The December 22-23 run lasted 6h 42m 23s without interruption on three displays in Enhanced mode. It completed
18 legs with 836 successful checkpoint acknowledgements, no recorded failures and a normal exit on input.
Local evidence is in `artifacts/soak-sessions/a60fb24796e9412096e89c4764766870/report.md`.

**Formal endurance certification remains pending.** The recorder returned INCONCLUSIVE solely because the run
fell short of 9.5 uninterrupted hours. Repeat the overnight soak on the same RC5 when convenient.

### Repeating the soak: checks made December 22, before the run

| Condition that `Soak.ps1 Arm` checks | December 22 |
|---|---|
| Build ID known to the recorder | Yes |
| Installed files match their list | Yes |
| Screensaver active and Reach selected | Yes, after 5 minutes |
| Reach and the recorder not running | Yes |
| Recorder builds; report tests | Yes; pass |

Also: 229 GB free, and Windows is set never to sleep, hibernate or switch off the displays on mains power. No timing override file exists, so the
bundled timing is used. The live recorder test was made on RC4 with the identical program and web files.

In the evening, in PowerShell 7 (`pwsh`) from `C:\Storage\Screensaver`, with Reach closed:

```powershell
.\DeveloperTools\soak\Soak.ps1 Arm -Hours 12
```

It must answer `armed`. Then leave the computer alone; Windows starts Reach after five minutes. To look without disturbing it, only
before Reach starts or after it has been closed:

```powershell
.\DeveloperTools\soak\Soak.ps1 Status
```

In the morning, after at least 9.5 hours of playback, move the mouse to close Reach, wait ten seconds, then:

```powershell
.\DeveloperTools\soak\Soak.ps1 Report
```

Twelve hours, not ten as in SOAK-03, so that the recorder is still there to see Reach close. `Report` also stops the recorder. Without a
report, `.\DeveloperTools\soak\Soak.ps1 Stop` ends it. Results go to `artifacts/soak-sessions/<session>`; nothing earlier is overwritten.

## Open

- The overnight soak and NATIVE-01: see [readiness](RELEASE-READINESS.md). NAIF [cleared the ephemeris](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md) on December 22.
- **PLANNER-03:** the Destination Planner does not know RC5's list yet and refuses to start with it installed. Development tool only.
- The local `release/2.0.0` branches match RC5 since December 22. See [release branches](RELEASE-BRANCHES.md).
