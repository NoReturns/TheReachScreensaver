param([int]$BrowserId,[string]$Destination)
$ErrorActionPreference='Stop'
# Bound the lifetime and sample only the disposable Edge tree. Shared working sets are not summed.
$sample = 0
while ($sample++ -lt 240 -and (Get-Process -Id $BrowserId -ErrorAction SilentlyContinue)) {
 $tree=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -Property ProcessId,ParentProcessId,CommandLine)
 $ids=@($BrowserId)
 for($level=0;$level -lt 4;$level++){
  $ids+=@($tree | Where-Object {$_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids} | Select-Object -ExpandProperty ProcessId)
 }
 $list=foreach($item in $tree){
  if($item.ProcessId -notin $ids){continue}
  $p=Get-Process -Id $item.ProcessId -ErrorAction SilentlyContinue
  if(!$p){continue}
  $role=if($item.CommandLine -match '--type=([^ ]+)'){$Matches[1]}else{'browser'}
  [ordered]@{id=$p.Id; role=$role; private=$p.PrivateMemorySize64; working=$p.WorkingSet64}
 }
 $mem=Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
 [ordered]@{ms=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds();available=$mem.AvailableMBytes;commit=$mem.CommittedBytes;pageIn=$mem.PagesInputPersec;pageOut=$mem.PagesOutputPersec;tree=@($list)} | ConvertTo-Json -Compress -Depth 4 | Add-Content -LiteralPath $Destination
 Start-Sleep -Milliseconds 350
}
