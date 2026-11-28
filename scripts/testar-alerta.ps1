# Derruba o MySQL por alguns minutos para o alerta "MySQL não responde" disparar.
#   .\scripts\testar-alerta.ps1            # docker compose
#   .\scripts\testar-alerta.ps1 -K8s       # kubernetes
param([switch]$K8s, [int]$Minutos = 3)

if ($K8s) {
  kubectl -n saber-mais scale statefulset/mysql --replicas=0
} else {
  docker compose stop mysql
}
Write-Host "MySQL parado. Em ~1-2 min o alerta fica 'Firing' no Grafana (Alerting > Alert rules)."
Write-Host "Veja a notificação chegando:"
if ($K8s) { Write-Host "   kubectl -n saber-mais logs -f deploy/alert-receiver" }
else      { Write-Host "   docker compose logs -f alert-receiver" }

Start-Sleep -Seconds ($Minutos * 60)

if ($K8s) {
  kubectl -n saber-mais scale statefulset/mysql --replicas=1
} else {
  docker compose start mysql
}
Write-Host "MySQL ligado de novo. O alerta volta para 'Normal' e o Grafana manda o aviso de resolvido."
