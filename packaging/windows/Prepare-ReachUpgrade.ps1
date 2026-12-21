# Setup runs this with -Backup before it copies files. Without -Backup it only checks that Reach is closed and ends an
# interrupted installation: before an uninstall, and after a cancelled Setup.
param([switch]$Backup, [switch]$FromSetup, [string]$DiagnosticFile, [string]$LocalDataRoot, [string]$RegistrationKey)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'ReachUpgrade.Common.ps1')

function Find-ReachBackup($paths, $files) {
    # A cancelled upgrade leaves a verified copy of the same files. Use it again instead of adding another.
    $wanted = @($files | ForEach-Object { "$($_.Path)|$($_.SHA256)" } | Sort-Object) -join "`n"
    foreach ($item in @(Get-ChildItem -LiteralPath $paths.BackupRoot -File -Force | Sort-Object Name -Descending)) {
        if ($item.Name -notmatch '\Apre-inno-v1\.0\.0-\d{8}T\d{6}Z-[0-9a-f]{32}\.manifest\.json\z') { continue }
        $path = $item.FullName.Substring(0, $item.FullName.Length - '.manifest.json'.Length)
        if ((Test-Path -LiteralPath ($path + '.original')) -or -not (Test-Path -LiteralPath $path)) { continue }
        try { $held = @((Get-Content -LiteralPath $item.FullName -Raw | ConvertFrom-Json).Files) }
        catch { continue }
        if ((@($held | ForEach-Object { "$($_.Path)|$($_.SHA256)" } | Sort-Object) -join "`n") -ceq $wanted -and
            (Test-ReachFiles $path $item.FullName $false)) { return $path }
    }
}

$paths = Get-ReachUpgradePaths $LocalDataRoot $RegistrationKey
Invoke-ReachUpgradeStep $paths $FromSetup $DiagnosticFile {
    Repair-ReachInstallation $paths
    if (-not (Test-Path -LiteralPath $paths.Target)) { return }
    if (-not (Test-Path -LiteralPath $paths.Target -PathType Container)) {
        throw 'The existing Reach install path is not a directory.'
    }
    Assert-ReachTree $paths.Target
    if (-not $Backup) { return }

    New-Item -ItemType Directory -Path $paths.BackupRoot -Force | Out-Null
    $items = @(Get-ChildItem -LiteralPath $paths.Target -Recurse -Force)
    $files = @(foreach ($file in $items | Where-Object { -not $_.PSIsContainer }) {
        [pscustomobject]@{ Path = Get-ReachRelativePath $paths.Target $file.FullName
            SHA256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash }
    })
    $backupPath = Find-ReachBackup $paths $files
    if (-not $backupPath) {
        $backupPath = Join-Path $paths.BackupRoot ('pre-inno-v1.0.0-' + [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ') + '-' + [Guid]::NewGuid().ToString('N'))
        New-Item -ItemType Directory -Path $backupPath | Out-Null
        foreach ($item in $items | Where-Object { $_.PSIsContainer }) {
            New-Item -ItemType Directory -Path (Join-Path $backupPath (Get-ReachRelativePath $paths.Target $item.FullName)) -Force | Out-Null
        }
        foreach ($file in $files) {
            Copy-Item -LiteralPath (Join-Path $paths.Target $file.Path) -Destination (Join-Path $backupPath $file.Path)
        }
        # The manifest comes last: a backup without one is an incomplete copy.
        [pscustomobject]@{ Schema = 1; Files = $files } | ConvertTo-Json -Depth 5 |
            Set-Content -LiteralPath ($backupPath + '.manifest.json') -Encoding UTF8
        Assert-ReachFiles $backupPath ($backupPath + '.manifest.json') $false
    }
    Write-ReachRecord $paths.Record ([pscustomobject]@{
        Schema = 1; Target = $paths.Target; Stage = $paths.Stage; Backup = $backupPath
        Manifest = $backupPath + '.manifest.json'; MovedOriginal = $backupPath + '.original'; State = 'prepared'
    })
    Write-Output "Verified prior install backup: $backupPath"
    Write-Output "Recovery record: $($paths.Record)"
}
