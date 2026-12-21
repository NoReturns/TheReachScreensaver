param(
    [Parameter(Mandatory,Position=0)]
    [ValidateSet('Arm','Status','Stop','Report','Disable')] [string]$Action,
    [ValidateRange(1,1024)] [int]$ReserveGiB=2,
    # Stop recording by itself after this many hours; 0 records until Stop.
    [ValidateRange(0,72)] [double]$Hours=0,
    [string]$Session
)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path "$PSScriptRoot\..\..").Path
$store=Join-Path $repo 'artifacts\soak-sessions'
$exe=Join-Path $PSScriptRoot 'bin\Release\net10.0-windows\SoakWatch.exe'
$current=Join-Path $store 'current.txt'
function Get-State {
    if (Test-Path "$dir\status.json") {
        $s=Get-Content "$dir\status.json" -Raw | ConvertFrom-Json
        if ($s.state -notin 'stopped by owner','stopped at session end','failed') {
            $p=Get-Process -Id $s.pid -ErrorAction SilentlyContinue
            if (!$p -or $p.Path -ne $exe) { $s.state='failed'; $s.reason='Recorder disappeared' }
            elseif ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()-$s.t -gt 20000) {
                $s.state='failed'; $s.reason='Recorder heartbeat stale'
            }
        }
        return $s
    }
}
function Get-Hash($file) { (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash }
if ($Action -eq 'Arm') {
    if ($Session) { throw 'Arm always creates a fresh session' }
    if (Get-Process -Name SoakWatch -ErrorAction SilentlyContinue) { throw 'Recorder already running' }
    $installed="$env:LOCALAPPDATA\Programs\TheReachScreensaver"
    $scr="$installed\TheReachScreensaver.scr"
    $manifest="$installed\PAYLOAD-SHA256.json"
    $meta=[IO.File]::ReadAllText("$installed\RELEASE-METADATA.txt")
    # RC2 soak builds say so in their metadata. From V18 Local RC3 the committed host and web bundle carry the
    # same dormant diagnostics, which connect only while this recorder is listening.
    if ($meta -notmatch 'REACH-SOAK-01 opt-in' -and $meta -notmatch 'Build ID reach-v18-local-rc3\.|BUILD_ID: reach-v2\.0\.0\b') {
        throw 'Instrumented installation required. Nothing armed.'
    }
    $desktop=Get-Item 'HKCU:\Control Panel\Desktop'
    if ($desktop.GetValue('ScreenSaveActive') -ne '1') { throw 'Windows screensaver inactive' }
    python -I -c "import os,sys;sys.exit(int(not os.path.samefile(*sys.argv[1:])))" $desktop.GetValue('SCRNSAVE.EXE') $scr
    if ($LASTEXITCODE) { throw 'Selected screensaver mismatch' }
    python "$repo\DeveloperTools\release\package-manifest.py" $installed --check
    if ($LASTEXITCODE) { throw 'Installed payload mismatch' }
    if (Get-Process TheReach*,THEREA~* -ErrorAction SilentlyContinue) { throw 'Arm before activation' }
    dotnet build "$PSScriptRoot\SoakWatch.csproj" -c Release --nologo
    if ($LASTEXITCODE) { throw 'Recorder build failed' }
    $Session=[guid]::NewGuid().ToString('N')
    $dir=Join-Path $store $Session
    New-Item -ItemType Directory $dir | Out-Null
    $timing="$env:LOCALAPPDATA\TheReachScreensaver\timing-v17.1.json"
    $names=@{}
    foreach ($stop in (Get-Content "$installed\DESTINATION-JUMPS.json" -Raw -Encoding UTF8|ConvertFrom-Json).stops) {
        $names[$stop.id]=$stop.name
    }
    [ordered]@{
        release=$meta; version=(Get-Item $scr).VersionInfo.ProductVersion
        executable=Get-Hash $scr; manifest=Get-Hash $manifest
        windows=[Environment]::OSVersion.VersionString
        cpu=@((Get-CimInstance Win32_Processor).Name)
        gpu=@((Get-CimInstance Win32_VideoController).Name)
        ram=(Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory
        timing=if (Test-Path $timing) { Get-Hash $timing } else { 'bundled' }
        names=$names; interval=5; reserve=$ReserveGiB*1GB; hours=$Hours
        enabled='Independent process, memory, disk and CPU; host lifecycle; renderer, panorama and checkpoint callbacks'
        optional='NVML device 0, Windows GPU process memory, JS heap and WebView2 frame mapping; null means unavailable'
        unavailable='Physical pixel output, compositor delivery, unique shared-page residency, per-tree GPU busy time, durable storage flush'
    } | ConvertTo-Json -Depth 5 -Compress | Set-Content "$dir\metadata.json" -Encoding UTF8
    Set-Content $current $Session -Encoding ASCII
    $p=Start-Process -FilePath $exe -ArgumentList ('"'+$dir+'" '+($ReserveGiB*1GB)) -WindowStyle Hidden -PassThru
    for ($i=0;$i -lt 120 -and !$p.HasExited -and !(Test-Path "$dir\status.json");$i++) { Start-Sleep -Milliseconds 250 }
    if ((Get-State).state -ne 'armed') { Get-State; throw "Arm failed or delayed. Check Status in $dir" }
} else {
    if (!$Session) { $Session=(Get-Content $current -Raw).Trim() }
    if ($Session -notmatch '^[a-f0-9]{32}$') { throw 'Invalid session ID' }
    $dir=Join-Path $store $Session
    if (!(Test-Path $dir)) { throw 'Unknown session' }
}
if ($Action -in 'Stop','Disable','Report') {
    if (!(Test-Path "$dir\stop")) { New-Item -ItemType File "$dir\stop" | Out-Null }
    for ($i=0;$i -lt 60 -and (Get-State).state -notin 'stopped by owner','stopped at session end','failed';$i++) { Start-Sleep -Milliseconds 250 }
    if ($Action -eq 'Report') {
        node "$PSScriptRoot\report.mjs" $dir
        if ($LASTEXITCODE) { throw 'Report failed' }
    }
}
Write-Output $dir
Get-State
