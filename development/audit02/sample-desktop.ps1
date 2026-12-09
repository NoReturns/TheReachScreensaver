param([int]$ReachRoot = 0)
$ErrorActionPreference = 'Stop'
$unavailable = [Collections.Generic.List[string]]::new()
function Read-Cim($ClassName) {
    try { Get-CimInstance -ClassName $ClassName }
    catch { $unavailable.Add($ClassName) }
}
function Read-Counter($Path) {
    try {
        (Get-Counter -Counter $Path).CounterSamples |
            ForEach-Object { @{ path = $_.Path; value = $_.CookedValue } }
    } catch { $unavailable.Add($Path) }
}

$os = Read-Cim Win32_OperatingSystem
$hardware = Read-Cim Win32_ComputerSystem
$memory = Read-Cim Win32_PerfFormattedData_PerfOS_Memory
$cpu = Read-Cim Win32_PerfFormattedData_PerfOS_Processor | Where-Object Name -eq '_Total'
$processes = @(Read-Cim Win32_Process)
$processPerf = @{}
Read-Cim Win32_PerfFormattedData_PerfProc_Process | ForEach-Object { $processPerf[[int]$_.IDProcess] = $_ }
$tree = [Collections.Generic.HashSet[int]]::new()
if ($ReachRoot) {
    $null = $tree.Add($ReachRoot)
    do {
        $changed = $false
        foreach ($process in $processes) {
            if ($tree.Contains([int]$process.ParentProcessId) -and $tree.Add([int]$process.ProcessId)) {
                $changed = $true
            }
        }
    } while ($changed)
}
$inventory = foreach ($process in $processes) {
    $pidValue = [int]$process.ProcessId
    $perf = $processPerf[$pidValue]
    $reach = $tree.Contains($pidValue)
    $role = if ($reach -and $process.CommandLine -match '--type=([a-z-]+)') { $Matches[1] }
    elseif ($reach -and $process.Name -eq 'msedgewebview2.exe') { 'browser' }
    elseif ($pidValue -eq $ReachRoot) { 'host' }
    [ordered]@{
        pid = $pidValue
        parent = $process.ParentProcessId
        name = $process.Name
        created = $process.CreationDate
        reach = $reach
        role = $role
        privateCommitBytes = $perf.PrivateBytes
        privateWorkingSetBytes = $perf.WorkingSetPrivate
        workingSetBytes = $perf.WorkingSet
        cpuPctOfCore = $perf.PercentProcessorTime
        pageFaultsPerSecond = $perf.PageFaultsPersec
    }
}
$gpu = @(Read-Cim Win32_PerfFormattedData_GPUPerformanceCounters_GPUAdapterMemory |
    Select-Object Name, DedicatedUsage, SharedUsage)
$gpuEngines = @(Read-Cim Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine |
    Where-Object UtilizationPercentage -gt 0 | Select-Object Name, UtilizationPercentage)
$gpuProcesses = @(Read-Cim Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory |
    Select-Object Name, DedicatedUsage, SharedUsage)
$compression = @(Read-Counter '\Memory\Compressed Page Size')
if (-not $compression) { $compression = @(Read-Counter '\Memory\Compressed Page Count') }

[ordered]@{
    sampledAt = [DateTime]::UtcNow.ToString('o')
    reachRoot = $ReachRoot
    installedPhysicalBytes = $hardware.TotalPhysicalMemory
    visiblePhysicalKiB = $os.TotalVisibleMemorySize
    memory = $memory | Select-Object AvailableBytes, CommittedBytes, CommitLimit,
        PageReadsPersec, PageWritesPersec, PagesInputPersec, PagesOutputPersec, PageFaultsPersec
    cpuPct = $cpu.PercentProcessorTime
    compression = $compression
    gpuAdapters = $gpu
    activeGpuEngines = $gpuEngines
    gpuProcesses = $gpuProcesses
    processes = @($inventory)
    unavailable = $unavailable.ToArray()
} | ConvertTo-Json -Depth 5 -Compress
