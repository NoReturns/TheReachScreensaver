param(
    [switch]$ValidateOnly,
    [switch]$UiSelfTest,
    [switch]$ReviewPlanSelfTest,
    [switch]$Diagnose,
    [string]$UniverseRepo,
    [string]$RecipeHostRoot,
    [switch]$NearEarthCandidate,
    [ValidateRange(0, 249)][int]$StagedToken,
    [string]$AstronomicalPilotHost,
    [string]$AstronomicalPilotRoot,
    [switch]$Inbound,
    [switch]$Fullscreen,
    [ValidatePattern('^[A-Za-z0-9._:-]{1,96}$')][string]$TimingProfile,
    [ValidateSet('screensaver', 'game')][string]$TimingMode = 'screensaver',
    [switch]$TimingArrival,
    [switch]$ResetTimingJourney
)

$ErrorActionPreference = 'Stop'
if ($UiSelfTest -and $PSBoundParameters.ContainsKey('StagedToken')) { throw 'UI self-test cannot launch a destination.' }
if ($AstronomicalPilotHost) {
    if ($ValidateOnly -or $UiSelfTest -or $ReviewPlanSelfTest -or $UniverseRepo -or $RecipeHostRoot -or $NearEarthCandidate -or !$AstronomicalPilotRoot) {
        throw 'Select the local development host and a dedicated profile root for astronomical pilot playback.'
    }
    if (($TimingMode -ne 'screensaver' -or $TimingArrival -or $ResetTimingJourney) -and !$TimingProfile) {
        throw 'Select a timing profile or use -TimingProfile default.'
    }
    if ($TimingArrival -and !$PSBoundParameters.ContainsKey('StagedToken')) { throw 'TimingArrival requires a token.' }
    if ($ResetTimingJourney -and $PSBoundParameters.ContainsKey('StagedToken')) { throw 'Reset and jump require separate launches.' }
    $pilotHost = (Resolve-Path -LiteralPath $AstronomicalPilotHost).Path
    $pilotBuild = Split-Path -Parent $pilotHost
    $pilotAssembly = Join-Path $pilotBuild 'TheReachScreensaver.dll'
    if ((Split-Path -Leaf $pilotHost) -cne 'TheReachScreensaver.exe' -or
        !(Test-Path -LiteralPath $pilotAssembly -PathType Leaf) -or
        !([Text.Encoding]::Unicode.GetString([IO.File]::ReadAllBytes($pilotAssembly)).Contains('--reach-dev-astronomy'))) {
        throw 'Select the unpackaged development host produced by dotnet build.'
    }
    if (!(Test-Path -LiteralPath (Join-Path $pilotBuild 'dist/index.html') -PathType Leaf)) {
        throw 'The astronomical development bundle must be beside the host.'
    }
    if ($AstronomicalPilotRoot -notmatch '^(?:[A-Za-z]:[\\/]|\\\\)') {
        throw 'The astronomical profile root must be an absolute path.'
    }
    if ($env:WEBVIEW2_USER_DATA_FOLDER) { throw 'Clear the WebView2 profile override before starting the pilot.' }
    $launch = @('--reach-dev-astronomy', $(if ($Fullscreen) { '/s' } else { '/w' }))
    $root = [IO.Path]::GetFullPath($AstronomicalPilotRoot)
    if ($PSBoundParameters.ContainsKey('StagedToken')) {
        # The isolated web bundle validates whether this token is calibrated for its catalogue version.
        $profileDirectory = if ($TimingProfile) { 'WebView2TimingPilot' } else { 'WebView2AstronomicalPilot' }
        if (Test-Path -LiteralPath (Join-Path $root $profileDirectory)) {
            throw 'Use a fresh pilot profile for a destination jump, or omit StagedToken to resume the profile.'
        }
        $launch += @([string]$StagedToken, $(if ($Inbound) { 'inbound' } else { 'outbound' }))
    } elseif ($Inbound) {
        throw 'Inbound requires a destination token.'
    }
    $pilotEnvironment = @{
        REACH_STAGED_JUMP_ROOT = $root
        REACH_DEV_TIMING_PROFILE = if ($TimingProfile) { $TimingProfile } else { $null }
        REACH_DEV_TIMING_MODE = $TimingMode
        REACH_DEV_TIMING_ARRIVAL = if ($TimingArrival) { '1' } else { $null }
        REACH_DEV_TIMING_RESET = if ($ResetTimingJourney) { '1' } else { $null }
    }
    $previous = @{}
    try {
        foreach ($key in $pilotEnvironment.Keys) {
            $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
            [Environment]::SetEnvironmentVariable($key, $pilotEnvironment[$key], 'Process')
        }
        Start-Process -FilePath $pilotHost -ArgumentList $launch -WorkingDirectory $pilotBuild
    } finally {
        foreach ($key in $previous.Keys) {
            [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process')
        }
    }
    return
}
if ($AstronomicalPilotRoot -or $Inbound -or $Fullscreen -or $TimingProfile -or $TimingArrival -or $ResetTimingJourney -or $TimingMode -ne 'screensaver') { throw 'These options require AstronomicalPilotHost.' }
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

function Invoke-Utf8Process {
    param(
        [Parameter(Mandatory)][string]$FileName,
        [string[]]$ArgumentList = @(),
        [string]$WorkingDirectory = [Environment]::CurrentDirectory
    )
    $start = [Diagnostics.ProcessStartInfo]::new()
    $start.FileName = $FileName
    $start.WorkingDirectory = $WorkingDirectory
    $start.UseShellExecute = $false
    $start.CreateNoWindow = $true
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $utf8 = [Text.UTF8Encoding]::new($false)
    $start.StandardOutputEncoding = $utf8
    $start.StandardErrorEncoding = $utf8
    $quoted = foreach ($arg in $ArgumentList) {
        if ($arg -notmatch '[\s"]') { $arg }
        else { '"' + (($arg -replace '(\\*)"', '$1$1\"' -replace '(\\+)$', '$1$1')) + '"' }
    }
    $start.Arguments = $quoted -join ' '
    $process = [Diagnostics.Process]::new()
    $process.StartInfo = $start
    try {
        [void]$process.Start()
        $stdoutTask = $process.StandardOutput.ReadToEndAsync()
        $stderrTask = $process.StandardError.ReadToEndAsync()
        [void]$process.WaitForExit()
        $stdout = $stdoutTask.GetAwaiter().GetResult()
        $stderr = $stderrTask.GetAwaiter().GetResult()
        if ($stderr) { [Console]::Error.Write($stderr) }
        $global:LASTEXITCODE = $process.ExitCode
        return $stdout
    } finally { $process.Dispose() }
}

try {
    $hostRepo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
    if (!$UniverseRepo) { $UniverseRepo = Join-Path (Split-Path $hostRepo -Parent) 'Universe' }
    $universeRepo = (Resolve-Path -LiteralPath $UniverseRepo).Path
    $itineraryScript = Join-Path $PSScriptRoot 'list-destination-jumps.mjs'
    if (-not (Test-Path -LiteralPath $itineraryScript)) {
        throw "Universe itinerary source is missing: $itineraryScript"
    }
    $localData = [Environment]::GetFolderPath('LocalApplicationData')
    $installed = Join-Path $localData 'Programs\TheReachScreensaver'
    $manifestPath = Join-Path $installed 'PAYLOAD-SHA256.json'
    if ((Get-FileHash -LiteralPath $manifestPath).Hash -cne 'AD2F8C5323BD5CEAFEFF7AD5C9142B11694348B4C86A8B836DE3F62433CDD61A') {
        throw 'The installed package is not the pinned V17.1 Local RC1 release.'
    }
    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    foreach ($name in 'TheReachScreensaver.exe','DESTINATION-JUMPS.json','docs/route.json',
        'docs/owner-testing-endpoints.json','docs/timing-v17.1.example.json','dist/index.html',
        'dist/reach-kernel/index.json','dist/reach-kernel/positions.bin') {
        $entry = @($manifest.Files | Where-Object Path -CEQ $name)
        if ($entry.Count -ne 1 -or (Get-FileHash -LiteralPath (Join-Path $installed $name)).Hash -cne $entry[0].SHA256) {
            throw "V17.1 installed file mismatch: $name"
        }
        if ($name -eq 'TheReachScreensaver.exe') { $exeHash = $entry[0].SHA256 }
    }
    if ((Get-FileHash -LiteralPath (Join-Path $universeRepo 'src/reach/ReachTimingDefaults.json')).Hash -cne
        ($manifest.Files | Where-Object Path -CEQ 'docs/timing-v17.1.example.json').SHA256) {
        throw 'Universe timing defaults do not match V17.1.'
    }
    $timingPath = Join-Path $localData 'TheReachScreensaver\timing-v17.1.json'
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    Push-Location $universeRepo
    try {
        $options = @()
        if ($ValidateOnly) { $options += '--validate' }
        $itineraryJson = Invoke-Utf8Process -FileName $node -WorkingDirectory $universeRepo -ArgumentList (@($itineraryScript, $universeRepo, $timingPath) + $options)
        if ($LASTEXITCODE -ne 0) { throw 'Could not read the production itinerary from Universe.' }
    } finally { Pop-Location }
    $itinerary = $itineraryJson | ConvertFrom-Json
    $registry = Get-Content -LiteralPath (Join-Path $installed 'DESTINATION-JUMPS.json') -Raw | ConvertFrom-Json
    $order = Get-Content -LiteralPath (Join-Path $installed 'docs/route.json') -Raw | ConvertFrom-Json
    $pins = Get-Content -LiteralPath (Join-Path $installed 'docs/owner-testing-endpoints.json') -Raw | ConvertFrom-Json
    $stops = @($itinerary.stops)
    $ordered = @($registry.stops | Sort-Object index)
    # RC1 retains schema 17 and stable numeric jump tokens, independent of D-H rank.
    if ($registry.version -ne 17 -or $stops.Count -ne 250 -or ($stops.id -join '|') -cne ($order -join '|') -or
        $itinerary.review.Count -ne 139 -or $pins.Count -ne 139) { throw 'Unexpected V17.1 D-H itinerary.' }
    function Get-PlannerCodePoints([string]$text) {
        if ($null -eq $text) { return '' }
        $codes = New-Object System.Collections.Generic.List[string]
        for ($i = 0; $i -lt $text.Length; $i++) {
            $unit = [int][char]$text[$i]
            if ([char]::IsHighSurrogate($text[$i]) -and ($i + 1) -lt $text.Length -and [char]::IsLowSurrogate($text[$i + 1])) {
                $unit = [char]::ConvertToUtf32($text, $i)
                $i++
            }
            [void]$codes.Add(('U+{0:X4}' -f $unit))
        }
        return ($codes.ToArray() -join ' ')
    }
    function Format-PlannerField($label, $value) {
        $typeName = if ($null -eq $value) { 'null' } else { $value.GetType().FullName }
        $text = if ($null -eq $value) { '' } else { [string]$value }
        return ('{0}: type={1} length={2} value=[{3}] points=[{4}]' -f $label, $typeName, $text.Length, $text, (Get-PlannerCodePoints $text))
    }
    foreach ($stop in $stops) {
        $record = $ordered[$stop.index]
        # Names, ids and tokens use case-sensitive comparison. FROM eligibility uses ordinary equality.
        $failed = [Collections.Generic.List[string]]::new()
        if ($null -eq $record) { [void]$failed.Add('index') }
        else {
            if ($record.name -cne $stop.registryName) { [void]$failed.Add('name') }
            if ($record.id -cne $stop.id) { [void]$failed.Add('id') }
            if ($record.token -cne $stop.token) { [void]$failed.Add('token') }
            if ($record.fromSupported -ne $stop.fromSupported) { [void]$failed.Add('fromSupported') }
        }
        if ($failed.Count) {
            $failedProperties = $failed -join ', '
            if ($Diagnose) {
                $installedName = if ($record) { $record.name } else { $null }
                $itineraryName = $stop.registryName
                $nameOrdinal = [string]::Equals([string]$installedName, [string]$itineraryName, [StringComparison]::Ordinal)
                $nameFormC = [string]::Equals(([string]$installedName).Normalize([Text.NormalizationForm]::FormC), ([string]$itineraryName).Normalize([Text.NormalizationForm]::FormC), [StringComparison]::Ordinal)
                $nameFormD = [string]::Equals(([string]$installedName).Normalize([Text.NormalizationForm]::FormD), ([string]$itineraryName).Normalize([Text.NormalizationForm]::FormD), [StringComparison]::Ordinal)
                $report = @(
                    'V17.1 token diagnostic. The comparison failed on the first D-H stop below. Later stops were not compared.'
                    ('PowerShell={0} edition={1}' -f $PSVersionTable.PSVersion, $PSVersionTable.PSEdition)
                    ('Culture={0} UICulture={1}' -f (Get-Culture).Name, (Get-UICulture).Name)
                    ('WorkingDirectory={0}' -f (Get-Location).Path)
                    ('CurrentDirectory={0}' -f [Environment]::CurrentDirectory)
                    ('ConsoleOutputEncoding={0} codePage={1}' -f [Console]::OutputEncoding.WebName, [Console]::OutputEncoding.CodePage)
                    ('OutputEncodingVariable={0} codePage={1}' -f $OutputEncoding.WebName, $OutputEncoding.CodePage)
                    ('AnsiCodePage={0} OemCodePage={1}' -f [Globalization.CultureInfo]::CurrentCulture.TextInfo.ANSICodePage, [Globalization.CultureInfo]::CurrentCulture.TextInfo.OEMCodePage)
                    ('UniverseRepo={0}' -f $universeRepo)
                    ('ItineraryScript={0}' -f $itineraryScript)
                    ('TimingPath={0} exists={1}' -f $timingPath, (Test-Path -LiteralPath $timingPath))
                    ('ManifestPath={0}' -f $manifestPath)
                    ('RegistryPath={0}' -f (Join-Path $installed 'DESTINATION-JUMPS.json'))
                    ('Node={0}' -f $node)
                    ('StopIndex type={0} value={1} orderedCount={2}' -f $(if ($null -eq $stop.index) {'null'} else {$stop.index.GetType().FullName}), $stop.index, $ordered.Count)
                    ('ItineraryHasRegistryName={0}' -f [bool]($stop.PSObject.Properties.Name -contains 'registryName'))
                    'Expected values are the installed DESTINATION-JUMPS.json record.'
                    'Actual values are the itinerary read from node stdout.'
                    (Format-PlannerField 'expected.name' $installedName)
                    (Format-PlannerField 'actual.registryName' $itineraryName)
                    (Format-PlannerField 'expected.id' $(if ($record) { $record.id } else { $null }))
                    (Format-PlannerField 'actual.id' $stop.id)
                    (Format-PlannerField 'expected.token' $(if ($record) { $record.token } else { $null }))
                    (Format-PlannerField 'actual.token' $stop.token)
                    (Format-PlannerField 'expected.fromSupported' $(if ($record) { $record.fromSupported } else { $null }))
                    (Format-PlannerField 'actual.fromSupported' $stop.fromSupported)
                    ('name -cne={0} id -cne={1} token -cne={2} fromSupported -ne={3}' -f $(if ($record) { $record.name -cne $stop.registryName } else { $true }), $(if ($record) { $record.id -cne $stop.id } else { $true }), $(if ($record) { $record.token -cne $stop.token } else { $true }), $(if ($record) { $record.fromSupported -ne $stop.fromSupported } else { $true }))
                    ('name ordinalEqual={0} nfcEqual={1} nfdEqual={2}' -f $nameOrdinal, $nameFormC, $nameFormD)
                ) -join "`r`n"
                $diagnosticPath = Join-Path $hostRepo 'artifacts\destination-jump\v17.1-token-diagnostic.txt'
                [void][IO.Directory]::CreateDirectory((Split-Path -Parent $diagnosticPath))
                [IO.File]::WriteAllText($diagnosticPath, $report + "`r`n", [Text.UTF8Encoding]::new($false))
                throw "V17.1 token mismatch for $($stop.id): $failedProperties.`r`n$report`r`nDiagnostic file: $diagnosticPath"
            }
            throw "V17.1 token mismatch for $($stop.id): $failedProperties."
        }
    }
    foreach ($pin in $pins) {
        $target = $itinerary.review | Where-Object id -CEQ $pin.destination
        $preferred = $target.revisions[0]
        if (!$preferred.production -or $preferred.composition -cne $pin.composition -or $target.token -cne $pin.token -or $preferred.key -cne "$($pin.recipe)@$($pin.localRevision)" -or
            $preferred.channel -cne 'candidate-04c-25' -or $preferred.demonstrationSeconds -ne [int]$pin.demoSeconds) {
            throw "V17.1 recipe mismatch for $($pin.destination)."
        }
    }
    $jumpBuild = 'V17.1 Local RC1'
    $plannerRoot = Join-Path $hostRepo 'artifacts\destination-jump\v17.1'
    $builder = Join-Path $PSScriptRoot 'build-destination-planner.mjs'
    $timingJson = $itinerary.timing | ConvertTo-Json -Depth 60 -Compress
    $inputs = (Get-FileHash -LiteralPath $builder).Hash + $exeHash + $timingJson
    $digest = [Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($inputs))
    $jumpPackage = Join-Path $plannerRoot ('host-' + [BitConverter]::ToString($digest).Replace('-','').Substring(0,24))
    if ($NearEarthCandidate) {
        # Uncommitted ISS/Hubble placement candidate, prebuilt by build-near-earth-candidate.mjs. RC1's bundle is unused.
        $jumpBuild = 'V17.1 near-Earth placement CANDIDATE'
        $plannerRoot = Join-Path $hostRepo 'artifacts\destination-jump\near-earth-candidate'
        $jumpPackage = Join-Path $plannerRoot 'host'
    }
    $jumpExecutable = Join-Path $jumpPackage 'TheReachScreensaver.exe'
    $stops = @($stops | Sort-Object name, id)
    $fromStops = @($stops | Where-Object fromSupported)
    $seen = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    foreach ($stop in $stops) { [void]$seen.Add($stop.id) }
    # Use the latest listed preview for a DEV-only destination with multiple aliases.
    $previews = @($itinerary.development)
    $devStops = @(for ($i = $previews.Count - 1; $i -ge 0; $i--) {
        if ($seen.Add($previews[$i].id)) { $previews[$i] }
    })
    $targets = $stops + @($devStops | Sort-Object name, id)
    if ($stops.Count -lt 2) { throw 'The production itinerary has fewer than two stops.' }
} catch {
    if (-not ($ValidateOnly -or $UiSelfTest -or $ReviewPlanSelfTest -or $PSBoundParameters.ContainsKey('StagedToken'))) {
        [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, 'V17.1 Destination Planner') | Out-Null
    }
    throw
}

function Assert-PlannerStorage {
    foreach ($path in (Join-Path $hostRepo 'artifacts'),(Join-Path $hostRepo 'artifacts\destination-jump'),$plannerRoot,$jumpPackage,(Join-Path $plannerRoot 'review-sessions')) {
        $item = Get-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
        if ($item -and ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw "Unexpected planner junction: $path" }
    }
}

function Initialize-PlannerPackage {
    Assert-PlannerStorage
    if ($NearEarthCandidate -and !(Test-Path -LiteralPath $jumpPackage)) {
        throw 'Build the near-Earth candidate first: node DeveloperTools/build-near-earth-candidate.mjs'
    }
    if (!(Test-Path -LiteralPath $jumpPackage)) {
        [void][IO.Directory]::CreateDirectory($plannerRoot)
        $pending = Join-Path $plannerRoot ('building-' + [Guid]::NewGuid().ToString('N'))
        $timingJson | & $node $builder $universeRepo $installed $pending | Out-Host
        if ($LASTEXITCODE) { throw 'V17.1 planner bundle build failed.' }
        [IO.Directory]::Move($pending, $jumpPackage)
    }
    if ((Get-FileHash -LiteralPath $jumpExecutable).Hash -cne $exeHash -or
        !(Test-Path -LiteralPath (Join-Path $jumpPackage 'dist/index.html') -PathType Leaf)) {
        throw 'The isolated V17.1 planner package failed verification.'
    }
}

function New-RecipeReviewPlan($target, $revision, [string]$direction, [int]$budget) {
    $authored = @($itinerary.review | Where-Object id -CEQ $target.id)
    if ($authored.Count -ne 1 -or $revision -cnotin $authored[0].revisions.key -or
        $direction -cnotin 'outbound','inbound' -or !$authored[0].$direction -or $budget -lt 1 -or $budget -gt $itinerary.maxObservation) {
        throw 'Select an executable revision, approach direction and valid observation budget.'
    }
    $recipe = $authored[0].revisions | Where-Object key -CEQ $revision
    Assert-PlannerStorage
    $hostFolder = if ($RecipeHostRoot) { (Resolve-Path -LiteralPath $RecipeHostRoot).Path } else { $jumpPackage }
    $runRoot = Join-Path $plannerRoot ('review-sessions\' + [Guid]::NewGuid().ToString('N'))
    $start = [Diagnostics.ProcessStartInfo]::new((Join-Path $hostFolder 'TheReachScreensaver.exe'))
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $hostFolder
    $start.Arguments = "--reach-dev-astronomy /w $($authored[0].token) $direction"
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $runRoot
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $runRoot 'extraction'
    $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = 'default'
    $start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] = '1'
    $start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] = $recipe.channel
    $start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] = $recipe.key
    $config = $timingJson | ConvertFrom-Json
    $config | Add-Member -NotePropertyName revision -NotePropertyValue "planner-$($target.id)-$budget" -Force
    foreach ($set in $config.ruleSets.PSObject.Properties.Value) {
        if (!$set.destinationOverrides) {
            $set | Add-Member -NotePropertyName destinationOverrides -NotePropertyValue ([pscustomobject]@{}) -Force
        }
        $override = $set.destinationOverrides.PSObject.Properties[$target.id]
        if (!$override) {
            $set.destinationOverrides | Add-Member -NotePropertyName $target.id -NotePropertyValue ([pscustomobject]@{})
        }
        $set.destinationOverrides.PSObject.Properties[$target.id].Value |
            Add-Member -NotePropertyName observationSeconds -NotePropertyValue @($budget, $budget) -Force
    }
    [pscustomobject]@{ Start = $start; Root = $runRoot; Config = ($config | ConvertTo-Json -Depth 60 -Compress); Recipe = $recipe }
}

