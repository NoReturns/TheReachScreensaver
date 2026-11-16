param([Parameter(Mandatory = $true)][string]$Preparation)
$ErrorActionPreference = 'Stop'
$prep = (Resolve-Path -LiteralPath $Preparation).Path
$manifest = Get-Content -LiteralPath (Join-Path $prep 'r33-preparation.json') -Raw | ConvertFrom-Json
if ($manifest.preparation -ne $prep) { throw 'R33 preparation identity mismatch.' }
if (Get-Process TheReachDeveloper -ErrorAction SilentlyContinue) { throw 'An existing developer host is running.' }
$desktopExe = Join-Path $prep 'r33_desktop.exe'
& $desktopExe --probe
if ($LASTEXITCODE -ne 0) { throw 'Desktop capture preflight failed before starting the render.' }

$run = Join-Path $PSScriptRoot ('r33-runs\run-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $run | Out-Null
Copy-Item -LiteralPath (Join-Path $prep 'r33-preparation.json') -Destination $run
Copy-Item -LiteralPath (Join-Path $prep 'dist') -Destination (Join-Path $run 'dist') -Recurse
Copy-Item -LiteralPath (Join-Path $prep 'publish') -Destination (Join-Path $run 'host') -Recurse
$bundle = Join-Path $run 'dist\assets\index-CNOk6mb0.js'
if ((Get-FileHash -LiteralPath $bundle).Hash -ne $manifest.bundleSHA256) { throw 'R33 payload mismatch.' }
$exe = Join-Path $run 'host\TheReachDeveloper.exe'
$flags = @('--reach-dev-projection', 'cylindrical', '--sandbox-root', $run,
    '--reach-dev-fixture', 'hole-26-left', '--reach-dev-yaw', '6',
    '--reach-dev-guard', '512', '--reach-dev-forensics', '1')
Write-Host "R33=$run"
$captureFolder = (New-Item -ItemType Directory -Path (Join-Path $run 'desktop')).FullName
$gpuFields = 'timestamp,name,driver_version,utilization.gpu,power.draw,temperature.gpu,memory.used'
$gpu = Start-Process -FilePath (Get-Command nvidia-smi.exe).Source `
    -ArgumentList "--query-gpu=$gpuFields --format=csv,nounits --loop=2" `
    -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $run 'nvidia.csv') `
    -RedirectStandardError (Join-Path $run 'nvidia-errors.txt')
$hostProcess = $null
$desktop = $null
$lateCapture = $null
$timedOut = $false
try {
    $start = [DateTimeOffset]::UtcNow
    $hostProcess = Start-Process -FilePath $exe -ArgumentList $flags -PassThru -WindowStyle Hidden `
        -RedirectStandardError (Join-Path $run 'host-stderr.txt')
    $envPath = Join-Path $run 'metrics\r31-environment.json'
    $nextMemory = $start
    $epoch = $null
    while (-not $hostProcess.WaitForExit(250)) {
        $now = [DateTimeOffset]::UtcNow
        if (($now - $start).TotalSeconds -gt 375) {
            $timedOut = $true
            Stop-Process -Id $hostProcess.Id
            break
        }
        if ($null -eq $epoch -and (Test-Path -LiteralPath $envPath)) {
            try { $epoch = (Get-Content -LiteralPath $envPath -Raw | ConvertFrom-Json).epoch } catch {}
        }
        if ($null -ne $epoch -and $null -eq $desktop -and $null -eq $lateCapture) {
            $due = $epoch + $manifest.warmMs + $manifest.captureAfterMs
            if ($now.ToUnixTimeMilliseconds() -ge $due) {
                $lateCapture = $now.ToUnixTimeMilliseconds() - $due
                if ($lateCapture -le 1200) {
                    $desktop = Start-Process -FilePath $desktopExe -ArgumentList $captureFolder `
                        -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $run 'desktop-log.txt') `
                        -RedirectStandardError (Join-Path $run 'desktop-errors.txt')
                    Write-Host 'R33 desktop capture started.'
                }
            }
        }
        if ($now -ge $nextMemory) {
            $nextMemory = $now.AddSeconds(10)
            $sample = [ordered]@{utc=$now.ToString('o'); hostPid=$hostProcess.Id}
            try {
                $counter = Get-Counter '\GPU Process Memory(*)\Dedicated Usage' -SampleInterval 1 -MaxSamples 1
                $sample.utc = $counter.Timestamp.ToUniversalTime().ToString('o')
                $sample.counters = @($counter.CounterSamples | Where-Object {$_.CookedValue -gt 0} |
                    ForEach-Object {@{path=$_.Path; value=$_.CookedValue}})
            } catch { $sample.counterError = $_.Exception.Message }
            ($sample | ConvertTo-Json -Compress -Depth 5) | Add-Content -LiteralPath (Join-Path $run 'memory.jsonl')
        }
    }
} finally {
    if (-not $gpu.HasExited) { Stop-Process -Id $gpu.Id }
    if ($null -ne $hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id }
    if ($null -ne $desktop -and -not $desktop.HasExited -and
        [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -lt ($epoch + $manifest.warmMs + $manifest.captureAfterMs + 16000)) {
        Stop-Process -Id $desktop.Id
    }
    if ($null -ne $desktop -and -not $desktop.WaitForExit(20000)) { Stop-Process -Id $desktop.Id }
    if ($null -ne $hostProcess) {
        $hostProcess.Refresh()
        $record = @{startUtc=$start.ToString('o'); endUtc=[DateTimeOffset]::UtcNow.ToString('o');
            hostPid=$hostProcess.Id; hostSHA256=(Get-FileHash -LiteralPath $exe).Hash; exitCode=$hostProcess.ExitCode;
            timedOut=$timedOut; desktopStartAfterDeadlineMs=$lateCapture; timeZone=[TimeZoneInfo]::Local.Id;
            desktopExitCode=if($null -ne $desktop){$desktop.ExitCode}}
        $record | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $run 'r33-run.json')
    }
}
if ($timedOut -or $hostProcess.ExitCode -ne 0) { throw "R33 render failed. Evidence retained at $run" }
if ($null -eq $desktop -or $desktop.ExitCode -ne 0) { throw "R33 desktop capture failed. Evidence retained at $run" }
