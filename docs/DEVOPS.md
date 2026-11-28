# Saber+ em produção — Docker, Kubernetes, Prometheus e Grafana

Trabalho de DevOps (B2) feito em cima do TCC **Saber+**.

## Arquitetura

```
                 ┌──────────────── Docker Compose / Kubernetes ────────────────┐
 navegador ───▶  │  saber-mais (Node/Express + React + Socket.io)  ──▶  MySQL 8.4 │
                 │        │ /metrics                                  │          │
                 │        ▼                                           ▼          │
                 │   Prometheus ◀── cAdvisor (containers)     mysqld-exporter    │
                 │        │      ◀── node-exporter (máquina)                     │
                 │        ▼                                                      │
                 │     Grafana ── painel "Saber+ — Produção" + 6 alertas ──▶ webhook (alert-receiver)
                 └───────────────────────────────────────────────────────────────┘
```

| Peça | Arquivo |
|---|---|
| Imagem do projeto (multi-stage) | `Dockerfile`, `.dockerignore` |
| Instrumentação (prom-client) | `backend/metricas.js` (ligado no `backend/server.js`) |
| Banco inicial | `infra/mysql/01-schema.sql` (+ usuário do exporter) |
| Docker Compose | `docker-compose.yml`, `.env.example` |
| Prometheus | `infra/prometheus/prometheus.yml`, `infra/prometheus/alertas.yml` |
| Grafana (datasource, painel, alertas, contato) | `infra/grafana/` |
| Kubernetes | `k8s/` (kustomize) |
| Pipeline automático | `.github/workflows/devops.yml` |

### Métricas expostas em `GET /metrics`
- **HTTP**: `http_requests_total{method,route,status}`, `http_request_duration_seconds` (histograma), `http_requests_in_flight`
- **Node.js**: CPU, memória, heap, event loop lag, GC (`collectDefaultMetrics`)
- **Banco**: `sabermais_db_up`, `sabermais_db_ping_seconds`, `sabermais_db_pool_conexoes{estado}`
- **Negócio**: `sabermais_registros_total{tabela}` (professores, turmas, alunos, atividades, respostas), `sabermais_logins_total{tipo,resultado}`, `sabermais_respostas_enviadas_total`, `sabermais_socket_conexoes_ativas`

Rotas de saúde: `GET /healthz` (liveness) e `GET /readyz` (readiness — testa o MySQL).

### Alertas (Grafana envia; Prometheus também mostra em /alerts)
| Alerta | Condição |
|---|---|
| Saber+ fora do ar | nenhuma réplica respondendo por 1 min |
| MySQL não responde | `sabermais_db_up` = 0 por 1 min |
| Taxa de erro 5xx alta | > 5% por 2 min |
| Latência p95 alta | > 1 s por 5 min |
| Memória alta no Node | > 400 MB por 5 min |
| CPU alta em container | > 80% de um núcleo por 5 min |

Os alertas vão para o ponto de contato **Equipe Saber+** (webhook → container `alert-receiver`).
Para receber no Discord: Grafana → Alerting → Contact points → editar → tipo *Discord* → colar a URL do webhook do canal.

---

## 1. Rodando com Docker Compose (Windows + Docker Desktop)

```powershell
git clone https://github.com/Gui-Mestriner01/saber-mais
cd saber-mais
copy .env.example .env          # opcional, tudo tem valor padrão
docker compose up -d --build
docker compose ps               # tudo "healthy"/"running"
```

| Serviço | Endereço |
|---|---|
| Saber+ | http://localhost:3001 — `professor@sabermais.local` / `Saber@2026` |
| Prometheus | http://localhost:9090 (Status → Targets) |
| Grafana | http://localhost:3000 — `admin` / `admin` |
| cAdvisor | http://localhost:8080 |

Gerar movimento no painel: `.\scripts\gerar-trafego.ps1`
Testar alerta: `.\scripts\testar-alerta.ps1` e depois `docker compose logs alert-receiver`
Desligar: `docker compose down` (com `-v` apaga o banco)

## 2. Rodando no Kubernetes (Docker Desktop → Settings → Kubernetes → Enable)

```powershell
.\scripts\subir-k8s.ps1
# ou na mão:
docker build -t saber-mais:1.0 .
kubectl apply -k k8s/
kubectl -n saber-mais get pods -w
```

| Serviço | Endereço |
|---|---|
| Saber+ (2 réplicas) | http://localhost:30001 |
| Prometheus | http://localhost:30090 |
| Grafana | http://localhost:30030 |

O que tem no cluster (namespace `saber-mais`):
- `StatefulSet/mysql` com disco persistente (PVC) + sidecar `mysqld-exporter`
- `Deployment/saber-mais` com 2 réplicas, rolling update sem queda, startup/liveness/readiness probes, limites de CPU/memória, initContainer que espera o MySQL
- `Deployment/prometheus` com RBAC para descobrir os pods sozinho (anotações `prometheus.io/*`) e ler o cAdvisor do kubelet
- `Deployment/grafana` com tudo provisionado por ConfigMap
- `k8s/extra/hpa.yaml` (opcional) — autoescala 2→5 réplicas pela CPU

Testar alerta: `.\scripts\testar-alerta.ps1 -K8s` e `kubectl -n saber-mais logs -f deploy/alert-receiver`
Apagar tudo: `kubectl delete namespace saber-mais`

## 3. Provisionamento automático (GitHub Actions)

A cada `push`, o workflow `.github/workflows/devops.yml`:
1. **valida** o compose, as regras/config do Prometheus (promtool) e os manifests (kustomize + kubeconform);
2. **builda e publica** a imagem em `ghcr.io/gui-mestriner01/saber-mais:latest`;
3. **sobe um cluster Kubernetes (kind)** dentro do Actions, aplica `k8s/`, espera os rollouts e testa `/readyz`, `/metrics`, os targets do Prometheus e o painel + alertas do Grafana.

---

## Prints para a entrega (checklist)

1. **Grafana** – painel *Saber+ — Produção* com dados (rode o `gerar-trafego.ps1` antes)
2. **Grafana** – Alerting → Alert rules mostrando os 6 alertas (um em *Firing* depois do `testar-alerta.ps1`)
3. **Alerta enviado** – log do `alert-receiver` com o JSON que o Grafana mandou
4. **Prometheus** – Status → Targets com tudo *UP*
5. **Kubernetes** – `kubectl get nodes -o wide` e `kubectl -n saber-mais get all,pvc`
6. **Deployment** – `kubectl -n saber-mais describe deploy saber-mais` (ou a aba Containers/Kubernetes do Docker Desktop)
7. **GitHub Actions** – execução verde do workflow *DevOps - build, deploy e monitoramento*
8. **Docker Compose** – `docker compose ps` com os containers rodando
