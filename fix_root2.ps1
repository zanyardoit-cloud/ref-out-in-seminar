Set-Location "D:\temp\ref-out-in-seminar"
# Move README out of the way so GitHub stops rendering it at the Pages root.
git mv README.md DECK-README.md
# Restore the redirect at repo root so Pages serves the deck, not the README
@"
<!DOCTYPE html><html><head><meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=index.html">
<title>ref / out / in seminar</title></head>
<body><p>Opening the deck… <a href="index.html">click here</a>.</p></body></html>
"@ | Out-File "index.html" -Encoding UTF8
git add -A
git -c user.name="Zanyar Mikaeel" -c user.email="zanyardoit-cloud@users.noreply.github.com" commit -m "Pages root serves the deck again"
git push origin main
Start-Sleep -Seconds 50
$r = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE root: {0}, is-deck: {1}" -f $r.StatusCode, ($r.Content -match "Passing Data Efficiently"))
$r2 = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/index.html" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE index.html: {0}, is-deck: {1}" -f $r2.StatusCode, ($r2.Content -match "Passing Data Efficiently"))