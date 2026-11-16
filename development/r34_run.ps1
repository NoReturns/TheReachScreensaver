param([Parameter(Mandatory = $true)][string]$Preparation, [string]$ResumeGroup)
$ErrorActionPreference = 'Stop'
$prep = (Resolve-Path -LiteralPath $Preparation).Path
if (Get-Process TheReachDeveloper -ErrorAction SilentlyContinue) { throw 'An existing developer host is running.' }
if (Get-Process -Name 'TheReachScreensaver.scr' -ErrorAction SilentlyContinue) {
    throw 'The installed screensaver is active. Return to the interactive desktop before running R34.'
}
$labels = if ($ResumeGroup) { @('30', 'visual-60') } else { @('60', '30') }
foreach ($label in $labels) {
    if (Get-Process -Name 'TheReachScreensaver.scr' -ErrorAction SilentlyContinue) {
        throw 'The installed screensaver started between R34 arms.'
    }
    $arm = Join-Path $prep $label
    $record = Get-Content -LiteralPath (Join-Path $arm 'r34-preparation.json') -Raw | ConvertFrom-Json
    $rate = [int]($label -replace 'visual-', '')
    if ($record.targetFps -ne $rate -or (Get-FileHash -LiteralPath (Join-Path $arm 'r33_desktop.exe')).Hash -ne $record.desktopSHA256) {
        throw 'R34 arm identity or desktop helper mismatch.'
    }
}
if ($ResumeGroup) {
    $group = (Resolve-Path -LiteralPath $ResumeGroup).Path
    $runsParent = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot 'r34-runs')).Path
    if ((Split-Path $group -Parent) -ne $runsParent) { throw 'Resume path is outside R34 evidence.' }
    $previous = @(Get-ChildItem (Join-Path $group '60\run-*\r34-run.json'))
    if ($previous.Count -ne 1) { throw 'Expected one previous 60 FPS run.' }
    $saved = Get-Content -LiteralPath $previous[0].FullName -Raw | ConvertFrom-Json
    if ($saved.exitCode -ne 0 -or $saved.desktopExitCode -eq 0) { throw 'Expected valid 60 FPS rendering and failed capture.' }
} else {
    $group = Join-Path $PSScriptRoot ('r34-runs\run-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $group | Out-Null
}
Write-Host "R34_COMPARISON=$group"
$fields = 'timestamp,name,driver_version,utilization.gpu,power.draw,temperature.gpu,memory.used'
$idleReference = $null
foreach ($label in $labels) {
    $arm = (New-Item -ItemType Directory -Path (Join-Path $group $label)).FullName
    $idlePath = Join-Path $arm 'idle.csv'
    if ($null -eq $idleReference) {
        Write-Host 'R34: collecting a 42-second idle desktop reference.'
        $idle = Start-Process -FilePath (Get-Command nvidia-smi.exe).Source `
            -ArgumentList "--query-gpu=$fields --format=csv,nounits --loop=2" -PassThru -WindowStyle Hidden `
            -RedirectStandardOutput $idlePath -RedirectStandardError (Join-Path $arm 'idle-errors.txt')
        if ($idle.WaitForExit(42000)) { throw 'NVIDIA idle sampling exited early.' }
        Stop-Process -Id $idle.Id
        $idle.WaitForExit()
        $idleReference = $idlePath
    } else {
        Copy-Item -LiteralPath $idleReference -Destination $idlePath
    }
    if (Get-Process -Name 'TheReachScreensaver.scr' -ErrorAction SilentlyContinue) {
        throw 'The installed screensaver started during idle sampling.'
    }
    $stagedArm = Join-Path $prep $label
    & (Join-Path $stagedArm 'run.ps1') -Preparation $stagedArm -EvidenceArm $arm
}
