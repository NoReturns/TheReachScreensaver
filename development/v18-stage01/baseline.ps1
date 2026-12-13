param([string]$Label = 'before')
$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..\runs\v18-stage01-20261213-private'
New-Item -ItemType Directory -Force $root | Out-Null
$os = Get-CimInstance Win32_ComputerSystem
$processes = Get-Process | Select-Object Id,ProcessName,WorkingSet64,PrivateMemorySize64,CPU
$counters = Get-Counter -Counter @('\Memory\Available MBytes','\Memory\Committed Bytes','\Memory\Commit Limit',
  '\Memory\Pages Input/sec','\Memory\Pages Output/sec','\Memory\Page Reads/sec','\Processor(_Total)\% Processor Time',
  '\GPU Adapter Memory(*)\Dedicated Usage','\GPU Adapter Memory(*)\Shared Usage','\GPU Engine(*)\Utilization Percentage') -ErrorAction Continue
[ordered]@{
  date = (Get-Date).ToString('o')
  physicalBytes = $os.TotalPhysicalMemory
  installedBytes = (Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum
  compressionWorkingSet = (Get-Process 'Memory Compression' -ErrorAction SilentlyContinue).WorkingSet64
  counters = @($counters.CounterSamples | Where-Object { $_.CookedValue -gt 0 -or $_.Path -notlike '*gpu engine*' } | Select-Object Path,CookedValue,Status)
  processes = @($processes)
} | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $root "$Label.json")
