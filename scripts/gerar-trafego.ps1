# Gera tráfego no Saber+ para o painel do Grafana ter dados (bom para os prints).
#   .\scripts\gerar-trafego.ps1                 # docker compose (porta 3001)
#   .\scripts\gerar-trafego.ps1 -Url http://localhost:30001   # kubernetes
param(
  [string]$Url = "http://localhost:3001",
  [int]$Minutos = 5
)
$fim = (Get-Date).AddMinutes($Minutos)
$corpoErrado = '{"email":"professor@sabermais.local","senha":"senha-errada"}'
$corpoCerto  = '{"email":"professor@sabermais.local","senha":"Saber@2026"}'
Write-Host "Gerando tráfego em $Url por $Minutos minuto(s)... (Ctrl+C para parar)"
while ((Get-Date) -lt $fim) {
  try { Invoke-WebRequest "$Url/" -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  try { Invoke-WebRequest "$Url/healthz" -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  try { Invoke-WebRequest "$Url/readyz" -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  try { Invoke-WebRequest "$Url/professor/salas" -Headers @{Accept="application/json"} -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  try { Invoke-WebRequest "$Url/rota-que-nao-existe" -Headers @{Accept="application/json"} -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  if ((Get-Random -Maximum 4) -eq 0) {
    try { Invoke-WebRequest "$Url/login/professor" -Method POST -ContentType "application/json" -Body $corpoCerto -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  } else {
    try { Invoke-WebRequest "$Url/login/professor" -Method POST -ContentType "application/json" -Body $corpoErrado -UseBasicParsing -TimeoutSec 5 | Out-Null } catch {}
  }
  Start-Sleep -Milliseconds 300
}
Write-Host "Pronto."
