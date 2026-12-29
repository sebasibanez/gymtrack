# Servidor local solo para probar la app en este PC
param([int]$Port = 8765)
$root = $PSScriptRoot
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.webmanifest' = 'application/manifest+json' }
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "http://localhost:$Port/"
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $name = $ctx.Request.Url.AbsolutePath.TrimStart('/')
    if (-not $name) { $name = 'index.html' }
    $path = [System.IO.Path]::GetFullPath((Join-Path $root $name))
    $type = $types[[System.IO.Path]::GetExtension($path)]
    if ($type -and $path.StartsWith($root + '\') -and (Test-Path -LiteralPath $path -PathType Leaf)) {
      $bytes = [System.IO.File]::ReadAllBytes($path)
      $ctx.Response.ContentType = $type
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
  } catch {
    Write-Host $_
  } finally {
    $ctx.Response.Close()
  }
}
