param(
    [switch]$ValidateOnly,
    [switch]$UiSelfTest,
    [switch]$ReviewPlanSelfTest,
    [switch]$Diagnose,
    [string]$UniverseRepo,
    # Checks this unpacked V18 package in place of the installed one. Self-tests only; the installed planner host is not touched.
    [string]$PackageRoot,
    [string]$RecipeHostRoot,
    [switch]$NearEarthCandidate,
    [switch]$V18Integration,
    # The default since V18. The switch is still accepted.
    [switch]$V18ProductionSuccessor,
    # Legacy planner. It needs the installed V17.1 Local RC3 package and Universe at e198b63.
    [switch]$V171,
    [string]$CaptureSortModes,
    [ValidateRange(0, 258)][int]$StagedToken,
    # V18 planner only. Tests use the imagery mode saved in The Reach's settings unless another mode is named here.
    [ValidateSet('inherit', 'basic', 'procedural', 'enhanced')][string]$ImageryMode = 'inherit',
    [string]$AstronomicalPilotHost,
    [string]$AstronomicalPilotRoot,
    [switch]$Inbound,
    [switch]$Fullscreen,
    [ValidatePattern('^[A-Za-z0-9._:-]{1,96}$')][string]$TimingProfile,
    [ValidateSet('screensaver', 'game')][string]$TimingMode = 'screensaver',
    [switch]$TimingArrival,
    [switch]$ResetTimingJourney,
    [ValidateSet('wd1856', 'trappist1', 'kepler16')][string]$V18Batch1,
    [ValidateSet('hyperion', 'didymos', 'chariklo')][string]$V18Batch2,
    [ValidateSet('atlas3i')][string]$V18Batch3,
    [ValidateSet('grains')][string]$Treatment,
    [ValidateRange(1, 2)][int]$RecipeRevision = 1,
    [ValidateRange(5, 3600)][int]$ObservationSeconds = 480,
    # REACH-V18-BATCH11: Earth to J0313-1806, then back out to the cosmic web, the CMB and the particle horizon. With -V18Integration.
    # -JourneySeconds is the flight to J0313-1806, -FinaleSeconds the pull-back that follows its demonstration.
    [switch]$CmbJourney,
    [ValidateRange(20, 120)][int]$JourneySeconds = 45,
    [ValidateRange(60, 600)][int]$FinaleSeconds = 100,
    # REACH-V18-FINALE-02: the R3 candidate, one continuous zoom from Earth to the particle horizon and back. With -V18Integration.
    # Review timing: -OutwardSeconds, -ObservationSeconds (20 by default here) and -ReturnSeconds are independent. It starts the
    # prebuilt, checksummed host and never builds anything.
    [switch]$ScaleJourney,
    [ValidateRange(20, 1800)][int]$OutwardSeconds = 120,
    [ValidateRange(20, 1800)][int]$ReturnSeconds = 120,
    [ValidateRange(1, 20)][int]$PlaybackSpeed = 1,
    [ValidateRange(0, 7200)][int]$StartSecond = 0,
    [ValidateSet('control', 'candidate', 'transition', 'traverse-a', 'traverse-b', 'traverse-c')][string]$SaturnRings,
    # Stage 03D-R1: a review build under artifacts\v18-saturn-rings other than the default host (S1) or host-s2 (S2).
    [ValidatePattern('^host[a-z0-9-]*$')][string]$SaturnRingsHost,
    [ValidateSet('control', 'candidate', 'inspect')][string]$StellarPhotosphere,
    [ValidateSet('barnard', 'sol', 'epsilon-eridani', 'sirius')][string]$Star
)

