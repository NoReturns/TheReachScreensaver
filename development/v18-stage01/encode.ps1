param([Parameter(Mandatory)][string]$Frames,[Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference = 'Stop'
$dir = Join-Path $PSScriptRoot 'evidence'
$opts = @('-hide_banner','-loglevel','error','-n','-framerate','30','-i',(Join-Path $Frames 'candidate-%d.jpg'))
$video = @('-c:v','libx264','-threads','6','-pix_fmt','yuv420p','-preset','fast','-crf','14','-movflags','+faststart')
& $Encoder @opts @video -metadata 'title=Synthetic fork - Stage 01 single view' (Join-Path $dir 'candidate.mp4')
if ($LASTEXITCODE) { throw 'Candidate encoding failed' }
& $Encoder @opts -framerate 30 -i (Join-Path $Frames 'control-%d.jpg') -filter_complex '[1:v]scale=832:468:flags=lanczos[left];[0:v]scale=832:468:flags=lanczos[right];[left][right]hstack=inputs=2' @video -metadata 'title=Synthetic region - Control left, candidate right' (Join-Path $dir 'control-left-candidate-right.mp4')
if ($LASTEXITCODE) { throw 'Comparison encoding failed' }
