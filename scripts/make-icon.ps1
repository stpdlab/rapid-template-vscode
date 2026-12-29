# Rendert eine SVG (Standard: images/icon.svg) in ein gleichnamiges PNG (nur Windows, nutzt WPF).
# Unterstuetzt bewusst nur <path>-Elemente - mehr verwendet das Icon nicht.
param([string]$Source = (Join-Path $PSScriptRoot '../images/icon.svg'))
Add-Type -AssemblyName PresentationCore, WindowsBase

$target = [System.IO.Path]::ChangeExtension((Resolve-Path $Source).Path, '.png')
[xml]$svg = Get-Content $Source -Raw
$brushes = [System.Windows.Media.BrushConverter]::new()

$visual = [System.Windows.Media.DrawingVisual]::new()
$context = $visual.RenderOpen()
foreach ($path in $svg.svg.path) {
    $fill = if ($path.fill -and $path.fill -ne 'none') { $brushes.ConvertFromString($path.fill) }
    $pen = $null
    if ($path.stroke) {
        $pen = [System.Windows.Media.Pen]::new($brushes.ConvertFromString($path.stroke), [double]$path.'stroke-width')
        if ($path.'stroke-linecap' -eq 'round') { $pen.StartLineCap = 'Round'; $pen.EndLineCap = 'Round' }
        if ($path.'stroke-linejoin' -eq 'round') { $pen.LineJoin = 'Round' }
    }
    $context.DrawGeometry($fill, $pen, [System.Windows.Media.Geometry]::Parse($path.d))
}
$context.Close()

$bitmap = [System.Windows.Media.Imaging.RenderTargetBitmap]::new(256, 256, 96, 96, [System.Windows.Media.PixelFormats]::Pbgra32)
$bitmap.Render($visual)
$encoder = [System.Windows.Media.Imaging.PngBitmapEncoder]::new()
$encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
$stream = [System.IO.File]::Create($target)
try { $encoder.Save($stream) } finally { $stream.Dispose() }
