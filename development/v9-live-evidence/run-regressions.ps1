$ErrorActionPreference='Continue'
Set-Location C:\Storage\Universe
foreach($name in @('v9-stage1','v9-stage2','v9-stage3','v9-stage4','v4','journey','interstellar','landmark','sgra','dev-path')) {
  $log="C:\Storage\Screensaver\development\v9-live-evidence\test-$name.txt"
  & node "scripts/test-reach-$name.mjs" *> $log
  if($LASTEXITCODE -ne 0){Get-Content $log -Tail 18;throw "Failed: $name"}
  Write-Output "PASS $name"
}
