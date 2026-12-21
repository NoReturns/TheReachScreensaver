# -Commit: Setup runs this when all files are in the staging folder. It verifies them and exchanges the versions.
# -Recover: ends an interrupted installation. With -BackupPath it goes back to that retained version.
param(
    [switch]$Commit,
    [switch]$Recover,
    [string]$BackupPath,
    [switch]$FromSetup,
    [string]$DiagnosticFile,
    [string]$LocalDataRoot,
    [string]$RegistrationKey
)

$ErrorActionPreference = 'Stop'
if ($Commit.IsPresent -eq $Recover.IsPresent) { throw 'Specify exactly one of -Commit or -Recover.' }
. (Join-Path $PSScriptRoot 'ReachUpgrade.Common.ps1')

function Install-ReachStage($paths) {
    Assert-ReachFiles $paths.Stage (Join-Path $paths.Stage 'PAYLOAD-SHA256.json') $true
    $record = $null
    if (Test-Path -LiteralPath $paths.Record) {
        $record = Read-ReachRecord $paths
        if ($record.State -cne 'prepared' -or -not (Test-Path -LiteralPath $paths.Target -PathType Container) -or
            (Test-Path -LiteralPath $record.MovedOriginal)) { throw 'Upgrade state changed after backup.' }
        Assert-ReachFiles $record.Backup $record.Manifest $false
        Assert-ReachFiles $paths.Target $record.Manifest $false
    }
    elseif (Test-Path -LiteralPath $paths.Target) {
        # Setup creates the program folder before the first installation. It must be empty.
        if (@(Get-ChildItem -LiteralPath $paths.Target -Force).Count -ne 0) {
            throw 'Existing installation has no verified recovery record.'
        }
        Remove-Item -LiteralPath $paths.Target
    }
    $moved = $false
    try {
        if ($record) {
            $record.State = 'swapping'
            Write-ReachRecord $paths.Record $record
            Move-Item -LiteralPath $paths.Target -Destination $record.MovedOriginal
        }
        Move-Item -LiteralPath $paths.Stage -Destination $paths.Target
        $moved = $true
        Assert-ReachFiles $paths.Target (Join-Path $paths.Target 'PAYLOAD-SHA256.json') $true
        if ($record) {
            $record.State = 'completed'
            Write-ReachRecord $paths.Record $record
            Close-ReachRecord $paths 'completed'
        }
    }
    catch {
        $cause = $_.Exception.Message
        try {
            if ($moved -and -not $record) { Move-Item -LiteralPath $paths.Target -Destination $paths.Stage }
            $result = @(Repair-ReachInstallation $paths) -join ' '
        }
        catch { throw "Upgrade failed: $cause. Automatic restoration also failed: $($_.Exception.Message). Run Setup again or use -Recover." }
        throw "Upgrade failed: $cause. $result"
    }
    Write-Output "Verified Reach payload installed: $($paths.Target)"
}

function Restore-ReachBackup($paths, [string]$backup) {
    if (-not (Test-Path -LiteralPath $paths.BackupRoot -PathType Container)) { throw 'No rollback backups exist.' }
    $relative = Get-ReachRelativePath $paths.BackupRoot $backup
    if ($relative -match '[\\/]' -or $relative -notlike 'pre-inno-v1.0.0-*') {
        throw 'Backup path must name a direct child of DeploymentBackups.'
    }
    $backup = Join-Path $paths.BackupRoot $relative
    $copy = Copy-ReachBackup $paths $backup
    $replaced = Join-Path $paths.BackupRoot ('replaced-install-' + [Guid]::NewGuid().ToString('N'))
    try {
        if (Test-Path -LiteralPath $paths.Target) {
            Assert-ReachTree $paths.Target
            Move-Item -LiteralPath $paths.Target -Destination $replaced
        }
        Move-Item -LiteralPath $copy -Destination $paths.Target
        Assert-ReachFiles $paths.Target ($backup + '.manifest.json') $false
    }
    catch {
        if (-not (Test-Path -LiteralPath $paths.Target) -and (Test-Path -LiteralPath $replaced)) {
            Move-Item -LiteralPath $replaced -Destination $paths.Target
        }
        throw
    }
    if (Test-Path -LiteralPath $paths.Record) {
        # The chosen backup replaces whatever the interrupted upgrade was doing.
        if ((Get-Item -LiteralPath $paths.Record -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw 'Upgrade recovery record is a reparse point.'
        }
        $readable = $true
        try { Read-ReachRecord $paths | Out-Null } catch { $readable = $false }
        Close-ReachRecord $paths $(if ($readable) { 'recovered' } else { 'unreadable-record' })
    }
    Repair-ReachInstallation $paths | Out-Null
    Update-ReachRegistration $paths
    Write-Output "Verified prior Reach files restored: $($paths.Target)"
}

$paths = Get-ReachUpgradePaths $LocalDataRoot $RegistrationKey
Invoke-ReachUpgradeStep $paths $FromSetup $DiagnosticFile {
    if ($Commit) { Install-ReachStage $paths; return }
    if ($BackupPath) { Restore-ReachBackup $paths $BackupPath; return }
    $done = @(Repair-ReachInstallation $paths)
    if ($done.Count -eq 0) {
        throw 'There is no unfinished installation. To go back to an earlier version, specify -BackupPath.'
    }
    $done
}
