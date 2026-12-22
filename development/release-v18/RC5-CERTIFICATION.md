# RC5 certification on Windows 11

December 21 and 22, 2026. **Accepted by the owner and Aster on December 22, 2026**, on the results of both days. The four RC4 installer
defects and the rollback listing are repaired. [What RC5 is](RC5.md); [why RC4 failed](VM-CERTIFICATION.md).

| | |
|---|---|
| Package | Setup `b1428881...`, ZIP `26774be3...`; hashes checked on the host and in the machine |
| Machine | VirtualBox `TheReach-v1.1-Cert`, Windows 11 Home, standard user, no network adapter, read-only shared folder |
| Installed files, every successful run | List `E80A789F...`: 137 listed, 0 wrong, 0 extra |
| Playback | RC5's program and all 100 web files are byte for byte those of RC4 ([comparison](rc5/payload-equivalence.json)), so RC4's playback results are cited, not repeated |

## Results on the final package

Evidence names are files in `artifacts/rc5-vm-cert/logs` and `shots` (local, not in Git). A1 to C5 are the steps of the
[test guide](VM-TEST-GUIDE.md); R1 to R4 are the recovery tests of the [RC4 record](VM-CERTIFICATION.md#results).

| Test | Result | What was seen | Evidence |
|---|---|---|---|
| A1, A2, A2a Clean Setup | Pass | Through the Setup pages; no screensaver selected afterwards | d2t2c-d2t2e |
| A3 Start menu selection | Pass | Message shown; 420 s unchanged | d2t2f |
| A4 Setup while Reach runs, long name (INSTALL-01) | Pass | Refused, "Reach is running"; nothing installed | w01, d2t3e |
| A4 the same, short name | Pass | Windows ran `THEREA~1.SCR /s`; refused, process and files unchanged | d2t3f |
| A8 Uninstall | Pass, by another way | Reach's own uninstaller; 389 data files unchanged. Not started from Windows Settings | y15-y17 |
| A9 Uninstall while selected | Pass | Refused with a clear message | y14 |
| B4 Upgrade from v1.2.0 | Pass | Selection and waiting time kept, one entry | y06, x02 |
| B6 Old journey and settings | Pass | 0 differences after upgrade, rollback and uninstall | y06, y07, y17 |
| B7, B8 Rollback, old journey continues | Pass | v1.2.0 files; ISS, 6,790 km | y07, shot y08 |
| B9 Version after rollback (INSTALL-02) | Pass | Windows lists 1.2.0; RC4 left 2.0.0 there | y07 |
| R1 Upgrade killed, retry | Pass | Killed during the exchange of the files; the next Setup finished | y12, y13 |
| R2 Upgrade cancelled, retry at once (INSTALL-03) | Pass | Old version intact, record filed, retry installed 2.0.0 | y05, y06 |
| Setup over the state RC4 could not leave | Pass | 2.0.0 installed, old journey unchanged | x01, x02 |
| R3 First installation killed, retry (INSTALL-04) | Pass | Same leftovers as with RC4; retry installed in 57 s | d2t1a, d2t1b |
| Uninstall with backup removal (INSTALL-05) | Pass | 2.6 GB of backups removed, user data kept | y18, y19 |
| C1 to C5 Portable ZIP | Pass | Install, selection, Earth in Preview, second install refused, uninstall restored the earlier screensaver and 540 s, Settings from the folder | d2t4a-d2t4d, shot d2t4p |

No product test failed on the final package.

## Planned for a repeat, but not repeated on RC5

The RC4 record asked for A1-A4, A8, A9, B4-B10, R1-R4 and part C. These were not run in the machine on RC5:

| Test | What supports it instead |
|---|---|
| R4 First installation **cancelled**, retry | Passed on RC4. RC5's script tests cover interruption at every step |
| B5 Playback after the upgrade from v1.2.0 | Passed on RC4 with the identical program and web files |
| B10 Uninstall **after a rollback** | Passed on RC4. The script tests cover an uninstall after a rollback followed by another upgrade, not directly after the rollback |
| A8 from the Windows Settings page | Passed on RC4. The page starts the same uninstaller that was tested |

The first report of December 22 said that no planned test was outstanding. That was wrong about these four.

## Limitations

- **INSTALL-06, found on December 22 on the main computer:** Setup started **from a PowerShell 7 window** stops with "The term
  'Get-FileHash' is not recognized". PowerShell 7 hands its own module path to Setup, and the Windows PowerShell that Setup uses then
  cannot load that command. It stops before anything is changed. Starting Setup from Explorer, or from Windows PowerShell or a
  command prompt that was not itself opened from PowerShell 7, is not affected. Reproduced outside Setup. The package was not changed.
- A forced stop was tested, not a power failure. The interrupted, repeated and refused runs used `/SILENT`.
- The short-name run was started with Windows' screensaver command, not by waiting for idle time.
- With Reach in fullscreen, Setup's refusal is behind it and is seen when Reach closes.
- Each forced stop of Setup can leave a 4.5 MB temporary file in `TheReachScreensaver.Uninstall`. Uninstalling does not remove it.
- One upgrade ended because the test script itself held Setup's record file open. It backed out cleanly to v1.2.0 (y10).
- Not judged: smoothness, appearance, several displays, a computer without WebView2, a clean Windows 10.

## How to read the evidence

- **Results before 19:14 on December 21 (t01 to t12) are not RC5.** They belong to an earlier build of the same repair, list `6E66A743...`.
- Several attempts failed through the test scripts or a frozen guest, not through Reach: u01-u05, w02, y04, z01, a01, d2t2a, d2t2b.
- The second day has its own notes in `artifacts/rc5-vm-cert/RESULTS-2026-12-22.md`.
- The machine is switched off, with all its earlier snapshots. It was not returned to its state from before the certification.
