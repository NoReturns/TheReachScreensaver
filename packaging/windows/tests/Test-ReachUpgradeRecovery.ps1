# Upgrade, cancel, interruption, recovery and rollback on small synthetic packages (INSTALL-01 to INSTALL-05).
# Everything happens in a new folder under %TEMP% and one new test key in the registry; both are removed afterwards.
# The interruption tests end the script's process before each of its file operations in turn, so new steps are covered too.
# Without -Part it runs all parts in both PowerShells, several at the same time. Takes one to two minutes.
param([ValidateSet('x64', 'x86')][string]$Shell = 'x64',
    [ValidateSet('cases', 'running', 'backup-odd', 'backup-even', 'exchange', 'first', 'cleanup', 'repair', 'rollback')][string]$Part)
$ErrorActionPreference = 'Stop'
$scripts = Split-Path $PSScriptRoot -Parent
if (-not $Part) {
    # Setup is a 32-bit program and uses the 32-bit PowerShell.
    $waiting = New-Object Collections.Queue
    foreach ($nextPart in 'backup-odd', 'backup-even', 'cases', 'rollback', 'exchange', 'repair', 'running', 'first', 'cleanup') { foreach ($nextShell in 'x86', 'x64') { $waiting.Enqueue(@($nextShell, $nextPart)) } }
    $active = @(); $failed = 0
    while ($waiting.Count -or $active.Count) {
        while ($waiting.Count -and $active.Count -lt [Math]::Max(2, [int]([Environment]::ProcessorCount / 2))) {
            $job = $waiting.Dequeue(); $log = [IO.Path]::GetTempFileName()
            $process = Start-Process "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError "$log.error" -ArgumentList (
                "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Shell $($job[0]) -Part $($job[1])")
            [void]$process.Handle
            $active += [pscustomobject]@{ Process = $process; Log = $log }
        }
        Start-Sleep -Milliseconds 200
        foreach ($entry in @($active | Where-Object { $_.Process.HasExited })) {
            if ($entry.Process.ExitCode) { $failed++; Get-Content -LiteralPath $entry.Log, "$($entry.Log).error" } else { Get-Content -LiteralPath $entry.Log | Select-Object -Last 1 }
            Remove-Item -LiteralPath $entry.Log, "$($entry.Log).error"
            $active = @($active | Where-Object { $_ -ne $entry })
        }
    }
    if ($failed) { throw "$failed parts failed." }
    Write-Output 'Upgrade and recovery passed in 64-bit and 32-bit Windows PowerShell.'
    return
}
$testRoot = Join-Path $env:TEMP ('ReachUpgradeTest-' + [Guid]::NewGuid().ToString('N'))
$testKey = 'Software\ReachUpgradeTest-' + [Guid]::NewGuid().ToString('N')
$powershell = @{ x64 = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"; x86 = "$env:SystemRoot\SysWOW64\WindowsPowerShell\v1.0\powershell.exe" }
$script:checks = 0
$script:number = 0

function Assert($condition, [string]$what) { $script:checks++; if (-not $condition) { throw "FAIL [$($script:context)] $what`n$($script:text)" } }

function Get-Tree([string]$folder) {
    if (-not (Test-Path -LiteralPath $folder)) { return '' }
    @(Get-ChildItem -LiteralPath $folder -Recurse -File -Force | Sort-Object FullName | ForEach-Object {
        $_.FullName.Substring($folder.Length) + '=' + (Get-FileHash -LiteralPath $_.FullName).Hash }) -join "`n"
}

function New-Package([string]$name, [string]$version, [bool]$withManifest) {
    $folder = Join-Path $testRoot $name
    New-Item -ItemType Directory -Path "$folder\dist\textures", "$folder\windows", "$folder\empty" -Force | Out-Null
    $source = "[assembly: System.Reflection.AssemblyInformationalVersion(`"$version+0123abc`")][assembly: System.Reflection.AssemblyFileVersion(`"1.0.0.0`")] public class P$($version -replace '\W', '_') { }"
    $library = Join-Path $testRoot "$name.dll"
    # Windows PowerShell writes the version resource that the real program has.
    [IO.File]::WriteAllText("$testRoot\$name.cs", $source)
    & $powershell.x64 -NoProfile -Command "Add-Type -Path '$testRoot\$name.cs' -OutputAssembly '$library' -OutputType Library"
    foreach ($program in 'exe', 'scr') { Copy-Item -LiteralPath $library -Destination "$folder\TheReachScreensaver.$program" }
    [IO.File]::WriteAllText("$folder\dist\index.html", "Reach $version")
    [IO.File]::WriteAllText("$folder\dist\textures\earth.jpg", "earth $version")
    [IO.File]::WriteAllText("$folder\windows\script.ps1", "script $version")
    Remove-Item -LiteralPath "$folder\empty"
    if ($withManifest) {
        $files = @(Get-ChildItem -LiteralPath $folder -Recurse -File | ForEach-Object {
            [pscustomobject]@{ Path = $_.FullName.Substring($folder.Length + 1).Replace('\', '/'); SHA256 = (Get-FileHash -LiteralPath $_.FullName).Hash } })
        [IO.File]::WriteAllText("$folder\PAYLOAD-SHA256.json", ([pscustomobject]@{ Schema = 1; Files = $files } | ConvertTo-Json -Depth 4))
    }
    return $folder
}

function New-Machine([string]$installed) {
    # A stand-in for %LOCALAPPDATA% with an old and a new journey, settings, imagery and logs.
    $script:number++
    $root = Join-Path $testRoot "m$($script:number)"
    $machine = [pscustomobject]@{ Root = $root; Target = "$root\Programs\TheReachScreensaver"
        Stage = "$root\Programs\TheReachScreensaver.pending-v1.0.0"; Data = "$root\TheReachScreensaver"
        Backups = "$root\TheReachScreensaver\DeploymentBackups"; Key = "$testKey\m$($script:number)"; User = '' }
    New-Item -ItemType Directory -Path "$root\Programs" | Out-Null
    foreach ($item in 'WebView2Prototype\EBWebView\Default\Local Storage\leveldb\000003.log', 'WebView2Local171\EBWebView\Default\Local Storage\leveldb\000003.log',
        'WebView2Local171\journey-reset.request', 'settings.json', 'reach.ini', 'state.json', 'timing-v17.1.json', 'VisualAssets\moon\moon.jpg',
        'Installation\previous-screensaver.json', 'logs\reach.log') {
        New-Item -ItemType Directory -Path (Split-Path "$($machine.Data)\$item") -Force | Out-Null
        [IO.File]::WriteAllText("$($machine.Data)\$item", "synthetic $item")
    }
    $machine.User = Get-UserData $machine
    if ($installed) {
        Copy-Item -LiteralPath $installed -Destination $machine.Target -Recurse
        Set-Registration $machine '1.2.0'
    }
    return $machine
}

function Get-UserData($machine) {
    @(Get-ChildItem -LiteralPath $machine.Data -Force | Where-Object Name -ne 'DeploymentBackups' | Sort-Object Name | ForEach-Object {
        if ($_.PSIsContainer) { $_.Name + ':' + (Get-Tree $_.FullName) } else { $_.Name + '=' + (Get-FileHash -LiteralPath $_.FullName).Hash } }) -join "`n"
}

function Set-Registration($machine, [string]$version) {
    # What Setup itself writes, after its last file.
    $key = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey($machine.Key)
    try {
        $key.SetValue('DisplayName', "The Reach Screensaver $version"); $key.SetValue('DisplayVersion', $version)
        $key.SetValue('UninstallString', 'unchanged'); $key.SetValue('VersionMajor', [int]$version.Split('.')[0], 'DWord')
    } finally { $key.Dispose() }
}

function Get-Registration($machine) {
    $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($machine.Key)
    if (-not $key) { return '' }
    try { "$($key.GetValue('DisplayName'))|$($key.GetValue('DisplayVersion'))|$($key.GetValue('VersionMajor'))|$($key.GetValue('UninstallString'))" } finally { $key.Dispose() }
}

function Invoke-Script($machine, [string]$name, [string[]]$arguments, [int]$crashAt = 0) {
    $previous = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
    $all = @('-LocalDataRoot', $machine.Root, '-RegistrationKey', $machine.Key) + $arguments
    if ($crashAt -ge 0 -and $script:counting) {
        $env:REACH_TEST_CRASH = "$crashAt"
        $output = & $script:runner -NoProfile -ExecutionPolicy Bypass -File "$testRoot\crash.ps1" "$scripts\$name" @all 2>&1
    }
    else { $output = & $script:runner -NoProfile -ExecutionPolicy Bypass -File "$scripts\$name" @all 2>&1 }
    $script:code = $LASTEXITCODE; $ErrorActionPreference = $previous
    $script:text = "$output"
}

function Copy-Stage($machine) {
    # Setup creates the empty program folder first, then copies the package into the staging folder.
    New-Item -ItemType Directory -Path $machine.Target -Force | Out-Null
    Copy-Item -LiteralPath $new -Destination $machine.Stage -Recurse
}

function Invoke-Setup($machine, [string]$what) {
    Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($script:code -eq 0) "$what`: Setup starts"
    Copy-Stage $machine
    Invoke-Script $machine Complete-ReachUpgrade.ps1 '-Commit'; Assert ($script:code -eq 0) "$what`: Setup finishes"
    Set-Registration $machine '2.0.0'
    Assert-Installed $machine $newTree '2.0.0' $what
}

function Assert-Installed($machine, [string]$tree, [string]$version, [string]$what) {
    Assert ((Get-Tree $machine.Target) -ceq $tree) "$what`: exactly version $version is installed"
    if ($version) { Assert ((Get-Registration $machine) -ceq "The Reach Screensaver $version|$version|$($version.Split('.')[0])|unchanged") "$what`: Windows lists $version, not $(Get-Registration $machine)" }
    Assert (@(Get-ChildItem -LiteralPath "$($machine.Root)\Programs" -Force | Where-Object Name -ne 'TheReachScreensaver').Count -eq 0) "$what`: no unfinished folder is left"
    Assert (-not (Test-Path -LiteralPath "$($machine.Backups)\pending-upgrade.json")) "$what`: no unfinished record is left"
    Assert ((Get-UserData $machine) -ceq $machine.User) "$what`: journeys, settings, imagery and logs are unchanged"
}

function Assert-CleanUninstall($machine, [string]$what) {
    # The uninstaller's order: check, offer to remove the backups, remove the program, remove the backups.
    Invoke-Script $machine Prepare-ReachUpgrade.ps1 @(); Assert ($script:code -eq 0) "$what`: the uninstaller may start"
    $report = Join-Path $machine.Root 'report.txt'
    foreach ($action in 'Inspect', 'Remove') {
        $script:text = "$(& $script:runner -NoProfile -ExecutionPolicy Bypass -File "$scripts\Cleanup-ReachDeploymentBackups.ps1" -Action $action -ReportFile $report -LocalDataRoot $machine.Root 2>&1)"
        $script:text += (Get-Content -LiteralPath $report) -join ' | '
        $status = (Get-Content -LiteralPath $report)[0]
        if ($action -eq 'Inspect') {
            Assert ($status -in 'READY', 'EMPTY', 'MISSING') "$what`: the uninstaller can offer to remove the backups"
            if (Test-Path -LiteralPath $machine.Target) { Remove-Item -LiteralPath $machine.Target -Recurse -Force }
        }
        else { Assert ($status -in 'REMOVED', 'EMPTY', 'MISSING') "$what`: the backups are removed" }
    }
    Assert (-not (Test-Path -LiteralPath $machine.Backups) -or @(Get-ChildItem -LiteralPath $machine.Backups -Force).Count -eq 0) "$what`: no backup is left"
    Assert ((Get-UserData $machine) -ceq $machine.User) "$what`: removing backups leaves all user data"
}

function Get-Backup($machine) {
    @(Get-ChildItem -LiteralPath $machine.Backups -Directory | Where-Object Name -match '^pre-inno-.*[0-9a-f]{32}$' | Sort-Object Name)[-1].FullName
}

function Test-Interruptions([string]$what, [scriptblock]$arrange, [string]$name, [scriptblock]$arguments, [string[]]$allowed, [int]$first = 1, [int]$stride = 1) {
    # First count the operations, then stop before each one. Afterwards two people try: one runs Setup again, one uninstalls.
    $script:counting = $true
    $machine = & $arrange
    Invoke-Script $machine $name (& $arguments $machine) 0
    Assert ($script:code -eq 0) "$what`: runs without interruption"
    $steps = [int](Get-Content -LiteralPath "$testRoot\steps.txt")
    Assert ($steps -gt 0) "$what`: operations were counted"
    for ($step = $first; $step -le $steps; $step += $stride) {
        $script:context = "$($script:shellName), $what, stopped before operation $step of $steps"
        $ends = @()
        foreach ($next in 'setup', 'settle', 'recover') {
            $script:counting = $true
            $machine = & $arrange
            Invoke-Script $machine $name (& $arguments $machine) $step
            Assert ($script:code -ne 0 -and (Get-Content -LiteralPath "$testRoot\steps.txt") -eq "stopped $step") 'the script was stopped'
            Assert ((Get-UserData $machine) -ceq $machine.User) 'user data are unchanged at once'
            $script:counting = $false
            if ($next -eq 'setup') { Invoke-Setup $machine 'retry'; Assert-CleanUninstall $machine 'after the retry'; continue }
            if ($next -eq 'settle') { Invoke-Script $machine Prepare-ReachUpgrade.ps1 @(); Assert ($script:code -eq 0) 'the installation is repaired' }
            else {
                Invoke-Script $machine Complete-ReachUpgrade.ps1 '-Recover'
                Assert ($script:code -eq 0 -or $script:text -match 'There is no unfinished installation') '-Recover repairs or says that there is nothing to do'
            }
            $tree = Get-Tree $machine.Target
            $state = if ($tree -ceq $oldTree) { 'old' } elseif ($tree -ceq $newTree) { 'new' } elseif ($tree -eq '') { 'none' } else { 'BROKEN' }
            Assert ($allowed -contains $state) "one of ($allowed) is complete, not $state"
            $version = if (-not (Get-Registration $machine)) { '' } else { @{ old = '1.2.0'; new = '2.0.0'; none = '' }[$state] }
            Assert-Installed $machine $tree $version 'after the repair'
            $ends += $state
            if ($next -eq 'settle') { Assert-CleanUninstall $machine 'after the repair' }
        }
        Assert ($ends[0] -eq $ends[1]) 'both ways of repairing agree'
        Write-Host "  $($script:context): $($ends[0])"
    }
    $script:counting = $false
}

New-Item -ItemType Directory -Path $testRoot | Out-Null
try {
    # Stands in front of the file commands. At the chosen operation it does part of the work, if it can, and ends the process.
    [IO.File]::WriteAllText("$testRoot\crash.ps1", @'
$global:reachStep = 0
$global:reachLog = Join-Path $PSScriptRoot 'steps.txt'
function global:Step([scriptblock]$partly) {
    $global:reachStep++
    if ($global:reachStep -eq [int]$env:REACH_TEST_CRASH) {
        if ($partly) { & $partly }
        [IO.File]::WriteAllText($global:reachLog, "stopped $($global:reachStep)")
        [Diagnostics.Process]::GetCurrentProcess().Kill(); Start-Sleep 60
    }
    [IO.File]::WriteAllText($global:reachLog, "$($global:reachStep)")
}
function global:Move-Item { param($LiteralPath, $Destination) Step; Microsoft.PowerShell.Management\Move-Item -LiteralPath $LiteralPath -Destination $Destination -ErrorAction Stop }
function global:New-Item { param($ItemType, $Path, [switch]$Force) Step; Microsoft.PowerShell.Management\New-Item -ItemType $ItemType -Path $Path -Force:$Force -ErrorAction Stop }
function global:Copy-Item { param($LiteralPath, $Destination, [switch]$Recurse)
    Step { if ($Recurse) { [IO.Directory]::CreateDirectory("$Destination\dist") | Out-Null }; [IO.File]::WriteAllText($(if ($Recurse) { "$Destination\dist\index.html" } else { $Destination }), 'half') }
    Microsoft.PowerShell.Management\Copy-Item -LiteralPath $LiteralPath -Destination $Destination -Recurse:$Recurse -ErrorAction Stop }
function global:Remove-Item { param($LiteralPath, [switch]$Recurse, [switch]$Force)
    Step { foreach ($file in @(Get-ChildItem -LiteralPath $LiteralPath -Recurse -File | Select-Object -First 3)) { [IO.File]::Delete($file.FullName) } }
    Microsoft.PowerShell.Management\Remove-Item -LiteralPath $LiteralPath -Recurse:$Recurse -Force:$Force -ErrorAction Stop }
$file = $args[0]; $named = @{}; $rest = @($args | Select-Object -Skip 1)
for ($i = 0; $i -lt $rest.Count; $i++) {
    if ($i + 1 -lt $rest.Count -and $rest[$i + 1] -notmatch '^-') { $named[$rest[$i].Substring(1)] = $rest[$i + 1]; $i++ } else { $named[$rest[$i].Substring(1)] = $true }
}
& $file @named
'@)
    $script:context = 'packages'
    $old = New-Package 'old' '1.2.0' $true
    $new = New-Package 'new' '2.0.0' $true
    $oldTree = Get-Tree $old; $newTree = Get-Tree $new

    foreach ($shellName in @($Shell)) {
        $script:shellName = $shellName; $script:runner = $powershell[$shellName]; $script:counting = $false

        if ($Part -eq 'cases') {
            $script:context = "$shellName, ordinary use"
            $machine = New-Machine ''
            Invoke-Setup $machine 'first installation'
            Assert (-not (Test-Path -LiteralPath $machine.Backups)) 'a first installation creates no backups'
            $machine = New-Machine $old
            Invoke-Setup $machine 'upgrade'
            Assert (@(Get-ChildItem -LiteralPath $machine.Backups -File | Where-Object Name -notmatch '^(completed-[0-9a-f]{32}\.json|pre-inno-.*\.manifest\.json)$').Count -eq 0) 'an upgrade leaves no stray record (INSTALL-05)'
            Assert-CleanUninstall $machine 'after an upgrade'

            $script:context = "$shellName, rollback (INSTALL-02)"
            $machine = New-Machine $old
            Invoke-Setup $machine 'upgrade'
            Invoke-Script $machine Complete-ReachUpgrade.ps1 @('-Recover', '-BackupPath', (Get-Backup $machine)); Assert ($script:code -eq 0) 'rollback runs'
            Assert-Installed $machine $oldTree '1.2.0' 'rollback'
            Invoke-Setup $machine 'upgrade after a rollback'
            Assert-CleanUninstall $machine 'after a rollback and a second upgrade'
            $machine = New-Machine $old
            [Microsoft.Win32.Registry]::CurrentUser.DeleteSubKey($machine.Key)
            Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'; Copy-Stage $machine; Invoke-Script $machine Complete-ReachUpgrade.ps1 '-Commit'
            Invoke-Script $machine Complete-ReachUpgrade.ps1 @('-Recover', '-BackupPath', (Get-Backup $machine))
            Assert ($script:code -eq 0 -and -not (Get-Registration $machine)) 'a rollback of a portable copy does not invent an entry in Windows'

            $script:context = "$shellName, cancelled upgrade (INSTALL-03)"
            $machine = New-Machine $old
            foreach ($attempt in 1..3) {
                Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($script:code -eq 0) "attempt $attempt starts"
                Copy-Stage $machine
                Remove-Item -LiteralPath $machine.Stage -Recurse -Force # Setup's own undo
                if ($attempt -ne 2) { Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-FromSetup'; Assert ($script:code -eq 0) 'the cancelled Setup files its record' }
                else { continue } # as RC4 and earlier left it
                Assert-Installed $machine $oldTree '1.2.0' "cancel $attempt"
                $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($machine.Key)
                try { Assert ($key.GetValueNames() -notcontains 'EstimatedSize') 'an entry that is already right is left alone' } finally { $key.Dispose() }
            }
            Assert (@(Get-ChildItem -LiteralPath $machine.Backups -Directory).Count -eq 1) 'repeated attempts use one backup'
            Invoke-Setup $machine 'retry after three cancelled upgrades'
            Assert-CleanUninstall $machine 'after cancelled upgrades'

            $script:context = "$shellName, damaged copy"
            $machine = New-Machine $old
            Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'; Copy-Stage $machine
            [IO.File]::AppendAllText("$($machine.Stage)\dist\index.html", ' damaged')
            $diagnostic = Join-Path $machine.Root 'diagnostic.txt'
            Invoke-Script $machine Complete-ReachUpgrade.ps1 @('-Commit', '-DiagnosticFile', $diagnostic)
            Assert ($script:code -ne 0 -and [IO.File]::ReadAllText($diagnostic) -match 'File hash mismatch') 'a damaged copy is refused and the reason is reported'
            Assert ((Get-Tree $machine.Target) -ceq $oldTree) 'the old version is still in place'
            Invoke-Setup $machine 'retry after a damaged copy'

            $script:context = "$shellName, unreadable record"
            $machine = New-Machine $old
            Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'
            [IO.File]::WriteAllBytes("$($machine.Backups)\pending-upgrade.json", (New-Object byte[] 300))
            [IO.File]::WriteAllText("$($machine.Backups)\pending-upgrade.json.$('c' * 32).tmp", 'half')
            Invoke-Setup $machine 'retry with an unreadable record'
            Assert-CleanUninstall $machine 'after an unreadable record'
            $machine = New-Machine $old
            Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'; $backup = Get-Backup $machine
            [IO.File]::WriteAllText("$($machine.Backups)\pending-upgrade.json", '{}')
            [IO.File]::Delete("$($machine.Target)\dist\index.html"); $broken = Get-Tree $machine.Target
            Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'
            Assert ($script:code -ne 0 -and $script:text -match 'BackupPath' -and (Get-Tree $machine.Target) -ceq $broken) 'with incomplete files as well, nothing is touched and the way out is named'
            Invoke-Script $machine Complete-ReachUpgrade.ps1 @('-Recover', '-BackupPath', $backup); Assert ($script:code -eq 0) 'that way out works'
            Assert-Installed $machine $oldTree '1.2.0' 'recovery with -BackupPath'

            $script:context = "$shellName, folder left by RC4 (INSTALL-05)"
            $machine = New-Machine $old
            Invoke-Setup $machine 'upgrade'
            foreach ($name in 'a', 'b') { [IO.File]::WriteAllText("$($machine.Backups)\pending-upgrade.json.$($name * 32).previous", '{}') }
            New-Item -ItemType Directory -Path "$($machine.Backups)\abandoned-stage-$('d' * 32)\dist" | Out-Null
            Assert-CleanUninstall $machine 'RC4 leftovers'
            $machine = New-Machine $old
            Invoke-Setup $machine 'upgrade'
            New-Item -ItemType Directory -Path "$($machine.Backups)\journey-before-reset" | Out-Null
            [IO.File]::WriteAllText("$($machine.Backups)\journey-before-reset\journey.log", 'mine'); $kept = Get-Tree $machine.Backups
            Remove-Item -LiteralPath $machine.Target -Recurse -Force
            & $script:runner -NoProfile -ExecutionPolicy Bypass -File "$scripts\Cleanup-ReachDeploymentBackups.ps1" -Action Remove -ReportFile "$($machine.Root)\report.txt" -LocalDataRoot $machine.Root | Out-Null
            Assert ($LASTEXITCODE -eq 2 -and (Get-Tree $machine.Backups) -ceq $kept) 'a folder that Setup did not make still protects everything'

            $script:context = "$shellName, link in the staging folder"
            $machine = New-Machine $old
            $outside = Join-Path $machine.Root 'outside'; New-Item -ItemType Directory -Path $outside, $machine.Stage | Out-Null
            [IO.File]::WriteAllText("$outside\keep.txt", 'keep')
            New-Item -ItemType Junction -Path "$($machine.Stage)\link" -Target $outside | Out-Null
            Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'
            Assert ($script:code -ne 0 -and (Test-Path -LiteralPath "$outside\keep.txt")) 'a link is refused and not followed'
            [IO.Directory]::Delete("$($machine.Stage)\link", $false)
        }

        if ($Part -eq 'running') {
            . "$scripts\ReachUpgrade.Common.ps1"
            foreach ($name in 'TheReachScreensaver', 'TheReachScreensaver.scr', 'THEREA~1', 'THEREA~1.SCR', 'THEREA~2.SCR') { Assert (Test-ReachProcessName $name) "$name is Reach" }
            foreach ($name in 'TheReachScreensaver-2.0.0-Setup', 'TheReachScreensaver-2.0.0-Setup.tmp', 'unins000', 'SoakWatch', 'msedgewebview2') { Assert (-not (Test-ReachProcessName $name)) "$name is not Reach" }
            # Started the ways that Windows and Reach start it; the last name stands for any other.
            $native = Add-Type -PassThru -Namespace ReachUpgradeTest -Name "Short$shellName" -MemberDefinition '[DllImport("kernel32.dll", CharSet=CharSet.Unicode)] public static extern uint GetShortPathName(string longPath, System.Text.StringBuilder shortPath, uint size);'
            foreach ($case in 'long .scr', 'long .exe', 'short .scr', 'short .exe', 'other name') {
                $script:context = "$shellName, running: $case (INSTALL-01)"
                $machine = New-Machine $old
                $extension = if ($case -match 'exe') { 'exe' } else { 'scr' }
                $program = "$($machine.Target)\TheReachScreensaver.$extension"
                Copy-Item -LiteralPath "$env:SystemRoot\System32\PING.EXE" -Destination $program -Force
                $path = $program
                if ($case -match 'short') {
                    $buffer = New-Object System.Text.StringBuilder 1024
                    [void]$native::GetShortPathName($program, $buffer, 1024); $path = $buffer.ToString()
                    Assert ((Split-Path $path -Leaf) -match '~') 'the volume makes short names'
                }
                if ($case -eq 'other name') { $path = "$($machine.Target)\Saver.scr"; New-Item -ItemType HardLink -Path $path -Target $program | Out-Null }
                $before = Get-Tree $machine.Target
                $start = New-Object Diagnostics.ProcessStartInfo($path, '-n 120 127.0.0.1')
                $start.UseShellExecute = $false; $start.CreateNoWindow = $true; $start.RedirectStandardOutput = $true
                $process = [Diagnostics.Process]::Start($start)
                try {
                    Start-Sleep -Milliseconds 300; Assert (-not $process.HasExited) 'the stand-in runs'
                    foreach ($call in @('Prepare-ReachUpgrade.ps1', '-Backup'), @('Prepare-ReachUpgrade.ps1'), @('Complete-ReachUpgrade.ps1', '-Commit'), @('Complete-ReachUpgrade.ps1', '-Recover')) {
                        Invoke-Script $machine $call[0] @($call | Select-Object -Skip 1)
                        Assert ($script:code -ne 0 -and $script:text -match 'Close all Reach') "$call refuses under the name $((Get-Process -Id $process.Id).ProcessName)"
                    }
                    Assert ((Get-Tree $machine.Target) -ceq $before -and -not (Test-Path -LiteralPath $machine.Backups)) 'nothing was changed'
                }
                finally { if (-not $process.HasExited) { $process.Kill(); $process.WaitForExit() } }
                Invoke-Script $machine Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($script:code -eq 0) 'Setup starts once Reach is closed'
            }
        }

        $upgradeReady = { $m = New-Machine $old; $was = $script:counting; $script:counting = $false
            Invoke-Script $m Prepare-ReachUpgrade.ps1 '-Backup'; Assert ($script:code -eq 0) 'arrange'; Copy-Stage $m; $script:counting = $was; $m }
        $upgraded = { $m = New-Machine $old; $was = $script:counting; $script:counting = $false; Invoke-Setup $m 'arrange'; $script:counting = $was; $m }
        $halfSwapped = { $m = & $upgradeReady; $r = Get-Content -LiteralPath "$($m.Backups)\pending-upgrade.json" -Raw | ConvertFrom-Json; $r.State = 'swapping'
            [IO.File]::WriteAllText("$($m.Backups)\pending-upgrade.json", ($r | ConvertTo-Json)); Move-Item -LiteralPath $m.Target -Destination $r.MovedOriginal; $m }
        $firstReady = { $m = New-Machine ''; Copy-Stage $m; $m }
        switch ($Part) {
            'backup-odd' { Test-Interruptions 'backup before an upgrade' { New-Machine $old } Prepare-ReachUpgrade.ps1 { '-Backup' } @('old') 1 2 }
            'backup-even' { Test-Interruptions 'backup before an upgrade' { New-Machine $old } Prepare-ReachUpgrade.ps1 { '-Backup' } @('old') 2 2 }
            'exchange' { Test-Interruptions 'exchange of the versions' $upgradeReady Complete-ReachUpgrade.ps1 { '-Commit' } @('old', 'new') }
            'first' { Test-Interruptions 'end of a first installation' $firstReady Complete-ReachUpgrade.ps1 { '-Commit' } @('none', 'new') }
            'cleanup' { Test-Interruptions 'clean-up of a first installation' $firstReady Prepare-ReachUpgrade.ps1 { @() } @('none') }
            'repair' { Test-Interruptions 'repair of an interrupted exchange' $halfSwapped Prepare-ReachUpgrade.ps1 { @() } @('old') }
            'rollback' { Test-Interruptions 'rollback' $upgraded Complete-ReachUpgrade.ps1 { param($m) '-Recover', '-BackupPath', (Get-Backup $m) } @('old', 'new') }
        }
    }

    $script:context = 'installer script'
    $setup = [IO.File]::ReadAllText("$scripts\TheReachScreensaver.iss")
    Assert ($setup -match '(?m)^SetupMutex=TheReachScreensaverSetup\r?$') 'Setup shows the upgrade scripts that it is running'
    Assert ($setup -match '(?s)\[Files\].*Excludes: "\\PAYLOAD-SHA256\.json".*\\PAYLOAD-SHA256\.json"; DestDir: [^\r\n]*AfterInstall: CommitPayload\r?\n\r?\n\[') 'the exchange follows the last file and precedes the entry in Windows'
    foreach ($name in 'ReachUpgrade.Common', 'Prepare-ReachUpgrade', 'Complete-ReachUpgrade') {
        Assert ($setup -match "windows\\$name\.ps1`"; Flags: dontcopy" -and $setup -match "ExtractTemporaryFile\('$name\.ps1'\)") "Setup carries $name"
    }
    Assert ($setup -match '(?s)procedure DeinitializeSetup;.*UpgradePrepared and not PayloadCommitted.*Prepare-ReachUpgrade\.ps1') 'a cancelled Setup files its record'
    Write-Output "$Shell, $Part`: $($script:checks) checks passed."
}
finally {
    [Microsoft.Win32.Registry]::CurrentUser.DeleteSubKeyTree($testKey, $false)
    $resolved = [IO.Path]::GetFullPath($testRoot)
    if (-not $resolved.StartsWith([IO.Path]::GetFullPath($env:TEMP).TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase) -or
        [IO.Path]::GetFileName($resolved) -notmatch '^ReachUpgradeTest-[0-9a-f]{32}$') { throw 'Unsafe test cleanup target.' }
    foreach ($attempt in 1..5) { try { Remove-Item -LiteralPath $resolved -Recurse -Force; break } catch { if ($attempt -eq 5) { throw }; Start-Sleep 1 } }
}