if ($ReviewPlanSelfTest) {
    $candidates = @($itinerary.review.revisions | Where-Object status -CEQ 'candidate')
    if (!$candidates.Count) { throw 'The review itinerary discovered no candidate revisions.' }
    $roots = @()
    foreach ($candidate in $candidates) {
        $key = $candidate.key
        $target = $itinerary.review | Where-Object { $key -cin $_.revisions.key }
        foreach ($direction in 'outbound','inbound') {
            if (!$target.$direction) { continue }
            $plan = New-RecipeReviewPlan $target $key $direction $itinerary.maxObservation
            if ($plan.Start.Arguments -cne "--reach-dev-astronomy /w $($target.token) $direction" -or
                $plan.Start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] -cne 'default' -or
                $plan.Start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] -cne '1' -or
                $plan.Start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] -cne $key -or
                $plan.Start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] -cne $candidate.channel -or
                $plan.Start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] -cne $plan.Root -or
                $plan.Start.EnvironmentVariables.ContainsKey('WEBVIEW2_USER_DATA_FOLDER') -or
                $plan.Root -in $roots -or (Test-Path -LiteralPath $plan.Root)) {
                throw "Unexpected isolated launch plan for $key $direction."
            }
            $roots += $plan.Root
            $config = $plan.Config | ConvertFrom-Json
            if ($config.ruleSets.expedition.destinationOverrides.PSObject.Properties[$target.id].Value.observationSeconds[1] -ne $itinerary.maxObservation) {
                throw "Missing observation override for $key."
            }
        }
    }
    $target = $itinerary.review | Where-Object id -CEQ 'comet-67p'
    $null = New-RecipeReviewPlan $target 'comet-67p@1' 'outbound' 1
    $galaxy = $itinerary.review | Where-Object id -CEQ 'galaxy:g17'
    if ($galaxy) {
        $plan = New-RecipeReviewPlan $galaxy 'galaxy:g17@1' 'outbound' 360
        if ($plan.Start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] -cne 'galaxy:g17@1') {
            throw 'The planner lost the namespace of a recipe key.'
        }
    }
    foreach ($invalid in @(@('comet-67p@99','outbound',360), @('comet-67p@3','other',360), @('comet-67p@3','inbound',3601))) {
        $rejected = $false
        try { $null = New-RecipeReviewPlan $target $invalid[0] $invalid[1] $invalid[2] } catch { $rejected = $true }
        if (!$rejected) { throw 'Unexpectedly accepted an invalid recipe review plan.' }
    }
    $turn = $itinerary.review | Where-Object id -CEQ 'l-v14-herculesa'
    if ($turn) {
        if ($turn.outbound -cne 'l-hoag' -or $turn.inbound) { throw 'Invalid turnaround adjacency.' }
        $rejected = $false
        try { $null = New-RecipeReviewPlan $turn 'l-v14-herculesa@1' 'inbound' 360 } catch { $rejected = $true }
        if (!$rejected) { throw 'Accepted an impossible inbound arrival at Hercules A.' }
    }
    Write-Output "PASS $($roots.Count) candidate review plans, accepted revision, isolation, and rejection paths"
    return
}