$ErrorActionPreference = 'Stop'
$scaleHost = Join-Path (Split-Path -Parent $PSScriptRoot) 'artifacts\v18-integration\planner-host-cmb-r3-candidate-261218'
function New-ScaleJourneyStartInfo([int]$outward, [int]$observe, [int]$return, [int]$speed, [int]$from, [bool]$full) {
    # Checks every file of the prebuilt R3 host, then plans a launch with a new root that holds the only browser profile.
    if ($outward -lt 20 -or $outward -gt 1800 -or $return -lt 20 -or $return -gt 1800 -or $observe -lt 5 -or $observe -gt 3600 -or
        $speed -lt 1 -or $speed -gt 20 -or $from -lt 0 -or $from -ge $outward + $observe + $return) { throw 'The scale journey time is out of range.' }
    foreach ($path in (Split-Path -Parent (Split-Path -Parent $scaleHost)), (Split-Path -Parent $scaleHost), $scaleHost) {
        if (!(Test-Path -LiteralPath $path -PathType Container)) { throw "The R3 candidate is missing: $scaleHost" }
        if ((Get-Item -LiteralPath $path -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Unexpected junction: $path" }
    }
    $scaleManifest = [IO.File]::ReadAllText((Join-Path $scaleHost 'FINALE-R3-MANIFEST.json')) | ConvertFrom-Json
    if ($scaleManifest.buildId -cne 'reach-v18-finale-02-r3') { throw "Unexpected R3 build id: $($scaleManifest.buildId)." }
    foreach ($file in $scaleManifest.files.PSObject.Properties) {
        if ((Get-FileHash -LiteralPath (Join-Path $scaleHost $file.Name) -Algorithm SHA256).Hash -ne $file.Value) { throw "The R3 candidate has changed: $($file.Name)" }
    }
    $start = [Diagnostics.ProcessStartInfo]::new((Join-Path $scaleHost 'TheReachScreensaver.exe'))
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $scaleHost
    $start.Arguments = "--reach-dev-astronomy $(if ($full) { '/s' } else { '/w' })"
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $root = Join-Path (Split-Path -Parent $scaleHost) ([Guid]::NewGuid().ToString('N'))
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $root
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $root 'extraction'
    $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = "cosmic-$outward-$observe-$return-x$speed-s$from"
    return $start
}
$scaleOnly = 'OutwardSeconds','ReturnSeconds','PlaybackSpeed','StartSecond'
if ($ScaleJourney) {
    $allowed = @('V18Integration','ScaleJourney','ObservationSeconds','Fullscreen','ValidateOnly') + $scaleOnly
    if (!$V18Integration) { throw '-ScaleJourney requires -V18Integration.' }
    if (@($PSBoundParameters.Keys | Where-Object { $_ -cnotin $allowed }).Count) { throw "With -ScaleJourney use only: $($allowed -join ', ')." }
    if (!$PSBoundParameters.ContainsKey('ObservationSeconds')) { $ObservationSeconds = 20 }
    $start = New-ScaleJourneyStartInfo $OutwardSeconds $ObservationSeconds $ReturnSeconds $PlaybackSpeed $StartSecond $Fullscreen
    if ($ValidateOnly) {
        $settings = [ordered]@{}
        foreach ($key in @($start.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|DOTNET_BUNDLE|WEBVIEW2_)' } | Sort-Object)) {
            $settings[$key] = $start.EnvironmentVariables[$key]
        }
        return [pscustomobject]@{ FileName = $start.FileName; Arguments = $start.Arguments; Environment = $settings }
    }
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw 'Windows did not start the scale journey.' }
    try { return [pscustomobject]@{ ProcessId = $process.Id; Root = $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] } } finally { $process.Dispose() }
}
if (@($PSBoundParameters.Keys | Where-Object { $_ -cin $scaleOnly }).Count) { throw "$(($scaleOnly | ForEach-Object { "-$_" }) -join ', ') require -ScaleJourney." }
if ($CmbJourney) {
    $allowed = 'V18Integration','CmbJourney','JourneySeconds','FinaleSeconds','Fullscreen','ValidateOnly'
    if (!$V18Integration) { throw '-CmbJourney requires -V18Integration.' }
    if (@($PSBoundParameters.Keys | Where-Object { $_ -cnotin $allowed }).Count) { throw "With -CmbJourney use only: $($allowed -join ', ')." }
} elseif ($PSBoundParameters.ContainsKey('JourneySeconds') -or $PSBoundParameters.ContainsKey('FinaleSeconds')) { throw '-JourneySeconds and -FinaleSeconds require -CmbJourney.' }
elseif ($ObservationSeconds -lt 240) { throw '-ObservationSeconds accepts 240 to 3600 here.' }
if ($V18Integration -and $V18ProductionSuccessor) {
    throw 'Use either -V18Integration or -V18ProductionSuccessor, not both.'
}
if ($V171 -and ($V18Integration -or $V18ProductionSuccessor)) { throw 'Use -V171 without a V18 switch.' }
if (($V18Integration -or $V18ProductionSuccessor) -and ($NearEarthCandidate -or $PSBoundParameters.ContainsKey('RecipeHostRoot'))) {
    throw 'Use -V18Integration or -V18ProductionSuccessor alone for unified planners.'
}
if ($V18Integration -and ($V18Batch1 -or $V18Batch2 -or $V18Batch3 -or $SaturnRings -or $StellarPhotosphere)) {
    throw 'Keep isolated batch, Saturn and stellar review switches separate from -V18Integration.'
}
if ($V18ProductionSuccessor -and ($V18Batch1 -or $V18Batch2 -or $V18Batch3 -or $SaturnRings -or $StellarPhotosphere -or $CmbJourney)) {
    throw 'Use -V18ProductionSuccessor alone for the production successor planner.'
}
if ($Star -and !$StellarPhotosphere) { throw '-Star requires -StellarPhotosphere.' }
if ($StellarPhotosphere) {
    # REACH-V18-STELLAR-PHOTOSPHERE-S1: isolated windowed review of Barnard's Star, built by v18-stellar-photosphere/build.mjs.
    # REACH-V18-STELLAR-PHOTOSPHERE-S2: with -Star, the S2 build (host-s2) for barnard, sol, epsilon-eridani or sirius.
    # Revisions: barnard 1 (S1 exactly) and 2 (published parameters, candidate corona); sol 1 (existing 40-radius Sun stop)
    # and 2 (proposed 7.2-radius composition); epsilon-eridani 1; sirius 1. -Inbound observes from the inbound side.
    # control = production photosphere, candidate = S1 photosphere; both approach from 60 stellar radii to the Reach observation
    # distance, then hold the observation pose for -ObservationSeconds and loop. inspect = candidate diagnostic poses (close
    # inspection and grazing limb). Every launch gets a new browser profile under the build's sessions folder. No journey,
    # itinerary, setting or installed file is used.
    $allowed = 'StellarPhotosphere','ObservationSeconds','RecipeRevision','ValidateOnly'
    if ($Star) { $allowed += 'Star','Inbound' }
    if (@($PSBoundParameters.Keys | Where-Object { $_ -cnotin $allowed }).Count) { throw "With -StellarPhotosphere use only: $($allowed -join ', ')." }
    $s2Revisions = @{ 'barnard' = 1, 2; 'sol' = 1, 2; 'epsilon-eridani' = @(1); 'sirius' = @(1) }
    if (!$Star -and $RecipeRevision -ne 1) { throw 'S1 has revision 1 only. Use -Star for S2 revisions.' }
    if ($Star -and $RecipeRevision -notin $s2Revisions[$Star]) { throw "$Star has revisions $($s2Revisions[$Star] -join ', ')." }
    if ($Star -and !$PSBoundParameters.ContainsKey('RecipeRevision') -and $Star -eq 'barnard') { $RecipeRevision = 2 }
    $photoRoot = Join-Path (Split-Path -Parent $PSScriptRoot) 'artifacts\v18-stellar-photosphere'
    $photoHost = Join-Path $photoRoot $(if ($Star) { 'host-s2' } else { 'host' })
    $photoExecutable = Join-Path $photoHost 'TheReachScreensaver.exe'
    $photoTiming = Join-Path $photoHost 'timing-defaults.json'
    foreach ($needed in $photoExecutable, $photoTiming, (Join-Path $photoHost 'dist\index.html')) {
        if (!(Test-Path -LiteralPath $needed -PathType Leaf)) {
            throw $(if ($Star) { 'Build the candidate first: node DeveloperTools/v18-stellar-photosphere/build.mjs host-s2 stellar-photosphere-s2' } else { 'Build the candidate first: node DeveloperTools/v18-stellar-photosphere/build.mjs' })
        }
    }
    $runRoot = Join-Path $photoRoot ('sessions\' + [Guid]::NewGuid().ToString('N'))
    $start = [Diagnostics.ProcessStartInfo]::new($photoExecutable)
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $photoHost
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $runRoot
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $runRoot 'extraction'
    $start.Arguments = "--reach-dev-astronomy /w 1 $(if ($Inbound) { 'inbound' } else { 'outbound' })"
    $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = 'default'
    $start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] = '1'
    $start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] = 'accepted'
    $review = if ($Star) { "stellar-photosphere-s2-$Star-$StellarPhotosphere@$RecipeRevision" } else { "stellar-photosphere-$StellarPhotosphere@$RecipeRevision" }
    $start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] = $review
    $destination = if ($Star) { @{ 'barnard' = 'star:c80155'; 'sol' = 'sun'; 'epsilon-eridani' = 'star:c15247'; 'sirius' = 'star:c29786' }[$Star] } else { 'star:c80155' }
    $config = [IO.File]::ReadAllText($photoTiming) | ConvertFrom-Json
    $config.revision = if ($Star) { "v18-stellar-photosphere-s2-$Star-$StellarPhotosphere-r$RecipeRevision-$ObservationSeconds" } else { "v18-stellar-photosphere-s1-$StellarPhotosphere-r$RecipeRevision-$ObservationSeconds" }
    foreach ($set in $config.ruleSets.PSObject.Properties.Value) {
        if (!$set.destinationOverrides) {
            $set | Add-Member -NotePropertyName destinationOverrides -NotePropertyValue ([pscustomobject]@{}) -Force
        }
        $set.destinationOverrides | Add-Member -NotePropertyName $destination -Force -NotePropertyValue (
            [pscustomobject]@{ observationSeconds = @($ObservationSeconds, $ObservationSeconds) })
    }
    $config = $config | ConvertTo-Json -Depth 60 -Compress
    if ($ValidateOnly) {
        $settings = [ordered]@{}
        foreach ($key in @($start.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|DOTNET_BUNDLE|WEBVIEW2_)' } | Sort-Object)) {
            $settings[$key] = $start.EnvironmentVariables[$key]
        }
        return [pscustomobject]@{ FileName = $start.FileName; Arguments = $start.Arguments; Environment = $settings; Timing = $config }
    }
    [void][IO.Directory]::CreateDirectory($runRoot)
    [IO.File]::WriteAllText((Join-Path $runRoot 'timing-profiles.json'), $config)
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw 'Windows did not start the stellar photosphere candidate.' }
    try { return [pscustomobject]@{ ProcessId = $process.Id; Root = $runRoot } } finally { $process.Dispose() }
}
if ($SaturnRings) {
    # REACH-V18-SATURN-RINGS-S1: isolated windowed review of Saturn's rings, built by v18-saturn-rings/build.mjs.
    # control = production rings (fixture tour), candidate = S1 rings (same tour), transition = continuous L0-L1 approach and retreat.
    # REACH-V18-SATURN-RINGS-S2: traverse-a|b|c = the ring-plane traversal corridor in treatment A, B or C (build host-s2).
    # Every launch gets a new browser profile under the build's sessions folder. No journey, itinerary or installed file is used.
    $allowed = 'SaturnRings','SaturnRingsHost','ObservationSeconds','ValidateOnly'
    if (@($PSBoundParameters.Keys | Where-Object { $_ -cnotin $allowed }).Count) { throw "With -SaturnRings use only: $($allowed -join ', ')." }
    $ringsRoot = Join-Path (Split-Path -Parent $PSScriptRoot) 'artifacts\v18-saturn-rings'
    $s2 = $SaturnRings -like 'traverse-*'
    $ringsHost = Join-Path $ringsRoot ($(if ($SaturnRingsHost) { $SaturnRingsHost } elseif ($s2) { 'host-s2' } else { 'host' }))
    $ringsExecutable = Join-Path $ringsHost 'TheReachScreensaver.exe'
    $ringsTiming = Join-Path $ringsHost 'timing-defaults.json'
    foreach ($needed in $ringsExecutable, $ringsTiming, (Join-Path $ringsHost 'dist\index.html')) {
        if (!(Test-Path -LiteralPath $needed -PathType Leaf)) {
            throw $(if ($s2) { 'Build the candidate first: node DeveloperTools/v18-saturn-rings/build.mjs host-s2 saturn-traverse' } else { 'Build the candidate first: node DeveloperTools/v18-saturn-rings/build.mjs' })
        }
    }
    $runRoot = Join-Path $ringsRoot ('sessions\' + [Guid]::NewGuid().ToString('N'))
    $start = [Diagnostics.ProcessStartInfo]::new($ringsExecutable)
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $ringsHost
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $runRoot
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $runRoot 'extraction'
    $start.Arguments = '--reach-dev-astronomy /w 1 outbound'
    $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = 'default'
    $start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] = '1'
    $start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] = 'accepted'
    $start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] = "saturn-rings-$SaturnRings@1"
    $config = [IO.File]::ReadAllText($ringsTiming) | ConvertFrom-Json
    $config.revision = "v18-saturn-rings-$(if ($s2) { 's2' } else { 's1' })-$SaturnRings-$ObservationSeconds"
    foreach ($set in $config.ruleSets.PSObject.Properties.Value) {
        if (!$set.destinationOverrides) {
            $set | Add-Member -NotePropertyName destinationOverrides -NotePropertyValue ([pscustomobject]@{}) -Force
        }
        $set.destinationOverrides | Add-Member -NotePropertyName saturn -Force -NotePropertyValue (
            [pscustomobject]@{ observationSeconds = @($ObservationSeconds, $ObservationSeconds) })
    }
    $config = $config | ConvertTo-Json -Depth 60 -Compress
    if ($ValidateOnly) {
        $settings = [ordered]@{}
        foreach ($key in @($start.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|DOTNET_BUNDLE|WEBVIEW2_)' } | Sort-Object)) {
            $settings[$key] = $start.EnvironmentVariables[$key]
        }
        return [pscustomobject]@{ FileName = $start.FileName; Arguments = $start.Arguments; Environment = $settings; Timing = $config }
    }
    [void][IO.Directory]::CreateDirectory($runRoot)
    [IO.File]::WriteAllText((Join-Path $runRoot 'timing-profiles.json'), $config)
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw 'Windows did not start the Saturn rings candidate.' }
    try { return [pscustomobject]@{ ProcessId = $process.Id; Root = $runRoot } } finally { $process.Dispose() }
}
if ($V18Batch1 -or $V18Batch2 -or $V18Batch3) {
    # Isolated V18 candidate, built by v18-batch01, v18-batch02 or v18-batch03/build.mjs. Every launch gets a new journey and browser profile.
    $batch = if ($V18Batch1) { 1 } elseif ($V18Batch2) { 2 } else { 3 }
    $batchName = "$V18Batch1$V18Batch2$V18Batch3"
    if (@($V18Batch1, $V18Batch2, $V18Batch3 | Where-Object { $_ }).Count -gt 1) { throw 'Choose one destination.' }
    # Batch 3 has one comet treatment, the accepted 'grains'. -Treatment grains is still accepted, as in the reviewed command.
    if ($batch -ne 3 -and $Treatment) { throw '-Treatment belongs to -V18Batch3.' }
    $allowed = "V18Batch$batch",'Treatment','RecipeRevision','ObservationSeconds','Inbound','Fullscreen','ValidateOnly'
    if ($RecipeRevision -ne 1) { throw 'V18 batch reviews have revision 1 only.' }
    if (@($PSBoundParameters.Keys | Where-Object { $_ -cnotin $allowed }).Count) { throw "With -V18Batch$batch use only: $($allowed -join ', ')." }
    if ($Fullscreen -and ($Inbound -or $PSBoundParameters.ContainsKey('ObservationSeconds'))) {
        throw 'A fullscreen jump always arrives outbound and uses the normal observation time.'
    }
    $batchRoot = Join-Path (Split-Path -Parent $PSScriptRoot) "artifacts\v18-batch0$batch"
    $batchHost = Join-Path $batchRoot 'host'
    $batchExecutable = Join-Path $batchHost 'TheReachScreensaver.exe'
    $batchTiming = Join-Path $batchHost 'timing-defaults.json'
    foreach ($needed in $batchExecutable, $batchTiming, (Join-Path $batchHost 'dist\index.html')) {
        if (!(Test-Path -LiteralPath $needed -PathType Leaf)) { throw "Build the candidate first: node DeveloperTools/v18-batch0$batch/build.mjs" }
    }
    $batchId = if ($batch -eq 1) { "l-v18-$batchName" } else { $batchName }
    $runRoot = Join-Path $batchRoot ('sessions\' + [Guid]::NewGuid().ToString('N'))
    $start = [Diagnostics.ProcessStartInfo]::new($batchExecutable)
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $batchHost
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $runRoot
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $runRoot 'extraction'
    $config = $null
    if ($Fullscreen) {
        $start.Arguments = "--reach-dev-route 1 $(@{ wd1856 = 250; trappist1 = 251; kepler16 = 252; didymos = 253; hyperion = 254; chariklo = 255; atlas3i = 256 }[$batchName]) 12 /s"
    } else {
        # The host accepts tokens up to 249, so the recipe key names the destination and the token is unused.
        $start.Arguments = "--reach-dev-astronomy /w 1 $(if ($Inbound) { 'inbound' } else { 'outbound' })"
        $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = 'default'
        $start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] = '1'
        $start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] = 'accepted'
        $start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] = "$batchId@$RecipeRevision"
        $config = [IO.File]::ReadAllText($batchTiming) | ConvertFrom-Json
        $config.revision = "v18-batch$batch-$batchName$(if ($Treatment) { "-$Treatment" })-$ObservationSeconds"
        foreach ($set in $config.ruleSets.PSObject.Properties.Value) {
            if (!$set.destinationOverrides) {
                $set | Add-Member -NotePropertyName destinationOverrides -NotePropertyValue ([pscustomobject]@{}) -Force
            }
            $set.destinationOverrides | Add-Member -NotePropertyName $batchId -Force -NotePropertyValue (
                [pscustomobject]@{ observationSeconds = @($ObservationSeconds, $ObservationSeconds) })
        }
        $config = $config | ConvertTo-Json -Depth 60 -Compress
    }
    if ($ValidateOnly) {
        $settings = [ordered]@{}
        foreach ($key in @($start.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|DOTNET_BUNDLE|WEBVIEW2_)' } | Sort-Object)) {
            $settings[$key] = $start.EnvironmentVariables[$key]
        }
        return [pscustomobject]@{ FileName = $start.FileName; Arguments = $start.Arguments; Environment = $settings; Timing = $config }
    }
    [void][IO.Directory]::CreateDirectory($runRoot)
    if ($config) { [IO.File]::WriteAllText((Join-Path $runRoot 'timing-profiles.json'), $config) }
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw 'Windows did not start the V18 candidate.' }
    try { return [pscustomobject]@{ ProcessId = $process.Id; Root = $runRoot } } finally { $process.Dispose() }
}
if ($UiSelfTest -and $PSBoundParameters.ContainsKey('StagedToken')) { throw 'UI self-test cannot launch a destination.' }
if ($CaptureSortModes -and ($ValidateOnly -or $UiSelfTest -or $ReviewPlanSelfTest -or $PSBoundParameters.ContainsKey('StagedToken') -or $NearEarthCandidate -or $V18Integration)) {
    throw 'Sort capture only opens the normal Destination Planner.'
}
if ($AstronomicalPilotHost) {
    if ($ValidateOnly -or $UiSelfTest -or $ReviewPlanSelfTest -or $UniverseRepo -or $RecipeHostRoot -or $NearEarthCandidate -or $V18Integration -or !$AstronomicalPilotRoot) {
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
if ($AstronomicalPilotRoot -or $Inbound -or ($Fullscreen -and !$CmbJourney) -or $TimingProfile -or $TimingArrival -or $ResetTimingJourney -or $TimingMode -ne 'screensaver') { throw 'These options require AstronomicalPilotHost.' }
# The isolated review modes have returned. Without a legacy option the planner is V18.
if (!($V18Integration -or $V171 -or $NearEarthCandidate -or $RecipeHostRoot)) { $V18ProductionSuccessor = $true }
if (!$V18ProductionSuccessor -and $PSBoundParameters.ContainsKey('ImageryMode')) { throw '-ImageryMode applies to the V18 planner only. Other planners use prebuilt hosts with fixed imagery.' }
$ImageryMode = $ImageryMode.ToLowerInvariant()
if ($PackageRoot -and !($V18ProductionSuccessor -and ($ValidateOnly -or $UiSelfTest -or $ReviewPlanSelfTest))) {
    throw '-PackageRoot applies to the V18 planner with -ValidateOnly, -UiSelfTest or -ReviewPlanSelfTest.'
}
$releaseName = if ($V18Integration -or $V18ProductionSuccessor) { 'V18' } else { 'V17.1' }
$plannerTitle = "The Reach $releaseName - Destination Planner"
if ($V18Integration) { $plannerTitle += ' [INTEGRATION]' } elseif ($NearEarthCandidate) { $plannerTitle += ' [NEAR-EARTH CANDIDATE]' }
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
        $script:processError = $stderr
        if ($stderr) { [Console]::Error.Write($stderr) }
        $global:LASTEXITCODE = $process.ExitCode
        return $stdout
    } finally { $process.Dispose() }
}

