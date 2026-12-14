Add-Type -AssemblyName System.Drawing
$dir = Join-Path $PSScriptRoot 'media'
foreach ($name in @('baseline-face', 'corrected-face', 'comparison-board')) {
    $bmpPath = Join-Path $dir ($name + '.bmp')
    $jpgPath = Join-Path $dir ($name + '-board.jpg')
    $bmp = [System.Drawing.Bitmap]::FromFile($bmpPath)
    $bmp.Save($jpgPath, [System.Drawing.Imaging.ImageFormat]::Jpeg)
    $bmp.Dispose()
    Write-Output "Wrote $jpgPath"
}