if ($ValidateOnly) {
    Write-Output 'PASS all 62500 FROM/TO combinations against the Universe route resolver.'
    Write-Output "Loaded $($stops.Count) route destinations and $($devStops.Count) DEV-only destinations. Verified installed $jumpBuild and $($pins.Count) preferred revisions."
    return
}

[System.Windows.Forms.Application]::EnableVisualStyles()
$form = [System.Windows.Forms.Form]::new()
$form.Text = if ($NearEarthCandidate) { 'The Reach V17.1 - Destination Planner [NEAR-EARTH CANDIDATE]' } else { 'The Reach V17.1 - Destination Planner' }
$form.ClientSize = [System.Drawing.Size]::new(560, 606)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false

function Add-Label($text, $top) {
    $label = [System.Windows.Forms.Label]::new()
    $label.Text = $text
    $label.SetBounds(20, $top, 155, 25)
    $form.Controls.Add($label)
}
Add-Label 'FROM' 22
Add-Label 'TO' 72
Add-Label 'CRUISE DURATION (s)' 122
Add-Label 'ORDERED QUEUE' 164

function Get-DestinationDisplayName($stop) {
    if ($stop.token -match '^\d+$') { return $stop.name }
    return "$($stop.name) [DEV]"
}

$fromBox = [System.Windows.Forms.ComboBox]::new()
$toBox = [System.Windows.Forms.ComboBox]::new()
foreach ($box in @($fromBox, $toBox)) {
    $box.DropDownStyle = 'DropDownList'
    $box.DropDownWidth = 600
    $box.SetBounds(178, $(if ($box -eq $fromBox) { 18 } else { 68 }), 360, 29)
    foreach ($stop in $(if ($box -eq $fromBox) { $fromStops } else { $targets })) {
        [void]$box.Items.Add((Get-DestinationDisplayName $stop))
    }
    $form.Controls.Add($box)
}
$fromBox.SelectedIndex = [array]::IndexOf([string[]]$fromStops.id, 'earth')
$toBox.SelectedIndex = [array]::IndexOf([string[]]$targets.id, 'moon')

