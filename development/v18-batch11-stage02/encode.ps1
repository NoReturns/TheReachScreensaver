param(
  [string]$FramesDir,
  [string]$OutMp4 = "evidence/continuity.mp4"
)
if (-not $FramesDir) { throw "FramesDir required" }
$fps = 30
$pattern = Join-Path $FramesDir "f-%04d.jpg"
if (-not (Test-Path $pattern.Replace("%04d", "0000"))) {
  Get-ChildItem $FramesDir -Filter "f-*.jpg" | Select-Object -First 1 | Out-Null
}
ffmpeg -y -hide_banner -loglevel error -framerate $fps -i $pattern -c:v libx264 -pix_fmt yuv420p -crf 18 $OutMp4
Write-Host "Wrote $OutMp4"