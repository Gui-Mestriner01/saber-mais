/* ==========================================================================
   MÉTRICAS PARA O PROMETHEUS (prom-client)

   O Prometheus visita GET /metrics a cada 15 s e guarda os números.
   O Grafana lê do Prometheus e desenha o painel + dispara os alertas.

   O que é medido:
   - padrão do Node: CPU, memória, event loop, garbage collector (nodejs_*, process_*)
   - HTTP: quantos pedidos por rota/status e quanto tempo cada um levou
   - Socket.io: quantas pessoas conectadas agora (sala ao vivo)
   - MySQL: conexões do pool (em uso, livres, na fila) e se o banco responde
   - Negócio: total de professores, turmas, alunos, atividades e respostas

   Rotas de saúde (usadas pelo Docker e pelo Kubernetes):
   - GET /healthz  → o processo está vivo (liveness)
   - GET /readyz   → o processo está vivo E o banco responde (readiness)
   ========================================================================== */
const client = require('prom-client');
const db = require('./db');

const registro = new client.Registry();
registro.setDefaultLabels({ app: 'saber-mais' });
client.collectDefaultMetrics({ register: registro });

// ---------- HTTP ----------
const pedidosHttp = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de pedidos HTTP recebidos',
  labelNames: ['method', 'route', 'status'],
  registers: [registro],
});

const duracaoHttp = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Tempo de resposta dos pedidos HTTP (segundos)',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [registro],
});

const pedidosEmAndamento = new client.Gauge({
  name: 'http_requests_in_flight',
  help: 'Pedidos HTTP sendo atendidos neste momento',
  registers: [registro],
});

// ---------- Negócio ----------
const loginsTotal = new client.Counter({
  name: 'sabermais_logins_total',
  help: 'Tentativas de login (professor, google, aluno) e o resultado',
  labelNames: ['tipo', 'resultado'],
  registers: [registro],
});

const respostasEnviadas = new client.Counter({
  name: 'sabermais_respostas_enviadas_total',
  help: 'Respostas de atividade enviadas pelos alunos',
  registers: [registro],
});

// ---------- Socket.io ----------
let ioRef = null;
new client.Gauge({
  name: 'sabermais_socket_conexoes_ativas',
  help: 'Conexões Socket.io abertas agora (sala ao vivo)',
  registers: [registro],
  collect() { this.set(ioRef ? ioRef.engine.clientsCount : 0); },
});

// ---------- MySQL ----------
const consulta = (sql) => new Promise((ok, falha) =>
  db.query(sql, (e, r) => (e ? falha(e) : ok(r))));

new client.Gauge({
  name: 'sabermais_db_pool_conexoes',
  help: 'Conexões do pool MySQL por estado',
  labelNames: ['estado'],
  registers: [registro],
  collect() {
    // mysql2 não expõe isso oficialmente; os campos internos existem há anos
    const todas = db._allConnections ? db._allConnections.length : 0;
    const livres = db._freeConnections ? db._freeConnections.length : 0;
    const fila = db._connectionQueue ? db._connectionQueue.length : 0;
    this.set({ estado: 'em_uso' }, todas - livres);
    this.set({ estado: 'livres' }, livres);
    this.set({ estado: 'na_fila' }, fila);
  },
});

const bancoNoAr = new client.Gauge({
  name: 'sabermais_db_up',
  help: '1 se o MySQL respondeu ao último teste, 0 se não',
  registers: [registro],
});

const duracaoBanco = new client.Gauge({
  name: 'sabermais_db_ping_seconds',
  help: 'Tempo do SELECT 1 no MySQL (segundos)',
  registers: [registro],
});

const totais = new client.Gauge({
  name: 'sabermais_registros_total',
  help: 'Quantidade de registros por tabela (professores, turmas, alunos...)',
  labelNames: ['tabela'],
  registers: [registro],
});

