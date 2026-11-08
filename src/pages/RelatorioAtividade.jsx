import { useState, useEffect } from 'react';
import {
  ArrowLeft, Check, X, Minus, Users, Percent, ChevronRight, ChevronDown, Save,
  Maximize2, Minimize2, Calendar, Clock,
  ListChecks, CheckCircle2, Link2, Palette, PenLine, ClipboardList,
  ArrowDownUp, LayoutGrid, Shapes, Download, ZoomIn, ImageOff, UserX, PartyPopper
} from 'lucide-react';
import { API } from '../api';
import { formatarDuracao } from '../tempo';

// Texto de um lado do "ligar" ({ tipo: 'texto' | 'imagem', conteudo })
const textoDoLado = (lado) => (lado?.tipo === 'imagem' ? '(imagem)' : String(lado?.conteudo ?? lado?.texto ?? ''));

/* --------------------------------------------------------------------------
   A PINTURA QUE O ALUNO ENTREGOU (31/10/2026)

   Antes o professor via o JSON cru ({"url_pintura": "https://..."}), porque a
   tela só sabia ler os campos "url" e "imagem" — e a pintura é guardada em
   "url_pintura". Agora aparece a prévia, dá para ampliar e para baixar.

   O download passa pelo servidor (/professor/resposta/:id/pintura): a imagem
   fica no Cloudinary, em outro domínio, e aí o atributo "download" do HTML é
   ignorado pelo navegador — o arquivo abriria numa aba com nome de código.
   -------------------------------------------------------------------------- */
