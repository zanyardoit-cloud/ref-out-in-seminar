Set-Location "D:\temp\ref-out-in-seminar"
New-Item -ItemType File -Path "dist\.nojekyll" -Force | Out-Null
git add dist/.nojekyll
git -c user.name="Zanyar Mikaeel" -c user.email="zanyardoit-cloud@users.noreply.github.com" commit -m "add .nojekyll for Pages"
git push origin main
Start-Sleep -Seconds 45
$r = Invoke-WebRequest -Uri "https://zanyardoit-cloud.github.io/ref-out-in-seminar/index.html" -UseBasicParsing -TimeoutSec 15
Write-Host ("LIVE index: {0}, length {1}, deck-match: {2}" -f $r.StatusCode, $r.Content.Length, ($r.Content -match "Passing Data Efficiently"))