param([Parameter(Mandatory = $true)][string]$Preparation)
$ErrorActionPreference = 'Stop'
$prep = (Resolve-Path -LiteralPath $Preparation).Path
$manifest = Get-Content -LiteralPath (Join-Path $prep 'r29-preparation.json') -Raw | ConvertFrom-Json
if ($manifest.preparation -ne $prep) { throw 'R29 preparation identity mismatch.' }
$group = Join-Path $PSScriptRoot ('r29-runs\run-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $group | Out-Null
Copy-Item -LiteralPath (Join-Path $prep 'r29-preparation.json') -Destination $group
Write-Host "R29=$group"
foreach ($arm in @('control','candidate')) {
    $armRoot = Join-Path $group $arm
    $run = Join-Path $armRoot ('run-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $run | Out-Null
    Copy-Item -LiteralPath (Join-Path $prep $arm) -Destination (Join-Path $run 'dist') -Recurse
    Copy-Item -LiteralPath (Join-Path $prep 'publish') -Destination (Join-Path $run 'host') -Recurse
    $exe = Join-Path $run 'host\TheReachDeveloper.exe'
    $flags = @('--reach-dev-projection','cylindrical','--sandbox-root',$run,'--reach-dev-fixture','hole-26-left',
        '--reach-dev-yaw','4','--reach-dev-guard','512','--reach-dev-forensics','1')
    $start = [DateTimeOffset]::UtcNow
    $p = Start-Process -FilePath $exe -ArgumentList $flags -PassThru -WindowStyle Hidden
    Write-Host "R29_$arm=$run"
    $timedOut = $false
    $counterPath = Join-Path $run 'memory.jsonl'
    while (-not $p.WaitForExit(1000)) {
        if (([DateTimeOffset]::UtcNow - $start).TotalSeconds -gt 240) {
            $timedOut = $true
            Stop-Process -Id $p.Id
            break
        }
        $sample = [ordered]@{utc=[DateTimeOffset]::UtcNow.ToString('o'); hostPid=$p.Id}
        try {
            $c = Get-Counter '\GPU Process Memory(*)\Dedicated Usage' -SampleInterval 1 -MaxSamples 1
            $sample.counters = @($c.CounterSamples | Where-Object {$_.CookedValue -gt 0} |
                ForEach-Object {@{path=$_.Path; value=$_.CookedValue}})
        } catch { $sample.counterError = $_.Exception.Message }
        ($sample | ConvertTo-Json -Compress -Depth 5) | Add-Content -LiteralPath $counterPath
    }
    $p.Refresh()
    @{arm=$arm; run=$run; pid=$p.Id; startUtc=$start.ToString('o'); endUtc=[DateTimeOffset]::UtcNow.ToString('o');
      exitCode=$p.ExitCode; timedOut=$timedOut; hostSHA256=(Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash} |
        ConvertTo-Json | Set-Content -LiteralPath (Join-Path $run 'r29-run.json')
    if ($timedOut -or $p.ExitCode -ne 0) { throw "R29 stopped. Evidence retained at $run" }
}
