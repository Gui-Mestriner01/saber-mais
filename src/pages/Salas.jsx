import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { School, Plus, Eye, EyeOff, Copy, Check, ArrowRight, Trash2, Users, X, KeyRound, Inbox, Search, Power, RotateCcw, Radio } from 'lucide-react';
import BarraLateralProfessor from '../components/BarraLateralProfessor';
import '../CSS/Dashboard.css';
import '../CSS/Salas.css';
import { API } from '../api';
import ConfirmarExclusao from '../components/ConfirmarExclusao';

// Cada matéria ganha uma cor sóbria, sempre a mesma
const CORES_MATERIA = [
  { fundo: '#EDF3FA', traco: '#1A6FC4' },
  { fundo: '#FBF0E4', traco: '#C4661B' },
  { fundo: '#EBF3ED', traco: '#3C8659' },
  { fundo: '#F3EEF8', traco: '#6B4C9A' },
  { fundo: '#FAF3E0', traco: '#A07508' },
  { fundo: '#FAEDEC', traco: '#B8453C' },
];

function corDaMateria(materia = '') {
  let soma = 0;
  for (let i = 0; i < materia.length; i++) soma += materia.charCodeAt(i);
  return CORES_MATERIA[soma % CORES_MATERIA.length];
}

function Salas() {
  const navigate = useNavigate();

  const nomeProfessor = localStorage.getItem('nomeUsuario') || 'Professor(a)';
  const idProfessor   = localStorage.getItem('idUsuario');
  const fotoGuardada = idProfessor ? localStorage.getItem(`fotoUsuario_${idProfessor}`) : null;
  const fotoProfessor = fotoGuardada && !fotoGuardada.startsWith('blob:') ? fotoGuardada : null; // blob: era da versão antiga e morre no F5

  const iniciais = nomeProfessor
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase();

  const [salas, setSalas]           = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salaSelecionada, setSalaSelecionada] = useState(null);
  const [alunos, setAlunos]         = useState([]);
  const [pinAberto, setPinAberto]   = useState(null);   // id do aluno com o campo aberto
  const [pinNovo, setPinNovo]       = useState('');
  const [pinRecado, setPinRecado]   = useState(null);   // { id, texto, erro }
  const [senhasVisiveis, setSenhasVisiveis] = useState({});
  const [codigoCopiado, setCodigoCopiado]   = useState(null);
  const [salaParaExcluir, setSalaParaExcluir] = useState(null);
  const [mudandoStatus, setMudandoStatus]   = useState(null);

  // Filtros da lista
  const [busca, setBusca]                 = useState('');
  const [filtroStatus, setFiltroStatus]   = useState('todas');
  const [filtroSerie, setFiltroSerie]     = useState('todas');
  const [filtroMateria, setFiltroMateria] = useState('todas');

  useEffect(() => {
    buscarSalas();
  }, []);

  const buscarSalas = async () => {
    try {
      const res = await fetch(`${API}/professor/salas`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setSalas(Array.isArray(data) ? data : []);
    } catch {
      console.error('Erro ao buscar salas');
    } finally {
      setCarregando(false);
    }
  };

  const verDetalhes = async (sala) => {
    setSalaSelecionada(sala);
    try {
      const res = await fetch(`${API}/professor/sala/${sala.id}/alunos`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      // Se vier um erro em vez da lista, guarda lista vazia: um objeto aqui
      // quebrava a tela inteira no .map lá embaixo.
      setAlunos(Array.isArray(data) ? data : []);
    } catch {
      console.error('Erro ao buscar alunos');
    }
  };

  const removerAluno = async (idAluno) => {
    if (!window.confirm("Tem certeza que deseja remover este aluno da sala?")) return;

    try {
      const res = await fetch(`${API}/professor/sala/${salaSelecionada.id}/aluno/${idAluno}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      if (res.ok) {
        setAlunos(alunos.filter(aluno => aluno.id !== idAluno));
      } else {
        alert("Erro ao remover aluno.");
      }
    } catch {
      console.error('Erro de conexão ao tentar remover aluno');
    }
  };

  /* Trocar o PIN de um aluno que esqueceu (30/10/2026). Antes só dava para
     apagar o aluno e cadastrar de novo, o que levava junto os pontos e as
     insígnias dele. */
  const trocarPin = async (idAluno) => {
    if (!/^\d{4}$/.test(pinNovo)) {
      setPinRecado({ id: idAluno, texto: 'O PIN precisa ter 4 números.', erro: true });
      return;
    }
    try {
      const res = await fetch(`${API}/professor/sala/${salaSelecionada.id}/aluno/${idAluno}/pin`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ pin: pinNovo }),
      });
      const dados = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(dados.erro || 'Não consegui trocar o PIN.');
      setPinRecado({ id: idAluno, texto: `PIN novo: ${pinNovo}. Avise o aluno.`, erro: false });
      setPinAberto(null);
      setPinNovo('');
    } catch (e) {
      setPinRecado({ id: idAluno, texto: e.message, erro: true });
    }
  };

  const abrirPin = (idAluno) => {
    setPinAberto(pinAberto === idAluno ? null : idAluno);
    setPinNovo('');
    setPinRecado(null);
  };

  // Mostra ou esconde a senha de uma sala específica
  // A senha não vem na lista de salas: ela é pedida ao servidor só na hora de
  // mostrar e some da memória quando o professor esconde de novo.
  const alternarSenha = async (idSala) => {
    if (senhasVisiveis[idSala]) {
      setSenhasVisiveis(atual => ({ ...atual, [idSala]: undefined }));
      return;
    }
    try {
      const res = await fetch(`${API}/professor/sala/${idSala}/senha`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok && data.senha) setSenhasVisiveis(atual => ({ ...atual, [idSala]: data.senha }));
    } catch {
      /* sem conexão: a senha continua escondida */
    }
  };

  // Encerrar tira a sala do ar: o aluno não consegue mais entrar nem fazer login
  const alternarStatus = async (sala) => {
    const encerrada = sala.status === 'encerrada';
    const acao = encerrada ? 'reativar' : 'encerrar';

    if (!encerrada) {
      const ok = window.confirm(
        `Encerrar a sala "${sala.nome}"?\n\n` +
        `Os alunos não conseguirão mais entrar nem responder atividades. ` +
        `As respostas e os pontos ficam guardados, e você pode reabrir quando quiser.`
      );
      if (!ok) return;
    }

    setMudandoStatus(sala.id);
    try {
      const res = await fetch(`${API}/professor/sala/${sala.id}/${acao}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      if (res.ok) {
        setSalas(atuais => atuais.map(s =>
          s.id === sala.id ? { ...s, status: encerrada ? 'ativa' : 'encerrada' } : s
        ));
      } else {
        alert('Não foi possível mudar o status da sala.');
      }
    } catch {
      alert('Sem conexão com o servidor.');
    } finally {
      setMudandoStatus(null);
    }
  };

  /* Excluir de vez (25/12/2026): só aparece em sala encerrada e pede o nome
     digitado, porque leva junto alunos, atividades e respostas. */
  const excluirSala = async () => {
    const res = await fetch(`${API}/professor/sala/${salaParaExcluir.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    const dados = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(dados.erro || 'Não consegui excluir a sala.');
    setSalas(atuais => atuais.filter(s => s.id !== salaParaExcluir.id));
    setSalaParaExcluir(null);
  };

  const copiarCodigo = (codigo, idSala) => {
    navigator.clipboard?.writeText(codigo);
    setCodigoCopiado(idSala);
    setTimeout(() => setCodigoCopiado(null), 1800);
  };

  const seriesDisponiveis   = [...new Set(salas.map(s => s.serie).filter(Boolean))].sort();
  const materiasDisponiveis = [...new Set(salas.map(s => s.materia).filter(Boolean))].sort();

  const estaEncerrada = (s) => s.status === 'encerrada';

  const filtroLigado =
    busca.trim() !== '' || filtroStatus !== 'todas' || filtroSerie !== 'todas' || filtroMateria !== 'todas';

  const salasFiltradas = salas.filter(s => {
    if (filtroStatus === 'ativas' && estaEncerrada(s)) return false;
    if (filtroStatus === 'encerradas' && !estaEncerrada(s)) return false;
    if (filtroSerie !== 'todas' && s.serie !== filtroSerie) return false;
    if (filtroMateria !== 'todas' && s.materia !== filtroMateria) return false;

    if (busca.trim()) {
      const t = busca.trim().toLowerCase();
      const achou = (s.nome || '').toLowerCase().includes(t) || (s.codigo || '').toLowerCase().includes(t);
      if (!achou) return false;
    }
    return true;
  });

  const limparFiltros = () => {
    setBusca('');
    setFiltroStatus('todas');
    setFiltroSerie('todas');
    setFiltroMateria('todas');
  };

  const totalEncerradas = salas.filter(estaEncerrada).length;

  return (
    <div className="dashboard-container">
      <BarraLateralProfessor ativo="salas" />

      <main className="dashboard-main">
        <header className="dashboard-header-painel">
          <div className="header-boas-vindas">
            <h1>Minhas salas</h1>
            <p>Suas salas, com o código e a senha que os alunos usam para entrar.</p>
          </div>

          <div className="header-acoes">
            <button className="btn-acao-rapida destaque" onClick={() => navigate('/professor/criar-sala')}>
              <Plus size={17} strokeWidth={2} /> Nova sala
            </button>

            <div className="header-avatar-prof" onClick={() => navigate('/professor/perfil')} title="Meu perfil">
              {fotoProfessor
                ? <img src={fotoProfessor} alt={nomeProfessor} />
                : <span>{iniciais}</span>
              }
            </div>
          </div>
        </header>

        {salaSelecionada && (
          <div className="modal-overlay" onClick={() => setSalaSelecionada(null)}>
            <div className="salas-modal" onClick={e => e.stopPropagation()}>
              <div className="salas-modal-header">
                <div>
                  <h2>{salaSelecionada.nome}</h2>
                  <p>{salaSelecionada.serie} · {salaSelecionada.materia}</p>
                </div>
                <button className="salas-modal-fechar" onClick={() => setSalaSelecionada(null)}>
                  <X size={18} strokeWidth={2} />
                </button>
              </div>

              <div className="salas-modal-body">
                <div className="salas-modal-info">
                  <div className="salas-info-card">
                    <KeyRound size={18} strokeWidth={1.75} />
                    <div><strong>Código</strong><p>{salaSelecionada.codigo}</p></div>
                  </div>

                  <div className="salas-info-card">
                    <Eye size={18} strokeWidth={1.75} />
                    <div>
                      <strong>Senha</strong>
                      <p>
                        {senhasVisiveis[salaSelecionada.id]
                          ? senhasVisiveis[salaSelecionada.id]
                          : <span className="senha-oculta">••••</span>
                        }
                      </p>
                    </div>
                    <button
                      className="btn-icone"
                      onClick={() => alternarSenha(salaSelecionada.id)}
                      title={senhasVisiveis[salaSelecionada.id] ? 'Esconder a senha' : 'Mostrar a senha'}
                    >
                      {senhasVisiveis[salaSelecionada.id]
                        ? <EyeOff size={16} strokeWidth={1.75} />
                        : <Eye size={16} strokeWidth={1.75} />
                      }
                    </button>
                  </div>

                  <div className="salas-info-card">
                    <Users size={18} strokeWidth={1.75} />
                    <div><strong>Alunos</strong><p>{alunos.length}</p></div>
                  </div>
                </div>

                <h3 className="salas-alunos-titulo">Alunos da sala</h3>
                {alunos.length === 0 ? (
                  <div className="salas-vazio">
                    <Inbox size={26} strokeWidth={1.5} />
                    <p>Nenhum aluno entrou ainda.</p>
                  </div>
                ) : (
                  <div className="salas-alunos-lista">
                    {alunos.map((aluno, i) => (
                      <div key={i} className="salas-aluno-card">
                        <div className="salas-aluno-topo">
                          {/* Personagem que a criança escolheu (25/12/2026); sem escolha, a inicial */}
                          <div className="salas-aluno-avatar">
                            {aluno.avatar
                              ? <img src={`/avatares/${aluno.avatar}`} alt="" width="36" height="36" />
                              : aluno.nome_aluno?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{aluno.nome_aluno}</strong>
                            <p>Entrou em {new Date(aluno.entrou_em).toLocaleDateString('pt-BR')}</p>
                          </div>
                          <div className="salas-aluno-acoes">
                            <button
                              className={`btn-pin-aluno ${pinAberto === aluno.id ? 'ativo' : ''}`}
                              onClick={() => abrirPin(aluno.id)}
                              title="Trocar o PIN deste aluno"
                            >
                              <KeyRound size={15} strokeWidth={1.9} /> PIN
                            </button>
                            <button className="btn-remover-aluno" onClick={() => removerAluno(aluno.id)} title="Remover da sala" aria-label={`Remover ${aluno.nome_aluno} da sala`}>
                              <Trash2 size={16} strokeWidth={1.75} />
                            </button>
                          </div>
                        </div>

                        {pinAberto === aluno.id && (
                          <form
                            className="salas-pin-form"
                            onSubmit={(e) => { e.preventDefault(); trocarPin(aluno.id); }}
                          >
                            <input
                              className="salas-pin-campo"
                              value={pinNovo}
                              onChange={(e) => setPinNovo(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              placeholder="4 números"
                              inputMode="numeric"
                              autoFocus
                              aria-label={`PIN novo de ${aluno.nome_aluno}`}
                            />
                            <button className="salas-pin-salvar" type="submit">Trocar</button>
                            <button className="salas-pin-cancelar" type="button" onClick={() => abrirPin(aluno.id)}>Cancelar</button>
                          </form>
                        )}

                        {pinRecado?.id === aluno.id && (
                          <p className={`salas-pin-recado ${pinRecado.erro ? 'erro' : ''}`}>{pinRecado.texto}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {carregando ? (
          <div className="salas-loading">Carregando salas...</div>
        ) : salas.length === 0 ? (
          <div className="salas-empty">
            <School size={34} strokeWidth={1.3} />
            <p>Você ainda não criou nenhuma sala.</p>
            <button className="btn-acao-rapida destaque" onClick={() => navigate('/professor/criar-sala')}>
              <Plus size={17} strokeWidth={2} /> Criar primeira sala
            </button>
          </div>
        ) : (
          <>
            <div className="rel-filtros">
              <label className="rel-busca">
                <Search size={16} strokeWidth={1.75} />
                <input aria-label="Buscar sala"
                  type="text"
                  placeholder="Buscar pelo nome da sala ou pelo código..."
                  value={busca}
                  onChange={e => setBusca(e.target.value)}
                />
              </label>

              <select aria-label="Filtrar pela situação da sala" value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
                <option value="todas">Ativas e encerradas</option>
                <option value="ativas">Só as ativas</option>
                <option value="encerradas">Só as encerradas{totalEncerradas > 0 ? ` (${totalEncerradas})` : ''}</option>
              </select>

              <select aria-label="Filtrar por série" value={filtroSerie} onChange={e => setFiltroSerie(e.target.value)}>
                <option value="todas">Todas as séries</option>
                {seriesDisponiveis.map(serie => <option key={serie} value={serie}>{serie}</option>)}
              </select>

              <select aria-label="Filtrar por matéria" value={filtroMateria} onChange={e => setFiltroMateria(e.target.value)}>
                <option value="todas">Todas as matérias</option>
                {materiasDisponiveis.map(m => <option key={m} value={m}>{m}</option>)}
              </select>

              {filtroLigado && (
                <button className="rel-limpar" onClick={limparFiltros}>
                  <X size={15} strokeWidth={2} /> Limpar
                </button>
              )}
            </div>

            {salasFiltradas.length === 0 ? (
              <div className="salas-empty">
                <Search size={30} strokeWidth={1.4} />
                <p>Nenhuma sala bate com esse filtro.</p>
                <button className="btn-acao-rapida" onClick={limparFiltros}>Limpar filtros</button>
              </div>
            ) : (
          <div className="salas-grade">
            {salasFiltradas.map(sala => {
              const cor = corDaMateria(sala.materia);
              const visivel = senhasVisiveis[sala.id];
              const encerrada = estaEncerrada(sala);

              return (
                <article key={sala.id} className={`sala-cartao ${encerrada ? 'encerrada' : ''}`}>
                  <span className="sala-faixa" style={{ background: encerrada ? '#A0B8CC' : cor.traco }} />

                  <div className="sala-cartao-topo">
                    <span
                      className="sala-marca"
                      style={{ background: cor.fundo, color: cor.traco }}
                    >
                      {(sala.materia || sala.nome || '?').charAt(0).toUpperCase()}
                    </span>
                    <div className="sala-cartao-titulo">
                      <h3>{sala.nome}</h3>
                      <p>{sala.serie} · {sala.materia}</p>
                    </div>

                    <div className="sala-selos">
                      {sala.tipo_sala === 'temporaria' && (
                        <span className="sala-selo tempo">Temporária</span>
                      )}
                      <span className={`sala-selo ${encerrada ? 'off' : 'on'}`}>
                        {encerrada ? 'Encerrada' : 'Ativa'}
                      </span>
                    </div>
                  </div>

                  <div className="sala-dados">
                    <div className="sala-dado">
                      <span className="sala-dado-rotulo">Código</span>
                      <span className="sala-dado-valor">
                        <code>{sala.codigo}</code>
                        <button
                          className="btn-icone"
                          onClick={() => copiarCodigo(sala.codigo, sala.id)}
                          title="Copiar código"
                        >
                          {codigoCopiado === sala.id
                            ? <Check size={15} strokeWidth={2} />
                            : <Copy size={15} strokeWidth={1.75} />
                          }
                        </button>
                      </span>
                    </div>

                    <div className="sala-dado">
                      <span className="sala-dado-rotulo">Senha</span>
                      <span className="sala-dado-valor">
                        {visivel
                          ? <span className="senha-emojis">{senhasVisiveis[sala.id]}</span>
                          : <span className="senha-oculta">••••</span>
                        }
                        <button
                          className="btn-icone"
                          onClick={() => alternarSenha(sala.id)}
                          title={visivel ? 'Esconder a senha' : 'Mostrar a senha'}
                        >
                          {visivel
                            ? <EyeOff size={15} strokeWidth={1.75} />
                            : <Eye size={15} strokeWidth={1.75} />
                          }
                        </button>
                      </span>
                    </div>
                  </div>

                  {encerrada && (
                    <p className="sala-aviso">Os alunos não conseguem entrar nesta sala.</p>
                  )}

                  {!encerrada && (
                    <button
                      className="sala-btn-aovivo"
                      onClick={() => navigate(`/professor/ao-vivo/${sala.id}`)}
                      title="Abrir a sala de espera e jogar com a turma em tempo real"
                    >
                      <Radio size={16} strokeWidth={2.2} /> Começar aula ao vivo
                    </button>
                  )}

                  <div className="sala-cartao-acoes">
                    <button className="sala-cartao-link" onClick={() => verDetalhes(sala)}>
                      Ver detalhes <ArrowRight size={15} strokeWidth={1.75} />
                    </button>

                    <button
                      className={`sala-btn-status ${encerrada ? 'reativar' : ''}`}
                      onClick={() => alternarStatus(sala)}
                      disabled={mudandoStatus === sala.id}
                      title={encerrada ? 'Reabrir a sala para os alunos' : 'Encerrar a sala'}
                    >
                      {encerrada
                        ? <><RotateCcw size={15} strokeWidth={2} /> Reativar</>
                        : <><Power size={15} strokeWidth={2} /> Encerrar</>
                      }
                    </button>
                    {encerrada && (
                      <button
                        className="sala-btn-status excluir"
                        onClick={() => setSalaParaExcluir(sala)}
                        aria-label={`Excluir a sala ${sala.nome} para sempre`}
                        title="Excluir a sala para sempre"
                      >
                        <Trash2 size={15} strokeWidth={2} /> Excluir
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
            )}
          </>
        )}
      </main>

      {salaParaExcluir && (
        <ConfirmarExclusao
          titulo="Excluir a sala para sempre?"
          texto={`Somem junto: os alunos de "${salaParaExcluir.nome}", as atividades, as respostas e as insígnias. Não dá para desfazer. Se só quer tirar do ar, deixe encerrada.`}
          nomeParaDigitar={salaParaExcluir.nome}
          rotuloBotao="Excluir sala"
          aoConfirmar={excluirSala}
          aoCancelar={() => setSalaParaExcluir(null)}
        />
      )}
    </div>
  );
}

export default Salas;
