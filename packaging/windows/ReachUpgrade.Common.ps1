# Shared by Prepare-ReachUpgrade.ps1 and Complete-ReachUpgrade.ps1. Setup extracts all three to its temporary folder.
#
# An upgrade passes through these states. The record is pending-upgrade.json in DeploymentBackups.
#   no record, staging folder    Setup is copying a first installation
#   prepared                     the old version is backed up and still in place
#   swapping                     the old version is being moved aside and the new one moved in
#   completed                    the new version is verified; the record is about to be filed
# Repair-ReachInstallation leads each of them, interrupted anywhere, back to one complete installation or none.

$script:ReachRunningMessage = 'Close all Reach playback, preview, and Settings processes before continuing.'

function Get-ReachUpgradePaths([string]$localDataRoot, [string]$registrationKey) {
    $localData = if ($localDataRoot) { [IO.Path]::GetFullPath($localDataRoot) }
        else { [Environment]::GetFolderPath('LocalApplicationData') }
    if ($localData -notmatch '\A[A-Za-z]:[\\/]') { throw 'LocalAppData must be on a local drive.' }
    # A rehearsal in another folder never touches the real uninstall entry.
    if (-not $registrationKey -and -not $localDataRoot) {
        $registrationKey = 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{B98A81E3-3A1A-47B4-85FC-10AD5B48EF72}_is1'
    }
    $programs = Join-Path $localData 'Programs'
    $dataRoot = Join-Path $localData 'TheReachScreensaver'
    $backupRoot = Join-Path $dataRoot 'DeploymentBackups'
    [pscustomobject]@{
        LocalData = $localData
        Sandbox = [bool]$localDataRoot
        RegistrationKey = $registrationKey
        Programs = $programs
        Target = Join-Path $programs 'TheReachScreensaver'
        Stage = Join-Path $programs 'TheReachScreensaver.pending-v1.0.0'
        DataRoot = $dataRoot
        BackupRoot = $backupRoot
        Record = Join-Path $backupRoot 'pending-upgrade.json'
    }
}