function Test-PlannerClassification {
    if ($classification.schema -cne 'reach.destination-classification.v1') {
        throw 'Unexpected destination classification schema.'
    }
    $script:plannerCategories = @($classification.categories)
    $expectedLabels = @(
        ,@('sol-system', 'Sol System')
        ,@('milky-way', 'Milky Way')
        ,@('local-group', 'Local Group')
        ,@('extragalactic', 'Extragalactic')
        ,@('large-scale', 'Large-Scale Structures')
        ,@('observable-universe', 'Observable Universe')
    )
    if ($script:plannerCategories.Count -ne $expectedLabels.Count) { throw 'Destination categories changed.' }
    $allowed = @{}
    for ($i = 0; $i -lt $expectedLabels.Count; $i++) {
        $category = $script:plannerCategories[$i]
        if ($category.id -cne $expectedLabels[$i][0] -or $category.label -cne $expectedLabels[$i][1]) {
            throw "Destination category $($category.id) is out of order."
        }
        $subs = @{}
        foreach ($sub in @($category.subcategories)) {
            if ($subs.ContainsKey([string]$sub.id)) { throw "Duplicate subcategory $($sub.id)." }
            $subs[[string]$sub.id] = $true
        }
        $allowed[$category.id] = $subs
    }
    $script:plannerAssignment = @{}
    $script:plannerCategoryIndex = @{}
    foreach ($property in $classification.assignments.PSObject.Properties) {
        if ($script:plannerAssignment.ContainsKey($property.Name)) { throw "Duplicate classification $($property.Name)." }
        $value = $property.Value
        $subs = $allowed[[string]$value.category]
        if (-not $subs -or -not $subs.ContainsKey([string]$value.subcategory)) {
            throw "Invalid classification for $($property.Name)."
        }
        $script:plannerAssignment[$property.Name] = $value
        $categoryIndex = -1
        for ($categorySlot = 0; $categorySlot -lt $expectedLabels.Count; $categorySlot++) {
            if ($expectedLabels[$categorySlot][0] -ceq [string]$value.category) { $categoryIndex = $categorySlot }
        }
        if ($categoryIndex -lt 0) { throw "Missing category index for $($property.Name)." }
        $script:plannerCategoryIndex[$property.Name] = $categoryIndex
    }
    $missing = @($stops | Where-Object { -not $script:plannerAssignment.ContainsKey($_.id) })
    $extra = @($script:plannerAssignment.Keys | Where-Object { $_ -cnotin @($stops.id) })
    if ($missing.Count -or ($V18Integration -and $extra.Count)) {
        $catalogueKind = if ($V18Integration) { 'integration' } else { 'production' }
        throw "Destination classification does not match the $($stops.Count) $catalogueKind destinations."
    }
    $journey = @($stops | Sort-Object journeyIndex)
    $expectedJourney = @(0..($stops.Count - 1))
    $actualJourney = @($journey | ForEach-Object { [int]$_.journeyIndex })
    if (($actualJourney -join ',') -ne ($expectedJourney -join ',')) {
        throw 'Production journey order is missing or duplicated.'
    }
    foreach ($entry in @($classification.review)) {
        if (-not $script:plannerAssignment.ContainsKey([string]$entry.id)) {
            throw "Classification review refers to unknown destination $($entry.id)."
        }
    }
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
    $installed = if ($PackageRoot) { (Resolve-Path -LiteralPath $PackageRoot).Path } else { Join-Path $localData 'Programs\TheReachScreensaver' }
    $manifestPath = Join-Path $installed 'PAYLOAD-SHA256.json'
    $manifestHash = (Get-FileHash -LiteralPath $manifestPath).Hash
    # Pin each installed release by its payload manifest. Add the new hash here after installing another package.
    $releases = @{
        '57FBB42BF83FD7DC85145DFE59FB57081C39D7C2F00BF91E9FEF7ACB5549B9AA' = 'V17.1 Local RC3'
        'DE2ED6B4757F8DDCA1FD4696EEE3C3532FA254798366843542AD865B2E46A92F' = 'V18 Local RC1'
        '4BB95425704C4FD0B058C00AA3A5AC6EC5692C56196F42E0278ADF889F75CC0C' = 'V18 Local RC2 (first package)'
        'C0D45463BE96AB15EE0732D19C713027402D72EC8DA8E2967D1610C8998AED07' = 'V18 Local RC2'
        'EB784F109BCA582BB385A93950FC394E65A715FED30AEC93B691C26B677BF162' = 'V18 Local RC2 SOAK-02'
        'F1D4E9A21AF884619B1AC9C22A01F766F72BE573D35BDB0FB649605D5920A4B4' = 'V18 Local RC3'
        '20E10145BDAA10B10DB1E187C0A87F7689598C77BB5FF1D8C694A0A8A210E787' = 'V18 RC4 (2.0.0)'
    }
    $installedRelease = $releases[$manifestHash]
    if (!$installedRelease) {
        throw "The planner does not recognize the installed package. Manifest SHA-256: $manifestHash. If you have just installed a new package, add this hash to `$releases in Launch-DestinationJump.ps1."
    }
    if ($V18ProductionSuccessor -and $installedRelease -notlike 'V18*') { throw "The V18 planner needs an installed V18 package. Found $installedRelease." }
    if ($releaseName -ceq 'V17.1' -and $installedRelease -cne 'V17.1 Local RC3') { throw "The legacy planner needs V17.1 Local RC3. Found $installedRelease." }
    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    $required = @('TheReachScreensaver.exe','DESTINATION-JUMPS.json','docs/route.json','docs/timing-v17.1.example.json',
        'dist/index.html','dist/reach-kernel/index.json','dist/reach-kernel/positions.bin')
    # Public packages leave out the preferred-revision notes. Only the legacy planner reads them.
    if (!($V18Integration -or $V18ProductionSuccessor)) { $required += 'docs/owner-testing-endpoints.json' }
    foreach ($name in $required) {
        $entry = @($manifest.Files | Where-Object Path -CEQ $name)
        if ($entry.Count -ne 1 -or (Get-FileHash -LiteralPath (Join-Path $installed $name)).Hash -cne $entry[0].SHA256) {
            throw "The installed $installedRelease file does not match its manifest: $name"
        }
        if ($name -eq 'TheReachScreensaver.exe') { $exeHash = $entry[0].SHA256 }
    }
    if ((Get-FileHash -LiteralPath (Join-Path $universeRepo 'src/reach/ReachTimingDefaults.json')).Hash -cne
        ($manifest.Files | Where-Object Path -CEQ 'docs/timing-v17.1.example.json').SHA256) {
        throw "Universe timing defaults do not match the installed $installedRelease package."
    }
    $timingPath = Join-Path $localData 'TheReachScreensaver\timing-v17.1.json'
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    Push-Location $universeRepo
    try {
        $listArgs = @($itineraryScript, $universeRepo, '--planner')
        if ($V18Integration) { $listArgs += '--integration' }
        elseif ($V18ProductionSuccessor) { $listArgs += '--production-successor' }
        if ($ValidateOnly) { $listArgs += '--validate' }
        if ($timingPath) { $listArgs += $timingPath }
        $itineraryJson = Invoke-Utf8Process -FileName $node -WorkingDirectory $universeRepo -ArgumentList $listArgs
        if ($LASTEXITCODE -ne 0) { throw 'Could not read the production itinerary from Universe.' }
    } finally { Pop-Location }
    $itinerary = $itineraryJson | ConvertFrom-Json
    $stops = @($itinerary.stops)
    $ordered = $null
    $pins = @()
    if ($V18Integration) {
        if ($itinerary.mode -cne 'v18-integration' -or $itinerary.buildId -cne 'reach-v18-integration-stage-03d') {
            throw 'Unexpected V18 integration itinerary metadata.'
        }
        if ($stops.Count -ne $itinerary.expectedStopCount) {
            throw "Integration itinerary has $($stops.Count) stops; expected $($itinerary.expectedStopCount)."
        }
        $ordered = @($null) * $stops.Count
        foreach ($stop in $stops) { $ordered[[int]$stop.index] = $stop }
        foreach ($stop in $stops) {
            if ([int]$stop.index -lt 0 -or $stop.token -cne [string]$stop.index) {
                throw "Integration jump token mismatch for $($stop.id)."
            }
        }
    } elseif ($V18ProductionSuccessor) {
        if ($itinerary.mode -cne 'v18-production-successor' -or $itinerary.buildId -cne 'reach-v18-production-candidate-stabilization-04') {
            throw 'Unexpected V18 production successor itinerary metadata.'
        }
        if ($stops.Count -ne $itinerary.expectedStopCount) {
            throw "Production successor itinerary has $($stops.Count) stops; expected $($itinerary.expectedStopCount)."
        }
        $ordered = @($null) * $stops.Count
        foreach ($stop in $stops) { $ordered[[int]$stop.index] = $stop }
        foreach ($stop in $stops) {
            if ([int]$stop.index -lt 0 -or $stop.token -cne [string]$stop.index) {
                throw "Production successor jump token mismatch for $($stop.id)."
            }
        }
    } else {
        $registry = Get-Content -LiteralPath (Join-Path $installed 'DESTINATION-JUMPS.json') -Raw | ConvertFrom-Json
        $order = Get-Content -LiteralPath (Join-Path $installed 'docs/route.json') -Raw | ConvertFrom-Json
        $pins = Get-Content -LiteralPath (Join-Path $installed 'docs/owner-testing-endpoints.json') -Raw | ConvertFrom-Json
        $ordered = @($registry.stops | Sort-Object index)
        # RC1 retains schema 17 and stable numeric jump tokens, independent of D-H rank.
        $reviewCount = @($itinerary.review).Count
        $pinCount = @($pins).Count
        if ($registry.version -ne 17 -or $stops.Count -ne 250 -or ($stops.id -join '|') -cne ($order -join '|') -or
            $reviewCount -ne 139 -or $pinCount -ne 139) {
            throw ('Unexpected V17.1 D-H itinerary (version={0} stops={1} review={2} pins={3} idmatch={4}).' -f
                $registry.version, $stops.Count, $reviewCount, $pinCount, (($stops.id -join '|') -ceq ($order -join '|')))
        }
    }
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
        if ($V18Integration -or $V18ProductionSuccessor) {
            $record = $ordered | Where-Object { [int]$_.index -eq [int]$stop.index } | Select-Object -First 1
        } else {
            $record = $ordered[$stop.index]
        }
        # Names, ids and tokens use case-sensitive comparison. FROM eligibility uses ordinary equality.
        $failed = [Collections.Generic.List[string]]::new()
        if ($null -eq $record) { [void]$failed.Add('index') }
        elseif ($V18Integration -or $V18ProductionSuccessor) {
            if ($record.id -cne $stop.id) { [void]$failed.Add('id') }
            if ($record.token -cne $stop.token) { [void]$failed.Add('token') }
            if ($record.fromSupported -ne $stop.fromSupported) { [void]$failed.Add('fromSupported') }
        } else {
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
                    "$releaseName token diagnostic. The comparison failed on the first D-H stop below. Later stops were not compared."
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
                $diagnosticPath = Join-Path $hostRepo 'artifacts\destination-jump\planner-token-diagnostic.txt'
                [void][IO.Directory]::CreateDirectory((Split-Path -Parent $diagnosticPath))
                [IO.File]::WriteAllText($diagnosticPath, $report + "`r`n", [Text.UTF8Encoding]::new($false))
                throw "$releaseName token mismatch for $($stop.id): $failedProperties.`r`n$report`r`nDiagnostic file: $diagnosticPath"
            }
            throw "$releaseName token mismatch for $($stop.id): $failedProperties."
        }
    }
    if (-not ($V18Integration -or $V18ProductionSuccessor)) {
        foreach ($pin in $pins) {
            $target = $itinerary.review | Where-Object id -CEQ $pin.destination
            $preferred = $target.revisions[0]
            if (!$preferred.production -or $preferred.composition -cne $pin.composition -or $target.token -cne $pin.token -or $preferred.key -cne "$($pin.recipe)@$($pin.localRevision)" -or
                $preferred.channel -cne 'candidate-04c-25' -or $preferred.demonstrationSeconds -ne [int]$pin.demoSeconds) {
                throw "V17.1 recipe mismatch for $($pin.destination)."
            }
        }
    }
    $jumpBuild = 'V17.1 Local RC3'
    $plannerRoot = Join-Path $hostRepo 'artifacts\destination-jump\v17.1'
    $builder = Join-Path $PSScriptRoot 'build-destination-planner.mjs'
    $timingJson = $itinerary.timing | ConvertTo-Json -Depth 60 -Compress
    $inputs = (Get-FileHash -LiteralPath $builder).Hash + $exeHash + $timingJson
    $digest = [Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($inputs))
    $jumpPackage = Join-Path $plannerRoot ('host-' + [BitConverter]::ToString($digest).Replace('-','').Substring(0,24))
    if ($V18Integration) {
        $jumpBuild = 'reach-v18-integration-stage-03d'
        $plannerRoot = Join-Path $hostRepo 'artifacts\v18-integration'
        $jumpPackage = Join-Path $plannerRoot 'planner-host'
        $integrationEnsurer = Join-Path $PSScriptRoot 'ensure-integration-planner.mjs'
    } elseif ($V18ProductionSuccessor) {
        $jumpBuild = 'V18 planner'
        $plannerRoot = Join-Path $hostRepo $(if ($PackageRoot) { 'artifacts\v18-planner-package-check' } else { 'artifacts\v18-planner' })
        $jumpPackage = Join-Path $plannerRoot 'host'
        $productionEnsurer = Join-Path $PSScriptRoot 'ensure-production-planner.mjs'
    } elseif ($NearEarthCandidate) {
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
    if ($V18Integration) { $previews += [pscustomobject]@{ id = 'scale-journey'; name = 'Cosmic Scale Journey - Earth to the horizon and back (R3)'; content = 'V18 Finale 02 DEV'; token = 'scale-journey' } }
    $devStops = @(for ($i = $previews.Count - 1; $i -ge 0; $i--) {
        if ($seen.Add($previews[$i].id)) { $previews[$i] }
    })
    $targets = $stops + @($devStops | Sort-Object name, id)
    if ($stops.Count -lt 2) { throw 'The production itinerary has fewer than two stops.' }
    $classificationPath = Join-Path $PSScriptRoot 'destination-classification.json'
    $classification = [IO.File]::ReadAllText($classificationPath) | ConvertFrom-Json
    Test-PlannerClassification
    $script:plannerStops = @{}
    foreach ($stop in $targets) {
        if ($script:plannerStops.ContainsKey($stop.id)) { throw "Duplicate planner destination $($stop.id)." }
        $script:plannerStops[$stop.id] = $stop
    }
} catch {
    if (-not ($ValidateOnly -or $UiSelfTest -or $ReviewPlanSelfTest -or $PSBoundParameters.ContainsKey('StagedToken'))) {
        [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, $plannerTitle) | Out-Null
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
    if ($V18Integration) {
        $ensureOutput = & $node $integrationEnsurer --quiet 2>&1 | Out-String
        if ($LASTEXITCODE) {
            throw "V18 integration planner packaging failed.`r`n$ensureOutput"
        }
        $manifestPathIntegration = Join-Path $jumpPackage 'INTEGRATION-PLANNER-MANIFEST.json'
        if (!(Test-Path -LiteralPath $manifestPathIntegration)) {
            throw 'The integration planner host is missing INTEGRATION-PLANNER-MANIFEST.json after packaging.'
        }
        $manifestIntegration = Get-Content -LiteralPath $manifestPathIntegration -Raw | ConvertFrom-Json
        if ($manifestIntegration.buildId -cne 'reach-v18-integration-stage-03d') {
            throw "Incompatible integration planner host build id: $($manifestIntegration.buildId)."
        }
        $installedExeHash = ($manifest.Files | Where-Object Path -CEQ 'TheReachScreensaver.exe').SHA256
        if ($manifestIntegration.exeHash -cne $installedExeHash -or
            (Get-FileHash -LiteralPath $jumpExecutable).Hash -cne $installedExeHash -or
            !(Test-Path -LiteralPath (Join-Path $jumpPackage 'dist/index.html') -PathType Leaf) -or
            !(Test-Path -LiteralPath (Join-Path $jumpPackage 'dist/cmb-journey/web.bin') -PathType Leaf) -or
            !(Test-Path -LiteralPath (Join-Path $jumpPackage 'dist/cmb-journey/cmb-512.f16') -PathType Leaf) -or
            !(Test-Path -LiteralPath (Join-Path $jumpPackage 'dist/reach-survey/bootes-void/field.bin') -PathType Leaf) -or
            !(Test-Path -LiteralPath (Join-Path $jumpPackage 'dist/reach-survey/coma-cluster/field.bin') -PathType Leaf)) {
            throw 'The integration planner host failed post-build verification (executable, bundle or survey packs).'
        }
        return
    }
    if ($V18ProductionSuccessor) {
        if ($status) {
            $status.Text = 'Checking the renderer. It is rebuilt if Universe has changed.'
            [System.Windows.Forms.Application]::DoEvents()
        }
        # Compares the host with the current Universe files on every launch and rebuilds it when they differ. No fallback to an older build.
        $null = Invoke-Utf8Process -FileName $node -WorkingDirectory $universeRepo -ArgumentList @($productionEnsurer, $universeRepo, $installed, $plannerRoot)
        if ($LASTEXITCODE) { throw "Could not build the V18 planner from Universe.`r`n$script:processError" }
        $hostManifest = Get-Content -LiteralPath (Join-Path $jumpPackage 'PRODUCTION-PLANNER-MANIFEST.json') -Raw | ConvertFrom-Json
        if (!$hostManifest.hostExeHash -or (Get-FileHash -LiteralPath $jumpExecutable).Hash -ne $hostManifest.hostExeHash) {
            throw 'The V18 planner host does not match its build manifest.'
        }
        return
    }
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

function Get-OwnerImageryMode {
    # Display only, with the same order as ReachVisualConfiguration.Load. The test host reads the setting itself and reports what it used.
    $settings = Join-Path $localData 'TheReachScreensaver\settings.json'
    $ini = Join-Path $localData 'TheReachScreensaver\reach.ini'
    $modes = 'Basic','Procedural','Enhanced'
    try {
        if (Test-Path -LiteralPath $settings) {
            $saved = [string]([IO.File]::ReadAllText($settings) | ConvertFrom-Json).Mode
            if ($saved -in $modes) { return $modes | Where-Object { $_ -eq $saved } }
        }
        if (Test-Path -LiteralPath $ini) {
            $match = [regex]::Match([IO.File]::ReadAllText($ini), '(?ims)^\s*\[Visuals\][^\[]*?^\s*Mode\s*=\s*(\w+)')
            if ($match.Success) {
                $saved = $match.Groups[1].Value
                if ($saved -in 'cached','download') { return 'Enhanced' }
                if ($saved -in $modes) { return $modes | Where-Object { $_ -eq $saved } }
            }
        }
    } catch { }
    return 'Basic'
}

function Set-StagedImagery($start) {
    if ($V18ProductionSuccessor) { $start.EnvironmentVariables['REACH_STAGED_VISUAL_MODE'] = $ImageryMode }
}

function Wait-StagedImagery([string]$root, $process) {
    # The mode and map count that the running test logged, or $null if it did not report in time.
    $clock = [Diagnostics.Stopwatch]::StartNew()
    while ($clock.Elapsed.TotalSeconds -lt 20) {
        $ended = $process.HasExited
        foreach ($log in @(Get-ChildItem -Path (Join-Path $root 'logs\reach-*.log'), (Join-Path $root '*\logs\reach-*.log') -ErrorAction SilentlyContinue)) {
            $stream = [IO.FileStream]::new($log.FullName, 'Open', 'Read', 'ReadWrite, Delete')
            $reader = [IO.StreamReader]::new($stream)
            try { $text = $reader.ReadToEnd() } finally { $reader.Dispose() }
            if ($text -match 'Reach staged imagery: requested=(\w+) active=(\w+) maps=(\d+)/(\d+)') {
                return [pscustomobject]@{ Requested = $Matches[1]; Mode = $Matches[2]; Maps = [int]$Matches[3]; Expected = [int]$Matches[4] }
            }
        }
        if ($ended) { return $null }
        [System.Windows.Forms.Application]::DoEvents()
        [Threading.Thread]::Sleep(150)
    }
    return $null
}

function Format-StagedImagery($imagery) {
    if (!$imagery) { return 'WARNING: the test did not report its imagery mode.' }
    if ($imagery.Mode -cne 'Enhanced') { return "Imagery: $($imagery.Mode)." }
    if ($imagery.Maps -lt $imagery.Expected) { return "WARNING: Enhanced imagery with only $($imagery.Maps) of $($imagery.Expected) maps." }
    return "Imagery: Enhanced, $($imagery.Maps) of $($imagery.Expected) maps."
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
    $reviewToken = [int]$authored[0].token
    if (($V18Integration -or $V18ProductionSuccessor) -and $reviewToken -gt 249) { $reviewToken = 1 }
    $start.Arguments = "--reach-dev-astronomy /w $reviewToken $direction"
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $runRoot
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $runRoot 'extraction'
    $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = 'default'
    $start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] = '1'
    $start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] = $recipe.channel
    $start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] = $recipe.key
    if (!$RecipeHostRoot) { Set-StagedImagery $start }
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

