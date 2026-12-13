param([string[]]$Cases=@('control','region','proposal','dim','equal','grid','hybrid','all','neutral','handoff'))
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
foreach($case in $Cases){
 $key="04ca-$case-$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
 & ../v18-stage03/baseline.ps1 "$key-before"
 node run.mjs $case
 if($LASTEXITCODE){throw "failed $case"}
 & ../v18-stage03/baseline.ps1 "$key-after"
}
