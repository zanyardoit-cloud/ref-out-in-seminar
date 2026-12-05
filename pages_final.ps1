Set-Location "D:\temp\ref-out-in-seminar"
# move deck to docs root, README becomes docs/README.md (rendered on the repo page)
New-Item -ItemType Directory -Force -Path "docs" | Out-Null
Copy-Item "dist\index.html" "docs\index.html" -Force
Copy-Item "dist\deck.js" "docs\deck.js" -Force
Copy-Item "dist\b612.woff2","dist\b612-700.woff2","dist\b612-mono.woff2","dist\plex-arabic.woff2" "docs\" -Force
Copy-Item "README.md" "docs\README.md" -Force
New-Item -ItemType File -Path "docs\.nojekyll" -Force | Out-Null
git add docs
git -c user.name="Zanyar Mikaeel" -c user.email="zanyardoit-cloud@users.noreply.github.com" commit -m "docs: deck + readme at docs root"
git push origin main
Start-Sleep -Seconds 50
$r = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE root: {0}, deck-match: {1}, is-readme: {2}" -f $r.StatusCode, ($r.Content -match "Passing Data Efficiently"), ($r.Content -match "seminar web deck"))
$r2 = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/index.html" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE index.html: {0}, deck-match: {1}" -f $r2.StatusCode, ($r2.Content -match "Passing Data Efficiently"))