param([Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference='Stop'
$source="$PSScriptRoot/../runs/v18-stage05b-2b/video"
$tag='DESI DR1 Iron v1.5 BGS Bright, redshift space. Illustrative galaxies. Local review only.'
foreach($job in @(@('approach','bootes-approach-realtime.mp4','real time'),@('complete','bootes-complete-8x.mp4','8x time lapse'))){
 & $Encoder -hide_banner -loglevel error -y -framerate 30 -i "$source/$($job[0])/%d.jpg" -c:v libx264 -threads 8 -pix_fmt yuv420p -preset medium -crf 16 -x264-params intra-refresh=1:keyint=240:scenecut=0 -movflags +faststart -metadata "title=Bootes Void, Stage 05B-2B, $($job[2]) | $tag" "$PSScriptRoot/media/$($job[1])"
 if($LASTEXITCODE){throw 'Encoder failed'}
}
