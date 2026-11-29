import json, sys
DS = {"type": "prometheus", "uid": "prometheus"}
pid = [0]
def nid():
    pid[0] += 1; return pid[0]

def alvo(expr, legenda="", ref="A", instant=False):
    t = {"datasource": DS, "expr": expr, "legendFormat": legenda, "refId": ref, "range": not instant}
    if instant: t["instant"] = True
    return t

def stat(titulo, expr, x, y, w=4, h=4, unidade="none", thresholds=None, mapeamento=None, legenda="", decimais=None):
    p = {"id": nid(), "type": "stat", "title": titulo, "datasource": DS,
         "gridPos": {"x": x, "y": y, "w": w, "h": h},
         "targets": [alvo(expr, legenda)],
         "options": {"reduceOptions": {"calcs": ["lastNotNull"], "fields": "", "values": False},
                     "colorMode": "background", "graphMode": "area", "textMode": "auto", "justifyMode": "center"},
         "fieldConfig": {"defaults": {"unit": unidade, "color": {"mode": "thresholds"},
                        "thresholds": {"mode": "absolute", "steps": thresholds or [{"color": "blue", "value": None}]},
                        "mappings": mapeamento or []}, "overrides": []}}
    if decimais is not None: p["fieldConfig"]["defaults"]["decimals"] = decimais
    return p

def serie(titulo, alvos, x, y, w=12, h=8, unidade="none", empilhar=False):
    return {"id": nid(), "type": "timeseries", "title": titulo, "datasource": DS,
            "gridPos": {"x": x, "y": y, "w": w, "h": h}, "targets": alvos,
            "options": {"legend": {"displayMode": "list", "placement": "bottom", "showLegend": True},
                        "tooltip": {"mode": "multi", "sort": "desc"}},
            "fieldConfig": {"defaults": {"unit": unidade, "custom": {"lineWidth": 2, "fillOpacity": 15,
                            "showPoints": "never", "stacking": {"mode": "normal" if empilhar else "none"}}},
                            "overrides": []}}

def linha(titulo, y):
    return {"id": nid(), "type": "row", "title": titulo, "collapsed": False,
            "gridPos": {"x": 0, "y": y, "w": 24, "h": 1}, "panels": []}

UPDOWN = [{"type": "value", "options": {"0": {"text": "FORA", "color": "red"}, "1": {"text": "NO AR", "color": "green"}}}]
VERDE_VERM = [{"color": "red", "value": None}, {"color": "green", "value": 1}]
J = 'job="saber-mais"'
P = []
y = 0
P.append(linha("Saber+ — visão geral", y)); y += 1
P.append(stat("Aplicação", f'clamp_max(sum(up{{{J}}}), 1)', 0, y, mapeamento=UPDOWN, thresholds=VERDE_VERM))
P.append(stat("Banco (MySQL)", 'min(sabermais_db_up)', 4, y, mapeamento=UPDOWN, thresholds=VERDE_VERM))
P.append(stat("Réplicas no ar", f'sum(up{{{J}}})', 8, y, thresholds=[{"color": "red", "value": None}, {"color": "green", "value": 1}]))
P.append(stat("Pedidos/s", f'sum(rate(http_requests_total{{{J}}}[1m]))', 12, y, unidade="reqps", decimais=2))
P.append(stat("Erros 5xx", f'(sum(rate(http_requests_total{{{J},status=~"5.."}}[5m])) or vector(0)) / clamp_min(sum(rate(http_requests_total{{{J}}}[5m])), 0.001)', 16, y, unidade="percentunit",
              thresholds=[{"color": "green", "value": None}, {"color": "orange", "value": 0.01}, {"color": "red", "value": 0.05}], decimais=2))
P.append(stat("Latência p95", f'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket{{{J}}}[5m])))', 20, y, unidade="s",
              thresholds=[{"color": "green", "value": None}, {"color": "orange", "value": 0.5}, {"color": "red", "value": 1}], decimais=3))
y += 4
for i, (tab, nome) in enumerate([("professores", "Professores"), ("turmas", "Turmas"), ("alunos", "Alunos"), ("atividades", "Atividades"), ("respostas", "Respostas")]):
    P.append(stat(nome, f'max(sabermais_registros_total{{tabela="{tab}"}})', i * 4, y, h=3))
P.append(stat("Ao vivo (sockets)", 'sum(sabermais_socket_conexoes_ativas)', 20, y, h=3))
y += 3