$duration = [System.Windows.Forms.NumericUpDown]::new()
$duration.Minimum = 2
$duration.Maximum = 120
$duration.Value = 8
$duration.SetBounds(178, 118, 90, 28)
$form.Controls.Add($duration)

$queue = [System.Collections.ArrayList]::new()
$queueBox = [System.Windows.Forms.ListBox]::new()
$queueBox.SetBounds(178, 162, 260, 172)
$form.Controls.Add($queueBox)

function Refresh-Queue {
    $selected = $queueBox.SelectedIndex
    $queueBox.Items.Clear()
    for ($i = 0; $i -lt $queue.Count; $i++) {
        [void]$queueBox.Items.Add(('{0}. {1}' -f ($i + 1), $queue[$i].Name))
    }
    if ($selected -ge 0 -and $selected -lt $queue.Count) { $queueBox.SelectedIndex = $selected }
}
function Add-QueueButton($text, $top, $action) {
    $button = [System.Windows.Forms.Button]::new()
    $button.Text = $text
    $button.SetBounds(448, $top, 90, 30)
    $button.Add_Click($action)
    $form.Controls.Add($button)
    return $button
}
$addQueueButton = Add-QueueButton 'Add' 162 {
    $stop = $targets[$toBox.SelectedIndex]
    [void]$queue.Add([pscustomobject]@{ Token = $stop.token; Id = $stop.id; Name = (Get-DestinationDisplayName $stop) })
    Refresh-Queue
}
$removeQueueButton = Add-QueueButton 'Remove' 196 {
    if ($queueBox.SelectedIndex -ge 0) { $queue.RemoveAt($queueBox.SelectedIndex); Refresh-Queue }
}
$upQueueButton = Add-QueueButton 'Up' 230 {
    $i = $queueBox.SelectedIndex
    if ($i -gt 0) { $item = $queue[$i]; $queue[$i] = $queue[$i - 1]; $queue[$i - 1] = $item; Refresh-Queue; $queueBox.SelectedIndex = $i - 1 }
}
$downQueueButton = Add-QueueButton 'Down' 264 {
    $i = $queueBox.SelectedIndex
    if ($i -ge 0 -and $i -lt $queue.Count - 1) { $item = $queue[$i]; $queue[$i] = $queue[$i + 1]; $queue[$i + 1] = $item; Refresh-Queue; $queueBox.SelectedIndex = $i + 1 }
}
$clearQueueButton = Add-QueueButton 'Clear' 298 {
    $queue.Clear(); Refresh-Queue
}

