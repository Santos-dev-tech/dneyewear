$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:8080/')
$listener.Start()
Write-Host 'DN Eyewear server running at http://localhost:8080'
$root = 'C:\Users\ADMIN\.gemini\antigravity-ide\scratch\optical-hms'
while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $path = $ctx.Request.Url.LocalPath
    if ($path -eq '/') { $path = '/index.html' }
    $filePath = Join-Path $root ($path.Replace('/','\'))
    $resp = $ctx.Response
    if (Test-Path $filePath) {
        $ext = [System.IO.Path]::GetExtension($filePath)
        $mimeTypes = @{
            '.html' = 'text/html;charset=utf-8'
            '.css'  = 'text/css;charset=utf-8'
            '.js'   = 'application/javascript;charset=utf-8'
            '.json' = 'application/json'
            '.png'  = 'image/png'
            '.jpg'  = 'image/jpeg'
            '.svg'  = 'image/svg+xml'
        }
        $resp.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
        $resp.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
    } else {
        $resp.StatusCode = 404
        $msg = [System.Text.Encoding]::UTF8.GetBytes('Not found')
        $resp.OutputStream.Write($msg, 0, $msg.Length)
    }
    $resp.OutputStream.Close()
}
