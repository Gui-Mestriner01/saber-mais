# Sobe o Saber+ no Kubernetes do Docker Desktop (ou kind).
#   .\scripts\subir-k8s.ps1
$ErrorActionPreference = "Stop"

Write-Host "1/4 Build da imagem saber-mais:1.0"
docker build -t saber-mais:1.0 .

# Se o cluster for kind (Docker Desktop novo pode usar kind), a imagem precisa ser carregada
$contexto = kubectl config current-context
if ($contexto -like "kind-*") {
  $cluster = $contexto.Substring(5)
  Write-Host "   cluster kind '$cluster' detectado: carregando a imagem"
  kind load docker-image saber-mais:1.0 --name $cluster
}

Write-Host "2/4 Aplicando os manifests (k8s/)"
kubectl apply -k k8s/

Write-Host "3/4 Esperando tudo ficar pronto (o MySQL demora ~1 min na primeira vez)"
kubectl -n saber-mais rollout status statefulset/mysql --timeout=300s
kubectl -n saber-mais rollout status deploy/saber-mais --timeout=300s
kubectl -n saber-mais rollout status deploy/prometheus --timeout=180s
kubectl -n saber-mais rollout status deploy/grafana --timeout=180s

Write-Host "4/4 Pronto!"
kubectl -n saber-mais get pods,svc,pvc -o wide
Write-Host ""
Write-Host "Saber+ ....... http://localhost:30001"
Write-Host "Prometheus ... http://localhost:30090"
Write-Host "Grafana ...... http://localhost:30030  (admin / admin)"
