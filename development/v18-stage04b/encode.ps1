param([Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference='Stop'
$base="$PSScriptRoot/../runs/v18-stage04b-final"
foreach ($job in @(@('motion','through-the-wall.mp4','real time'),@('overview','through-the-wall-8x.mp4','8x time lapse'))) {
 if (!(Test-Path "$base/$($job[0])/motion.json")) {throw "Missing $($job[0])"}
 & $Encoder -hide_banner -loglevel error -y -framerate 30 -i "$base/$($job[0])/%d.jpg" -c:v libx264 -threads 6 -pix_fmt yuv420p -preset medium -crf 16 -x264-params intra-refresh=1:keyint=240:scenecut=0 -movflags +faststart -metadata "title=Stage 04B concept B, $($job[2]) | SDSS DR8 via astroML, redshift space, illustrative galaxies" "$PSScriptRoot/media/$($job[1])"
 if ($LASTEXITCODE) {throw 'Encoder failed'}
}
