param([Parameter(Mandatory = $true)][string]$Preparation)
$ErrorActionPreference = 'Stop'
$prep = (Resolve-Path -LiteralPath $Preparation).Path
$manifest = Get-Content -LiteralPath (Join-Path $prep 'r28-preparation.json') -Raw | ConvertFrom-Json
if ($manifest.preparation -ne $prep) { throw 'R28 preparation identity mismatch.' }

function Invoke-R28Leg([string]$Mode, [string]$Yaw, [bool]$Forensics) {
    $run = Join-Path $PSScriptRoot ('r28-runs\run-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $run | Out-Null
    Copy-Item -LiteralPath (Join-Path $prep 'dist') -Destination (Join-Path $run 'dist') -Recurse
    Copy-Item -LiteralPath (Join-Path $prep 'publish') -Destination (Join-Path $run 'host') -Recurse
    Copy-Item -LiteralPath (Join-Path $prep 'r28-preparation.json') -Destination $run
    $exe = Join-Path $run 'host\TheReachDeveloper.exe'
    $runArguments = @('--reach-dev-projection',$Mode,'--sandbox-root',$run,
        '--reach-dev-fixture','hole-26-left','--reach-dev-yaw',$Yaw)
    if ($Forensics) { $runArguments += @('--reach-dev-guard','512','--reach-dev-forensics','1') }
    $start = [DateTimeOffset]::UtcNow
    $p = Start-Process -FilePath $exe -ArgumentList $runArguments -PassThru -WindowStyle Hidden
    Write-Host "R28_$($Mode.ToUpperInvariant())=$run"
    $timedOut = $false
    while (-not $p.WaitForExit(1000)) {
        if (([DateTimeOffset]::UtcNow - $start).TotalSeconds -gt 240) {
            $timedOut = $true
            Stop-Process -Id $p.Id
            break
        }
    }
    $p.Refresh()
    @{ schema = 1; preparation = $prep; run = $run; hostPid = $p.Id; mode = $Mode;
        startUtc = $start.ToString('o'); endUtc = [DateTimeOffset]::UtcNow.ToString('o');
        exitCode = $p.ExitCode; timedOut = $timedOut;
        hostSHA256 = (Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash } |
        ConvertTo-Json | Set-Content -LiteralPath (Join-Path $run 'r28-run.json')
    if ($timedOut -or $p.ExitCode -ne 0) { throw "R28 stopped; evidence retained: $run" }
    return $run
}

$proof = Invoke-R28Leg 'cylindrical' '6.815' $true
# R13 has exact-yaw production-path stills for the other three poses.
$baseline = Invoke-R28Leg 'rectilinear' '-12' $false
@{proof=$proof; rectilinearMinus12=$baseline} | ConvertTo-Json |
    Set-Content -LiteralPath (Join-Path $proof 'r28-baseline-link.json')
