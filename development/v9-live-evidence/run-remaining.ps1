$ErrorActionPreference='Continue'
Set-Location C:\Storage\Universe
foreach($name in @('interstellar','landmark','sgra','dev-path','v9-integration')) {
 $log="C:\Storage\Screensaver\development\v9-live-evidence\test-$name.txt"
 & node "scripts/test-reach-$name.mjs" *> $log
 if($LASTEXITCODE -ne 0){Get-Content $log -Tail 15;throw "Failed: $name"}
 Write-Output "PASS $name"
}