function Get-ReachRelativePath([string]$root, [string]$path) {
    if ($root -notmatch '\A[A-Za-z]:[\\/]' -or $path -notmatch '\A[A-Za-z]:[\\/]' -or
        $root -match '[*?"<>|]' -or $path -match '[*?"<>|]' -or
        $root.Substring(2) -match ':' -or $path.Substring(2) -match ':') {
        throw 'Expected absolute local drive paths without invalid characters.'
    }
    $fullRoot = [IO.Path]::GetFullPath($root.Replace('/', '\'))
    $fullPath = [IO.Path]::GetFullPath($path.Replace('/', '\'))
    $prefix = $fullRoot.TrimEnd('\') + '\'
    if (-not $fullPath.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Path is outside the source directory: $path"
    }
    return $fullPath.Substring($prefix.Length)
}

function Assert-ReachDirectory([string]$path) {
    $item = Get-Item -LiteralPath $path -Force
    if (-not $item.PSIsContainer -or $item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "Unsafe directory: $path"
    }
}

function Assert-ReachTree([string]$path) {
    if (-not (Test-Path -LiteralPath $path -PathType Container)) { throw "Missing directory: $path" }
    foreach ($item in @(Get-Item -LiteralPath $path -Force) +
        @(Get-ChildItem -LiteralPath $path -Recurse -Force)) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw "Reparse point is not allowed: $($item.FullName)"
        }
    }
}

function Remove-ReachTree([string]$path) {
    Assert-ReachTree $path
    Remove-Item -LiteralPath $path -Recurse -Force
}

function Assert-ReachFiles([string]$path, [string]$manifestPath, [bool]$payload) {
    Assert-ReachTree $path
    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    if ($manifest.Schema -ne 1) { throw "Unsupported file manifest: $manifestPath" }
    $entries = @($manifest.Files)
    if ($entries.Count -lt 1) { throw 'Empty file manifest.' }
    $seen = @{}
    foreach ($entry in $entries) {
        $relative = [string]$entry.Path
        if ([string]::IsNullOrWhiteSpace($relative) -or
            [IO.Path]::IsPathRooted($relative) -or $relative -match '[:*?"<>|]' -or
            $relative -match '(^|[\\/])\.\.?([\\/]|$)') {
            throw "Unsafe manifest path: $relative"
        }
        $file = Join-Path $path $relative
        if ((Get-ReachRelativePath $path $file) -cne $relative.Replace('/', '\') -or
            $seen.ContainsKey($relative)) {
            throw "Ambiguous manifest path: $relative"
        }
        $seen[$relative] = $true
        if (-not (Test-Path -LiteralPath $file -PathType Leaf) -or
            [string]$entry.SHA256 -notmatch '\A[0-9a-fA-F]{64}\z' -or
            (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -cne [string]$entry.SHA256) {
            throw "File hash mismatch: $relative"
        }
    }
    $actual = @(Get-ChildItem -LiteralPath $path -File -Recurse -Force)
    $expectedCount = $entries.Count + [int]$payload
    if ($actual.Count -ne $expectedCount) { throw 'File manifest count mismatch.' }
    if ($payload -and -not (Test-Path -LiteralPath (Join-Path $path 'PAYLOAD-SHA256.json') -PathType Leaf)) {
        throw 'Payload manifest is missing.'
    }
}

function Test-ReachFiles([string]$path, [string]$manifestPath, [bool]$payload) {
    try { Assert-ReachFiles $path $manifestPath $payload; return $true }
    catch { return $false }
}

function Test-ReachPayload([string]$path) {
    return Test-ReachFiles $path (Join-Path $path 'PAYLOAD-SHA256.json') $true
}

function Test-ReachProcessName([string]$name) {
    # The process name depends on how Reach was started: TheReachScreensaver for the EXE, TheReachScreensaver.scr after
    # selection by Reach, THEREA~1.SCR after OK in the Windows dialog. Setup itself is TheReachScreensaver-<version>-Setup.
    return $name -match '\A(TheReachScreensaver|THEREA~[0-9A-Z]+)(\.scr)?\z'
}

function Assert-NoReachProcesses($paths) {
    $running = @(Get-Process | Where-Object {
        (Test-ReachProcessName $_.ProcessName) -and
        (-not $paths.Sandbox -or $_.Path -like "$($paths.LocalData)\*") })
    if ($running.Count -gt 0) { throw $script:ReachRunningMessage }
    # Under any other name: Windows refuses write access to a program file that is running.
    foreach ($name in @('TheReachScreensaver.scr', 'TheReachScreensaver.exe')) {
        $file = Join-Path $paths.Target $name
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { continue }
        for ($attempt = 1; ; $attempt++) {
            try {
                [IO.File]::Open($file, [IO.FileMode]::Open, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None).Dispose()
                break
            }
            catch {
                if ($_.Exception.GetBaseException() -isnot [IO.IOException]) { break }
                # A virus scanner may hold the file for a moment.
                if ($attempt -ge 8) { throw $script:ReachRunningMessage }
                Start-Sleep -Milliseconds 250
            }
        }
    }
}

function Write-ReachRecord([string]$path, $record) {
    # Written through to the disk and exchanged in one step, so that an interruption leaves the old or the new record.
    $temp = $path + '.' + [Guid]::NewGuid().ToString('N') + '.tmp'
    $bytes = (New-Object System.Text.UTF8Encoding($false)).GetBytes(($record | ConvertTo-Json -Depth 5))
    $stream = New-Object IO.FileStream($temp, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write,
        [IO.FileShare]::None, 4096, [IO.FileOptions]::WriteThrough)
    try { $stream.Write($bytes, 0, $bytes.Length); $stream.Flush($true) }
    finally { $stream.Dispose() }
    if (Test-Path -LiteralPath $path) { [IO.File]::Replace($temp, $path, [NullString]::Value) }
    else { [IO.File]::Move($temp, $path) }
}

function Read-ReachRecord($paths) {
    $record = Get-Content -LiteralPath $paths.Record -Raw | ConvertFrom-Json
    $relativeBackup = Get-ReachRelativePath $paths.BackupRoot ([string]$record.Backup)
    if ($record.Schema -ne 1 -or $record.Target -ine $paths.Target -or $record.Stage -ine $paths.Stage -or
        $relativeBackup -match '[\\/]' -or -not $relativeBackup.StartsWith('pre-inno-v1.0.0-', [StringComparison]::OrdinalIgnoreCase) -or
        $record.Manifest -ine ($record.Backup + '.manifest.json') -or
        $record.MovedOriginal -ine ($record.Backup + '.original') -or
        @('prepared', 'swapping', 'completed', 'recovered') -cnotcontains [string]$record.State) {
        throw 'Upgrade recovery record has unexpected contents.'
    }
    return $record
}

function Close-ReachRecord($paths, [string]$name) {
    Move-Item -LiteralPath $paths.Record -Destination (Join-Path $paths.BackupRoot ($name + '-' + [Guid]::NewGuid().ToString('N') + '.json'))
}

function Copy-ReachBackup($paths, [string]$backup) {
    # A verified copy beside the program folder, ready to be moved into place.
    $manifest = $backup + '.manifest.json'
    Assert-ReachFiles $backup $manifest $false
    $copy = Join-Path $paths.Programs ('TheReachScreensaver.recovery-' + [Guid]::NewGuid().ToString('N'))
    Copy-Item -LiteralPath $backup -Destination $copy -Recurse
    Assert-ReachFiles $copy $manifest $false
    return $copy
}

function Update-ReachRegistration($paths) {
    # Windows' list of installed apps must name the version whose files are in place. Only Setup creates the entry.
    if (-not $paths.RegistrationKey) { return }
    $program = Join-Path $paths.Target 'TheReachScreensaver.scr'
    if (-not (Test-Path -LiteralPath $program -PathType Leaf)) { return }
    $key = $null
    try {
        $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($paths.RegistrationKey, $true)
        if ($null -eq $key) { return }
        $version = ([string][Diagnostics.FileVersionInfo]::GetVersionInfo($program).ProductVersion -replace '\+.*\z', '').Trim()
        if ($version -notmatch '\A(\d+)\.(\d+)') { throw "The restored program has no readable version: '$version'" }
        $major = [int]$Matches[1]; $minor = [int]$Matches[2]
        if ([string]$key.GetValue('DisplayVersion') -ceq $version) { return }
        $key.SetValue('DisplayName', "The Reach Screensaver $version", [Microsoft.Win32.RegistryValueKind]::String)
        $key.SetValue('DisplayVersion', $version, [Microsoft.Win32.RegistryValueKind]::String)
        $size = [int]((Get-ChildItem -LiteralPath $paths.Target -Recurse -File -Force | Measure-Object Length -Sum).Sum / 1KB)
        $numbers = @{ MajorVersion = $major; VersionMajor = $major; MinorVersion = $minor; VersionMinor = $minor; EstimatedSize = $size }
        foreach ($name in $numbers.Keys) {
            $key.SetValue($name, $numbers[$name], [Microsoft.Win32.RegistryValueKind]::DWord)
        }
    }
    catch { Write-Warning "The files are correct, but Windows' list of apps may show another version: $($_.Exception.Message)" }
    finally { if ($key) { $key.Dispose() } }
}

function Repair-ReachInstallation($paths) {
    # Ends an interrupted or cancelled installation. Returns a description, or nothing if there was nothing to do.
    # It deletes only Setup's own unfinished copies. Each step may itself be interrupted and repeated.
    $done = @()
    if (Test-Path -LiteralPath $paths.Record) {
        Assert-ReachDirectory $paths.BackupRoot
        if ((Get-Item -LiteralPath $paths.Record -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw 'Upgrade recovery record is a reparse point.'
        }
        $record = $null
        try { $record = Read-ReachRecord $paths }
        catch {
            if (-not (Test-ReachPayload $paths.Target)) {
                throw ('The upgrade recovery record cannot be read, and the installed files are not complete. ' +
                    'Restore a backup with Complete-ReachUpgrade.ps1 -Recover -BackupPath.')
            }
        }
        if (-not $record) {
            Close-ReachRecord $paths 'unreadable-record'
            $done += 'An unreadable upgrade record was set aside; the installed files are complete.'
        }
        else {
            $movedAway = Test-Path -LiteralPath $record.MovedOriginal
            if ($record.State -ceq 'completed' -or ($movedAway -and (Test-ReachPayload $paths.Target))) {
                $record.State = 'completed'
                $done += 'The upgrade had finished; its record was closed.'
            }
            else {
                if ($movedAway -or ($record.State -ceq 'swapping' -and -not (Test-Path -LiteralPath $paths.Target))) {
                    $source = [string]$record.MovedOriginal
                    if (-not (Test-ReachFiles $source $record.Manifest $false)) { $source = Copy-ReachBackup $paths $record.Backup }
                    if (Test-Path -LiteralPath $paths.Target) {
                        if (Test-Path -LiteralPath $paths.Stage) { Remove-ReachTree $paths.Stage }
                        Move-Item -LiteralPath $paths.Target -Destination $paths.Stage
                    }
                    Move-Item -LiteralPath $source -Destination $paths.Target
                    Assert-ReachFiles $paths.Target $record.Manifest $false
                }
                $record.State = 'recovered'
                $done += 'The unfinished upgrade was ended; the previous version is in place.'
            }
            Update-ReachRegistration $paths
            Write-ReachRecord $paths.Record $record
            Close-ReachRecord $paths $record.State
        }
    }
    if (Test-Path -LiteralPath $paths.Programs) {
        $unfinished = @(Get-ChildItem -LiteralPath $paths.Programs -Directory -Force | Where-Object {
            $_.FullName -ieq $paths.Stage -or $_.Name -match '\ATheReachScreensaver\.recovery-[0-9a-f]{32}\z' })
        foreach ($folder in $unfinished) {
            if ($folder.FullName -ine $paths.Stage -and -not (Test-Path -LiteralPath $paths.Target) -and (Test-ReachPayload $folder.FullName)) {
                # A rollback was interrupted between moving the newer version away and this copy in.
                Move-Item -LiteralPath $folder.FullName -Destination $paths.Target
                Update-ReachRegistration $paths
                $done += 'An interrupted rollback was finished.'
                continue
            }
            Remove-ReachTree $folder.FullName
            $done += "An unfinished copy was removed: $($folder.Name)"
        }
    }
    if ((Test-Path -LiteralPath $paths.Target -PathType Container) -and
        @(Get-ChildItem -LiteralPath $paths.Target -Recurse -Force | Where-Object { -not $_.PSIsContainer }).Count -eq 0) {
        Remove-ReachTree $paths.Target
        $done += 'An empty program folder was removed.'
    }
    return $done
}

function Invoke-ReachUpgradeStep($paths, [bool]$fromSetup, [string]$diagnosticFile, [scriptblock]$step) {
    # One step at a time, never beside a running Setup or Reach. The reason for a refusal goes to the diagnostic file.
    $mutex = New-Object Threading.Mutex($false, ('Local\ReachUpgrade' + ($paths.LocalData.ToLowerInvariant() -replace '[^a-z0-9]', '_')))
    $owned = $false
    try {
        try { $owned = $mutex.WaitOne(120000) }
        catch [Threading.AbandonedMutexException] { $owned = $true }
        if (-not $owned) { throw 'Another Reach installation step is still running. Try again in a few minutes.' }
        if (-not $fromSetup -and -not $paths.Sandbox) {
            $setup = $null
            if ([Threading.Mutex]::TryOpenExisting('TheReachScreensaverSetup', [ref]$setup)) {
                $setup.Dispose()
                throw 'Reach Setup is running. Finish or cancel it first.'
            }
        }
        Assert-NoReachProcesses $paths
        foreach ($path in @($paths.Programs, $paths.DataRoot, $paths.BackupRoot)) {
            if (Test-Path -LiteralPath $path) { Assert-ReachDirectory $path }
        }
        & $step
    }
    catch {
        if ($diagnosticFile) { [IO.File]::WriteAllText($diagnosticFile, $_.Exception.Message, [Text.Encoding]::Unicode) }
        throw
    }
    finally {
        if ($owned) { $mutex.ReleaseMutex() }
        $mutex.Dispose()
    }
}
