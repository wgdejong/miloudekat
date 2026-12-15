# Maakt assets/milou.svg opnieuw uit tools/milou-tekenen.html (gebruikt Microsoft Edge).
$root = Split-Path -Parent $PSScriptRoot
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$page = ([Uri](Join-Path $PSScriptRoot 'milou-tekenen.html')).AbsoluteUri
$prof = Join-Path $env:TEMP 'milou-edge'
$tmp = Join-Path $env:TEMP 'milou-dom.html'
Start-Process $edge -Wait -NoNewWindow -RedirectStandardOutput $tmp -ArgumentList '--headless=new', '--disable-gpu', "--user-data-dir=`"$prof`"", '--virtual-time-budget=3000', '--dump-dom', $page
$dom = [IO.File]::ReadAllText($tmp)
$m = [regex]::Match($dom, '(?s)<svg .*</svg>')
if (-not $m.Success) { throw 'Geen tekening gevonden' }
[IO.File]::WriteAllText((Join-Path $root 'assets\milou.svg'), $m.Value, (New-Object Text.UTF8Encoding $false))
"assets/milou.svg: $([math]::Round($m.Length / 1kb)) kB"
