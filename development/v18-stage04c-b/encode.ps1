param([Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference='Stop'
$runs="$PSScriptRoot/../runs"; $mine="$runs/v18-stage04c-b/video"; $media="$PSScriptRoot/media"
$tag='SDSS-III DR8 via astroML, redshift space. Illustrative galaxies. Local review only.'
$x264=@('-c:v','libx264','-threads','8','-pix_fmt','yuv420p','-preset','medium','-crf','16','-x264-params','intra-refresh=1:keyint=240:scenecut=0','-movflags','+faststart')
foreach($job in @(@('approach','refined-approach.mp4','real time'),@('overview','refined-complete-8x.mp4','8x time lapse'))){
 & $Encoder -hide_banner -loglevel error -y -framerate 30 -i "$mine/$($job[0])/%d.jpg" @x264 -metadata "title=Stage 04C-B candidate, $($job[2]) | $tag" "$media/$($job[1])"
 if($LASTEXITCODE){throw 'Encoder failed'}
}
# Original Concept B above, refined candidate below, same clock. Uses retained 04B frames read only.
& $Encoder -hide_banner -loglevel error -y -framerate 30 -i "$runs/v18-stage04b-final/motion/%d.jpg" -framerate 30 -i "$mine/approach/%d.jpg" -filter_complex '[0:v]scale=2560:480[a];[1:v]scale=2560:480[b];[a][b]vstack=shortest=1' @x264 -metadata "title=Original Concept B above, Stage 04C-B below, real time | $tag" "$media/original-above-refined-below.mp4"
if($LASTEXITCODE){throw 'Encoder failed'}