function New-CmbJourneyStartInfo([int]$journey, [int]$finale, [bool]$full) {
    # The pinned host passes the development profile id to every display, in fullscreen and windowed mode alike.
    # The page turns the id into the planner's own Earth to J0313-1806 jump plus the pull-back. The root is new for each launch and holds the only browser profile.
    if ($journey -lt 20 -or $journey -gt 120 -or $finale -lt 60 -or $finale -gt 600) { throw 'The flight accepts 20 to 120 s and the pull-back 60 to 600 s.' }
    Assert-PlannerStorage
    $start = [Diagnostics.ProcessStartInfo]::new($jumpExecutable)
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $jumpPackage
    $start.Arguments = "--reach-dev-astronomy $(if ($full) { '/s' } else { '/w' })"
    foreach ($key in @($start.EnvironmentVariables.Keys)) {
        if ($key -match '^(REACH_|WEBVIEW2_|VITE_REACH_)') { $start.EnvironmentVariables.Remove($key) }
    }
    $root = Join-Path $plannerRoot ([Guid]::NewGuid().ToString('N'))
    $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $root
    $start.EnvironmentVariables['DOTNET_BUNDLE_EXTRACT_BASE_DIR'] = Join-Path $root 'extraction'
    $start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = "cmb-journey-$journey-$finale"
    return $start
}

