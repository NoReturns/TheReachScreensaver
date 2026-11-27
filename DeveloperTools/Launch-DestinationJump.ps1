param([switch]$ValidateOnly, [switch]$UiSelfTest, [string]$UniverseRepo)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

try {
    $hostRepo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
    if (!$UniverseRepo) { $UniverseRepo = Join-Path (Split-Path $hostRepo -Parent) 'Universe' }
    $universeRepo = (Resolve-Path -LiteralPath $UniverseRepo).Path
    $itineraryScript = Join-Path $PSScriptRoot 'list-destination-jumps.mjs'
    if (-not (Test-Path -LiteralPath $itineraryScript)) {
        throw "Universe itinerary source is missing: $itineraryScript"
    }
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    Push-Location $universeRepo
    try {
        $itineraryJson = & $node $itineraryScript $universeRepo
        if ($LASTEXITCODE -ne 0) { throw 'Could not read the production itinerary from Universe.' }
    } finally { Pop-Location }
    $itinerary = $itineraryJson | ConvertFrom-Json
    $stops = @($itinerary.stops)
    $targets = @($stops) + @($itinerary.development)
    if ($stops.Count -lt 2) { throw 'The production itinerary has fewer than two stops.' }
} catch {
    [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, 'Destination Jump Testing') | Out-Null
    throw
}

if ($ValidateOnly) {
    Write-Output "Loaded $($stops.Count) production stops and $($itinerary.development.Count) development selections, version $($itinerary.version)."
    return
}

[System.Windows.Forms.Application]::EnableVisualStyles()
$form = [System.Windows.Forms.Form]::new()
$form.Text = 'The Reach - Destination Jump Testing'
$form.ClientSize = [System.Drawing.Size]::new(560, 470)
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

$fromBox = [System.Windows.Forms.ComboBox]::new()
$toBox = [System.Windows.Forms.ComboBox]::new()
foreach ($box in @($fromBox, $toBox)) {
    $box.DropDownStyle = 'DropDownList'
    $box.DropDownWidth = 650
    $box.DropDownWidth = 600
    $box.SetBounds(178, $(if ($box -eq $fromBox) { 18 } else { 68 }), 360, 29)
    foreach ($stop in $(if ($box -eq $fromBox) { $stops } else { $targets })) {
        $suffix = if ($box -eq $fromBox -and -not $stop.fromSupported) { ' (unsupported FROM)' } else { '' }
        [void]$box.Items.Add(('{0}  {1}{2}' -f $stop.content, $stop.name, $suffix))
    }
    $form.Controls.Add($box)
}
$fromBox.SelectedIndex = 0
$toBox.SelectedIndex = 1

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
    [void]$queue.Add([pscustomobject]@{ Token = $stop.token; Id = $stop.id; Name = "$($stop.content)  $($stop.name)" })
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
$status.Text = 'Production route entries and development previews. Preview tests return to FROM after observation. Fullscreen exits on input.'
$status.SetBounds(20, 405, 520, 45)
$form.Controls.Add($status)

function Start-DestinationTest($isQueue) {
    $testExecutable = Join-Path $hostRepo 'artifacts\destination-jump\host\TheReachScreensaver.exe'
    if (@(Get-Process -Name TheReachScreensaver -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -eq $testExecutable }).Count -gt 0) {
        $status.Text = 'Exit the current test before starting another destination.'
        return
    }
    $launch.Enabled = $false
    $launchQueue.Enabled = $false
    try {
        $from = $stops[$fromBox.SelectedIndex]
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
            if (($tokens -match '^v(9|10|11)-stage').Count -gt 0 -and $previousId -ne $from.id) {
                $tokens += [string]$from.index
            }
            $routeArgs = '--reach-dev-queue {0} {1} {2} /s' -f [int]$from.index,
                ($tokens -join ','), [int]$duration.Value
        } else {
            $to = $targets[$toBox.SelectedIndex]
            if ($to.id -eq $from.id) { throw 'FROM and TO must be different itinerary stops.' }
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
        $process = [Diagnostics.Process]::Start($start)
        if ($null -eq $process) { throw 'Windows did not start the debug screensaver.' }
        $status.Text = "Launched test process $($process.Id). Move the mouse or press a key to exit."
    } catch {
        $status.Text = 'Launch failed.'
        [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, 'Destination Jump Testing') | Out-Null
    } finally { $launch.Enabled = $true; $launchQueue.Enabled = $true }
}
$launch.Add_Click({ Start-DestinationTest $false })
$launchQueue.Add_Click({ Start-DestinationTest $true })

if ($UiSelfTest) {
    $form.ShowInTaskbar = $false
    $form.Opacity = 0
    $form.Show()
    try {
        $toBox.SelectedIndex = 5
        $addQueueButton.PerformClick()
        $toBox.SelectedIndex = 4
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
        if ($queue.Count -ne 0 -or $queueBox.Items.Count -ne 0) { throw 'Clear did not empty the queue.' }
        foreach ($target in $stops) {
            $toBox.SelectedIndex = [array]::IndexOf($stops, $target)
            $addQueueButton.PerformClick()
            if ($queue[$queue.Count - 1].Id -ne $target.id -or $queue[$queue.Count - 1].Token -ne $target.token) {
                throw 'Production selection identity mismatch.'
            }
        }
        $clearQueueButton.PerformClick()
        foreach ($target in $itinerary.development) {
            $toBox.SelectedIndex = $stops.Count + [array]::IndexOf(@($itinerary.development), $target)
            $addQueueButton.PerformClick()
            if ($queue[$queue.Count - 1].Token -ne $target.token) { throw 'Development selection identity mismatch.' }
        }
        $clearQueueButton.PerformClick()
        Write-Output 'PASS production and development selections and destination queue UI Add, Remove, Up, Down, Clear'
    } finally { $form.Close() }
    return
}

[System.Windows.Forms.Application]::Run($form)
