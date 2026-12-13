$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$key="coma-$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
$key | Set-Content local/key.txt
& ../v18-stage03/baseline.ps1 "$key-before"
try {
 node run.mjs
 if($LASTEXITCODE){throw 'Coma run failed'}
} finally {
 & ../v18-stage03/baseline.ps1 "$key-after"
}
