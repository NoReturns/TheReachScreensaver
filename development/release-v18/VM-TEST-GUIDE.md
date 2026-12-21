# RC4 test on the virtual machine

For the owner. About two and a half hours, a third of it waiting. The parts are independent after "Prepare", so they can be done on
different days. Run on RC4 on December 21, 2026: [results](VM-CERTIFICATION.md), which also describe four recovery tests to repeat.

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
5. Save this as `check.ps1` on the machine's desktop. It compares the installed files with the package's own list:

   ```powershell
   $root = "$env:LOCALAPPDATA\Programs\TheReachScreensaver"
   $list = "$root\PAYLOAD-SHA256.json"
   $files = (Get-Content $list -Raw | ConvertFrom-Json).Files
   $bad = @($files | Where-Object { $f = Join-Path $root $_.Path; !(Test-Path -LiteralPath $f) -or (Get-FileHash -LiteralPath $f).Hash -ne $_.SHA256 })
   $extra = @(Get-ChildItem $root -Recurse -File).Count - $files.Count - 1
   "Release list  $((Get-FileHash $list).Hash)"
   "Files listed $($files.Count), wrong or missing $($bad.Count), extra $extra"
   $bad.Path
   Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\{B98A81E3-3A1A-47B4-85FC-10AD5B48EF72}_is1' -ErrorAction SilentlyContinue | Select-Object DisplayName, DisplayVersion, UninstallString | Format-List
   (Get-ItemProperty 'HKCU:\Control Panel\Desktop').'SCRNSAVE.EXE'
   ```

   Run it with `powershell -ExecutionPolicy Bypass -File $HOME\Desktop\check.ps1`. The last lines are the version that Windows has
   registered for uninstalling, and the selected screensaver.
6. Take a snapshot named **2.0.0 files ready**. Restore it before parts B, C and D.

## A. Clean installation

| | Do | Expect |
|---|---|---|
| A1 | Run Setup. Windows may warn that it is unsigned: More info, Run anyway | Version 2.0.0, no administrator prompt |
| A2 | On the last page leave the box unticked and finish | The Windows screensaver choice has not changed |
| A2a | Run `check.ps1` | Release list `20E10145BDAA10B10DB1E187C0A87F7689598C77BB5FF1D8C694A0A8A210E787`; 136 listed, 0 wrong, 0 extra; DisplayVersion 2.0.0 |
| A3 | Start menu, **Select The Reach Screensaver** | A message says it is selected; the waiting time is unchanged |
| A4 | Windows Screen Saver Settings: look at the small preview, then **leave the window open** and run Setup again | Setup refuses because Reach is running. This was not detected before 2.0.0 |
| A5 | Close it, open Screen Saver Settings, press **Preview** | Earth appears. The countdown and card are readable |
| A6 | After two minutes move the mouse, then Preview again | It stops at once, and continues where it was |
| A7 | Settings button | The Settings window opens. **Reset Trip**, confirm, Preview: Earth again, distance zero |
| A7a | Windows Screen Saver Settings: wait **1 minute**, Reach selected, OK. Move the mouse out of the virtual machine's window and touch nothing | After about a minute Reach starts **by itself**, over the whole screen |
| A7b | Let it run until it has left Earth and the distance is above zero, 10 to 20 minutes. Press a key | It stops at once. Note the destination and the distance shown before you pressed |
| A7c | Leave it again for a minute | It starts by itself and continues from there, not from Earth |
| A7d | Stop it, **restart Windows** from the Start menu, sign in, touch nothing for a minute | It starts by itself and continues the same journey. The journey is saved every 30 seconds, so a restart loses about that much at most |
| A7e | `Select-String -Path "$env:LOCALAPPDATA\TheReachScreensaver\logs\*.log" -Pattern "Arguments: '/s'"` | One line for each start by Windows. `/s` in either case is right |
| A7f | Run `check.ps1` again | Still 0 wrong, 0 extra. Playing and restarting change no installed file |
| A8 | Choose another screensaver in Windows, then uninstall Reach in Windows Settings | It uninstalls. `check.ps1` prints no DisplayVersion, the program folder and the Start menu entry are gone, `%LOCALAPPDATA%\TheReachScreensaver` stays |
| A9 | Repeat the installation, select Reach, and try to uninstall while it is selected | It refuses and asks you to choose another screensaver |

## B. Upgrade from v1.2.0, then rollback

Restore **2.0.0 files ready** first.

1. Install v1.2.0, select it, press Preview and let it run until it has left Earth. Note the destination and distance.
2. Change one setting. The Settings window has no countdown position, so save this as `%LOCALAPPDATA%\TheReachScreensaver\settings.json`:
   `{"Version":1,"Mode":"Basic","CountdownEnabled":true,"CountdownPosition":"top-right"}`
