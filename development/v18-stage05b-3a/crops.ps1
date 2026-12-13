Add-Type -AssemblyName System.Drawing
Set-Location $PSScriptRoot
$labels='overview','approach','analytic','cloud1','cloud2','hybrid','cloud5','near','seam'
$sheet=[Drawing.Bitmap]::new(1440,270*$labels.Count)
$g=[Drawing.Graphics]::FromImage($sheet)
$i=0
foreach($label in $labels){
 $image=[Drawing.Bitmap]::new("$PWD/media/$label.png")
 $g.DrawImage($image,0,270*$i,1440,270)
 $g.DrawString($label,[Drawing.SystemFonts]::CaptionFont,[Drawing.Brushes]::White,10,270*$i+6)
 $x=if($label -eq 'seam'){1410}elseif($label -eq 'near'){2780}else{2370}
 $crop=$image.Clone([Drawing.Rectangle]::new($x,330,1020,432),$image.PixelFormat)
 $crop.Save("$PWD/media/$label-crop.png",[Drawing.Imaging.ImageFormat]::Png)
 $crop.Dispose()
 if($label -in 'cloud2','cloud5'){
  $side=$image.Clone([Drawing.Rectangle]::new(470,330,410,342),$image.PixelFormat)
  $side.Save("$PWD/media/$label-side.png",[Drawing.Imaging.ImageFormat]::Png)
  $side.Dispose()
 }
 $image.Dispose()
 $i++
}
$g.Dispose()
$sheet.Save("$PWD/media/index.png",[Drawing.Imaging.ImageFormat]::Png)
$sheet.Dispose()
