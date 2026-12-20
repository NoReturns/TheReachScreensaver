param(
  [switch]$Install,
  # Rehearsal only: a sandbox folder that stands in for %LOCALAPPDATA%. Windows settings are then neither read nor checked.
  [string]$LocalDataRoot,
  [string]$Stage
)
$ErrorActionPreference = 'Stop'
$hostRepo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
if (-not $Stage) { $Stage = Join-Path $hostRepo 'artifacts\v18-local-rc3' }
$p = Join-Path $Stage 'package'
# Rollback target: the installed V18 Local RC2 SOAK-02 payload, and its preserved package.
$rc2 = Join-Path $hostRepo 'artifacts\reach-soak-02-repair\package'
$rc2Manifest = 'EB784F109BCA582BB385A93950FC394E65A715FED30AEC93B691C26B677BF162'
$sandbox = [bool]$LocalDataRoot
$root = if ($sandbox) { [IO.Path]::GetFullPath($LocalDataRoot) } else { $env:LOCALAPPDATA }
$d = Join-Path $root 'TheReachScreensaver'
$b = Join-Path $d 'DeploymentBackups'
$t = Join-Path $root 'Programs\TheReachScreensaver'
$pending = Join-Path $b 'pending-upgrade.json'
$leveldb = Join-Path $d 'WebView2Local171\EBWebView\Default\Local Storage\leveldb'
$ownerFiles = 'reach.ini','settings.json','state.json','Installation\previous-screensaver.json','timing-v17.1.json'
$common = if ($sandbox) { @{ LocalDataRoot = $root } } else { @{} }

