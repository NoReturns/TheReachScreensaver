param([Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference='Stop'
$frames=Get-ChildItem "$PSScriptRoot/../runs" -Directory -Filter 'v18-stage04a-motion-*' | Sort-Object Name | Select-Object -Last 1
if (!(Test-Path "$($frames.FullName)/result.json")) {throw 'Missing motion evidence'}
& $Encoder -hide_banner -loglevel error -n -framerate 30 -i "$($frames.FullName)/%d.jpg" -c:v libx264 -threads 5 -pix_fmt yuv420p -preset fast -crf 13 -movflags +faststart -metadata 'title=SDSS DR8 via astroML | Sloan Great Wall window | redshift space, illustrative galaxies' "$PSScriptRoot/media/window.mp4"
if ($LASTEXITCODE) {throw 'Encoder failed'}