if ($CmbJourney) {
    $start = New-CmbJourneyStartInfo $JourneySeconds $FinaleSeconds $Fullscreen
    Initialize-PlannerPackage
    if ($ValidateOnly) {
        $settings = [ordered]@{}
        foreach ($key in @($start.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|DOTNET_BUNDLE|WEBVIEW2_)' } | Sort-Object)) {
            $settings[$key] = $start.EnvironmentVariables[$key]
        }
        return [pscustomobject]@{ FileName = $start.FileName; Arguments = $start.Arguments; Environment = $settings }
    }
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw 'Windows did not start the CMB journey.' }
    try { return [pscustomobject]@{ ProcessId = $process.Id; Root = $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] } } finally { $process.Dispose() }
}

if ($ReviewPlanSelfTest -and $V18Integration) { throw 'ReviewPlanSelfTest is production-only. Use test-integration-planner.mjs for integration validation.' }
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
                ($V18ProductionSuccessor -and $plan.Start.EnvironmentVariables['REACH_STAGED_VISUAL_MODE'] -cne $ImageryMode) -or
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
    if ($V18Integration -or $V18ProductionSuccessor) { Initialize-PlannerPackage }
    $pairCount = $fromStops.Count * $stops.Count
    Write-Output "PASS all $pairCount FROM/TO combinations against the Universe route resolver."
    if ($V18Integration) {
        Write-Output "Loaded $($stops.Count) integration destinations (jump registry $($itinerary.jumpStopCount)). Verified $jumpBuild."
    } elseif ($V18ProductionSuccessor) {
        Write-Output "Loaded $($stops.Count) V18 destinations. Verified $(if ($PackageRoot) { 'package' } else { 'installed' }) $installedRelease and the planner host built from Universe."
    } else {
        Write-Output "Loaded $($stops.Count) route destinations and $($devStops.Count) DEV-only destinations. Verified installed $jumpBuild and $($pins.Count) preferred revisions."
    }
    Write-Output "Classified $($script:plannerAssignment.Count) destinations in $($script:plannerCategories.Count) primary categories."
    return
}

[System.Windows.Forms.Application]::EnableVisualStyles()
$form = [System.Windows.Forms.Form]::new()
$form.Text = $plannerTitle
$form.ClientSize = [System.Drawing.Size]::new(560, 690)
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
Add-Label 'SORT' 122
Add-Label 'CRUISE DURATION (s)' 170
Add-Label 'ORDERED QUEUE' 212

function Get-DestinationDisplayName($stop) {
    if ($stop.token -match '^\d+$') { return $stop.name }
    return "$($stop.name) [DEV]"
}

if (-not ('PlannerChoice' -as [type])) {
    Add-Type -TypeDefinition @'
public sealed class PlannerChoice {
    public string Label { get; set; }
    public string Kind { get; set; }
    public string Id { get; set; }
    public override string ToString() { return Label ?? ""; }
}
'@
}
$script:plannerHeadingFont = New-Object System.Drawing.Font([System.Drawing.SystemFonts]::MessageBoxFont, [System.Drawing.FontStyle]::Bold)
$script:plannerSelectionLock = $false
$script:plannerLastSelection = @{}

function New-PlannerChoice([string]$kind, [string]$label, [string]$id) {
    $choice = New-Object PlannerChoice
    $choice.Kind = $kind
    $choice.Label = $label
    $choice.Id = $id
    return $choice
}
function Add-PlannerDestination($box, $stop) {
    [void]$box.Items.Add((New-PlannerChoice 'destination' (Get-DestinationDisplayName $stop) $stop.id))
}
function Fill-PlannerList($box, $production, [bool]$includeDev, [string]$mode) {
    $box.Items.Clear()
    $sorted = switch ($mode) {
        'alphabetical' { @($production | Sort-Object name, id) }
        'distance' { @($production | Sort-Object @{ Expression = { if ($null -eq $_.distanceKm) { [double]::PositiveInfinity } else { [double]$_.distanceKm } } }, name, id) }
        'journey' { @($production | Sort-Object journeyIndex, name, id) }
        default { @($production | Sort-Object @{ Expression = { $script:plannerCategoryIndex[$_.id] } }, name, id) }
    }
    if ($mode -eq 'grouped') {
        foreach ($category in $script:plannerCategories) {
            $members = @($sorted | Where-Object { $script:plannerAssignment[$_.id].category -ceq $category.id })
            if (-not $members.Count) { continue }
            [void]$box.Items.Add((New-PlannerChoice 'heading' $category.label ''))
            foreach ($stop in $members) { Add-PlannerDestination $box $stop }
        }
    } elseif ($mode -eq 'distance') {
        $known = @($sorted | Where-Object { $null -ne $_.distanceKm })
        $unknown = @($sorted | Where-Object { $null -eq $_.distanceKm })
        foreach ($stop in $known) { Add-PlannerDestination $box $stop }
        if ($unknown.Count) {
            [void]$box.Items.Add((New-PlannerChoice 'heading' 'Distance unavailable' ''))
            foreach ($stop in $unknown) { Add-PlannerDestination $box $stop }
        }
    } else {
        foreach ($stop in $sorted) { Add-PlannerDestination $box $stop }
    }
    if ($includeDev) {
        foreach ($stop in @($devStops | Sort-Object name, id)) { Add-PlannerDestination $box $stop }
    }
}
function Get-PlannerLabels($box) {
    @($box.Items | Where-Object { $_.Kind -ceq 'destination' } | ForEach-Object { $_.Label })
}
function Get-PlannerProductionIds($box) {
    @($box.Items | Where-Object { $_.Kind -ceq 'destination' -and $script:plannerAssignment.ContainsKey($_.Id) } | ForEach-Object { $_.Id })
}
function Get-PlannerStop($box) {
    $choice = $box.SelectedItem
    if (-not $choice -or $choice.Kind -cne 'destination') { return $null }
    return $script:plannerStops[$choice.Id]
}
function Select-PlannerStop($box, [string]$id) {
    for ($i = 0; $i -lt $box.Items.Count; $i++) {
        $choice = $box.Items[$i]
        if ($choice.Kind -ceq 'destination' -and $choice.Id -ceq $id) {
            if ($box.SelectedIndex -ne $i) { $box.SelectedIndex = $i }
            $script:plannerLastSelection[$box] = $i
            return
        }
    }
    throw "Destination $id is not in the planner list."
}
function Update-PlannerLists([string]$fromId, [string]$toId) {
    if (-not $fromId) { $current = Get-PlannerStop $fromBox; if ($current) { $fromId = $current.id } }
    if (-not $toId) { $current = Get-PlannerStop $toBox; if ($current) { $toId = $current.id } }
    $mode = @('grouped', 'alphabetical', 'distance', 'journey')[$sortBox.SelectedIndex]
    $script:plannerSelectionLock = $true
    try {
        Fill-PlannerList $fromBox @($stops | Where-Object fromSupported) $false $mode
        Fill-PlannerList $toBox $stops $true $mode
    } finally { $script:plannerSelectionLock = $false }
    if (-not $fromId) { $fromId = 'earth' }
    if (-not $toId) { $toId = 'moon' }
    Select-PlannerStop $fromBox $fromId
    Select-PlannerStop $toBox $toId
}
function Register-PlannerList($box) {
    $box.DisplayMember = 'Label'
    $box.DrawMode = [System.Windows.Forms.DrawMode]::OwnerDrawFixed
    $box.ItemHeight = 22
    $box.Add_DrawItem({
        param($sender, $e)
        if ($e.Index -lt 0) { return }
        $choice = $sender.Items[$e.Index]
        $heading = $choice.Kind -ceq 'heading'
        $selected = -not $heading -and (($e.State -band [System.Windows.Forms.DrawItemState]::Selected) -ne 0)
        $back = if ($selected) { [System.Drawing.SystemColors]::Highlight } else { [System.Drawing.SystemColors]::Window }
        $fore = if ($heading) { [System.Drawing.SystemColors]::GrayText } elseif ($selected) { [System.Drawing.SystemColors]::HighlightText } else { [System.Drawing.SystemColors]::WindowText }
        $background = New-Object System.Drawing.SolidBrush $back
        $foreground = New-Object System.Drawing.SolidBrush $fore
        try {
            $e.Graphics.FillRectangle($background, $e.Bounds)
            $font = if ($heading) { $script:plannerHeadingFont } else { $e.Font }
            $e.Graphics.DrawString($choice.Label, $font, $foreground, ($e.Bounds.X + 4), ($e.Bounds.Y + 3))
        } finally { $background.Dispose(); $foreground.Dispose() }
    })
    $box.Add_SelectedIndexChanged({
        param($sender, $eventArgs)
        if ($script:plannerSelectionLock) { return }
        $choice = $sender.SelectedItem
        if ($choice -and $choice.Kind -ceq 'heading') {
            $fallback = $script:plannerLastSelection[$sender]
            if ($null -eq $fallback -or $fallback -lt 0 -or $fallback -ge $sender.Items.Count -or $sender.Items[$fallback].Kind -ceq 'heading') {
                $fallback = 0
                for ($i = 0; $i -lt $sender.Items.Count; $i++) {
                    if ($sender.Items[$i].Kind -ceq 'destination') { $fallback = $i; break }
                }
            }
            $script:plannerSelectionLock = $true
            try { if ($sender.SelectedIndex -ne $fallback) { $sender.SelectedIndex = $fallback } }
            finally { $script:plannerSelectionLock = $false }
            return
        }
        $script:plannerLastSelection[$sender] = $sender.SelectedIndex
    })
}

$fromBox = [System.Windows.Forms.ComboBox]::new()
$toBox = [System.Windows.Forms.ComboBox]::new()
$sortBox = [System.Windows.Forms.ComboBox]::new()
foreach ($box in @($fromBox, $toBox)) {
    $box.DropDownStyle = 'DropDownList'
    $box.DropDownWidth = 600
    $box.SetBounds(178, $(if ($box -eq $fromBox) { 18 } else { 68 }), 360, 29)
    Register-PlannerList $box
    $form.Controls.Add($box)
}
$sortBox.DropDownStyle = 'DropDownList'
$sortBox.SetBounds(178, 118, 360, 29)
foreach ($label in @('Grouped', 'Alphabetical', 'Distance from Earth', 'Journey Order')) {
    [void]$sortBox.Items.Add($label)
}
$sortBox.SelectedIndex = 0
$form.Controls.Add($sortBox)
Update-PlannerLists 'earth' 'moon'
$sortBox.Add_SelectedIndexChanged({
    if ($script:plannerSelectionLock) { return }
    Update-PlannerLists
    Refresh-RecipeReview
})

