# Maakt assets/milou.svg en assets/milou-staart.svg opnieuw uit tools/milou-tekenen.html (gebruikt Microsoft Edge).
$root = Split-Path -Parent $PSScriptRoot
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$page = ([Uri](Join-Path $PSScriptRoot 'milou-tekenen.html')).AbsoluteUri
$prof = Join-Path $env:TEMP 'milou-edge'
$tmp = Join-Path $env:TEMP 'milou-dom.html'
Start-Process $edge -Wait -NoNewWindow -RedirectStandardOutput $tmp -ArgumentList '--headless=new', '--disable-gpu', "--user-data-dir=`"$prof`"", '--virtual-time-budget=3000', '--dump-dom', $page
$dom = [IO.File]::ReadAllText($tmp)
$delen = [regex]::Matches($dom, '(?s)<svg [^>]*data-bestand="([^"]+)"[^>]*>.*?</svg>')
if ($delen.Count -ne 2) { throw 'Geen tekening gevonden' }
foreach ($d in $delen) {
  $naam = $d.Groups[1].Value
  $svg = $d.Value -replace ' data-bestand="[^"]+"', ''
  [IO.File]::WriteAllText((Join-Path $root "assets\$naam"), $svg, (New-Object Text.UTF8Encoding $false))
  "assets/$($naam): $([math]::Round($svg.Length / 1kb)) kB"
}
