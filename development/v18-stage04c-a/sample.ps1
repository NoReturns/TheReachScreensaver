param([int]$BrowserId,[string]$Destination)
$ErrorActionPreference='Stop'
while (Get-Process -Id $BrowserId -ErrorAction SilentlyContinue) {
 $items=Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -Property ProcessId,ParentProcessId,CommandLine
 $ids=@($BrowserId)
 for($i=0;$i -lt 5;$i++){
  $ids+=@($items | Where-Object {$_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids} | Select-Object -ExpandProperty ProcessId)
 }
 $perf=Get-CimInstance Win32_PerfRawData_PerfProc_Process -Filter "Name LIKE 'msedge%'"
 $list=foreach($p in $perf){
  if($p.IDProcess -notin $ids){continue}
  $cmd=($items | Where-Object ProcessId -eq $p.IDProcess).CommandLine
  $role=if($cmd -match '--type=([^ ]+)'){$Matches[1]}else{'browser'}
  @{role=$role;id=$p.IDProcess;private=$p.PrivateBytes;ws=$p.WorkingSetPrivate;shared=$p.WorkingSet-$p.WorkingSetPrivate}
 }
 $m=Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
 @{ms=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds();available=$m.AvailableMBytes;commit=$m.CommittedBytes;pageIn=$m.PagesInputPersec;pageOut=$m.PagesOutputPersec;tree=@($list)} | ConvertTo-Json -Compress -Depth 4 | Add-Content $Destination
 Start-Sleep -Milliseconds 180
}
