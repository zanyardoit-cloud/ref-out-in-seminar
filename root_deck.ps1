Set-Location "D:\temp\ref-out-in-seminar"
# Root cause: repo-root index.html shadows docs/index.html on Pages.
# Fix: put the deck itself at repo-root index.html (Pages serves root /), keep docs/ for offline parity.
Copy-Item "dist\index.html" "index.html" -Force
Copy-Item "dist\deck.js" "deck.js" -Force
Copy-Item "dist\b612.woff2","dist\b612-700.woff2","dist\b612-mono.woff2","dist\plex-arabic.woff2" "." -Force
git add index.html deck.js b612.woff2 b612-700.woff2 b612-mono.woff2 plex-arabic.woff2
git -c user.name="Zanyar Mikaeel" -c user.email="zanyardoit-cloud@users.noreply.github.com" commit -m "serve deck directly at Pages root"
git push origin main
Start-Sleep -Seconds 50
$r = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE root: {0}, deck-match: {1}" -f $r.StatusCode, ($r.Content -match "Passing Data Efficiently"))