function Assert-Idle {
  if (Get-Process TheReach*,THEREA~* -ErrorAction SilentlyContinue) { throw 'The Reach is running. Close it, its preview and Settings first.' }
  if (Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" | Where-Object CommandLine -match 'TheReachScreensaver') { throw 'A Reach WebView is still running.' }
  if (Get-ChildItem $d -Filter 'pending*' -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'reset|upgrade' }) { throw 'A journey reset or upgrade is pending.' }
}
function Get-Digest($path) { (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash }
function Test-Payload($dir) {
  $m = "$dir\PAYLOAD-SHA256.json"
  if (-not (Test-Path $m)) { throw "Missing manifest in $dir" }
  $list = (Get-Content $m -Raw | ConvertFrom-Json).Files
  $tree = Get-ChildItem $dir -Force -Recurse
  if ($tree | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) { throw "Reparse point in $dir" }
  $files = @($tree | Where-Object { -not $_.PSIsContainer })
  if ($files.Count -ne ($list.Count + 1)) { throw "Inventory $($files.Count) vs manifest $($list.Count) in $dir" }
  foreach ($f in $list) { if ((Get-Digest "$dir\$($f.Path)") -ne $f.SHA256) { throw "Hash mismatch: $dir\$($f.Path)" } }
  if ((Get-Digest "$dir\TheReachScreensaver.exe") -ne (Get-Digest "$dir\TheReachScreensaver.scr")) { throw 'exe and scr differ' }
  Write-Host "Verified $($list.Count) files and binary pair in $dir"
  return Get-Digest $m
}
function Get-OwnerSnapshot {
  $state = [ordered]@{}
  if (-not $sandbox) {
    $key = Get-Item 'HKCU:\Control Panel\Desktop'
    foreach ($name in 'SCRNSAVE.EXE','ScreenSaveActive','ScreenSaveTimeOut','ScreenSaverIsSecure') {
      $state[$name] = $key.GetValue($name)
      $state["$name-Type"] = $key.GetValueKind($name).ToString()
    }
  }
  foreach ($file in $ownerFiles) { $state[$file] = if (Test-Path "$d\$file") { Get-Digest "$d\$file" } else { 'absent' } }
  $state | ConvertTo-Json -Compress
}
function Assert-Selected {
  if ($sandbox) { return }
  $short = (Get-Item 'HKCU:\Control Panel\Desktop').GetValue('SCRNSAVE.EXE')
  python -I -c "import os,sys; sys.exit(int(not os.path.samefile(*sys.argv[1:])))" $short "$t\TheReachScreensaver.scr"
  if ($LASTEXITCODE) { throw 'The selected screensaver is not the installed Reach.' }
}
function Get-TreeHashes($dir) {
  $map = [ordered]@{}
  foreach ($f in Get-ChildItem -LiteralPath $dir -Recurse -File -Force | Sort-Object FullName) {
    $map[$f.FullName.Substring($dir.Length + 1)] = Get-Digest $f.FullName
  }
  $map
}
function Backup-Journey($targetDir) {
  New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
  foreach ($file in $ownerFiles) {
    $src = Join-Path $d $file
    if (Test-Path $src) {
      New-Item -ItemType Directory -Force -Path (Join-Path $targetDir (Split-Path $file -Parent)) | Out-Null
      Copy-Item -LiteralPath $src -Destination (Join-Path $targetDir $file) -Force
    }
  }
  if (-not (Test-Path -LiteralPath $leveldb)) {
    if (-not $sandbox) { throw "Journey storage not found: $leveldb" }
  } else {
    Copy-Item -LiteralPath $leveldb -Destination (Join-Path $targetDir 'leveldb') -Recurse -Force
    # The Reach is idle, so the store cannot change while it is copied. Compare every file.
    $source = Get-TreeHashes $leveldb
    $copy = Get-TreeHashes (Join-Path $targetDir 'leveldb')
    if (($source | ConvertTo-Json) -cne ($copy | ConvertTo-Json)) { throw 'The journey backup does not match its source.' }
  }
  $hashes = [ordered]@{ JourneyStore = $leveldb }
  foreach ($file in $ownerFiles) { $hashes[$file] = if (Test-Path "$d\$file") { Get-Digest "$d\$file" } else { 'absent' } }
  if (Test-Path -LiteralPath (Join-Path $targetDir 'leveldb')) { $hashes['leveldb'] = Get-TreeHashes (Join-Path $targetDir 'leveldb') }
  ($hashes | ConvertTo-Json -Depth 4) | Set-Content (Join-Path $targetDir 'backup-hashes.json') -Encoding utf8
}

if (-not (Test-Path $p)) { throw 'Stage package missing. See development/REACH-V18-LOCAL-RC3.md for the build commands.' }
Set-Location $hostRepo
Assert-Idle
if ((Test-Path $pending) -or (Get-PSDrive C).Free -lt 5GB) { throw 'An upgrade is pending or the disk is nearly full.' }
& .\packaging\windows\Prepare-ReachUpgrade.ps1 @common
$before = Get-OwnerSnapshot
Assert-Selected
$candidate = Test-Payload $p
if (-not (Select-String -LiteralPath "$p\RELEASE-METADATA.txt" -SimpleMatch 'Build ID reach-v18-local-rc3.')) { throw 'Not an RC3 package.' }
$installed = Test-Payload $t
if (-not $sandbox -and $installed -ne $rc2Manifest) { throw "Installed manifest $installed is not V18 Local RC2 SOAK-02." }
if ((Test-Payload $rc2) -ne $rc2Manifest) { throw 'The RC2 SOAK-02 rollback package does not match its manifest.' }
node DeveloperTools/release/verify-v18-local-rc2-timing.mjs "$p\docs\timing-v17.1.example.json"
if ($LASTEXITCODE) { throw 'Timing verification failed' }
node DeveloperTools/release/verify-v18-local-rc2-finale-assets.mjs $p
if ($LASTEXITCODE) { throw 'Finale asset verification failed' }
if (-not $Install) { Write-Host 'Preflight OK. Nothing was changed. Use -Install to apply.'; return }

Assert-Idle
$journeyBackup = Join-Path $Stage ('journey-backup-' + (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssZ'))
Backup-Journey $journeyBackup
& .\packaging\windows\Prepare-ReachUpgrade.ps1 -Backup @common
$r = Get-Content $pending -Raw | ConvertFrom-Json
if ($r.Target -ne $t -or $r.Stage -ne "$t.pending-v1.0.0" -or $r.State -ne 'prepared' -or (Test-Path $r.Stage)) { throw 'Unexpected upgrade record.' }
$null = Test-Payload $r.Backup
Copy-Item -LiteralPath $p -Destination $r.Stage -Recurse
$null = Test-Payload $r.Stage
if ((Get-OwnerSnapshot) -cne $before) { throw 'Owner settings changed before commit.' }
Assert-Selected
& .\packaging\windows\Complete-ReachUpgrade.ps1 -Commit @common
try { Assert-Selected } catch {
  & .\packaging\windows\Complete-ReachUpgrade.ps1 -Recover -BackupPath $r.Backup @common
  throw
}
if ((Test-Payload $t) -ne $candidate) { throw 'The installed payload is not the candidate.' }
node DeveloperTools/release/verify-v18-local-rc2-finale-assets.mjs $t
if ($LASTEXITCODE) { throw 'Installed finale assets failed verification.' }
foreach ($dir in $r.Backup, $r.MovedOriginal) {
  $null = Test-Payload $dir
  foreach ($f in (Get-Content $r.Manifest -Raw | ConvertFrom-Json).Files) {
    if ((Get-Digest "$dir\$($f.Path)") -ne $f.SHA256) { throw 'Rollback file ' + $f.Path }
  }
}
$after = Get-OwnerSnapshot
if ($after -cne $before -or (Test-Path $pending) -or (Test-Path $r.Stage)) { throw 'Owner state changed during installation.' }
if ((Test-Path -LiteralPath $leveldb) -and ((Get-TreeHashes $leveldb | ConvertTo-Json) -cne
    ((Get-Content (Join-Path $journeyBackup 'backup-hashes.json') -Raw | ConvertFrom-Json).leveldb | ConvertTo-Json))) {
  Write-Warning 'The journey store differs from its backup. Nothing should have written to it; check before using The Reach.'
}
Assert-Idle
$jumps = Get-Content "$t\DESTINATION-JUMPS.json" -Raw | ConvertFrom-Json
[ordered]@{
  Time = Get-Date
  Sandbox = $sandbox
  Version = (Get-Item "$t\TheReachScreensaver.exe").VersionInfo.ProductVersion
  BuildId = 'reach-v18-local-rc3'
  Manifest = $candidate
  ReplacedManifest = $installed
  Backup = $r.Backup
  Original = $r.MovedOriginal
  RecoveryManifest = $r.Manifest
  JourneyBackup = $journeyBackup
  RollbackPackage = (Resolve-Path $rc2).Path
  Before = ($before | ConvertFrom-Json)
  After = ($after | ConvertFrom-Json)
  Payload = (Get-Content "$t\PAYLOAD-SHA256.json" -Raw | ConvertFrom-Json).Files.Count
  StopCount = $jumps.stops.Count
  ReleaseMetadata = (@(Get-Content "$t\RELEASE-METADATA.txt" -TotalCount 4) -join "`n")
  ResetRequested = $false
  Task = 'REACH-V18-PRODUCTION-READINESS-01'
} | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $Stage ($(if ($sandbox) { 'rehearsal-' } else { '' }) + 'installation.json')) -Encoding utf8
Write-Host "Installed and verified V18 Local RC3. Roll back with:"
Write-Host "  & `"$t\windows\Complete-ReachUpgrade.ps1`" -Recover -BackupPath `"$($r.Backup)`""
