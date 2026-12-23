param([string]$Label = 'before')
$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot 'private'
New-Item -ItemType Directory -Force $root | Out-Null
$os = Get-CimInstance Win32_ComputerSystem
$processes = Get-Process | Select-Object Id,ProcessName,WorkingSet64,PrivateMemorySize64,CPU
$tree = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Select-Object ProcessId,ParentProcessId,@{n='role';e={if($_.CommandLine -match '--type=([\w-]+)'){$Matches[1]}elseif($_.CommandLine -match 'reach-b11-s03-'){'fixture'}}}
$working = Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -Filter "Name like 'msedge%'" | Select-Object IDProcess,WorkingSet,WorkingSetPrivate,PrivateBytes
$counters = Get-Counter -Counter @('\Memory\Available MBytes','\Memory\Committed Bytes','\Memory\Commit Limit',
  '\Memory\Pages Input/sec','\Memory\Pages Output/sec','\Memory\Page Reads/sec','\Processor(_Total)\% Processor Time',
  '\GPU Adapter Memory(*)\Dedicated Usage','\GPU Adapter Memory(*)\Shared Usage','\GPU Engine(*)\Utilization Percentage') -ErrorAction Continue
[ordered]@{
  date = (Get-Date).ToString('o')
  physicalBytes = $os.TotalPhysicalMemory
  installedBytes = (Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum
  compressionWorkingSet = (Get-Process 'Memory Compression' -ErrorAction SilentlyContinue).WorkingSet64
  counters = @($counters.CounterSamples | Where-Object { $_.CookedValue -gt 0 -or $_.Path -notlike '*gpu engine*' } | Select-Object Path,CookedValue,Status)
  tree=$tree; working=$working; processes = @($processes)
} | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $root "$Label.json")