$duration = [System.Windows.Forms.NumericUpDown]::new()
$duration.Minimum = 2
$duration.Maximum = 120
$duration.Value = 8
$duration.SetBounds(178, 166, 90, 28)
$form.Controls.Add($duration)

$queue = [System.Collections.ArrayList]::new()
$queueBox = [System.Windows.Forms.ListBox]::new()
$queueBox.SetBounds(178, 210, 260, 172)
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
$addQueueButton = Add-QueueButton 'Add' 210 {
    $stop = Get-PlannerStop $toBox
    if (-not $stop) { return }
    if ($stop.id -cin 'cmb-journey','scale-journey') { $status.Text = 'This journey plays on its own. Use Launch single.'; return }
    [void]$queue.Add([pscustomobject]@{ Token = $stop.token; Id = $stop.id; Name = (Get-DestinationDisplayName $stop) })
    Refresh-Queue
}
$removeQueueButton = Add-QueueButton 'Remove' 244 {
    if ($queueBox.SelectedIndex -ge 0) { $queue.RemoveAt($queueBox.SelectedIndex); Refresh-Queue }
}
$upQueueButton = Add-QueueButton 'Up' 278 {
    $i = $queueBox.SelectedIndex
    if ($i -gt 0) { $item = $queue[$i]; $queue[$i] = $queue[$i - 1]; $queue[$i - 1] = $item; Refresh-Queue; $queueBox.SelectedIndex = $i - 1 }
}
$downQueueButton = Add-QueueButton 'Down' 312 {
    $i = $queueBox.SelectedIndex
    if ($i -ge 0 -and $i -lt $queue.Count - 1) { $item = $queue[$i]; $queue[$i] = $queue[$i + 1]; $queue[$i + 1] = $item; Refresh-Queue; $queueBox.SelectedIndex = $i + 1 }
}
$clearQueueButton = Add-QueueButton 'Clear' 346 {
    $queue.Clear(); Refresh-Queue
}

$launch = [System.Windows.Forms.Button]::new()
$launch.Text = 'Launch single'
$launch.SetBounds(178, 398, 140, 34)
$form.Controls.Add($launch)
$launchQueue = [System.Windows.Forms.Button]::new()
$launchQueue.Text = 'Start journey'
$launchQueue.SetBounds(330, 398, 140, 34)
$form.Controls.Add($launchQueue)

$status = [System.Windows.Forms.Label]::new()
$status.Text = if ($V18ProductionSuccessor) {
    "Installed: $installedRelease. Tests use the current Universe and host source. The first launch after a change rebuilds them. Move the mouse or press a key to exit fullscreen."
} else { "Isolated $jumpBuild jumps. First launch builds the planner bundle. Move the mouse or press a key to exit fullscreen." }
$status.SetBounds(20, 627, 520, 60)
$form.Controls.Add($status)

Add-Label 'IMAGERY' 594
$imageryBox = [System.Windows.Forms.ComboBox]::new()
$imageryBox.DropDownStyle = 'DropDownList'
$imageryBox.SetBounds(178, 590, 360, 29)
$imageryModes = 'inherit','basic','procedural','enhanced'
if ($V18ProductionSuccessor) {
    foreach ($label in "My setting: $(Get-OwnerImageryMode)", 'Basic (override)', 'Procedural (override)', 'Enhanced (override)') { [void]$imageryBox.Items.Add($label) }
    $imageryBox.SelectedIndex = [Array]::IndexOf($imageryModes, $ImageryMode)
    $imageryBox.Add_SelectedIndexChanged({ $script:ImageryMode = $imageryModes[$imageryBox.SelectedIndex] })
    # The setting can change while the planner is open.
    $imageryBox.Add_DropDown({ $imageryBox.Items[0] = "My setting: $(Get-OwnerImageryMode)" })
    $form.Add_Activated({ $imageryBox.Items[0] = "My setting: $(Get-OwnerImageryMode)" })
} else {
    [void]$imageryBox.Items.Add('Fixed by this planner''s prebuilt host')
    $imageryBox.SelectedIndex = 0
    $imageryBox.Enabled = $false
}
$form.Controls.Add($imageryBox)

Add-Label 'DEV RECIPE' 450
Add-Label 'APPROACH FROM' 488
Add-Label 'OBSERVATION (s)' 526
$recipeBox = [System.Windows.Forms.ComboBox]::new()
$approachBox = [System.Windows.Forms.ComboBox]::new()
foreach ($box in @($recipeBox, $approachBox)) {
    $box.DropDownStyle = 'DropDownList'
    $box.SetBounds(178, $(if ($box -eq $recipeBox) { 446 } else { 484 }), 360, 29)
    $form.Controls.Add($box)
}
$observation = [System.Windows.Forms.NumericUpDown]::new()
$observation.SetBounds(178, 522, 90, 28)
$observation.Minimum = 1
$observation.Maximum = [Math]::Max(360, [int]$itinerary.maxObservation)
$observation.Value = 360
$form.Controls.Add($observation)
$reviewLaunch = [System.Windows.Forms.Button]::new()
$reviewLaunch.Text = 'Preview recipe'
$reviewLaunch.SetBounds(280, 522, 150, 30)
$form.Controls.Add($reviewLaunch)