P.append(linha("HTTP", y)); y += 1
P.append(serie("Pedidos por segundo (por status)", [alvo(f'sum by (status) (rate(http_requests_total{{{J}}}[1m]))', "{{status}}")], 0, y, unidade="reqps", empilhar=True))
P.append(serie("Tempo de resposta (p50 / p95 / p99)", [
    alvo(f'histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket{{{J}}}[5m])))', "p50", "A"),
    alvo(f'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket{{{J}}}[5m])))', "p95", "B"),
    alvo(f'histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{{{J}}}[5m])))', "p99", "C")], 12, y, unidade="s"))
y += 8
P.append(serie("Top 10 rotas mais chamadas", [alvo(f'topk(10, sum by (method, route) (rate(http_requests_total{{{J},route!~"arquivo_estatico|/healthz|/readyz"}}[5m])))', "{{method}} {{route}}")], 0, y, unidade="reqps"))
P.append(serie("Logins e respostas enviadas", [
    alvo('sum by (tipo, resultado) (increase(sabermais_logins_total[5m]))', "login {{tipo}} - {{resultado}}", "A"),
    alvo('sum(increase(sabermais_respostas_enviadas_total[5m]))', "respostas enviadas", "B")], 12, y))
y += 8

P.append(linha("Processo Node.js", y)); y += 1
P.append(serie("Memória (RSS e heap)", [
    alvo(f'process_resident_memory_bytes{{{J}}}', "RSS {{instance}}", "A"),
    alvo(f'nodejs_heap_size_used_bytes{{{J}}}', "heap usado {{instance}}", "B")], 0, y, w=8, unidade="bytes"))
P.append(serie("CPU do processo", [alvo(f'rate(process_cpu_seconds_total{{{J}}}[1m])', "{{instance}}")], 8, y, w=8, unidade="percentunit"))
P.append(serie("Event loop lag (p99)", [alvo(f'nodejs_eventloop_lag_p99_seconds{{{J}}}', "{{instance}}")], 16, y, w=8, unidade="s"))
y += 8
P.append(serie("Pool de conexões MySQL", [alvo('sum by (estado) (sabermais_db_pool_conexoes)', "{{estado}}")], 0, y, w=8))
P.append(serie("Ping no banco", [alvo('max(sabermais_db_ping_seconds)', "SELECT 1")], 8, y, w=8, unidade="s"))
P.append(serie("Pedidos em andamento", [alvo('sum(http_requests_in_flight)', "em andamento")], 16, y, w=8))
y += 8

P.append(linha("Containers (cAdvisor)", y)); y += 1
C = 'id!="/",container!="POD"'
# Kubernetes: um valor por pod. Docker Compose (Docker Desktop): o cAdvisor só enxerga os grupos
# "/docker" (todos os containers do compose) e "/kubepods" (todo o cluster).
SEL_POD = 'pod!="",container!="POD"'
SEL_GRUPO = 'id=~"/docker|/kubepods/kubepods"'
def cad(metrica, rate=True):
    f = (lambda sel: "rate(" + metrica + "{" + sel + "}[1m])") if rate else (lambda sel: metrica + "{" + sel + "}")
    return "sum by (pod) (" + f(SEL_POD) + ") or sum by (id) (" + f(SEL_GRUPO) + ")"
P.append(serie("CPU por container / pod", [alvo(cad("container_cpu_usage_seconds_total"), "{{pod}}{{id}}")], 0, y, w=8, unidade="percentunit"))
P.append(serie("Memória por container / pod", [alvo(cad("container_memory_working_set_bytes", False), "{{pod}}{{id}}")], 8, y, w=8, unidade="bytes"))
P.append(serie("Rede recebida por pod", [alvo(cad("container_network_receive_bytes_total"), "{{pod}}{{id}}")], 16, y, w=8, unidade="Bps"))
y += 8

P.append(linha("MySQL (mysqld-exporter)", y)); y += 1
P.append(stat("MySQL exporter", 'max(mysql_up)', 0, y, w=4, h=8, mapeamento=UPDOWN, thresholds=VERDE_VERM))
P.append(serie("Consultas por segundo", [alvo('sum(rate(mysql_global_status_queries[1m]))', "queries/s")], 4, y, w=10, unidade="ops"))
P.append(serie("Conexões no MySQL", [alvo('sum(mysql_global_status_threads_connected)', "conectadas", "A"),
                                      alvo('sum(mysql_global_status_threads_running)', "executando", "B")], 14, y, w=10))
y += 8

dash = {"uid": "saber-mais", "title": "Saber+ — Produção", "tags": ["saber-mais", "tcc"],
        "timezone": "browser", "schemaVersion": 39, "version": 1, "refresh": "10s",
        "time": {"from": "now-30m", "to": "now"}, "editable": True, "graphTooltip": 1,
        "panels": P, "templating": {"list": []}, "annotations": {"list": []}}
json.dump(dash, open(sys.argv[1], "w"), indent=2, ensure_ascii=False)
print(len(P), "painéis")