$launch = [System.Windows.Forms.Button]::new()
$launch.Text = 'Launch single'
$launch.SetBounds(178, 350, 140, 34)
$form.Controls.Add($launch)
$launchQueue = [System.Windows.Forms.Button]::new()
$launchQueue.Text = 'Start journey'
$launchQueue.SetBounds(330, 350, 140, 34)
$form.Controls.Add($launchQueue)

$status = [System.Windows.Forms.Label]::new()
$status.Text = "Isolated $jumpBuild jumps. First launch builds the planner bundle. Move the mouse or press a key to exit fullscreen."
$status.SetBounds(20, 541, 520, 60)
$form.Controls.Add($status)

Add-Label 'DEV RECIPE' 402
Add-Label 'APPROACH FROM' 440
Add-Label 'OBSERVATION (s)' 478
$recipeBox = [System.Windows.Forms.ComboBox]::new()
$approachBox = [System.Windows.Forms.ComboBox]::new()
foreach ($box in @($recipeBox, $approachBox)) {
    $box.DropDownStyle = 'DropDownList'
    $box.SetBounds(178, $(if ($box -eq $recipeBox) { 398 } else { 436 }), 360, 29)
    $form.Controls.Add($box)
}
$observation = [System.Windows.Forms.NumericUpDown]::new()
$observation.SetBounds(178, 474, 90, 28)
$observation.Minimum = 1
$observation.Maximum = [Math]::Max(360, [int]$itinerary.maxObservation)
$observation.Value = 360
$form.Controls.Add($observation)
$reviewLaunch = [System.Windows.Forms.Button]::new()
$reviewLaunch.Text = 'Preview recipe'
$reviewLaunch.SetBounds(280, 474, 150, 30)
$form.Controls.Add($reviewLaunch)

function Refresh-RecipeReview {
    $recipeBox.Items.Clear()
    $approachBox.Items.Clear()
    $target = $itinerary.review | Where-Object id -CEQ $targets[$toBox.SelectedIndex].id
    $reviewLaunch.Enabled = $recipeBox.Enabled = $approachBox.Enabled = $observation.Enabled = [bool]$target
    if (!$target) { return }
    foreach ($recipe in $target.revisions) {
        $label = if ($recipe.production) { 'V17.1 preferred' } else { $recipe.status }
        [void]$recipeBox.Items.Add("$($recipe.key) - $label ($($recipe.channel))")
    }
    foreach ($direction in 'outbound','inbound') {
        if (!$target.$direction) { continue }
        $source = $itinerary.stops | Where-Object id -CEQ $target.$direction
        [void]$approachBox.Items.Add("$($source.name) ($direction)")
    }
    $recipeBox.SelectedIndex = 0
    $approachBox.SelectedIndex = 0
}
$toBox.Add_SelectedIndexChanged({ Refresh-RecipeReview })
Refresh-RecipeReview
$reviewLaunch.Add_Click({
    try {
        $target = $itinerary.review | Where-Object id -CEQ $targets[$toBox.SelectedIndex].id
        $plan = New-RecipeReviewPlan $target $target.revisions[$recipeBox.SelectedIndex].key @('outbound','inbound')[$approachBox.SelectedIndex] $observation.Value
        if (!$RecipeHostRoot) { Initialize-PlannerPackage }
        if (!(Test-Path -LiteralPath $plan.Start.FileName -PathType Leaf) -or
            !(Test-Path -LiteralPath (Join-Path $plan.Start.WorkingDirectory 'dist/index.html') -PathType Leaf)) {
            throw 'Build the isolated recipe-host and timing bundle first.'
        }
        [void][IO.Directory]::CreateDirectory($plan.Root)
        [IO.File]::WriteAllText((Join-Path $plan.Root 'timing-profiles.json'), $plan.Config)
        $process = [Diagnostics.Process]::Start($plan.Start)
        if ($null -eq $process) { throw 'Windows did not start the isolated recipe host.' }
        $process.Dispose()
        $status.Text = "DEV $($plan.Recipe.key) ($($plan.Recipe.channel)). Budget $($observation.Value) s, including $($plan.Recipe.demonstrationSeconds) s demonstration."
    } catch { $status.Text = $_.Exception.Message }
})

