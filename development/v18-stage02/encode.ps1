param([Parameter(Mandatory)][string]$Encoder)
$ErrorActionPreference='Stop'
$dir=Join-Path $PSScriptRoot 'media'
New-Item -ItemType Directory -Force $dir | Out-Null
$frames=Join-Path $PSScriptRoot '..\runs\v18-stage02-motion'
$options=@('-hide_banner','-loglevel','error','-n','-framerate','30','-i',(Join-Path $frames 'normal%d.jpg'),'-framerate','30','-i',(Join-Path $frames 'delayed%d.jpg'))
$video=@('-c:v','libx264','-threads','6','-pix_fmt','yuv420p','-preset','fast','-crf','14','-movflags','+faststart')
# Join after rendering. Small ticks in the gutters mark the two viewport boundaries.
$band='pad=1536:416:0:16:color=0x0b1521,drawbox=x=511:y=2:w=2:h=14:c=0x90e6e2:t=fill,drawbox=x=1023:y=2:w=2:h=14:c=0x90e6e2:t=fill,drawbox=x=511:y=400:w=2:h=14:c=0x90e6e2:t=fill,drawbox=x=1023:y=400:w=2:h=14:c=0x90e6e2:t=fill'
& $Encoder @options -filter_complex "[0:v]$band[top];[1:v]$band[bottom];[top][bottom]vstack=inputs=2" @video -metadata 'title=Stage 02 synthetic panorama - ready above, delayed below' (Join-Path $dir 'panorama.mp4')
if ($LASTEXITCODE) { throw 'Motion encoding failed' }
