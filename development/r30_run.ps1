param([Parameter(Mandatory = $true)][string]$Preparation)
$ErrorActionPreference = 'Stop'
$prep = (Resolve-Path -LiteralPath $Preparation).Path
$manifestPath = Join-Path $prep 'r30-preparation.json'
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
if ($manifest.preparation -ne $prep) { throw 'R30 preparation identity mismatch.' }
if (Get-Process TheReachDeveloper -ErrorAction SilentlyContinue) {
    throw 'An existing developer host is running.'
}
$group = Join-Path $PSScriptRoot ('r30-runs\run-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $group | Out-Null
Copy-Item -LiteralPath $manifestPath -Destination $group
Write-Host "R30=$group"
foreach ($arm in @('control', 'candidate')) {
    $run = Join-Path (Join-Path $group $arm) ('run-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $run | Out-Null
    Copy-Item -LiteralPath (Join-Path $prep $arm) -Destination (Join-Path $run 'dist') -Recurse
    Copy-Item -LiteralPath (Join-Path $prep 'publish') -Destination (Join-Path $run 'host') -Recurse
    $bundle = Join-Path $run 'dist\assets\index-CNOk6mb0.js'
    if ((Get-FileHash -LiteralPath $bundle -Algorithm SHA256).Hash -ne $manifest.payloads.$arm) {
        throw 'R30 copied payload mismatch.'
    }
    $exe = Join-Path $run 'host\TheReachDeveloper.exe'
    $flags = @('--reach-dev-projection', 'cylindrical', '--sandbox-root', $run,
        '--reach-dev-fixture', 'hole-26-left', '--reach-dev-yaw', '6',
        '--reach-dev-guard', '512', '--reach-dev-forensics', '1')
    $start = [DateTimeOffset]::UtcNow
    $p = Start-Process -FilePath $exe -ArgumentList $flags -PassThru -WindowStyle Hidden `
        -RedirectStandardError (Join-Path $run 'host-stderr.txt')
    Write-Host "R30_$arm=$run"
    $timedOut = $false
    while (-not $p.WaitForExit(500)) {
        if (([DateTimeOffset]::UtcNow - $start).TotalSeconds -gt 125) {
            $timedOut = $true
            Stop-Process -Id $p.Id
            break
        }
        $sample = [ordered]@{utc=[DateTimeOffset]::UtcNow.ToString('o'); hostPid=$p.Id}
        try {
            $set = Get-Counter '\GPU Process Memory(*)\Dedicated Usage' -SampleInterval 1 -MaxSamples 1
            $sample.utc = $set.Timestamp.ToUniversalTime().ToString('o')
            $sample.counters = @($set.CounterSamples | Where-Object {$_.CookedValue -gt 0} |
                ForEach-Object {@{path=$_.Path; value=$_.CookedValue}})
        } catch { $sample.counterError = $_.Exception.Message }
        ($sample | ConvertTo-Json -Compress -Depth 5) | Add-Content -LiteralPath (Join-Path $run 'memory.jsonl')
    }
    $p.Refresh()
    @{arm=$arm; pid=$p.Id; startUtc=$start.ToString('o'); endUtc=[DateTimeOffset]::UtcNow.ToString('o');
      exitCode=$p.ExitCode; timedOut=$timedOut; hostSHA256=(Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash} |
        ConvertTo-Json | Set-Content -LiteralPath (Join-Path $run 'r30-run.json')
    if ($timedOut -or $p.ExitCode -ne 0) { throw "R30 stopped. Evidence retained at $run" }
}