$testExecutable = Join-Path $hostRepo 'artifacts\destination-jump\host\TheReachScreensaver.exe'
$v15Root = Join-Path $hostRepo 'artifacts\v15-consolidation'
$v15Executable = Join-Path $v15Root 'host\TheReachScreensaver.exe'

function New-StagedStartInfo($from, [string[]]$tokens, [int]$cruiseSeconds, [bool]$isQueue) {
    Assert-PlannerStorage
    if (!$from.fromSupported -or $from.token -cnotin $fromStops.token -or !$tokens.Count -or
        (!$isQueue -and $tokens.Count -ne 1) -or $cruiseSeconds -lt 2 -or $cruiseSeconds -gt 120) {
        throw 'Select a supported FROM, destination and cruise duration.'
    }
    $previous = $from.token
    foreach ($token in $tokens) {
        if ($token -cnotin $stops.token -or $token -ceq $previous) { throw 'Invalid or repeated destination token.' }
        $previous = $token
    }
    $start = [Diagnostics.ProcessStartInfo]::new($jumpExecutable)
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $jumpPackage
    $mode = if ($isQueue) { 'queue' } else { 'route' }
    $start.Arguments = '--reach-dev-{0} {1} {2} {3} /s' -f $mode, $from.token, ($tokens -join ','), $cruiseSeconds
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = Join-Path $plannerRoot ([Guid]::NewGuid().ToString('N'))
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] 'extraction'
    return $start
}

if ($PSBoundParameters.ContainsKey('StagedToken')) {
    if ($StagedToken -eq 0) { throw 'Choose a destination other than Earth for a jump from Earth.' }
    $start = New-StagedStartInfo ($stops | Where-Object token -CEQ '0') @([string]$StagedToken) 2 $false
    Initialize-PlannerPackage
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw "Windows did not start $jumpBuild." }
    try { [pscustomobject]@{ ProcessId = $process.Id; Root = $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] } }
    finally { $process.Dispose() }
    return
}

function New-V15StartInfo($from, [string[]]$tokens, [int]$cruiseSeconds) {
    if ($from.id -ne 'earth' -or $from.index -ne 0) { throw 'Select Earth as FROM for V15 isolated previews.' }
    if (!$tokens.Count -or @($tokens -notmatch '^v15:l-v15-[a-z0-9]+$').Count) {
        throw 'Use only V15 destinations in a V15 queue.'
    }
    if ($tokens.Count -gt 44) { throw 'The V15 review queue supports up to 44 stops.' }
    $dist = Join-Path $v15Root 'host\dist'
    if (!(Test-Path -LiteralPath $v15Executable -PathType Leaf) -or
        !(Test-Path -LiteralPath (Join-Path $dist 'index.html') -PathType Leaf)) {
        throw 'The isolated V15 review host and web bundle are required under artifacts\v15-consolidation\host.'
    }
    $start = [Diagnostics.ProcessStartInfo]::new($v15Executable)
    $start.UseShellExecute = $false
    $start.WorkingDirectory = Split-Path -Parent $v15Executable
    $start.Arguments = '--reach-dev-queue 0 {0},2 {1} /s' -f ($tokens -join ','), $cruiseSeconds
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_WEB_DIST'] = $dist
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $v15Root 'extraction'
    $start.EnvironmentVariables['WEBVIEW2_USER_DATA_FOLDER'] = Join-Path $v15Root ('profiles\OwnerReview-' + [Guid]::NewGuid().ToString('N'))
    return $start
}

