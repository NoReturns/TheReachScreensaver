# RC4 test on the virtual machine

For the owner. About 60 to 90 minutes. Setup.exe has not been run anywhere yet: this is its first real test.

**Machine:** `TheReach-v1.1-Cert`. Its first snapshot is a clean Windows 11 without Reach, and it has no network card, so every step
is also the offline test. 3D acceleration is off, so expect slow, uneven pictures: **judge installation and behaviour here, not
smoothness or beauty.**

## Prepare

1. In VirtualBox, select `TheReach-v1.1-Cert`, open Snapshots, choose **v1.1 Clean Certification Baseline** and Restore. If it
   offers to snapshot the current state first, accept.
2. Settings, Shared Folders, edit `ReachCert`: set the path to `C:\Storage\Screensaver\artifacts`. Keep Read-only and Auto-mount.
3. Start it. The files are under `\\VBOXSVR\ReachCert`. Copy these to the machine's desktop:
   `v2.0.0-rc4\TheReachScreensaver-2.0.0-Setup.exe`, `v2.0.0-rc4\TheReachScreensaver-2.0.0-win-x64.zip` and
   `v1.2.0\TheReachScreensaver-1.2.0-Setup.exe`.
4. In PowerShell there: `Get-FileHash $HOME\Desktop\TheReach*`. Expected for 2.0.0:

   ```text
   Setup  41718bea5bf603acd1073a3df14a7d599f6fb94cbd4cf46b8424563dea7d4158
   ZIP    33c785e8bb2feace8757a96f03f2c4c0460181355f4b7eea4deaf3e19f6cef13
   ```
5. Take a snapshot named **2.0.0 files ready**. Restore it before parts B and C.

## A. Clean installation

| | Do | Expect |
|---|---|---|
| A1 | Run Setup. Windows may warn that it is unsigned: More info, Run anyway | Version 2.0.0, no administrator prompt |
| A2 | On the last page leave the box unticked and finish | The Windows screensaver choice has not changed |
| A3 | Start menu, **Select The Reach Screensaver** | A message says it is selected; the waiting time is unchanged |
| A4 | Windows Screen Saver Settings: look at the small preview, then **leave the window open** and run Setup again | Setup refuses because Reach is running. This was not detected before 2.0.0 |
| A5 | Close it, open Screen Saver Settings, press **Preview** | Earth appears. The countdown and card are readable |
| A6 | After two minutes move the mouse, then Preview again | It stops at once, and continues where it was |
| A7 | Settings button | The Settings window opens. **Reset Trip**, confirm, Preview: Earth again, distance zero |
| A8 | Choose another screensaver in Windows, then uninstall Reach in Windows Settings | It uninstalls. `%LOCALAPPDATA%\TheReachScreensaver` stays |
| A9 | Repeat the installation, select Reach, and try to uninstall while it is selected | It refuses and asks you to choose another screensaver |

## B. Upgrade from v1.2.0, then rollback

Restore **2.0.0 files ready** first.

1. Install v1.2.0, select it, press Preview and let it run until it has left Earth. Note the destination and distance.
2. Change one thing in its Settings window, such as the countdown position.
3. Record the old journey, with Reach closed:

   ```powershell
   Get-ChildItem "$env:LOCALAPPDATA\TheReachScreensaver\WebView2Prototype" -Recurse -File | Get-FileHash | Export-Csv $HOME\Desktop\before.csv
   ```
4. Run the 2.0.0 Setup. Expect: it completes, Reach is still selected, your setting is kept.
5. Preview. Expect: **a new expedition at Earth, distance zero.** Close it.
6. Compare the old journey. Expect no output:

   ```powershell
   Get-ChildItem "$env:LOCALAPPDATA\TheReachScreensaver\WebView2Prototype" -Recurse -File | Get-FileHash | Export-Csv $HOME\Desktop\after.csv
   Compare-Object (Get-Content $HOME\Desktop\before.csv) (Get-Content $HOME\Desktop\after.csv)
   ```
7. Roll back to v1.2.0 with Reach and its preview closed:

   ```powershell
   $backup = Get-ChildItem "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups" -Directory -Filter 'pre-inno-*' | Where-Object Name -notlike '*.original' | Sort-Object LastWriteTime | Select-Object -Last 1
   powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover -BackupPath $backup.FullName
   ```
8. Preview. Expect: v1.2.0 continues the old journey near the place you noted.

## C. Portable ZIP

Restore **2.0.0 files ready** first. Extract the ZIP and run in its folder:
`powershell -ExecutionPolicy Bypass -File windows\Install-ReachScreensaver.ps1 -PackagePath .`
Expect "Package files: 137" and "Plan only". Then open `TheReachScreensaver.exe /c`: the Settings window appears.

## Report

For each line: pass, or what you saw. For a failure, keep the machine as it is and note the time; the log is in
`%LOCALAPPDATA%\TheReachScreensaver\logs`. Any failure in A or B means a new candidate. Windows 10 is not covered by this machine.
