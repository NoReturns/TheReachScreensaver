# Read-only system and process-tree sampler for native acceptance runs (AGENTS.md ordinary-workload measurement).
# Appends one JSON line per sample until StopFile exists. Reach processes: the host executable at HostExe, and WebView2
# processes whose command line contains ProfileMarker. Never closes, trims or changes anything.
param(
    [Parameter(Mandatory)][string]$OutFile,
    [Parameter(Mandatory)][string]$StopFile,
    [Parameter(Mandatory)][string]$HostExe,
    [Parameter(Mandatory)][string]$ProfileMarker,
    [int]$IntervalSeconds = 10
)
$ErrorActionPreference = 'Continue'
$hostFull = [IO.Path]::GetFullPath($HostExe)
$counters = '\Memory\Available MBytes', '\Memory\Committed Bytes', '\Memory\Commit Limit', '\Memory\Pages/sec',
    '\Memory\Page Reads/sec', '\Memory\Pages Output/sec', '\Processor(_Total)\% Processor Time'
while (-not (Test-Path -LiteralPath $StopFile)) {
    $started = Get-Date
    $system = @{}
    try { (Get-Counter $counters -ErrorAction Stop).CounterSamples | ForEach-Object { $system[$_.Path.Split('\')[-1]] = [math]::Round($_.CookedValue, 1) } } catch { $system.error = "$_" }
    $compression = Get-Process -Name 'Memory Compression' -ErrorAction SilentlyContinue
    if ($compression) { $system['memory compression ws mb'] = [math]::Round($compression.WorkingSet64 / 1MB, 1) }
    $reach = @()
    $all = Get-CimInstance Win32_Process -Filter "Name = 'TheReachScreensaver.exe' OR Name = 'msedgewebview2.exe'"
    $ids = @{}
    foreach ($p in $all) {
        $mine = ($p.Name -eq 'TheReachScreensaver.exe' -and $p.ExecutablePath -and [IO.Path]::GetFullPath($p.ExecutablePath) -eq $hostFull) -or
            ($p.Name -eq 'msedgewebview2.exe' -and $p.CommandLine -and $p.CommandLine.Contains($ProfileMarker))
        if (-not $mine) { continue }
        $type = if ($p.CommandLine -match '--type=([a-z-]+)') { $Matches[1] } elseif ($p.Name -eq 'msedgewebview2.exe') { 'browser' } else { 'host' }
        $ids[[string]$p.ProcessId] = $type
    }
    if ($ids.Count) {
        foreach ($perf in Get-CimInstance Win32_PerfFormattedData_PerfProc_Process) {
            $key = [string]$perf.IDProcess
            if (-not $ids.ContainsKey($key)) { continue }
            $reach += [ordered]@{ pid = $perf.IDProcess; type = $ids[$key]; privateMB = [math]::Round($perf.PrivateBytes / 1MB, 1);
                wsMB = [math]::Round($perf.WorkingSet / 1MB, 1); wsPrivateMB = [math]::Round($perf.WorkingSetPrivate / 1MB, 1);
                cpu = $perf.PercentProcessorTime }
        }
    }
    $gpu = @{}
    try {
        $line = & nvidia-smi.exe --query-gpu=memory.used,memory.total,utilization.gpu --format=csv,noheader,nounits 2>$null
        if ($line) { $v = $line.Split(',') | ForEach-Object { [double]$_.Trim() }; $gpu = @{ usedMiB = $v[0]; totalMiB = $v[1]; utilization = $v[2] } }
    } catch { }
    try {
        $dedicated = 0.0; $shared = 0.0
        $pidList = @($ids.Keys)
        foreach ($s in (Get-Counter '\GPU Process Memory(*)\Dedicated Usage', '\GPU Process Memory(*)\Shared Usage' -ErrorAction Stop).CounterSamples) {
            if ($s.InstanceName -match '^pid_(\d+)_' -and $pidList -contains $Matches[1]) {
                if ($s.Path -like '*dedicated usage') { $dedicated += $s.CookedValue } else { $shared += $s.CookedValue }
            }
        }
        $gpu.reachDedicatedMB = [math]::Round($dedicated / 1MB, 1); $gpu.reachSharedMB = [math]::Round($shared / 1MB, 1)
    } catch { $gpu.counterError = "$_" }
    $row = [ordered]@{ t = (Get-Date).ToUniversalTime().ToString('o'); system = $system; gpu = $gpu; reach = $reach }
    Add-Content -LiteralPath $OutFile -Value ($row | ConvertTo-Json -Compress -Depth 5) -Encoding UTF8
    $wait = $IntervalSeconds - ((Get-Date) - $started).TotalSeconds
    if ($wait -gt 0) { Start-Sleep -Milliseconds ([int]($wait * 1000)) }
}
