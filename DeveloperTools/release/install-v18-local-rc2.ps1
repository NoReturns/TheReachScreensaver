param([switch]$Install, [switch]$Soak, [switch]$SoakRepair, [switch]$Soak02)
$ErrorActionPreference = 'Stop'
$hostRepo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$stage = Join-Path $hostRepo 'artifacts\v18-local-rc2'
if ($Soak) { $stage = Join-Path $hostRepo 'artifacts\reach-soak-01' }
if ($SoakRepair) { $Soak = $true; $stage = Join-Path $hostRepo 'artifacts\reach-soak-01b' }
if ($Soak02) { $Soak = $true; $stage = Join-Path $hostRepo 'artifacts\reach-soak-02-repair' }
$soakId = if ($Soak02) { 'reach-v18-local-rc2-soak02' } elseif ($SoakRepair) { 'reach-v18-local-rc2-soak01b' } else { 'reach-v18-local-rc2-soak01' }
$p = Join-Path $stage 'package'
$rc1 = Join-Path $hostRepo 'artifacts\v18-local-rc1\package'
$rc3 = Join-Path $hostRepo 'artifacts\v17.1-local-rc3\package'
$d = "$env:LOCALAPPDATA\TheReachScreensaver"
$b = "$d\DeploymentBackups"
$t = "$env:LOCALAPPDATA\Programs\TheReachScreensaver"
$pending = "$b\pending-upgrade.json"
function Assert-Idle {
  if (Get-Process TheReach*,THEREA~* -ErrorAction SilentlyContinue) { throw 'Reach active' }
  if (Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" | Where-Object CommandLine -match 'TheReachScreensaver') { throw 'WebView active' }
  if (Get-ChildItem $d -Filter 'pending*' -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'reset|upgrade' }) { throw 'profile/reset pending' }
}
function Get-Digest($path) { (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash }
function Test-Payload($root) {
  $m = "$root\PAYLOAD-SHA256.json"
  if (-not (Test-Path $m)) { throw "Missing manifest $root" }
  $list = (Get-Content $m -Raw | ConvertFrom-Json).Files
  $tree = Get-ChildItem $root -Force -Recurse
  if ($tree | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) { throw "reparse in $root" }
  $files = @($tree | Where-Object { -not $_.PSIsContainer })
  if ($files.Count -ne ($list.Count + 1)) { throw "inventory $($files.Count) vs manifest $($list.Count) in $root" }
  foreach ($f in $list) {
    if ((Get-Digest "$root\$($f.Path)") -ne $f.SHA256) { throw $f.Path }
  }
  $exe = Get-Digest "$root\TheReachScreensaver.exe"
  if ($exe -ne (Get-Digest "$root\TheReachScreensaver.scr")) { throw 'exe/scr differ' }
  Write-Host "Verified $($list.Count) files and binary pair in $root"
}
function Get-OwnerSnapshot {
  $key = Get-Item 'HKCU:\Control Panel\Desktop'
  $state = [ordered]@{}
  foreach ($name in 'SCRNSAVE.EXE','ScreenSaveActive','ScreenSaveTimeOut','ScreenSaverIsSecure') {
    $state[$name] = $key.GetValue($name)
    $state["$name-Type"] = $key.GetValueKind($name).ToString()
  }
  foreach ($file in 'reach.ini','settings.json','state.json','Installation\previous-screensaver.json','timing-v17.1.json') {
    $state[$file] = if (Test-Path "$d\$file") { Get-Digest "$d\$file" } else { 'absent' }
  }
  $state | ConvertTo-Json -Compress
}
function Assert-Selected {
  $short = (Get-Item 'HKCU:\Control Panel\Desktop').GetValue('SCRNSAVE.EXE')
  python -I -c "import os,sys; sys.exit(int(not os.path.samefile(*sys.argv[1:])))" $short "$t\TheReachScreensaver.scr"
  if ($LASTEXITCODE) { throw 'selection mismatch' }
}
function Backup-Journey($targetDir) {
  New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
  foreach ($file in 'reach.ini','settings.json','state.json','Installation\previous-screensaver.json','timing-v17.1.json') {
    $src = Join-Path $d $file
    if (Test-Path $src) {
      $destDir = Join-Path $targetDir (Split-Path $file -Parent)
      New-Item -ItemType Directory -Force -Path $destDir | Out-Null
      Copy-Item -LiteralPath $src -Destination (Join-Path $targetDir $file) -Force
    }
  }
  $leveldb = Join-Path $d 'WebView2\ReachScreensaver\EBWebView\Default\Local Storage\leveldb'
  if ($Soak) {
    $leveldb = Join-Path $d 'WebView2Local171\EBWebView\Default\Local Storage\leveldb'
    if (-not (Test-Path -LiteralPath $leveldb)) { throw 'Production journey storage unavailable' }
  }
  if (Test-Path $leveldb) {
    Copy-Item -LiteralPath $leveldb -Destination (Join-Path $targetDir 'leveldb') -Recurse -Force
  }
  $hashes = [ordered]@{}
  foreach ($file in 'reach.ini','settings.json','state.json') {
    $src = Join-Path $d $file
    $hashes[$file] = if (Test-Path $src) { Get-Digest $src } else { 'absent' }
  }
  ($hashes | ConvertTo-Json) | Set-Content (Join-Path $targetDir 'owner-hashes.txt') -Encoding utf8
}
if (-not (Test-Path $p)) { throw "Stage package missing. Build: node DeveloperTools/v18-integration/build-local-v18-rc2.mjs; python DeveloperTools/release/package-local-v18-rc2.py artifacts/v18-local-rc2" }
if (-not (Test-Path $rc3)) { throw "RC3 reference package missing: $rc3" }
Set-Location $hostRepo
Assert-Idle
if ((Test-Path $pending) -or (Get-PSDrive C).Free -lt 5GB) { throw 'pending or disk' }
& .\packaging\windows\Prepare-ReachUpgrade.ps1
$before = Get-OwnerSnapshot
Assert-Selected
Test-Payload $p
if ($Soak -and !(Select-String -LiteralPath "$p\RELEASE-METADATA.txt" -SimpleMatch "Build ID $soakId.")) { throw 'Missing soak build identity' }
Test-Payload $t
Test-Payload $rc3
node DeveloperTools/release/verify-v18-local-rc2-timing.mjs "$p\docs\timing-v17.1.example.json"
if ($LASTEXITCODE) { throw 'Timing verification failed' }
node DeveloperTools/release/verify-v18-local-rc2-finale-assets.mjs $p
if ($LASTEXITCODE) { throw 'Finale asset verification failed' }
if (-not $Install) { Write-Host 'Preflight OK (use -Install to apply)'; return }
Assert-Idle
$journeyBackup = Join-Path $stage ('journey-backup-' + (Get-Date -Format 'yyyyMMddTHHmmssZ'))
Backup-Journey $journeyBackup
& .\packaging\windows\Prepare-ReachUpgrade.ps1 -Backup
$r = Get-Content $pending -Raw | ConvertFrom-Json
if ($r.Target -ne $t -or $r.Stage -ne "$t.pending-v1.0.0" -or $r.State -ne 'prepared' -or (Test-Path $r.Stage)) { throw 'stage' }
Test-Payload $r.Backup
Copy-Item -LiteralPath $p -Destination $r.Stage -Recurse
Test-Payload $r.Stage
if ((Get-OwnerSnapshot) -cne $before) { throw 'settings changed before commit' }
Assert-Selected
& .\packaging\windows\Complete-ReachUpgrade.ps1 -Commit
try { Assert-Selected } catch {
  & .\packaging\windows\Complete-ReachUpgrade.ps1 -Recover -BackupPath $r.Backup
  throw
}
Test-Payload $t
node DeveloperTools/release/verify-v18-local-rc2-finale-assets.mjs $t
foreach ($dir in $r.Backup, $r.MovedOriginal) {
  Test-Payload $dir
  $files = (Get-Content $r.Manifest -Raw | ConvertFrom-Json).Files
  foreach ($f in $files) { if ((Get-Digest "$dir\$($f.Path)") -ne $f.SHA256) { throw 'rollback file ' + $f.Path } }
}
$after = Get-OwnerSnapshot
if ($after -cne $before -or (Test-Path $pending) -or (Test-Path $r.Stage)) { throw 'postflight owner state' }
Assert-Idle
$jumps = Get-Content "$t\DESTINATION-JUMPS.json" -Raw | ConvertFrom-Json
$metaLines = @(Get-Content "$t\RELEASE-METADATA.txt" -TotalCount 6)
[ordered]@{
  Time = Get-Date
  Version = (Get-Item "$t\TheReachScreensaver.exe").VersionInfo.ProductVersion
  BuildId = if ($Soak) { $soakId } else { 'reach-v18-local-rc2' }
  Backup = $r.Backup
  Original = $r.MovedOriginal
  RecoveryManifest = $r.Manifest
  JourneyBackup = $journeyBackup
  RollbackRc1Package = if (Test-Path $rc1) { (Resolve-Path $rc1).Path } else { 'absent' }
  Before = ($before | ConvertFrom-Json)
  After = ($after | ConvertFrom-Json)
  SelectionSameFile = $true
  Payload = (Get-Content "$t\PAYLOAD-SHA256.json" -Raw | ConvertFrom-Json).Files.Count
  StopCount = $jumps.stops.Count
  ReleaseMetadata = ($metaLines -join "`n")
  RollbackRc3Package = (Resolve-Path $rc3).Path
  ResetRequested = $false
  Task = 'REACH-V18-LOCAL-RC2'
  FinaleAssetReference = 'artifacts/v18-finale-03-private-local/dist/cmb-journey'
  FinaleAssets = (Get-Content "$p\docs\PRIVATE-FINALE-ASSET-SHA256.json" -Raw | ConvertFrom-Json).files
} | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $stage 'installation-summary.json') -Encoding utf8
(Get-Content (Join-Path $stage 'installation-summary.json') -Raw) | Set-Content (Join-Path $stage 'installation.json') -Encoding utf8
Write-Host 'Verified V18 Local RC2 installation and owner state'
