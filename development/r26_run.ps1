param([Parameter(Mandatory = $true)][string]$Preparation)
$ErrorActionPreference = 'Stop'
$prep = (Resolve-Path -LiteralPath $Preparation).Path
$manifest = Get-Content -LiteralPath (Join-Path $prep 'r26-preparation.json') -Raw | ConvertFrom-Json
if ($manifest.preparation -ne $prep) { throw 'R26 preparation identity mismatch.' }
$run = Join-Path $PSScriptRoot ('r26-runs\run-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $run | Out-Null
Copy-Item -LiteralPath (Join-Path $prep 'dist') -Destination (Join-Path $run 'dist') -Recurse
Copy-Item -LiteralPath (Join-Path $prep 'publish') -Destination (Join-Path $run 'host') -Recurse
Copy-Item -LiteralPath (Join-Path $prep 'r24-plan.json') -Destination $run
Copy-Item -LiteralPath (Join-Path $prep 'r26-preparation.json') -Destination $run
$exe = Join-Path $run 'host\TheReachDeveloper.exe'
$runArguments = @('--reach-dev-projection','cylindrical','--sandbox-root',$run,
    '--reach-dev-fixture','hole-26-left','--reach-dev-guard','512',
    '--reach-dev-yaw','-12','--reach-dev-forensics','1')
$start = [DateTimeOffset]::UtcNow
$p = Start-Process -FilePath $exe -ArgumentList $runArguments -PassThru -WindowStyle Hidden
Write-Output "R26_RUN=$run"
$timedOut = $false
while (-not $p.WaitForExit(1000)) {
    if (([DateTimeOffset]::UtcNow - $start).TotalSeconds -gt 600) {
        $timedOut = $true
        Stop-Process -Id $p.Id
        break
    }
}
$p.Refresh()
@{ schema = 1; preparation = $prep; run = $run; hostPid = $p.Id;
    startUtc = $start.ToString('o'); endUtc = [DateTimeOffset]::UtcNow.ToString('o');
    exitCode = $p.ExitCode; timedOut = $timedOut; plannedTicks = $manifest.ticks;
    hostSHA256 = (Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash } |
    ConvertTo-Json | Set-Content -LiteralPath (Join-Path $run 'r26-run.json')
if ($timedOut -or $p.ExitCode -ne 0) { throw "R26 stopped; evidence retained: $run" }
Write-Output "R26 completed: $run"