function PinturaEntregue({ url, respostaId, nomeAluno, tituloAtividade }) {
  const [ampliada, setAmpliada] = useState(false);
  const [quebrou, setQuebrou] = useState(false);
  const [baixando, setBaixando] = useState(false);
  const [erroBaixar, setErroBaixar] = useState('');

  const baixar = async () => {
    setErroBaixar('');
    setBaixando(true);
    try {
      const res = await fetch(`${API}/professor/resposta/${respostaId}/pintura`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.erro || 'Não consegui baixar agora.');
      }
      const blob = await res.blob();
      const nome = (res.headers.get('content-disposition') || '').match(/filename="([^"]+)"/)?.[1]
        || `pintura-${nomeAluno}.png`;
      const endereco = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = endereco;
      link.download = nome;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(endereco), 1000);
    } catch (e) {
      setErroBaixar(e.message);
    } finally {
      setBaixando(false);
    }
  };

  if (!url) {
    return (
      <div className="pintura-sem-imagem">
        <ImageOff size={22} strokeWidth={1.8} />
        <p>Esta entrega chegou sem imagem. Peça para o aluno enviar de novo.</p>
      </div>
    );
  }

  return (
    <div className="pintura-entrega">
      {quebrou ? (
        <div className="pintura-sem-imagem">
          <ImageOff size={22} strokeWidth={1.8} />
          <p>Não consegui carregar a imagem desta entrega. Tente baixar ou recarregue a página.</p>
        </div>
      ) : (
        <button className="pintura-previa" onClick={() => setAmpliada(true)} title="Clique para ampliar">
          <img src={url} alt={`Pintura de ${nomeAluno}`} onError={() => setQuebrou(true)} />
          <span className="pintura-lupa"><ZoomIn size={16} strokeWidth={2.2} /> Ampliar</span>
        </button>
      )}

      <div className="pintura-acoes">
        <button className="pintura-btn" onClick={baixar} disabled={baixando}>
          <Download size={15} strokeWidth={2} /> {baixando ? 'Baixando...' : 'Baixar a pintura'}
        </button>
        {erroBaixar && <span className="pintura-erro">{erroBaixar}</span>}
      </div>

      {ampliada && (
        <div className="pintura-lightbox" onClick={() => setAmpliada(false)} role="dialog" aria-label="Pintura ampliada">
          <img src={url} alt={`Pintura de ${nomeAluno} — ${tituloAtividade || ''}`} onClick={(e) => e.stopPropagation()} />
          <button className="pintura-fechar" onClick={() => setAmpliada(false)}>Fechar</button>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   RELATÓRIO DE UMA ATIVIDADE

   Duas visões, porque são dois trabalhos diferentes:
   - "Visão geral": pergunta por pergunta, quantos alunos marcaram cada
     alternativa. Serve para o professor perceber onde a turma travou.
   - "Por aluno": a prova de cada aluno, com campo de nota para a
     correção manual.
   ========================================================================== */

// Lidas dos tokens em index.css, para que o modo daltonismo do menu de
// acessibilidade também troque a cor de "certo" e "errado" aqui.
const VERDE    = 'var(--verde)';
const VERMELHO = 'var(--vermelho)';
const AZUL     = 'var(--azul)';

function IconeDoTipo({ tipo, size = 20 }) {
  const props = { size, strokeWidth: 1.75 };
  if (tipo === 'quiz')            return <ListChecks {...props} />;
  if (tipo === 'v_f')             return <CheckCircle2 {...props} />;
  if (tipo === 'ligar')           return <Link2 {...props} />;
  if (tipo === 'pintura')         return <Palette {...props} />;
  if (tipo === 'resposta_aberta') return <PenLine {...props} />;
  if (tipo === 'ordenar')         return <ArrowDownUp {...props} />;
  if (tipo === 'memoria')         return <LayoutGrid {...props} />;
  if (tipo === 'grupos')          return <Shapes {...props} />;
  return <ClipboardList {...props} />;
}

// As letras que aparecem do lado de cada alternativa
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];

// As datas do banco vêm como "2026-09-18 10:00:00"
function formatarData(bruto, comHora = false) {
  if (!bruto) return null;
  // Aceita tanto o texto do banco quanto um Date já pronto
  const d = bruto instanceof Date ? bruto : new Date(bruto.toString().replace(' ', 'T'));
  if (isNaN(d)) return null;
  return comHora
    ? d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('pt-BR');
}

function RelatorioAtividade({ atividade, respostas, onVoltar, onAtualizarResposta }) {
  const [aba, setAba] = useState('geral');
  const [alunoAberto, setAlunoAberto] = useState(null);

  // Quais perguntas estão abertas. Numa prova curta abre tudo; numa longa
  // começa fechada, senão o professor rola a página sem fim.
  const [perguntasAbertas, setPerguntasAbertas] = useState(null);

  const tipo = atividade.tipo;
  const totalAlunos = respostas.length;

  /* ------------------------------------------------------------------------
     QUEM AINDA NÃO FEZ (06/11/2026)

     A pergunta do dia a dia da professora é "de quem eu tenho que cobrar?".
     O relatório só mostrava quem tinha respondido. Agora ele busca a lista
     da sala e mostra quem falta — pelo nome, que é como a resposta fica
     guardada. Sala temporária não tem lista (os alunos entram sem cadastro),
     e aí essa parte simplesmente não aparece.
     ------------------------------------------------------------------------ */
  const [listaDaSala, setListaDaSala] = useState(null);
  useEffect(() => {
    if (!atividade?.sala_id) return;
    let vivo = true;
    fetch(`${API}/professor/sala/${atividade.sala_id}/alunos`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(r => (r.ok ? r.json() : []))
      .then(lista => { if (vivo) setListaDaSala(Array.isArray(lista) ? lista : []); })
      .catch(() => { if (vivo) setListaDaSala([]); });
    return () => { vivo = false; };
  }, [atividade?.sala_id]);

  const normalizar = (t) => String(t || '').trim().toLocaleLowerCase('pt-BR');
  const jaFizeram = new Set(respostas.map(r => normalizar(r.nome_aluno)));
  const faltam = (listaDaSala || [])
    .filter(a => !jaFizeram.has(normalizar(a.nome_aluno)))
    .sort((a, b) => String(a.nome_aluno).localeCompare(String(b.nome_aluno), 'pt-BR'));
  const tamanhoDaSala = listaDaSala ? listaDaSala.length : 0;

  // Quando a turma começou e terminou de responder
  const datasEnvio = respostas
    .map(r => r.criado_em)
    .filter(Boolean)
    .map(d => new Date(d.toString().replace(' ', 'T')))
    .filter(d => !isNaN(d))
    .sort((a, b) => a - b);

  const primeiraResposta = datasEnvio[0] || null;
  const ultimaResposta   = datasEnvio[datasEnvio.length - 1] || null;

  /* ------------------------------------------------------------------------
     LEITURA DAS PERGUNTAS
     O quiz guarda { perguntas: [...] }; o V/F guarda o array direto.
     ------------------------------------------------------------------------ */
  const perguntas = tipo === 'quiz'
    ? (atividade.conteudo?.perguntas || [])
    : Array.isArray(atividade.conteudo) ? atividade.conteudo : [];

  /* Colocar em ordem, separar em grupos e ligar (27/10/2026): não têm
     "perguntas", mas têm itens. A visão geral mostra, item por item, quantos
     alunos acertaram — assim o professor vê o que a turma não entendeu. */
  const conteudo = atividade.conteudo || {};
  const itensDaAtividade =
    tipo === 'ordenar' ? (conteudo.itens || []).map((texto, k) => ({ texto, detalhe: `Lugar certo: ${k + 1}º`, chave: texto }))
    : tipo === 'grupos' ? (conteudo.grupos || []).flatMap(g => (g.itens || []).map(texto => ({ texto, detalhe: `Grupo certo: ${g.nome}`, chave: texto })))
    : tipo === 'ligar' ? (conteudo.pares || []).map((par, k) => ({
        texto: textoDoLado(par.ladoA), detalhe: `Liga com: ${textoDoLado(par.ladoB)}`, chave: k,
      }))
    : [];
  const porItem = itensDaAtividade.length > 0;

  const temVisaoPorPergunta = ((tipo === 'quiz' || tipo === 'v_f') && perguntas.length > 0) || porItem;

  /* ------------------------------------------------------------------------
     QUIZ: quantos alunos marcaram cada alternativa
     ------------------------------------------------------------------------ */
  const analisarQuiz = () => perguntas.map((pergunta, i) => {
    /* Puzzle (pôr em ordem, 25/10/2026): o servidor guarda as posições que
       o aluno deu (0, 1, 2...). Acertou se ficou 0, 1, 2... na sequência. */
    if (pergunta.tipo === 'puzzle') {
      const total = (pergunta.itens || []).length;
      let semResposta = 0, acertaram = 0, fora = 0;
      respostas.forEach(r => {
        const posicoes = r.resposta?.respostas?.[i] ?? r.resposta?.respostas?.[String(i)];
        if (!Array.isArray(posicoes) || posicoes.length === 0) { semResposta++; return; }
        if (posicoes.length === total && posicoes.every((v, k) => Number(v) === k)) acertaram++;
        else fora++;
      });
      return {
        texto: pergunta.texto || `Pergunta ${i + 1}`,
        detalhe: `Puzzle · ordem certa: ${(pergunta.itens || []).join(' → ')}`,
        opcoes: [
          { rotulo: 'Montou na ordem certa', quantidade: acertaram, correta: true },
          { rotulo: 'Montou fora de ordem', quantidade: fora, correta: false },
        ],
        semResposta,
        acertaram,
      };
    }

    const alternativas = pergunta.alternativas || [];
    // Verdadeiro ou falso dentro do quiz: sem as letras A/B na frente.
    const ehVF = pergunta.tipo === 'v_f';
    const contagem = alternativas.map(() => 0);
    let semResposta = 0;
    let acertaram = 0;

    const corretas = alternativas
      .map((alt, idx) => (alt.correta ? idx : null))
      .filter(idx => idx !== null);

    respostas.forEach(r => {
      // as chaves viram texto quando o JSON é salvo no banco
      const escolhidas = r.resposta?.respostas?.[i] ?? r.resposta?.respostas?.[String(i)];

      if (!Array.isArray(escolhidas) || escolhidas.length === 0) {
        semResposta++;
        return;
      }

      escolhidas.forEach(idx => {
        if (contagem[idx] !== undefined) contagem[idx]++;
      });

      const acertou =
        corretas.length === escolhidas.length &&
        corretas.every(c => escolhidas.includes(c));
      if (acertou) acertaram++;
    });

    return {
      texto: pergunta.texto || `Pergunta ${i + 1}`,
      detalhe: ehVF ? 'Verdadeiro ou falso' : null,
      opcoes: alternativas.map((alt, idx) => ({
        rotulo: ehVF ? (alt.texto || '') : `${LETRAS[idx]}. ${alt.texto || '(sem texto)'}`,
        quantidade: contagem[idx],
        correta: !!alt.correta,
      })),
      semResposta,
      acertaram,
    };
  });

  /* ------------------------------------------------------------------------
     VERDADEIRO OU FALSO: quantos marcaram V e quantos marcaram F
     ------------------------------------------------------------------------ */
  const analisarVF = () => perguntas.map((pergunta, i) => {
    let verdadeiro = 0;
    let falso = 0;
    let semResposta = 0;

    respostas.forEach(r => {
      const item = Array.isArray(r.resposta) ? r.resposta[i] : null;
      const valor = item?.resposta_aluno;

      if (valor === 'V') verdadeiro++;
      else if (valor === 'F') falso++;
      else semResposta++;
    });

    const correta = pergunta.resposta_correta;

    return {
      texto: pergunta.texto || `Pergunta ${i + 1}`,
      opcoes: [
        { rotulo: 'Verdadeiro', quantidade: verdadeiro, correta: correta === 'V' },
        { rotulo: 'Falso',      quantidade: falso,      correta: correta === 'F' },
      ],
      semResposta,
      acertaram: correta === 'V' ? verdadeiro : falso,
    };
  });

  const analisarItens = () => itensDaAtividade.map(item => {
    let acertaram = 0, erraram = 0, semResposta = 0;
    respostas.forEach(r => {
      const dado = r.resposta || {};
      let certo = null;
      if (tipo === 'ligar') {
        const conexoes = Array.isArray(dado.conexoes) ? dado.conexoes : [];
        const ligou = conexoes.find(x => Number(x.parIdA) === item.chave);
        certo = ligou ? Number(ligou.parIdB) === item.chave : null;
      } else {
        const it = (dado.itens || []).find(x => x.texto === item.chave);
        if (!it) certo = null;
        else if (tipo === 'ordenar') certo = it.posicaoAluno === it.posicaoCerta;
        else certo = it.grupoAluno === null || it.grupoAluno === undefined ? null : it.grupoAluno === it.grupoCerto;
      }
      if (certo === null) semResposta++;
      else if (certo) acertaram++;
      else erraram++;
    });
    return {
      texto: item.texto,
      detalhe: item.detalhe,
      opcoes: [
        { rotulo: 'Acertou', quantidade: acertaram, correta: true },
        { rotulo: 'Errou', quantidade: erraram, correta: false },
      ],
      semResposta,
      acertaram,
    };
  });

  const analise = !temVisaoPorPergunta ? [] : porItem ? analisarItens() : tipo === 'quiz' ? analisarQuiz() : analisarVF();

  // Média de acerto da turma, considerando todas as perguntas
  const mediaAcerto = analise.length > 0 && totalAlunos > 0
    ? Math.round(
        (analise.reduce((soma, p) => soma + p.acertaram, 0) / (analise.length * totalAlunos)) * 100
      )
    : null;

  // Na primeira renderização decide quem começa aberta
  const abertasIniciais = analise.length > 0 && analise.length <= 3
    ? analise.map((_, i) => i)
    : [];

  const abertas = perguntasAbertas ?? abertasIniciais;

  const alternarPergunta = (i) => {
    setPerguntasAbertas(
      abertas.includes(i) ? abertas.filter(x => x !== i) : [...abertas, i]
    );
  };

  const abrirTodas   = () => setPerguntasAbertas(analise.map((_, i) => i));
  const fecharTodas  = () => setPerguntasAbertas([]);
  const todasAbertas = analise.length > 0 && abertas.length === analise.length;

  // A pergunta que mais derrubou a turma. Só vale apontar se ela for
  // realmente a pior — com empate, não faz sentido eleger uma.
  const perguntaMaisDificil = (() => {
    if (analise.length < 2) return null;
    const menor = Math.min(...analise.map(p => p.acertaram));
    const quantasNoMenor = analise.filter(p => p.acertaram === menor).length;
    if (quantasNoMenor > 1) return null;
    return analise.findIndex(p => p.acertaram === menor);
  })();

  return (
    <>
      <button className="rel-voltar" onClick={onVoltar}>
        <ArrowLeft size={15} strokeWidth={1.75} /> Voltar aos relatórios
      </button>

      <div className="rel-detalhe-header">
        <h2><IconeDoTipo tipo={tipo} /> {atividade.titulo}</h2>
        <p>{atividade.nome_sala} · {atividade.serie} · {atividade.materia}</p>

        <div className="rel-datas">
          <span>
            <Calendar size={14} strokeWidth={1.75} />
            Lançada em {formatarData(atividade.criado_em) || 'data não registrada'}
          </span>
          {primeiraResposta && (
            <span>
              <Clock size={14} strokeWidth={1.75} />
              Primeira resposta em {formatarData(primeiraResposta, true)}
            </span>
          )}
          {ultimaResposta && primeiraResposta && ultimaResposta.getTime() !== primeiraResposta.getTime() && (
            <span>
              <Clock size={14} strokeWidth={1.75} />
              Última em {formatarData(ultimaResposta, true)}
            </span>
          )}
        </div>

        {tamanhoDaSala > 0 && (
          <p className="rel-quem-fez">
            <strong>{Math.min(totalAlunos, tamanhoDaSala)} de {tamanhoDaSala}</strong> alunos já fizeram
            {faltam.length > 0
              ? <> · <button className="rel-link-faltam" onClick={() => setAba('alunos')}>ver quem falta ({faltam.length})</button></>
              : <> · <span className="rel-todos">todos fizeram</span></>}
          </p>
        )}
      </div>

      {/* ABAS */}
      <div className="rel-abas">
        <button
          className={`rel-aba ${aba === 'geral' ? 'ativa' : ''}`}
          onClick={() => setAba('geral')}
          disabled={!temVisaoPorPergunta}
          title={temVisaoPorPergunta ? '' : 'Esta atividade não tem alternativas para somar'}
        >
          Visão geral
        </button>
        <button
          className={`rel-aba ${aba === 'alunos' ? 'ativa' : ''}`}
          onClick={() => setAba('alunos')}
        >
          Por aluno <span className="rel-aba-num">{totalAlunos}</span>
        </button>
      </div>

      {/* ====================================================================
          VISÃO GERAL — pergunta por pergunta
          ==================================================================== */}
      {aba === 'geral' && (
        !temVisaoPorPergunta ? (
          <div className="rel-vazio">
            <p>
              Esta atividade não tem alternativas para somar. Use a aba
              &ldquo;Por aluno&rdquo; para ver e corrigir cada entrega.
            </p>
          </div>
        ) : (
          <>
            <div className="resumo-grid">
              <div className="resumo-card turmas">
                <div className="resumo-icone"><Users size={20} strokeWidth={1.75} /></div>
                <div className="resumo-texto">
                  <strong>{totalAlunos}</strong>
                  <p>{totalAlunos === 1 ? 'Aluno respondeu' : 'Alunos responderam'}</p>
                </div>
              </div>

              <div className="resumo-card entregas">
                <div className="resumo-icone"><Percent size={20} strokeWidth={1.75} /></div>
                <div className="resumo-texto">
                  <strong>{mediaAcerto}%</strong>
                  <p>De acerto na turma</p>
                </div>
              </div>

              <div className="resumo-card alunos">
                <div className="resumo-icone"><ClipboardList size={20} strokeWidth={1.75} /></div>
                <div className="resumo-texto">
                  <strong>{porItem ? analise.length : perguntas.length}</strong>
                  <p>{porItem ? (analise.length === 1 ? 'Item' : 'Itens') : (perguntas.length === 1 ? 'Pergunta' : 'Perguntas')}</p>
                </div>
              </div>
            </div>

            <div className="perguntas-barra">
              <span className="perguntas-barra-titulo">
                {porItem ? 'Item por item' : 'Pergunta por pergunta'}
                <em>{analise.length} {porItem ? (analise.length === 1 ? 'item' : 'itens') : (analise.length === 1 ? 'pergunta' : 'perguntas')}</em>
              </span>

              <button
                className="perguntas-barra-btn"
                onClick={todasAbertas ? fecharTodas : abrirTodas}
              >
                {todasAbertas
                  ? <><Minimize2 size={15} strokeWidth={2} /> Recolher todas</>
                  : <><Maximize2 size={15} strokeWidth={2} /> Expandir todas</>
                }
              </button>
            </div>

            <div className="perguntas-lista">
              {analise.map((p, i) => {
                const pctAcerto = totalAlunos > 0 ? Math.round((p.acertaram / totalAlunos) * 100) : 0;
                const dificil = perguntaMaisDificil !== null && i === perguntaMaisDificil && pctAcerto < 60;

                const aberta = abertas.includes(i);

                return (
                  <section key={i} className={`pergunta-card ${dificil ? 'dificil' : ''} ${aberta ? 'aberta' : ''}`}>
                    <button className="pergunta-topo" onClick={() => alternarPergunta(i)}>
                      <span className="pergunta-num">{i + 1}</span>
                      <h3>
                        {p.texto}
                        {p.detalhe && <small className="pergunta-detalhe">{p.detalhe}</small>}
                      </h3>
                      <span
                        className="pergunta-acerto"
                        style={{
                          background: pctAcerto >= 60 ? 'var(--verde-lavado)' : 'var(--vermelho-lavado)',
                          color: pctAcerto >= 60 ? VERDE : VERMELHO
                        }}
                      >
                        {pctAcerto}% acertou
                      </span>
                      <ChevronDown className="pergunta-seta" size={18} strokeWidth={2.2} />
                    </button>

                    {/* Fechada, mostra só a faixinha com a divisão das respostas */}
                    {!aberta && (
                      <div className="pergunta-resumo" title="Como a turma se dividiu">
                        {p.opcoes.map((op, oi) => (
                          op.quantidade > 0 && (
                            <span
                              key={oi}
                              style={{
                                width: `${(op.quantidade / Math.max(totalAlunos, 1)) * 100}%`,
                                background: op.correta ? VERDE : AZUL
                              }}
                            />
                          )
                        ))}
                      </div>
                    )}

                    {aberta && dificil && (
                      <p className="pergunta-alerta">
                        Foi a pergunta que a turma mais errou — pode valer retomar esse assunto.
                      </p>
                    )}

                    {aberta && (
                    <div className="opcoes-lista">
                      {p.opcoes.map((op, oi) => {
                        const pct = totalAlunos > 0 ? (op.quantidade / totalAlunos) * 100 : 0;
                        return (
                          <div key={oi} className={`opcao-linha ${op.correta ? 'certa' : ''}`}>
                            <div className="opcao-cabecalho">
                              <span className="opcao-rotulo">
                                {op.correta && (
                                  <span className="opcao-selo" title="Alternativa correta">
                                    <Check size={12} strokeWidth={3} />
                                  </span>
                                )}
                                {op.rotulo}
                              </span>
                              <span className="opcao-valor">
                                {op.quantidade} <em>({Math.round(pct)}%)</em>
                              </span>
                            </div>
                            <div className="opcao-trilho">
                              <div
                                className="opcao-barra"
                                style={{
                                  width: `${pct}%`,
                                  background: op.correta ? VERDE : AZUL
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}

                      {p.semResposta > 0 && (
                        <p className="opcao-nota">
                          {p.semResposta} {p.semResposta === 1 ? 'aluno deixou' : 'alunos deixaram'} em branco
                        </p>
                      )}
                    </div>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )
      )}

      {/* ====================================================================
          POR ALUNO — correção manual
          ==================================================================== */}
      {aba === 'alunos' && faltam.length > 0 && (
        <section className="rel-faltam-bloco" aria-label="Alunos que ainda não fizeram">
          <h3><UserX size={17} strokeWidth={2} /> Ainda não fizeram ({faltam.length})</h3>
          <ul>
            {faltam.map(a => <li key={a.id || a.nome_aluno}>{a.nome_aluno}</li>)}
          </ul>
        </section>
      )}
      {aba === 'alunos' && tamanhoDaSala > 0 && faltam.length === 0 && respostas.length > 0 && (
        <p className="rel-todos-bloco"><PartyPopper size={17} strokeWidth={2} /> Todos os alunos da sala já fizeram esta atividade.</p>
      )}

      {aba === 'alunos' && (
        respostas.length === 0 ? (
          <div className="rel-vazio">
            <p>Nenhum aluno respondeu esta atividade ainda.</p>
          </div>
        ) : (
          <div className="alunos-lista">
            {respostas.map(resp => (
              <CartaoAluno
                key={resp.id}
                resposta={resp}
                atividade={atividade}
                perguntas={perguntas}
                aberto={alunoAberto === resp.id}
                onAbrir={() => setAlunoAberto(alunoAberto === resp.id ? null : resp.id)}
                onSalvo={onAtualizarResposta}
              />
            ))}
          </div>
        )
      )}
    </>
  );
}

/* ==========================================================================
   UM ALUNO: as respostas dele e o campo de nota
   ========================================================================== */
function CartaoAluno({ resposta, atividade, perguntas, aberto, onAbrir, onSalvo }) {
  const [nota, setNota] = useState(resposta.nota ?? '');
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState('');

  const tipo = atividade.tipo;

  const salvarCorrecao = async () => {
    setErro('');
    const valor = nota === '' ? null : Number(nota);

    if (valor !== null && (isNaN(valor) || valor < 0 || valor > 10)) {
      setErro('A nota precisa ser de 0 a 10.');
      return;
    }

    setSalvando(true);
    try {
      const res = await fetch(`${API}/professor/resposta/${resposta.id}/corrigir`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ nota: valor })
      });

      const data = await res.json();

      if (!res.ok) {
        setErro(data.erro || 'Não foi possível salvar.');
        return;
      }

      onSalvo(resposta.id, { nota: valor, corrigido: valor !== null });
      setSalvo(true);
      setTimeout(() => setSalvo(false), 2000);
    } catch {
      setErro('Sem conexão com o servidor.');
    } finally {
      setSalvando(false);
    }
  };

  // Monta a lista de "pergunta → o que o aluno marcou"
  const linhas = () => {
    if (tipo === 'quiz') {
      return perguntas.map((pergunta, i) => {
        const escolhidas = resposta.resposta?.respostas?.[i] ?? resposta.resposta?.respostas?.[String(i)] ?? [];

        // Puzzle: a ordem que o aluno montou × a ordem certa
        if (pergunta.tipo === 'puzzle') {
          const itens = pergunta.itens || [];
          const montou = Array.isArray(escolhidas) && escolhidas.length ? escolhidas.map(k => itens[k]).filter(Boolean).join(' → ') : null;
          const certo = Array.isArray(escolhidas) && escolhidas.length === itens.length && escolhidas.every((v, k) => Number(v) === k);
          return {
            pergunta: pergunta.texto || `Pergunta ${i + 1}`,
            escolha: montou,
            correto: itens.join(' → '),
            estado: montou === null ? 'branco' : certo ? 'certo' : 'errado',
          };
        }

        const alternativas = pergunta.alternativas || [];
        const letra = (idx) => (pergunta.tipo === 'v_f' ? '' : `${LETRAS[idx]}. `);
        const corretas = alternativas.map((a, idx) => (a.correta ? idx : null)).filter(x => x !== null);

        const acertou =
          Array.isArray(escolhidas) &&
          corretas.length === escolhidas.length &&
          corretas.every(c => escolhidas.includes(c));

        const textoEscolhido = Array.isArray(escolhidas) && escolhidas.length > 0
          ? escolhidas.map(idx => `${letra(idx)}${alternativas[idx]?.texto || ''}`).join(' · ')
          : null;

        const textoCorreto = corretas.map(idx => `${letra(idx)}${alternativas[idx]?.texto || ''}`).join(' · ');

        return {
          pergunta: pergunta.texto || `Pergunta ${i + 1}`,
          escolha: textoEscolhido,
          correto: textoCorreto,
          estado: textoEscolhido === null ? 'branco' : acertou ? 'certo' : 'errado',
        };
      });
    }

    if (tipo === 'v_f') {
      return perguntas.map((pergunta, i) => {
        const item = Array.isArray(resposta.resposta) ? resposta.resposta[i] : null;
        const valor = item?.resposta_aluno;
        const nomes = { V: 'Verdadeiro', F: 'Falso' };

        return {
          pergunta: pergunta.texto || `Pergunta ${i + 1}`,
          escolha: nomes[valor] || null,
          correto: nomes[pergunta.resposta_correta] || '',
          estado: !valor ? 'branco' : valor === pergunta.resposta_correta ? 'certo' : 'errado',
        };
      });
    }

    // Ligar: cada par com o que o aluno ligou e o certo
    if (tipo === 'ligar') {
      const pares = atividade.conteudo?.pares || [];
      const conexoes = Array.isArray(resposta.resposta?.conexoes) ? resposta.resposta.conexoes : [];
      return pares.map((par, k) => {
        const ligou = conexoes.find(x => Number(x.parIdA) === k);
        return {
          pergunta: textoDoLado(par.ladoA),
          escolha: ligou ? textoDoLado(pares[ligou.parIdB]?.ladoB) : null,
          correto: textoDoLado(par.ladoB),
          estado: !ligou ? 'branco' : Number(ligou.parIdB) === k ? 'certo' : 'errado',
        };
      });
    }

    // Colocar em ordem: cada item com a posição que o aluno deu e a certa
    if (tipo === 'ordenar' && Array.isArray(resposta.resposta?.itens)) {
      return resposta.resposta.itens.map(it => ({
        pergunta: it.texto,
        escolha: `${it.posicaoAluno}º lugar`,
        correto: `${it.posicaoCerta}º lugar`,
        estado: it.posicaoAluno === it.posicaoCerta ? 'certo' : 'errado',
      }));
    }

    // Separar em grupos: cada item com o grupo escolhido e o certo
    if (tipo === 'grupos' && Array.isArray(resposta.resposta?.itens)) {
      const nomes = resposta.resposta.grupos || [];
      return resposta.resposta.itens.map(it => ({
        pergunta: it.texto,
        escolha: nomes[it.grupoAluno] ?? `Grupo ${Number(it.grupoAluno) + 1}`,
        correto: nomes[it.grupoCerto] ?? `Grupo ${Number(it.grupoCerto) + 1}`,
        estado: it.grupoAluno === it.grupoCerto ? 'certo' : 'errado',
      }));
    }

    return [];
  };

  const detalhes = linhas();

  // Pintura e resposta aberta não têm gabarito: mostra o que o aluno mandou
  const conteudoLivre = () => {
    const r = resposta.resposta;

    // Pintura: a imagem fica em "url_pintura". Sem este caso, a tela caía no
    // JSON cru lá embaixo — era o que o professor via até 31/10/2026.
    if (atividade?.tipo === 'pintura' || (r && typeof r === 'object' && r.url_pintura)) {
      return (
        <PinturaEntregue
          url={(r && (r.url_pintura || r.url || r.imagem)) || null}
          respostaId={resposta.id}
          nomeAluno={resposta.nome_aluno}
          tituloAtividade={atividade?.titulo}
        />
      );
    }

    if (!r) return null;
    if (typeof r === 'string' && r.startsWith('http')) {
      return <img className="resposta-imagem" src={r} alt="Resposta do aluno" />;
    }
    if (typeof r === 'string') return <p className="resposta-texto">{r}</p>;
    if (r.url || r.imagem) {
      return <img className="resposta-imagem" src={r.url || r.imagem} alt="Resposta do aluno" />;
    }
    if (r.texto) return <p className="resposta-texto">{r.texto}</p>;
    // Resposta aberta: uma resposta escrita por pergunta
    if (Array.isArray(r.respostas) && r.respostas.every(x => x && typeof x === 'object' && 'texto' in x)) {
      return (
        <ol className="aberta-revisao">
          {r.respostas.map((x, i) => (
            <li key={i}>
              <strong>{i + 1}. {x.pergunta}</strong>
              {x.texto ? <p>{x.texto}</p> : <p className="vazia">Deixou em branco.</p>}
            </li>
          ))}
        </ol>
      );
    }
    // Jogo da memória: não tem certo ou errado, tem quantas tentativas
    if (typeof r.tentativas === 'number') {
      return (
        <p className="resposta-texto">
          Achou os {r.pares} pares em {r.tentativas} tentativas
          ({r.estrelas} {r.estrelas === 1 ? 'estrela' : 'estrelas'}).
          O mínimo possível seria {r.pares}.
        </p>
      );
    }
    return <pre className="resposta-bruta">{JSON.stringify(r, null, 2)}</pre>;
  };

  const acertos = detalhes.filter(d => d.estado === 'certo').length;
  // Atividade corrigida sozinha: a nota sai dos acertos (o professor ainda
  // pode mudar à mão). Antes aparecia "Sem nota" mesmo no quiz.
  const notaAutomatica = detalhes.length > 0 ? Math.round((acertos / detalhes.length) * 100) / 10 : null;
  const duracao = formatarDuracao(resposta.duracao_s);

  return (
    <article className={`aluno-card ${aberto ? 'aberto' : ''}`}>
      <button className="aluno-card-topo" onClick={onAbrir}>
        <span className="aluno-card-inicial">{resposta.nome_aluno?.charAt(0).toUpperCase()}</span>

        <div className="aluno-card-nome">
          <strong>{resposta.nome_aluno}</strong>
          <span>
            Enviado em {formatarData(resposta.criado_em, true) || 'data não registrada'}
            {duracao && <> · levou {duracao}</>}
          </span>
        </div>

        {detalhes.length > 0 && (
          <span className="aluno-card-acertos">{acertos} de {detalhes.length}</span>
        )}

        <span
          className={`aluno-card-situacao ${resposta.corrigido || notaAutomatica !== null ? 'ok' : ''}`}
          title={resposta.corrigido ? 'Nota dada por você' : notaAutomatica !== null ? 'Nota automática, pelos acertos' : ''}
        >
          {resposta.corrigido ? `Nota ${String(resposta.nota).replace('.', ',')}`
            : notaAutomatica !== null ? `Nota ${String(notaAutomatica).replace('.', ',')}`
            : 'Sem nota'}
        </span>

        <ChevronRight className="aluno-card-seta" size={18} strokeWidth={2} />
      </button>

      {aberto && (
        <div className="aluno-card-corpo">
          {detalhes.length > 0 ? (
            <ol className="prova-lista">
              {detalhes.map((d, i) => (
                <li key={i} className={`prova-item ${d.estado}`}>
                  <span className="prova-marca">
                    {d.estado === 'certo'  && <Check size={14} strokeWidth={3} />}
                    {d.estado === 'errado' && <X size={14} strokeWidth={3} />}
                    {d.estado === 'branco' && <Minus size={14} strokeWidth={3} />}
                  </span>
                  <div>
                    <p className="prova-pergunta">{d.pergunta}</p>
                    <p className="prova-resposta">
                      {d.escolha
                        ? <>Marcou: <strong>{d.escolha}</strong></>
                        : <em>Deixou em branco</em>}
                    </p>
                    {d.estado !== 'certo' && d.correto && (
                      <p className="prova-gabarito">Correto: {d.correto}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="resposta-livre">{conteudoLivre()}</div>
          )}

          <div className="correcao-barra">
            <label className="correcao-campo">
              <span>{notaAutomatica !== null ? `Mudar a nota (automática: ${String(notaAutomatica).replace('.', ',')})` : 'Nota (0 a 10)'}</span>
              <input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={nota}
                onChange={e => setNota(e.target.value)}
                placeholder="—"
              />
            </label>

            <button className="btn-acao-rapida destaque" onClick={salvarCorrecao} disabled={salvando}>
              <Save size={16} strokeWidth={2} />
              {salvando ? 'Salvando...' : salvo ? 'Salvo' : 'Salvar correção'}
            </button>

            {nota !== '' && (
              <button
                className="btn-acao-rapida"
                onClick={() => { setNota(''); }}
                disabled={salvando}
              >
                Limpar
              </button>
            )}

            {erro && <span className="correcao-erro">{erro}</span>}
          </div>
        </div>
      )}
    </article>
  );
}

export default RelatorioAtividade;