function New-V17PreviewPlan($from, [string[]]$tokens, [int]$cruiseSeconds) {
    if ($from.id -ne 'earth' -or $from.index -ne 0) { throw 'Select Earth as FROM for V17 stage previews.' }
    if ($tokens.Count -ne 1 -or $tokens[0] -cnotmatch '^v17-stage[1-4]:[a-zA-Z0-9:-]+$') {
        throw 'Launch one V17 stage destination at a time.'
    }
    [pscustomobject]@{
        Arguments = "--reach-dev-queue 0 $($tokens[0]),2 $cruiseSeconds /s"
        Profile = Join-Path $hostRepo ('artifacts\destination-jump\profiles\' + [Guid]::NewGuid().ToString('N'))
    }
}

function Start-DestinationTest($isQueue) {
    if (@(Get-Process -Name TheReachScreensaver -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -in @($testExecutable, $v15Executable, $jumpExecutable) }).Count -gt 0) {
        $status.Text = 'Exit the current test before starting another destination.'
        return
    }
    $launch.Enabled = $false
    $launchQueue.Enabled = $false
    try {
        $from = $fromStops[$fromBox.SelectedIndex]
        if (-not $from.fromSupported) {
            throw "$($from.name) cannot be a FROM stop. Its photographic landmark has no initial body camera pose."
        }
        if ($isQueue) {
            if ($queue.Count -eq 0) { throw 'Add at least one destination to the queue.' }
            $previousId = $from.id
            for ($i = 0; $i -lt $queue.Count; $i++) {
                if ($queue[$i].Id -eq $previousId) {
                    throw "Queue destination $($i + 1) repeats the previous stop."
                }
                $previousId = $queue[$i].Id
            }
            $tokens = @($queue | ForEach-Object { $_.Token })
        } else {
            $to = $targets[$toBox.SelectedIndex]
            if ($to.id -eq $from.id) { throw 'FROM and TO must be different itinerary stops.' }
            $tokens = @($to.token)
        }

        if ($tokens -match '^v15:') {
            $start = New-V15StartInfo $from $tokens ([int]$duration.Value)
            $process = [Diagnostics.Process]::Start($start)
            if ($null -eq $process) { throw 'Windows did not start the isolated V15 host.' }
            try { $status.Text = "Launched isolated V15 test $($process.Id). Move the mouse or press a key to exit." }
            finally { $process.Dispose() }
            return
        }

        if (!($tokens -notmatch '^\d+$')) {
            $start = New-StagedStartInfo $from $tokens ([int]$duration.Value) $isQueue
            Initialize-PlannerPackage
            $process = [Diagnostics.Process]::Start($start)
            if ($null -eq $process) { throw "Windows did not start $jumpBuild." }
            try { $status.Text = "Launched $jumpBuild test $($process.Id). Move the mouse or press a key to exit." }
            finally { $process.Dispose() }
            return
        }
        if ($from.index -ge 185 -or @($tokens -match '^\d+$' | Where-Object { [int]$_ -ge 185 }).Count) {
            throw 'Tokens 185 and above require the V17.1 production route. Keep them out of earlier preview queues.'
        }

        $previewProfile = $null
        if ($tokens -match '^v17-') {
            $plan = New-V17PreviewPlan $from $tokens ([int]$duration.Value)
            $routeArgs = $plan.Arguments
            $previewProfile = $plan.Profile
        } elseif ($isQueue) {
            if (($tokens -match '^v(9|10|11)-stage').Count -gt 0 -and $previousId -ne $from.id) {
                $tokens += [string]$from.index
            }
            $routeArgs = '--reach-dev-queue {0} {1} {2} /s' -f [int]$from.index,
                ($tokens -join ','), [int]$duration.Value
        } else {
            if ($to.token -notmatch '^\d+$') {
                $routeArgs = '--reach-dev-queue {0} {1},{0} {2} /s' -f [int]$from.index,
                    $to.token, [int]$duration.Value
            } else {
                $routeArgs = '--reach-dev-route {0} {1} {2} /s' -f [int]$from.index,
                    [int]$to.index, [int]$duration.Value
            }
        }

        $devDist = Join-Path $hostRepo 'artifacts\destination-jump\web'
        $devHost = Join-Path $hostRepo 'artifacts\destination-jump\host'
        $status.Text = 'Building isolated developer web bundle...'
        [System.Windows.Forms.Application]::DoEvents()
        $previousDevFlag = [Environment]::GetEnvironmentVariable('VITE_REACH_DEV_TEST', 'Process')
        $previousErrorPreference = $ErrorActionPreference
        Push-Location $universeRepo
        try {
            $env:VITE_REACH_DEV_TEST = '1'
            $ErrorActionPreference = 'Continue'
            $webOutput = (& npm.cmd run build -- --outDir $devDist 2>&1 | Out-String)
            if ($LASTEXITCODE -ne 0) { throw "Universe build failed: $webOutput" }
        } finally {
            $ErrorActionPreference = $previousErrorPreference
            [Environment]::SetEnvironmentVariable('VITE_REACH_DEV_TEST', $previousDevFlag, 'Process')
            Pop-Location
        }
        if (-not (Test-Path -LiteralPath (Join-Path $devDist 'index.html'))) {
            throw 'The developer web bundle was not created.'
        }

        $status.Text = 'Building local debug screensaver...'
        [System.Windows.Forms.Application]::DoEvents()
        Push-Location $hostRepo
        try {
            $ErrorActionPreference = 'Continue'
            $hostOutput = (& dotnet build .\TheReachScreensaver.csproj -c Debug --no-restore -o $devHost -v:q 2>&1 | Out-String)
            if ($LASTEXITCODE -ne 0) { throw "Screensaver build failed: $hostOutput" }
        } finally {
            $ErrorActionPreference = $previousErrorPreference
            Pop-Location
        }
        $debugDir = $devHost
        $exe = Join-Path $debugDir 'TheReachScreensaver.exe'
        if (-not (Test-Path -LiteralPath $exe)) { throw "Debug screensaver executable is missing: $exe" }

        $start = [Diagnostics.ProcessStartInfo]::new($exe)
        $start.UseShellExecute = $false
        $start.WorkingDirectory = $debugDir
        $start.Arguments = $routeArgs
        $start.EnvironmentVariables['REACH_WEB_DIST'] = $devDist
        if ($previewProfile) { $start.EnvironmentVariables['WEBVIEW2_USER_DATA_FOLDER'] = $previewProfile }
        $process = [Diagnostics.Process]::Start($start)
        if ($null -eq $process) { throw 'Windows did not start the debug screensaver.' }
        $status.Text = "Launched test process $($process.Id). Move the mouse or press a key to exit."
    } catch {
        $status.Text = 'Launch failed.'
        [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, 'V17.1 Destination Planner') | Out-Null
    } finally { $launch.Enabled = $true; $launchQueue.Enabled = $true }
}
$launch.Add_Click({ Start-DestinationTest $false })
$launchQueue.Add_Click({ Start-DestinationTest $true })

