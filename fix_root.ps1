Set-Location "D:\temp\ref-out-in-seminar"
# rename docs/README.md -> docs/HOME.md so GitHub stops rendering it as the Pages root
git mv docs/README.md docs/HOME.md
# make docs/index.html the deck (it already is) and add a tiny redirect page at repo root index
@"
<!DOCTYPE html><html><head><meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=index.html">
<title>ref / out / in seminar</title></head>
<body><p>Opening the deck… <a href="index.html">click here</a>.</p></body></html>
"@ | Out-File "index.html" -Encoding UTF8
git add index.html docs
git -c user.name="Zanyar Mikaeel" -c user.email="zanyardoit-cloud@users.noreply.github.com" commit -m "root index redirects to deck; stop README rendering at Pages root"
git push origin main
Start-Sleep -Seconds 50
$r = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE root: {0}, is-deck-redirect: {1}" -f $r.StatusCode, ($r.Content -match "Opening the deck"))
$r2 = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/index.html" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE deck: {0}, deck-match: {1}" -f $r2.StatusCode, ($r2.Content -match "Passing Data Efficiently"))