const CONTAGENS = {
  professores: `SELECT COUNT(*) AS n FROM usuario WHERE tipo_usuario = 'professor'`,
  turmas: `SELECT COUNT(*) AS n FROM sala`,
  alunos: `SELECT COUNT(*) AS n FROM aluno_sala`,
  atividades: `SELECT COUNT(*) AS n FROM atividade`,
  respostas: `SELECT COUNT(*) AS n FROM resposta_aluno`,
};

async function testarBanco() {
  const inicio = process.hrtime.bigint();
  try {
    await consulta('SELECT 1');
    duracaoBanco.set(Number(process.hrtime.bigint() - inicio) / 1e9);
    bancoNoAr.set(1);
    return true;
  } catch {
    bancoNoAr.set(0);
    return false;
  }
}

async function atualizarTotais() {
  for (const [tabela, sql] of Object.entries(CONTAGENS)) {
    try {
      const [linha] = await consulta(sql);
      totais.set({ tabela }, Number(linha.n) || 0);
    } catch { /* tabela ainda não existe: ignora */ }
  }
}

// O banco é medido de tempos em tempos (não a cada visita do Prometheus),
// assim o /metrics responde rápido mesmo se o MySQL estiver lento.
setInterval(testarBanco, 10_000).unref();
setInterval(atualizarTotais, 30_000).unref();
setTimeout(() => { testarBanco(); atualizarTotais(); }, 3_000).unref();

/* Nome da rota "genérico" (/atividade/:id em vez de /atividade/42),
   senão cada id viraria uma série nova no Prometheus. */
function nomeDaRota(req) {
  if (req.route && req.route.path) return (req.baseUrl || '') + req.route.path;
  if (req.path.startsWith('/uploads')) return '/uploads';
  if (req.path.startsWith('/assets') || /\.[a-z0-9]{2,5}$/i.test(req.path)) return 'arquivo_estatico';
  return 'sem_rota';
}

function middlewareHttp(req, res, next) {
  if (req.path === '/metrics') return next();
  pedidosEmAndamento.inc();
  const parar = duracaoHttp.startTimer();
  // 'close' também cobre pedidos que o navegador cancelou (sem 'finish')
  let contado = false;
  const terminou = () => { if (!contado) { contado = true; pedidosEmAndamento.dec(); } };
  res.on('close', terminou);
  res.on('finish', () => {
    const rotulos = { method: req.method, route: nomeDaRota(req), status: String(res.statusCode) };
    pedidosHttp.inc(rotulos);
    parar(rotulos);
    terminou();

    // contadores de negócio pelo caminho, sem mexer nas rotas
    const rota = rotulos.route;
    if (req.method === 'POST') {
      const tipo = { '/login/professor': 'professor', '/login/google': 'google', '/aluno/login': 'aluno', '/aluno/sala/entrar': 'aluno_sala' }[rota];
      if (tipo) loginsTotal.inc({ tipo, resultado: res.statusCode < 400 ? 'sucesso' : 'falha' });
      if (rota.startsWith('/atividade/:id/resposta') && res.statusCode < 400) respostasEnviadas.inc();
    }
  });
  next();
}

function ligarMetricas(app, io) {
  ioRef = io;
  app.use(middlewareHttp);

  /* Quem pode ler as métricas (25/12/2026): no Docker e no Kubernetes
     (MODO_LOCAL=1) o Prometheus lê à vontade. No site público (Hostinger)
     elas ficavam abertas para qualquer um; agora só com METRICS_TOKEN no
     .env e o cabeçalho "Authorization: Bearer <token>". Sem token, 404. */
  app.get('/metrics', async (req, res) => {
    const aberto = process.env.MODO_LOCAL === '1' || process.env.METRICS_ABERTO === '1';
    const token = process.env.METRICS_TOKEN;
    const veio = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!aberto && !(token && veio && veio === token)) return res.status(404).end();
    res.set('Content-Type', registro.contentType);
    res.set('Cache-Control', 'no-store');
    res.end(await registro.metrics());
  });

  app.get('/healthz', (req, res) => res.set('Cache-Control', 'no-store').json({ status: 'ok' }));

  app.get('/readyz', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const ok = await testarBanco();
    res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'banco_fora' });
  });
}

module.exports = { ligarMetricas, registro };