if ($UiSelfTest) {
    $form.ShowInTaskbar = $false
    $form.Opacity = 0
    $form.Show()
    try {
        if ($fromStops[$fromBox.SelectedIndex].id -cne 'earth' -or $targets[$toBox.SelectedIndex].id -cne 'moon') {
            throw 'Earth and Moon defaults were lost while sorting.'
        }
        $reviewTarget = $itinerary.review | Where-Object id -CEQ 'comet-67p'
        if ($reviewTarget) {
            $moonIndex = $toBox.SelectedIndex
            $toBox.SelectedIndex = [array]::IndexOf([string[]]$targets.id, $reviewTarget.id)
            if (!$reviewLaunch.Enabled -or $recipeBox.Items.Count -ne $reviewTarget.revisions.Count -or
                $recipeBox.Items[0] -cnotmatch '^comet-67p@3 ' -or
                $approachBox.Items.Count -ne 2 -or $approachBox.Items[1] -cnotmatch '\(inbound\)$') {
                throw 'Selecting a review destination failed to populate its revisions or approaches.'
            }
            $toBox.SelectedIndex = $moonIndex
        }
        if (@($targets.id | Sort-Object -Unique).Count -ne $targets.Count) { throw 'Duplicate TO destinations.' }
        $expectedFrom = @($stops | Where-Object fromSupported | Sort-Object name, id)
        if ($fromBox.Items.Count -ne $expectedFrom.Count -or
            ($fromBox.Items -join '|') -cne ($expectedFrom.name -join '|')) {
            throw 'FROM contains an unsupported, missing or out-of-order destination.'
        }
        Write-Output "PASS $($fromStops.Count) alphabetical supported FROM entries, $($targets.Count) TO entries, Earth and Moon defaults"
        $expectedTo = @($stops.name) + @($devStops | Sort-Object name, id | ForEach-Object { "$($_.name) [DEV]" })
        if (($toBox.Items -join '|') -cne ($expectedTo -join '|') -or
            ($fromBox.Items -join '|') -cne (($fromStops | Sort-Object name, id).name -join '|')) {
            throw 'Destination labels or alphabetical ordering do not match the route and DEV groups.'
        }
        if (@($stops | Where-Object { $_.id -in 'cenastar','galaxy:g17' }).Count -eq 2 -and
            (($toBox.Items -ceq 'Centaurus A').Count -ne 1 -or ($toBox.Items -ceq 'Centaurus A*').Count -ne 1)) {
            throw 'Centaurus A and its black hole must appear once each.'
        }
        $toBox.SelectedIndex = [array]::FindIndex([object[]]$stops, [Predicate[object]]{ param($stop) $stop.token -ceq '5' })
        $addQueueButton.PerformClick()
        $toBox.SelectedIndex = [array]::FindIndex([object[]]$stops, [Predicate[object]]{ param($stop) $stop.token -ceq '4' })
        $addQueueButton.PerformClick()
        if ($queue.Count -ne 2 -or $queueBox.Items.Count -ne 2) { throw 'Add did not update the queue.' }
        $queueBox.SelectedIndex = 1
        $upQueueButton.PerformClick()
        if ($queue[0].Token -ne '4') { throw 'Up did not reorder the queue.' }
        $downQueueButton.PerformClick()
        if ($queue[1].Token -ne '4') { throw 'Down did not reorder the queue.' }
        $removeQueueButton.PerformClick()
        if ($queue.Count -ne 1) { throw 'Remove did not update the queue.' }
        $clearQueueButton.PerformClick()
        $roots = @()
        foreach ($index in 0..249) {
            $source = if ($index -eq 0) { '2' } else { '0' }
            $plan = New-StagedStartInfo $ordered[[int]$source] @([string]$index) 2 $false
            $root = $plan.EnvironmentVariables['REACH_STAGED_JUMP_ROOT']
            if ($plan.FileName -cne $jumpExecutable -or $plan.WorkingDirectory -cne $jumpPackage -or
                $plan.Arguments -cne "--reach-dev-route $source $index 2 /s" -or
                (Split-Path -Parent $root) -cne $plannerRoot -or $root -in $roots -or (Test-Path -LiteralPath $root) -or
                @($plan.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|WEBVIEW2_|VITE_REACH_)' -and $_ -ne 'REACH_STAGED_JUMP_ROOT' }).Count) {
                throw "Incorrect $jumpBuild launch for token $index."
            }
            $roots += $root
        }
        $plan = New-StagedStartInfo $ordered[2] @('230','249','0') 120 $true
        if ($plan.Arguments -cne '--reach-dev-queue 2 230,249,0 120 /s') { throw 'Incorrect V17.1 queue.' }
        foreach ($bad in @(@('0'), @('2','2'), @('250'), @('v17-stage1:l-test'))) {
            $rejected = $false
            try { $null = New-StagedStartInfo $ordered[0] $bad 8 $true } catch { $rejected = $true }
            if (!$rejected) { throw "Unexpectedly accepted queue $bad." }
        }
        Write-Output "PASS $jumpBuild isolated launch plans for tokens 0-249 and queue"
        if ($queue.Count -ne 0 -or $queueBox.Items.Count -ne 0) { throw 'Clear did not empty the queue.' }
        foreach ($target in $stops) {
            $toBox.SelectedIndex = [array]::IndexOf($stops, $target)
            $review = $itinerary.review | Where-Object id -CEQ $target.id
            if ($review -and ($recipeBox.SelectedIndex -ne 0 -or !$recipeBox.SelectedItem.StartsWith($review.revisions[0].key + ' - V17.1 preferred'))) {
                throw "Missing preferred V17.1 recipe for $($target.id)."
            }
            $addQueueButton.PerformClick()
            if ($queue[$queue.Count - 1].Id -ne $target.id -or $queue[$queue.Count - 1].Token -ne $target.token) {
                throw 'Production selection identity mismatch.'
            }
        }
        $clearQueueButton.PerformClick()
        foreach ($target in $targets | Where-Object { $_.token -notmatch '^\d+$' }) {
            $toBox.SelectedIndex = [array]::IndexOf($targets, $target)
            $addQueueButton.PerformClick()
            if ($queue[$queue.Count - 1].Token -ne $target.token) { throw 'Development selection identity mismatch.' }
        }
        $clearQueueButton.PerformClick()
        $v15Targets = @($itinerary.development | Where-Object { $_.token -match '^v15:' })
        if ($v15Targets.Count) {
            $earth = $stops | Where-Object { $_.id -eq 'earth' }
            $token = $v15Targets[0].token
            $single = New-V15StartInfo $earth @($token) 22
            if ($single.FileName -ne $v15Executable -or $single.Arguments -ne "--reach-dev-queue 0 $token,2 22 /s") {
                throw 'V15 single launch plan mismatch.'
            }
            $tokens = @($v15Targets | ForEach-Object { $_.token })
            $combined = New-V15StartInfo $earth $tokens 12
            if ($combined.Arguments -ne "--reach-dev-queue 0 $($tokens -join ','),2 12 /s") {
                throw 'V15 ordered launch plan mismatch.'
            }
            $profileRoot = Join-Path $v15Root 'profiles'
            foreach ($plan in @($single, $combined)) {
                $profile = $plan.EnvironmentVariables['WEBVIEW2_USER_DATA_FOLDER']
                if ((Split-Path -Parent $profile) -ne $profileRoot -or
                    $plan.EnvironmentVariables['REACH_WEB_DIST'] -ne (Join-Path $v15Root 'host\dist')) {
                    throw 'V15 profile or bundle escaped the isolated candidate.'
                }
            }
            if ($single.EnvironmentVariables['WEBVIEW2_USER_DATA_FOLDER'] -eq $combined.EnvironmentVariables['WEBVIEW2_USER_DATA_FOLDER']) {
                throw 'V15 launch plans reused a WebView2 profile.'
            }
            $rejection = $null
            try { $null = New-V15StartInfo $earth @($token, '1') 22 }
            catch { $rejection = $_.Exception.Message }
            if ($rejection -ne 'Use only V15 destinations in a V15 queue.') {
                throw 'The launcher accepted a mixed V15 and legacy queue.'
            }
            Write-Output "PASS V15 single and ordered launch plans for $($v15Targets.Count) isolated targets"
        }
        $earth = $stops | Where-Object { $_.id -eq 'earth' }
        $first = New-V17PreviewPlan $earth @('v17-stage1:l-v17-self-test') 8
        $second = New-V17PreviewPlan $earth @('v17-stage4:l-v17-self-test') 8
        if ($first.Arguments -cne '--reach-dev-queue 0 v17-stage1:l-v17-self-test,2 8 /s' -or
            $first.Profile -eq $second.Profile -or
            (Split-Path -Parent $first.Profile) -cne (Join-Path $hostRepo 'artifacts\destination-jump\profiles')) {
            throw 'V17 preview launch plan mismatch.'
        }
        foreach ($invalid in @(@('v17-stage5:l-v17-self-test'), @('v17-stage1:l-a', 'v17-stage1:l-b'), @('v17-stage1:l-a', '5'))) {
            $rejected = $false
            try { $null = New-V17PreviewPlan $earth $invalid 8 } catch { $rejected = $true }
            if (!$rejected) { throw "The launcher accepted an invalid V17 preview: $invalid" }
        }
        Write-Output 'PASS V17 stage preview launch plans'
        Write-Output 'PASS production and development selections and destination queue UI Add, Remove, Up, Down, Clear'
    } finally { $form.Close() }
    return
}

[System.Windows.Forms.Application]::Run($form)