# Return time and playback speed of the scale journey; shown for that entry only.
$returnLabel = [System.Windows.Forms.Label]::new(); $returnLabel.Text = 'RETURN (s)'; $returnLabel.SetBounds(20, 560, 155, 25)
$returnTime = [System.Windows.Forms.NumericUpDown]::new(); $returnTime.Minimum = 20; $returnTime.Maximum = 1800; $returnTime.Value = 120; $returnTime.SetBounds(178, 556, 90, 28)
$speedLabel = [System.Windows.Forms.Label]::new(); $speedLabel.Text = 'PLAYBACK SPEED (x)'; $speedLabel.SetBounds(290, 560, 150, 25)
$speedBox = [System.Windows.Forms.NumericUpDown]::new(); $speedBox.Minimum = 1; $speedBox.Maximum = 20; $speedBox.Value = 1; $speedBox.SetBounds(448, 556, 90, 28)
foreach ($control in @($returnLabel, $returnTime, $speedLabel, $speedBox)) { $control.Visible = $false; $form.Controls.Add($control) }
$script:cmbPrevious = $null
function Update-CmbControls {
    # Both journeys depart from Earth only. CMB journey: CRUISE DURATION is its flight to J0313-1806 and OBSERVATION the pull-back
    # after it. Scale journey: CRUISE DURATION is the way out. Leaving either entry restores the previous values.
    $selected = Get-PlannerStop $toBox
    $id = if ($selected -and $selected.id -cin 'cmb-journey','scale-journey') { $selected.id } else { $null }
    if ($script:cmbPrevious -and $script:cmbPrevious.Id -cne $id) {
        $previous = $script:cmbPrevious
        $script:cmbPrevious = $null
        $fromBox.Enabled = $true
        Select-PlannerStop $fromBox $previous.From
        $duration.Minimum = 2; $duration.Maximum = 120; $duration.Value = $previous.Cruise
        $observation.Minimum = 1; $observation.Maximum = 3600; $observation.Value = $previous.Observation
        $status.Text = "Isolated $jumpBuild jumps. Move the mouse or press a key to exit fullscreen."
    }
    if ($id -and !$script:cmbPrevious) {
        $script:cmbPrevious = @{ Id = $id; From = (Get-PlannerStop $fromBox).id; Cruise = $duration.Value; Observation = $observation.Value }
        Select-PlannerStop $fromBox 'earth'
        $fromBox.Enabled = $false
        if ($id -ceq 'cmb-journey') {
            $duration.Minimum = 20; $duration.Value = 45
            $observation.Minimum = 60; $observation.Maximum = 600; $observation.Value = 100
            $status.Text = 'CMB journey: CRUISE DURATION sets Earth to J0313-1806 (20-120 s), OBSERVATION the pull-back to the cosmic web, CMB and particle horizon (60-600 s). Use Launch single. It ends on the horizon view until you move the mouse or press a key.'
        } else {
            $duration.Maximum = 1800; $duration.Value = 120; $duration.Minimum = 20
            $observation.Maximum = 3600; $observation.Value = 20; $observation.Minimum = 5
            $status.Text = 'R3 review: CRUISE DURATION sets the way out (20-1800 s), OBSERVATION the stay at the horizon (5-3600 s), RETURN the way back. Use Launch single. It ends at Earth until you move the mouse or press a key.'
        }
    }
    foreach ($control in @($returnLabel, $returnTime, $speedLabel, $speedBox)) { $control.Visible = $id -ceq 'scale-journey' }
    if ($id) { $observation.Enabled = $true }
}
function Refresh-RecipeReview {
    $recipeBox.Items.Clear()
    $approachBox.Items.Clear()
    $selected = Get-PlannerStop $toBox
    $target = if ($selected) { $itinerary.review | Where-Object id -CEQ $selected.id } else { $null }
    $reviewLaunch.Enabled = $recipeBox.Enabled = $approachBox.Enabled = $observation.Enabled = [bool]$target
    Update-CmbControls
    if (!$target) { return }
    foreach ($recipe in $target.revisions) {
        $label = if ($recipe.integrationPreferred) { 'integration preferred' } elseif ($recipe.production) { "$releaseName preferred" } else { $recipe.status }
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
$toBox.Add_SelectedIndexChanged({
    if ($script:plannerSelectionLock -or -not $recipeBox) { return }
    Refresh-RecipeReview
})
Refresh-RecipeReview
$reviewLaunch.Add_Click({
    try {
        $target = $itinerary.review | Where-Object id -CEQ (Get-PlannerStop $toBox).id
        $plan = New-RecipeReviewPlan $target $target.revisions[$recipeBox.SelectedIndex].key @('outbound','inbound')[$approachBox.SelectedIndex] $observation.Value
        Initialize-PlannerPackage
        if (!(Test-Path -LiteralPath $plan.Start.FileName -PathType Leaf) -or
            !(Test-Path -LiteralPath (Join-Path $plan.Start.WorkingDirectory 'dist/index.html') -PathType Leaf)) {
            throw 'Build the isolated recipe-host and timing bundle first.'
        }
        [void][IO.Directory]::CreateDirectory($plan.Root)
        [IO.File]::WriteAllText((Join-Path $plan.Root 'timing-profiles.json'), $plan.Config)
        $process = [Diagnostics.Process]::Start($plan.Start)
        if ($null -eq $process) { throw 'Windows did not start the isolated recipe host.' }
        $imageryText = ''
        try { if ($V18ProductionSuccessor -and !$RecipeHostRoot) { $imageryText = ' ' + (Format-StagedImagery (Wait-StagedImagery $plan.Root $process)) } }
        finally { $process.Dispose() }
        $status.Text = "DEV $($plan.Recipe.key) ($($plan.Recipe.channel)). Budget $($observation.Value) s, including $($plan.Recipe.demonstrationSeconds) s demonstration.$imageryText"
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
    Set-StagedImagery $start
    return $start
}

if ($PSBoundParameters.ContainsKey('StagedToken')) {
    if ($StagedToken -eq 0) { throw 'Choose a destination other than Earth for a jump from Earth.' }
    $start = New-StagedStartInfo ($stops | Where-Object token -CEQ '0') @([string]$StagedToken) 2 $false
    Initialize-PlannerPackage
    $process = [Diagnostics.Process]::Start($start)
    if ($null -eq $process) { throw "Windows did not start $jumpBuild." }
    try {
        $root = $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT']
        $result = [pscustomobject]@{ ProcessId = $process.Id; Root = $root }
        if ($V18ProductionSuccessor) { $result | Add-Member -NotePropertyName Imagery -NotePropertyValue (Format-StagedImagery (Wait-StagedImagery $root $process)) }
        $result
    }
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
        Where-Object { $_.Path -in @($testExecutable, $v15Executable, $jumpExecutable, (Join-Path $scaleHost 'TheReachScreensaver.exe')) }).Count -gt 0) {
        $status.Text = 'Exit the current test before starting another destination.'
        return
    }
    $launch.Enabled = $false
    $launchQueue.Enabled = $false
    try {
        $from = Get-PlannerStop $fromBox
        if (!$isQueue -and (Get-PlannerStop $toBox).id -ceq 'cmb-journey') {
            $start = New-CmbJourneyStartInfo ([int]$duration.Value) ([int]$observation.Value) $true
            Initialize-PlannerPackage
            $process = [Diagnostics.Process]::Start($start)
            if ($null -eq $process) { throw 'Windows did not start the CMB journey.' }
            try { $status.Text = "Launched the CMB journey ($($duration.Value) s flight, $($observation.Value) s pull-back), process $($process.Id). Move the mouse or press a key to exit." }
            finally { $process.Dispose() }
            return
        }
        if (!$isQueue -and (Get-PlannerStop $toBox).id -ceq 'scale-journey') {
            $start = New-ScaleJourneyStartInfo ([int]$duration.Value) ([int]$observation.Value) ([int]$returnTime.Value) ([int]$speedBox.Value) 0 $true
            $process = [Diagnostics.Process]::Start($start)
            if ($null -eq $process) { throw 'Windows did not start the scale journey.' }
            try { $status.Text = "Launched the scale journey ($($duration.Value) + $($observation.Value) + $($returnTime.Value) s at $($speedBox.Value)x), process $($process.Id). Move the mouse or press a key to exit." }
            finally { $process.Dispose() }
            return
        }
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
            $to = Get-PlannerStop $toBox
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
            try {
                $imageryText = if ($V18ProductionSuccessor) { ' ' + (Format-StagedImagery (Wait-StagedImagery $start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] $process)) } else { '' }
                $status.Text = "Launched $jumpBuild test $($process.Id).$imageryText Move the mouse or press a key to exit."
            }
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
        [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, $plannerTitle) | Out-Null
    } finally { $launch.Enabled = $true; $launchQueue.Enabled = $true }
}
$launch.Add_Click({ Start-DestinationTest $false })
$launchQueue.Add_Click({ Start-DestinationTest $true })

if ($UiSelfTest) {
    $form.ShowInTaskbar = $false
    $form.Opacity = 0
    $form.Show()
    try {
        if ((Get-PlannerStop $fromBox).id -cne 'earth' -or (Get-PlannerStop $toBox).id -cne 'moon') {
            throw 'Earth and Moon defaults were lost while sorting.'
        }
        if ($sortBox.SelectedIndex -ne 0 -or $toBox.Items[0].Kind -cne 'heading' -or $toBox.Items[0].Label -cne 'Sol System') {
            throw 'Grouped sort is not the default.'
        }
        if ($V18Integration) {
            # The remaining checks describe the V17.1 planner. test-integration-planner.mjs covers the integration roster.
            $before = "$((Get-PlannerStop $fromBox).id) $($duration.Value) $($observation.Value) $($duration.Minimum)-$($duration.Maximum) $($observation.Minimum)-$($observation.Maximum)"
            foreach ($sort in 0..($sortBox.Items.Count - 1)) {
                $sortBox.SelectedIndex = $sort
                if (@((Get-PlannerLabels $toBox) -match '^Cosmic Microwave Background .*\[DEV\]$').Count -ne 1) { throw "The CMB journey is missing from sort $sort." }
                Select-PlannerStop $toBox 'cmb-journey'
                if ((Get-PlannerStop $fromBox).id -cne 'earth' -or $fromBox.Enabled -or !$observation.Enabled -or
                    $duration.Value -ne 45 -or $duration.Minimum -ne 20 -or $duration.Maximum -ne 120 -or
                    $observation.Value -ne 100 -or $observation.Minimum -ne 60 -or $observation.Maximum -ne 600) { throw 'Selecting the CMB journey did not set its controls.' }
                $addQueueButton.PerformClick()
                if ($queue.Count) { throw 'The queue accepted the CMB journey.' }
                Select-PlannerStop $toBox 'moon'
                $after = "$((Get-PlannerStop $fromBox).id) $($duration.Value) $($observation.Value) $($duration.Minimum)-$($duration.Maximum) $($observation.Minimum)-$($observation.Maximum)"
                if ($after -cne $before -or !$fromBox.Enabled) { throw "Leaving the CMB journey did not restore the controls: $before / $after" }
                # The R3 entry, reached from the CMB journey so that both sets of values are exchanged.
                Select-PlannerStop $toBox 'cmb-journey'
                Select-PlannerStop $toBox 'scale-journey'
                if ($fromBox.Enabled -or $duration.Value -ne 120 -or $duration.Minimum -ne 20 -or $duration.Maximum -ne 1800 -or
                    $observation.Value -ne 20 -or $observation.Minimum -ne 5 -or $observation.Maximum -ne 3600 -or
                    !$returnTime.Visible -or !$speedBox.Visible -or $returnTime.Value -ne 120) { throw 'Selecting the scale journey did not set its controls.' }
                $addQueueButton.PerformClick()
                if ($queue.Count) { throw 'The queue accepted the scale journey.' }
                Select-PlannerStop $toBox 'moon'
                $after = "$((Get-PlannerStop $fromBox).id) $($duration.Value) $($observation.Value) $($duration.Minimum)-$($duration.Maximum) $($observation.Minimum)-$($observation.Maximum)"
                if ($after -cne $before -or !$fromBox.Enabled -or $returnTime.Visible) { throw "Leaving the scale journey did not restore the controls: $before / $after" }
            }
            $plans = @((New-CmbJourneyStartInfo 45 100 $true), (New-CmbJourneyStartInfo 120 600 $false))
            $cmbRoots = @($plans | ForEach-Object { $_.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] })
            if ($plans[0].Arguments -cne '--reach-dev-astronomy /s' -or $plans[1].Arguments -cne '--reach-dev-astronomy /w' -or
                $plans[1].EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] -cne 'cmb-journey-120-600' -or $cmbRoots[0] -ceq $cmbRoots[1] -or
                @($cmbRoots | Where-Object { (Split-Path -Parent $_) -cne $plannerRoot -or (Test-Path -LiteralPath $_) }).Count) { throw 'Incorrect CMB journey launch plan.' }
            $scale = New-ScaleJourneyStartInfo 120 20 90 4 15 $true
            if ($scale.Arguments -cne '--reach-dev-astronomy /s' -or $scale.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] -cne 'cosmic-120-20-90-x4-s15' -or
                $scale.FileName -cne (Join-Path $scaleHost 'TheReachScreensaver.exe') -or (Test-Path -LiteralPath $scale.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'])) { throw 'Incorrect scale journey launch plan.' }
            Write-Output 'PASS V18 planner: scale journey selection, controls, queue refusal, restore and prebuilt launch plan'
            Write-Output 'PASS V18 planner: CMB journey selection, controls, queue refusal, restore and isolated launch plans'
            return
        }
        $reviewTarget = $itinerary.review | Where-Object id -CEQ 'comet-67p'
        if ($reviewTarget) {
            Select-PlannerStop $toBox $reviewTarget.id
            if (!$reviewLaunch.Enabled -or $recipeBox.Items.Count -ne $reviewTarget.revisions.Count -or
                !$recipeBox.Items[0].StartsWith("$($reviewTarget.revisions[0].key) - $releaseName preferred") -or
                $approachBox.Items.Count -ne 2 -or $approachBox.Items[1] -cnotmatch '\(inbound\)$') {
                throw 'Selecting a review destination failed to populate its revisions or approaches.'
            }
            Select-PlannerStop $toBox 'moon'
        }
        if (@($targets.id | Sort-Object -Unique).Count -ne $targets.Count) { throw 'Duplicate TO destinations.' }
        $sortBox.SelectedIndex = 1
        $expectedFrom = @($stops | Where-Object fromSupported | Sort-Object name, id)
        if ((Get-PlannerLabels $fromBox).Count -ne $expectedFrom.Count -or
            ((Get-PlannerLabels $fromBox) -join '|') -cne ($expectedFrom.name -join '|')) {
            throw 'FROM contains an unsupported, missing or out-of-order destination.'
        }
        Write-Output "PASS $($fromStops.Count) alphabetical supported FROM entries, $($targets.Count) TO entries, Earth and Moon defaults"
        $expectedTo = @($stops | Sort-Object name, id | ForEach-Object { $_.name }) + @($devStops | Sort-Object name, id | ForEach-Object { "$($_.name) [DEV]" })
        if (((Get-PlannerLabels $toBox) -join '|') -cne ($expectedTo -join '|') -or
            ((Get-PlannerLabels $fromBox) -join '|') -cne (($fromStops | Sort-Object name, id).name -join '|')) {
            throw 'Destination labels or alphabetical ordering do not match the route and DEV groups.'
        }
        if (@($stops | Where-Object { $_.id -in 'cenastar','galaxy:g17' }).Count -eq 2 -and
            (((Get-PlannerLabels $toBox) -ceq 'Centaurus A').Count -ne 1 -or ((Get-PlannerLabels $toBox) -ceq 'Centaurus A*').Count -ne 1)) {
            throw 'Centaurus A and its black hole must appear once each.'
        }
        Select-PlannerStop $toBox (@($stops | Where-Object { $_.token -ceq '5' })[0].id)
        $addQueueButton.PerformClick()
        Select-PlannerStop $toBox (@($stops | Where-Object { $_.token -ceq '4' })[0].id)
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
        foreach ($index in 0..($stops.Count - 1)) {
            $source = if ($index -eq 0) { '2' } else { '0' }
            $plan = New-StagedStartInfo $ordered[[int]$source] @([string]$index) 2 $false
            $root = $plan.EnvironmentVariables['REACH_STAGED_JUMP_ROOT']
            if ($plan.FileName -cne $jumpExecutable -or $plan.WorkingDirectory -cne $jumpPackage -or
                $plan.Arguments -cne "--reach-dev-route $source $index 2 /s" -or
                (Split-Path -Parent $root) -cne $plannerRoot -or $root -in $roots -or (Test-Path -LiteralPath $root) -or
                @($plan.EnvironmentVariables.Keys | Where-Object { $_ -match '^(REACH_|WEBVIEW2_|VITE_REACH_)' -and $_ -notin 'REACH_STAGED_JUMP_ROOT','REACH_STAGED_VISUAL_MODE' }).Count -or
                ($V18ProductionSuccessor -and $plan.EnvironmentVariables['REACH_STAGED_VISUAL_MODE'] -cne $ImageryMode) -or
                (!$V18ProductionSuccessor -and $plan.EnvironmentVariables.ContainsKey('REACH_STAGED_VISUAL_MODE'))) {
                throw "Incorrect $jumpBuild launch for token $index."
            }
            $roots += $root
        }
        if ($V18ProductionSuccessor) {
            $opened = $imageryBox.SelectedIndex
            if ($imageryBox.Items.Count -ne 4 -or $imageryBox.Items[0] -cne "My setting: $(Get-OwnerImageryMode)") { throw 'The planner does not show the saved imagery mode.' }
            foreach ($index in 0..3) {
                $imageryBox.SelectedIndex = $index
                $plan = New-StagedStartInfo $ordered[0] @('1') 2 $false
                if ($plan.EnvironmentVariables['REACH_STAGED_VISUAL_MODE'] -cne $imageryModes[$index]) { throw "The imagery choice $($imageryModes[$index]) did not reach the launch." }
            }
            $imageryBox.SelectedIndex = $opened
            Write-Output "PASS imagery choices; $($imageryBox.Items[0])"
        }
        $plan = New-StagedStartInfo $ordered[2] @('230','249','0') 120 $true
        if ($plan.Arguments -cne '--reach-dev-queue 2 230,249,0 120 /s') { throw "Incorrect $releaseName queue." }
        foreach ($bad in @(@('0'), @('2','2'), @([string]$stops.Count), @('v17-stage1:l-test'))) {
            $rejected = $false
            try { $null = New-StagedStartInfo $ordered[0] $bad 8 $true } catch { $rejected = $true }
            if (!$rejected) { throw "Unexpectedly accepted queue $bad." }
        }
        Write-Output "PASS $jumpBuild isolated launch plans for tokens 0-$($stops.Count - 1) and queue"
        if ($queue.Count -ne 0 -or $queueBox.Items.Count -ne 0) { throw 'Clear did not empty the queue.' }
        foreach ($target in $stops) {
            Select-PlannerStop $toBox $target.id
            $review = $itinerary.review | Where-Object id -CEQ $target.id
            if ($review -and ($recipeBox.SelectedIndex -ne 0 -or !$recipeBox.SelectedItem.StartsWith($review.revisions[0].key + " - $releaseName preferred"))) {
                throw "Missing preferred $releaseName recipe for $($target.id)."
            }
            $addQueueButton.PerformClick()
            if ($queue[$queue.Count - 1].Id -ne $target.id -or $queue[$queue.Count - 1].Token -ne $target.token) {
                throw 'Production selection identity mismatch.'
            }
        }
        $clearQueueButton.PerformClick()
        foreach ($target in $targets | Where-Object { $_.token -notmatch '^\d+$' }) {
            Select-PlannerStop $toBox $target.id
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
        Select-PlannerStop $fromBox 'mars'
        Select-PlannerStop $toBox 'jupiter'
        $addQueueButton.PerformClick()
        $keptQueue = @($queue | ForEach-Object { $_.Token })
        foreach ($mode in 0..3) {
            $sortBox.SelectedIndex = $mode
            $modeName = @('grouped', 'alphabetical', 'distance', 'journey')[$mode]
            foreach ($box in @($fromBox, $toBox)) {
                $ids = @(Get-PlannerProductionIds $box)
                $expectedIds = if ($box -eq $fromBox) { @($fromStops.id) } else { @($stops.id) }
                $expectedSet = @($expectedIds | Sort-Object -Unique)
                $actualSet = @($ids | Sort-Object -Unique)
                if ($ids.Count -ne $expectedSet.Count -or $actualSet.Count -ne $expectedSet.Count -or ($actualSet -join '|') -cne ($expectedSet -join '|')) {
                    throw "$modeName lost or duplicated a production destination."
                }
                if ($box -eq $fromBox -and @($ids | Where-Object { -not $script:plannerStops[$_].fromSupported }).Count) {
                    throw "$modeName offered a photographic landmark as FROM."
                }
            }
            if ((Get-PlannerStop $fromBox).id -cne 'mars' -or (Get-PlannerStop $toBox).id -cne 'jupiter') {
                throw "$modeName changed the selected destinations."
            }
            if ((@($queue | ForEach-Object { $_.Token }) -join ',') -cne ($keptQueue -join ',')) {
                throw "$modeName changed the queued journey."
            }
        }
        $sortBox.SelectedIndex = 0
        $headingLabels = @($toBox.Items | Where-Object { $_.Kind -ceq 'heading' } | ForEach-Object { $_.Label })
        $expectedHeadings = @($script:plannerCategories | ForEach-Object {
            $categoryId = $_.id
            if (@($stops | Where-Object { $script:plannerAssignment[$_.id].category -ceq $categoryId }).Count) { $_.label }
        })
        if (($headingLabels -join '|') -cne ($expectedHeadings -join '|')) {
            throw "Grouped headings are $($headingLabels -join ', ')."
        }
        $cursor = 0
        foreach ($category in $script:plannerCategories) {
            $members = @($stops | Where-Object { $script:plannerAssignment[$_.id].category -ceq $category.id } | Sort-Object name, id)
            if (-not $members.Count) { continue }
            if ($toBox.Items[$cursor].Kind -cne 'heading' -or $toBox.Items[$cursor].Label -cne $category.label) {
                throw "Missing grouped heading $($category.label)."
            }
            $cursor++
            foreach ($member in $members) {
                if ($toBox.Items[$cursor].Kind -cne 'destination' -or $toBox.Items[$cursor].Id -cne $member.id) {
                    throw "Grouped order mismatch in $($category.label)."
                }
                $cursor++
            }
        }
        $beforeHeading = (Get-PlannerStop $toBox).id
        $toBox.SelectedIndex = 0
        if ($toBox.SelectedItem.Kind -ceq 'heading' -or (Get-PlannerStop $toBox).id -cne $beforeHeading) {
            throw 'A category heading could be selected.'
        }
        $sortBox.SelectedIndex = 2
        $distanceIds = @(Get-PlannerProductionIds $toBox)
        $expectedDistance = @($stops | Sort-Object @{ Expression = { if ($null -eq $_.distanceKm) { [double]::PositiveInfinity } else { [double]$_.distanceKm } } }, name, id)
        if (($distanceIds -join '|') -cne (($expectedDistance.id) -join '|')) {
            throw 'Distance order does not match catalogue distances.'
        }
        $unavailableAt = -1
        for ($i = 0; $i -lt $toBox.Items.Count; $i++) {
            if ($toBox.Items[$i].Kind -ceq 'heading' -and $toBox.Items[$i].Label -ceq 'Distance unavailable') { $unavailableAt = $i }
        }
        $firstUnavailable = @($expectedDistance | Where-Object { $null -eq $_.distanceKm } | Select-Object -First 1)
        if ($firstUnavailable -and ($unavailableAt -lt 0 -or $toBox.Items[$unavailableAt + 1].Id -cne $firstUnavailable.id)) {
            throw 'Destinations without catalogue distance are not grouped at the end.'
        }
        if (@($expectedDistance | Where-Object { $null -ne $_.distanceKm -and $_.id -eq 'earth' }).Count -ne 1 -or $distanceIds[0] -cne 'earth') {
            throw 'Earth is not the nearest distance.'
        }
        $toBox.SelectedIndex = $unavailableAt
        if ($toBox.SelectedItem.Kind -ceq 'heading') { throw 'The distance heading could be selected.' }
        $sortBox.SelectedIndex = 3
        $journeyIds = @(Get-PlannerProductionIds $toBox)
        $expectedJourney = @($stops | Sort-Object journeyIndex, name, id)
        if (($journeyIds -join '|') -cne (($expectedJourney.id) -join '|') -or @($journeyIds | Sort-Object -Unique).Count -ne $journeyIds.Count) {
            throw 'Journey order does not match the production outbound route.'
        }
        $devLabels = @($toBox.Items | Select-Object -Last $devStops.Count | ForEach-Object { $_.Label })
        $expectedDev = @($devStops | Sort-Object name, id | ForEach-Object { "$($_.name) [DEV]" })
        if ($devStops.Count -and ($devLabels -join '|') -cne ($expectedDev -join '|')) {
            throw 'Development destinations moved out of their existing order.'
        }
        $clearQueueButton.PerformClick()
        Write-Output "PASS grouped, alphabetical, distance and journey sorts for $($stops.Count) destinations"
        Write-Output 'PASS production and development selections and destination queue UI Add, Remove, Up, Down, Clear'
    } finally { $form.Close() }
    return
}

if ($CaptureSortModes) {
    if (-not ('PlannerCaptureWindow' -as [type])) {
        Add-Type -TypeDefinition @'
public static class PlannerCaptureWindow {
    [System.Runtime.InteropServices.DllImport("user32.dll")]
    public static extern System.IntPtr SendMessage(System.IntPtr hWnd, int msg, System.IntPtr wParam, System.IntPtr lParam);
}
'@
    }
    $captureFolder = [IO.Path]::GetFullPath($CaptureSortModes)
    [void][IO.Directory]::CreateDirectory($captureFolder)
    Select-PlannerStop $fromBox 'earth'
    Select-PlannerStop $toBox 'moon'
    $form.Opacity = 1
    $form.TopMost = $true
    $form.Show()
    $form.Activate()
    $form.BringToFront()
    $form.Refresh()
    [System.Windows.Forms.Application]::DoEvents()
    [System.Threading.Thread]::Sleep(200)
    foreach ($mode in 0..3) {
        $sortBox.SelectedIndex = $mode
        $toBox.DroppedDown = $false
        [System.Windows.Forms.Application]::DoEvents()
        $modeName = @('grouped', 'alphabetical', 'distance', 'journey')[$mode]
        $bounds = $form.Bounds
        $bitmap = New-Object System.Drawing.Bitmap $bounds.Width, $bounds.Height
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try { $graphics.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size) }
        finally { $graphics.Dispose() }
        $bitmap.Save((Join-Path $captureFolder "$modeName.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $bitmap.Dispose()
        $toBox.DroppedDown = $true
        [void][PlannerCaptureWindow]::SendMessage($toBox.Handle, 0x015C, [IntPtr]::Zero, [IntPtr]::Zero)
        [System.Windows.Forms.Application]::DoEvents()
        [System.Threading.Thread]::Sleep(300)
        $origin = $toBox.PointToScreen([System.Drawing.Point]::new(0, $toBox.Height))
        $listHeight = [Math]::Min(640, [Math]::Max(240, $toBox.ItemHeight * 24))
        $listBitmap = New-Object System.Drawing.Bitmap $toBox.DropDownWidth, $listHeight
        $listGraphics = [System.Drawing.Graphics]::FromImage($listBitmap)
        try { $listGraphics.CopyFromScreen($origin, [System.Drawing.Point]::Empty, (New-Object System.Drawing.Size $toBox.DropDownWidth, $listHeight)) }
        finally { $listGraphics.Dispose() }
        $listBitmap.Save((Join-Path $captureFolder "$modeName-list.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $listBitmap.Dispose()
        if ($mode -eq 2) {
            $unavailable = 0
            for ($i = 0; $i -lt $toBox.Items.Count; $i++) {
                if ($toBox.Items[$i].Kind -ceq 'heading') { $unavailable = $i; break }
            }
            [void][PlannerCaptureWindow]::SendMessage($toBox.Handle, 0x015C, [IntPtr]$unavailable, [IntPtr]::Zero)
            [System.Windows.Forms.Application]::DoEvents()
            [System.Threading.Thread]::Sleep(200)
            $unavailableBitmap = New-Object System.Drawing.Bitmap $toBox.DropDownWidth, $listHeight
            $unavailableGraphics = [System.Drawing.Graphics]::FromImage($unavailableBitmap)
            try { $unavailableGraphics.CopyFromScreen($origin, [System.Drawing.Point]::Empty, (New-Object System.Drawing.Size $toBox.DropDownWidth, $listHeight)) }
            finally { $unavailableGraphics.Dispose() }
            $unavailableBitmap.Save((Join-Path $captureFolder 'distance-unavailable.png'), [System.Drawing.Imaging.ImageFormat]::Png)
            $unavailableBitmap.Dispose()
        }
        $toBox.DroppedDown = $false
        [System.Windows.Forms.Application]::DoEvents()
    }
    $form.Close()
    Write-Output "Captured four sort modes in $captureFolder"
    return
}

[System.Windows.Forms.Application]::Run($form)
