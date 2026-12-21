<#
Rehearses the public package in sandbox folders that stand in for %LOCALAPPDATA%. Never touches the real one, the
registry or a running screensaver, and never runs Setup.exe: that belongs on the test virtual machine.
  .\rehearse-package.ps1 -Package <2.0.0 package> -Old <v1.2.0 package> -Private <RC3 package> -Work <new folder> -Case <name>
Cases: clean, upgrade, failed, private, running, cancelled
-Previous <RC4 package> is needed for "cancelled": its scripts leave the record that blocked every later Setup (INSTALL-03).
#>
param([Parameter(Mandatory)][string]$Package, [Parameter(Mandatory)][string]$Old, [Parameter(Mandatory)][string]$Private,
    [Parameter(Mandatory)][string]$Work, [Parameter(Mandatory)][ValidateSet('clean','upgrade','failed','private','running','cancelled')][string]$Case, [string]$Previous)
$ErrorActionPreference = 'Stop'
$Package, $Old, $Private = $Package, $Old, $Private | ForEach-Object { (Resolve-Path -LiteralPath $_).Path }
$root = Join-Path ([IO.Path]::GetFullPath($Work)) $Case
if (Test-Path -LiteralPath $root) { throw "$root exists" }
if ($root.StartsWith($env:LOCALAPPDATA + '\TheReach', 'OrdinalIgnoreCase') -or $root.StartsWith($env:LOCALAPPDATA + '\Programs', 'OrdinalIgnoreCase')) { throw 'Unsafe work folder' }
$target = "$root\Programs\TheReachScreensaver"; $stage = "$target.pending-v1.0.0"; $data = "$root\TheReachScreensaver"
$scripts = "$Package\windows"
New-Item -ItemType Directory -Force "$root\Programs" | Out-Null

function Get-Tree($dir) {
    $map = [ordered]@{}
    foreach ($f in Get-ChildItem -LiteralPath $dir -Recurse -File -Force | Sort-Object FullName) {
        $map[$f.FullName.Substring($dir.Length + 1)] = (Get-FileHash -LiteralPath $f.FullName).Hash
    }
    $map | ConvertTo-Json -Compress
}
function Assert($condition, $what) { if (-not $condition) { throw "FAIL ${Case}: $what" }; "  ok: $what" }
function New-UserData {
    # Synthetic stand-ins, written only here: old journey, newer journey, settings, imagery, selection history.
    foreach ($item in 'WebView2Prototype\EBWebView\Default\Local Storage\leveldb\000003.log',
        'WebView2Prototype\EBWebView\Default\Local Storage\leveldb\CURRENT', 'reach.ini', 'settings.json', 'state.json',
        'VisualAssets\moon\moon-high.jpg', 'Installation\previous-screensaver.json') {
        New-Item -ItemType Directory -Force (Split-Path "$data\$item") | Out-Null
        [IO.File]::WriteAllText("$data\$item", "synthetic $item the-reach:journey:v1")
    }
    if ($Case -eq 'private') {
        New-Item -ItemType Directory -Force "$data\WebView2Local171\EBWebView" | Out-Null
        [IO.File]::WriteAllText("$data\WebView2Local171\EBWebView\journey.log", 'synthetic RC3 journey')
    }
}
function Get-UserData { $map = @{}; foreach ($n in 'WebView2Prototype','WebView2Local171','VisualAssets','Installation') { if (Test-Path "$data\$n") { $map[$n] = Get-Tree "$data\$n" } }
    foreach ($n in 'reach.ini','settings.json','state.json') { $map[$n] = (Get-FileHash "$data\$n").Hash }
    ($map.GetEnumerator() | Sort-Object Name | ForEach-Object { "$($_.Name)=$($_.Value)" }) -join "`n" }
function Invoke-Script($name, [string[]]$arguments) {
    # The same Windows PowerShell and switches as Setup, plus the sandbox root.
    $previous = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
    $output = & "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "$scripts\$name" @arguments -LocalDataRoot $root 2>&1
    $script:code = $LASTEXITCODE; $ErrorActionPreference = $previous
    $script:text = "$output"
}
function Install-Stage { Copy-Item -LiteralPath $Package -Destination $stage -Recurse }

