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
| Grafana | http://localhost:3300 — `admin` / `admin` (a 3000 costuma estar ocupada) |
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

## Prints da entrega (pasta `docs/prints/`)

Trabalho de Guilherme Mestriner e Gabriel Wataru Waki. Tirados no Windows 11 + Docker Desktop (Kubernetes kubeadm, 1 nó) em 28/11/2026.

| # | Print | O que mostra |
|---|---|---|
| 01 | ![](prints/01-grafana-dashboard.png) | Painel **Saber+ — Produção** (Docker Compose) com tráfego |
| 02 | ![](prints/02-grafana-regras-de-alerta.png) | As 6 regras de alerta provisionadas no Grafana |
| 03 | ![](prints/03-grafana-alerta-disparado.png) | Alertas **disparando** com o MySQL derrubado de propósito |
| 03b | ![](prints/03b-grafana-dashboard-banco-fora.png) | Painel mostrando o banco **FORA** |
| 04 | ![](prints/04-grafana-ponto-de-contato.png) | Ponto de contato (webhook) |
| 05 | ![](prints/05-alerta-recebido-webhook.png) | O alerta **chegando** no webhook (`alert-receiver`) |
| 06 | ![](prints/06-prometheus-targets.png) | Prometheus coletando app, MySQL, cAdvisor, node, Grafana |
| 07 | ![](prints/07-prometheus-alertas-disparados.png) | Regras do Prometheus disparando |
| 08 | ![](prints/08-app-metrics.png) | `/metrics` da aplicação (prom-client) |
| 09 | ![](prints/09-docker-compose-ps.png) | `docker compose ps` |
| 10 | ![](prints/10-k8s-cluster-nos.png) | Cluster Kubernetes (`kubectl get nodes`) |
| 11 | ![](prints/11-k8s-recursos.png) | Tudo do namespace `saber-mais` (pods, services, deployments, PVCs...) |
| 12 | ![](prints/12-k8s-pods.png) | Pods rodando (2 réplicas do Saber+) |
| 13 | ![](prints/13-k8s-deployment.png) | `kubectl describe deployment saber-mais` |
| 14 | ![](prints/14-k8s-grafana-dashboard.png) | Painel do Grafana rodando **dentro do Kubernetes** |
| 15 | ![](prints/15-k8s-prometheus-targets.png) | Prometheus no k8s descobrindo pods e cAdvisor do kubelet |
| 16 | ![](prints/16-k8s-grafana-alertas.png) | Alertas no Grafana do k8s |
| 17 | ![](prints/17-github-actions-pipeline.png) | Pipeline do GitHub Actions verde (valida, imagem, deploy-k8s) |
| 18 | ![](prints/18-github-actions-deploy-k8s.png) | Etapas do deploy automático num cluster kind |

> Observação: no Docker Desktop do Windows o cAdvisor do compose só enxerga os grupos
> `/docker` (todos os containers) e `/kubepods` — por isso o painel mostra esses dois no compose
> e **um valor por pod** quando roda no Kubernetes (cAdvisor do kubelet).