3. Record the old journey, with Reach closed:

   ```powershell
   Get-ChildItem "$env:LOCALAPPDATA\TheReachScreensaver\WebView2Prototype" -Recurse -File | Get-FileHash | Export-Csv $HOME\Desktop\before.csv
   ```
4. Run the 2.0.0 Setup. Expect: it completes, Reach is still selected, your setting is kept. `check.ps1`: 136 listed, 0 wrong,
   DisplayVersion 2.0.0. Windows Settings lists Reach **once**.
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
9. Which version is there now? Two answers, and they are expected to differ:

   | Look at | Expect |
   |---|---|
   | `check.ps1`, first lines | 0 wrong; the release list is not `20E10145...`: the files are v1.2.0 |
   | Settings window of Reach, About | 1.2.0 |
   | `check.ps1`, DisplayVersion, and Windows Settings | **Still 2.0.0.** The rollback restores files; it does not rewrite Windows' uninstall record |

   Write down what you see. This is a cosmetic leftover, not a failure, as long as step 10 works.
10. Choose another screensaver, then uninstall Reach in Windows Settings. Expect: the v1.2.0 files and the record are both gone,
    and `%LOCALAPPDATA%\TheReachScreensaver` stays. Do not tick the box that removes backups.

## C. Portable ZIP

Restore **2.0.0 files ready** first. Extract the ZIP on the desktop and open PowerShell in its folder.

1. Look at the plan, then install:

   ```powershell
   powershell -ExecutionPolicy Bypass -File windows\Install-ReachScreensaver.ps1 -PackagePath .
   powershell -ExecutionPolicy Bypass -File windows\Install-ReachScreensaver.ps1 -PackagePath . -Apply
   ```

   Expect "Package files: 137" and "Plan only" from the first; the second copies the files and does **not** select Reach.
   `check.ps1`: 136 listed, 0 wrong, 0 extra, **no DisplayVersion**. This way of installing makes no entry in Windows Settings and
   no Start menu shortcut.
2. Note the screensaver and waiting time Windows shows now. Then select Reach:

   ```powershell
   powershell -ExecutionPolicy Bypass -File windows\Select-ReachScreensaver.ps1 -Apply
   ```

   Expect "Windows selected:" and the path of the installed `.scr`. Press Preview in Screen Saver Settings: Earth appears.
3. Run the install line with `-Apply` once more. Expect a refusal: the folder already exists.
4. Close every Reach window and uninstall:

   ```powershell
   powershell -ExecutionPolicy Bypass -File windows\Uninstall-ReachScreensaver.ps1
   powershell -ExecutionPolicy Bypass -File windows\Uninstall-ReachScreensaver.ps1 -Apply
   ```

   Expect: the screensaver and waiting time from step 2 are back, `%LOCALAPPDATA%\Programs\TheReachScreensaver` is gone,
   `%LOCALAPPDATA%\TheReachScreensaver` stays.
5. Without installing: open `TheReachScreensaver.exe /c` in the extracted folder. The Settings window appears.

## D. No WebView2, no network

Windows 11 includes WebView2, so this machine cannot show a computer that never had it. The next lines make Reach look for it in an
empty place, for that one window only. Restore **2.0.0 files ready**, install with Setup, then:

```powershell
Get-NetAdapter
$env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER = 'C:\NoWebView2'
& "$env:LOCALAPPDATA\Programs\TheReachScreensaver\TheReachScreensaver.exe" /w
```

| | Expect |
|---|---|
| D1 | No network adapter is listed |
| D2 | A message: "Microsoft Edge WebView2 Runtime is required", and to install the Evergreen Runtime. No blank window; nothing left running after OK |
| D3 | `& "...\TheReachScreensaver.exe" /c` from the same window still opens Settings |
| D4 | Close PowerShell, open a new one, start Reach with `/w`: Earth appears. Nothing was damaged |

Optional, the real remedy: on the main PC download Microsoft's **Evergreen Standalone Installer (x64)** from
https://developer.microsoft.com/microsoft-edge/webview2/ , copy it over the share and run it here without a network. On this
machine it will most likely say that WebView2 is already installed. That is a pass for "runs offline"; the full case, a Windows 10
computer without WebView2 and without a network, stays untested and is said so in the release notes.

## Report

For each line: pass, or what you saw. For a failure, keep the machine as it is and note the time; the log is in
`%LOCALAPPDATA%\TheReachScreensaver\logs`. Any failure in A, B or C, or a blank window in D, means a new candidate with
its own hashes. Windows 10 is not covered by this machine; see [readiness](RELEASE-READINESS.md#windows-10).