$new = Get-Tree $Package
if ($Case -eq 'clean') {
    Invoke-Script Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($code -eq 0) 'prepare on a machine without Reach'
    Install-Stage; Invoke-Script Complete-ReachUpgrade.ps1 '-Commit'; Assert ($code -eq 0) "commit $text"
    Assert ((Get-Tree $target) -ceq $new) 'the installed files equal the package'
    Assert (-not (Test-Path $stage) -and -not (Test-Path $data)) 'no staging folder and no user data created'
    "PASS $Case"; return
}
$from = if ($Case -eq 'private') { $Private } else { $Old }
Copy-Item -LiteralPath $from -Destination $target -Recurse
New-UserData
$before = Get-Tree $target; $user = Get-UserData
if ($Case -eq 'running') {
    # A harmless stand-in under both names that Windows uses for a screensaver, and under one it does not.
    foreach ($name in 'TheReachScreensaver.scr', 'THEREA~1.SCR') {
        $path = "$root\$name"; Copy-Item "$env:SystemRoot\System32\PING.EXE" $path
        $start = [Diagnostics.ProcessStartInfo]::new($path, '-n 60 127.0.0.1'); $start.UseShellExecute = $false; $start.CreateNoWindow = $true; $start.RedirectStandardOutput = $true
        $process = [Diagnostics.Process]::Start($start)
        try {
            Start-Sleep -Milliseconds 500; Assert (-not $process.HasExited) "the stand-in $name runs"
            Invoke-Script Prepare-ReachUpgrade.ps1 '-Backup'
            Assert ($code -ne 0 -and $text -match 'Close all Reach') 'Setup refuses while a screensaver runs'
            Invoke-Script Prepare-ReachUpgrade.ps1 @(); Assert ($code -ne 0) 'uninstall refuses while a screensaver runs'
            Invoke-Script Complete-ReachUpgrade.ps1 '-Commit'; Assert ($code -ne 0 -and $text -match 'Close all Reach') 'the swap refuses too'
        } finally { if (-not $process.HasExited) { $process.Kill(); $process.WaitForExit() } }
    }
    Assert ((Get-Tree $target) -ceq $before -and (Get-UserData) -ceq $user) 'the installation and user data are unchanged'
    "PASS $Case"; return
}
if ($Case -eq 'cancelled') {
    $scripts = "$((Resolve-Path -LiteralPath $Previous).Path)\windows"
    Invoke-Script Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($code -eq 0) 'the earlier Setup starts and is cancelled'
    Invoke-Script Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($code -ne 0) 'the earlier Setup cannot be repeated'
    $scripts = "$Package\windows"
}
Invoke-Script Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($code -eq 0) "backup $text"
$record = Get-Content "$data\DeploymentBackups\pending-upgrade.json" -Raw | ConvertFrom-Json
Assert ((Get-Tree $record.Backup) -ceq $before) 'the backup equals the old installation'
Install-Stage
if ($Case -eq 'failed') {
    [IO.File]::AppendAllText("$stage\dist\index.html", ' damaged')
    Invoke-Script Complete-ReachUpgrade.ps1 '-Commit'; Assert ($code -ne 0) 'a damaged copy is refused'
    Assert ((Get-Tree $target) -ceq $before) 'the old installation is still in place'
    Invoke-Script Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($code -eq 0) 'a second attempt starts'
    Assert (-not (Test-Path $stage)) 'and has removed the damaged copy'
    Assert (@(Get-ChildItem "$data\DeploymentBackups" -Directory).Count -eq 1) 'and uses the same backup'
    Install-Stage; Invoke-Script Complete-ReachUpgrade.ps1 '-Commit'; Assert ($code -eq 0 -and (Get-Tree $target) -ceq $new) 'the second attempt installs the package'
} else {
    Invoke-Script Complete-ReachUpgrade.ps1 '-Commit'; Assert ($code -eq 0) "commit $text"
    Assert ((Get-Tree $target) -ceq $new) 'the installed files equal the package'
    Assert ((Get-UserData) -ceq $user) 'journeys, settings, imagery and selection history are unchanged'
}
Invoke-Script Complete-ReachUpgrade.ps1 @('-Recover', '-BackupPath', $record.Backup); Assert ($code -eq 0) "rollback $text"
Assert ((Get-Tree $target) -ceq $before) 'rollback restores every file of the old version'
Assert ((Get-UserData) -ceq $user) 'user data are unchanged after rollback'
Invoke-Script Prepare-ReachUpgrade.ps1 @(); Assert ($code -eq 0) 'the uninstaller may start'
Remove-Item -LiteralPath $target -Recurse -Force
Invoke-Script Cleanup-ReachDeploymentBackups.ps1 @('-Action', 'Remove', '-ReportFile', "$root\report.txt")
Assert ($code -eq 0 -and (Get-Content "$root\report.txt" -First 1) -eq 'REMOVED' -and @(Get-ChildItem "$data\DeploymentBackups").Count -eq 0) 'the uninstaller can remove every backup'
Assert ((Get-UserData) -ceq $user) 'user data are unchanged after the clean-up'
"PASS $Case"
