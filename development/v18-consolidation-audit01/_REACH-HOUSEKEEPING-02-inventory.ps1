$ErrorActionPreference = 'Stop'
$runsRoot = 'C:\Storage\Screensaver\development\runs'
$repo = 'C:\Storage\Screensaver'
$outDir = Join-Path $repo 'development\v18-consolidation-audit01'

$rxRunPath = [regex]'runs[/\\]run-([0-9a-fA-F]{32})'
$rxRunToken = [regex]'run-([0-9a-fA-F]{32})'

$citedGuids = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
$citedFull = @{}

$trackedPaths = git -C $repo ls-files 'development'
foreach ($f in $trackedPaths) {
    $full = Join-Path $repo $f
    if (-not (Test-Path -LiteralPath $full)) { continue }
    try {
        $text = [IO.File]::ReadAllText($full)
    }
    catch {
        continue
    }
    foreach ($m in $rxRunPath.Matches($text)) {
        $g = $m.Groups[1].Value.ToLower()
        [void]$citedGuids.Add($g)
        if (-not $citedFull.ContainsKey($g)) { $citedFull[$g] = [System.Collections.Generic.List[string]]::new() }
        if (-not $citedFull[$g].Contains($f)) { $citedFull[$g].Add($f) }
    }
}

$dirs = Get-ChildItem -LiteralPath $runsRoot -Directory | Where-Object { $_.Name -match '^run-[0-9a-fA-F]{32}$' } | Sort-Object Name
$inventory = New-Object System.Collections.Generic.List[object]
$totalBytes = 0L
$totalFiles = 0

foreach ($d in $dirs) {
    $guid = $d.Name.Substring(4).ToLower()
    $files = Get-ChildItem -LiteralPath $d.FullName -Recurse -File -Force -ErrorAction SilentlyContinue
    $bytes = ($files | Measure-Object Length -Sum).Sum
    if ($null -eq $bytes) { $bytes = 0 }
    $fc = $files.Count
    $totalBytes += $bytes
    $totalFiles += $fc

    $hasWebView = Test-Path -LiteralPath (Join-Path $d.FullName 'User Data') -PathType Container
    $hasHostExe = @($files | Where-Object { $_.Extension -ieq '.exe' }).Count -gt 0
    $evidenceFiles = @($files | Where-Object { $_.Name -match 'manifest|receipt|summary|analysis|validation|metrics|\.webm$|\.png$' })
    $hasEvidence = $evidenceFiles.Count -gt 0
    $topNames = @(Get-ChildItem -LiteralPath $d.FullName -Force -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name)
    $refs = if ($citedFull.ContainsKey($guid)) { @($citedFull[$guid]) } else { @() }
    $cited = $refs.Count -gt 0

    $class = 'A'
    if ($cited) {
        $class = 'B'
    }
    if ($topNames -match '(?i)science|fits|desi|sdss') { $class = 'C' }
    $pathExists = Test-Path -LiteralPath $d.FullName
    if (-not $pathExists) { continue }

    $inventory.Add([ordered]@{
            path                     = $d.FullName
            name                     = $d.Name
            guid                     = $guid
            logicalBytes             = $bytes
            logicalGib                 = [math]::Round($bytes / 1GB, 4)
            fileCount                = $fc
            classification           = $class
            citedInTrackedFiles      = $cited
            citingTrackedFiles       = $refs
            hasWebViewUserData       = $hasWebView
            hasHostExe               = $hasHostExe
            hasEvidenceArtifacts     = $hasEvidence
            topLevelEntries          = ($topNames -join ';')
        })
}

$classGroups = @()
foreach ($grp in ($inventory | Group-Object { $_.classification })) {
    $sum = 0L
    foreach ($row in $grp.Group) { $sum += [int64]$row.logicalBytes }
    $classGroups += @{
        classification = $grp.Name
        count          = $grp.Count
        logicalGib     = [math]::Round($sum / 1GB, 3)
    }
}

$summary = [ordered]@{
    taskId           = 'REACH-HOUSEKEEPING-02'
    measuredAt       = (Get-Date).ToUniversalTime().ToString('o')
    directoryCount   = $inventory.Count
    totalLogicalBytes = $totalBytes
    totalLogicalGib  = [math]::Round($totalBytes / 1GB, 3)
    totalFileCount   = $totalFiles
    classificationCounts = $classGroups
    citedCount       = @($inventory | Where-Object { $_.citedInTrackedFiles }).Count
    uncitedCount     = @($inventory | Where-Object { -not $_.citedInTrackedFiles }).Count
}

$payload = @{ summary = $summary; directories = $inventory }
$jsonPath = Join-Path $outDir 'REACH-HOUSEKEEPING-02-run-inventory.json'
$payload | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $jsonPath -Encoding UTF8
Write-Output "Wrote $jsonPath"
$classGroups | Format-Table -AutoSize