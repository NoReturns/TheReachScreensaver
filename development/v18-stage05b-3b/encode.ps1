param([Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference='Stop'
$source="$PSScriptRoot/../runs/v18-stage05b-3b/video"
$tag='Observed sky positions, cluster depth statistically reconstructed. Illustrative galaxies. Local review only.'
foreach($job in @(@('approach','coma-approach-realtime.mp4','real time'),@('complete','coma-complete-8x.mp4','8x time lapse'))){
 & $Encoder -hide_banner -loglevel error -y -framerate 30 -i "$source/$($job[0])/%d.jpg" -c:v libx264 -threads 8 -pix_fmt yuv420p -preset medium -crf 16 -x264-params intra-refresh=1:keyint=240:scenecut=0 -movflags +faststart -metadata "title=Coma Cluster, Stage 05B-3B, $($job[2]) | $tag" "$PSScriptRoot/media/$($job[1])"
 if($LASTEXITCODE){throw 'Encoder failed'}
}
