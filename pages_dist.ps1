Set-Location "D:\temp\ref-out-in-seminar"
# reconfigure Pages to serve from /dist so the deck itself is the site root
gh api repos/zanyardoit-cloud/ref-out-in-seminar/pages -X PUT -f "build_type=legacy" -f "source[branch]=main" -f "source[path]=/dist" | Out-Null
Write-Host "pages reconfigured to /dist"
Start-Sleep -Seconds 45
$r = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE root: {0}, deck-match: {1}" -f $r.StatusCode, ($r.Content -match "Passing Data Efficiently"))