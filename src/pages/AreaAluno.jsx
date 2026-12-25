import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Backpack, Search, X, SearchX, Hourglass, GraduationCap, Lock, CircleAlert, Delete, History, List } from 'lucide-react';
import '../CSS/AreaAluno.css';
import FundoAnimado from '../components/FundoAnimado';
import { API, salvarAcessoSala } from '../api';
import { aplicarTemaAluno } from '../temaAluno';

const TEMAS = {
  frutas:   ['🍎','🍌','🍇','🍓','🍊','🍋','🍉','🍑','🍒','🥭','🍍','🥝'],
  animais:  ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮'],
  esportes: ['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🥊','🎯'],
};

const ETAPAS = { LISTA: 'lista', SENHA: 'senha' };

/* ==========================================================================
   ENTRAR PELO CÓDIGO (06/11/2026)

   Antes a tela abria com TODAS as salas do sistema, de todos os
   professores, e a criança tinha que achar a dela no meio. Com 20
   professores na escola seriam uns 100 cartões.

   Agora o caminho principal é o código que a professora escreve no quadro.
   Embaixo aparecem só as salas que já foram usadas neste aparelho (é o
   comum no dia a dia: o mesmo tablet, a mesma turma). A lista completa
   continua existindo, atrás do botão "Ver todas as salas", para ninguém
   ficar preso se esquecer o código.
   ========================================================================== */
/* 25/12/2026: a lista com TODAS as salas do sistema saiu (o servidor não
   entrega mais). Agora a sala é achada só pelo código exato. As salas já
   usadas neste aparelho ficam guardadas aqui mesmo, com nome e código,
   para a criança não precisar digitar de novo amanhã. */
const CHAVE_SALAS_USADAS = 'saberPlusSalasUsadasInfo';

function salasUsadas() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_SALAS_USADAS) || '[]');
    return Array.isArray(lista) ? lista.filter(s => s && s.id && s.codigo) : [];
  } catch { return []; }
}

function lembrarSala(sala) {
  try {
    const { id, nome, serie, materia, codigo, tema_senha, tipo_sala, professor } = sala;
    const lista = [
      { id, nome, serie, materia, codigo, tema_senha, tipo_sala, professor },
      ...salasUsadas().filter(x => String(x.id) !== String(id)),
    ].slice(0, 6);
    localStorage.setItem(CHAVE_SALAS_USADAS, JSON.stringify(lista));
  } catch { /* sem memória no aparelho: tudo bem, só não lembra */ }
}

function esquecerSala(id) {
  try {
    localStorage.setItem(CHAVE_SALAS_USADAS, JSON.stringify(salasUsadas().filter(x => String(x.id) !== String(id))));
  } catch { /* nada */ }
}

function AreaAluno() {
  const navigate = useNavigate();

  const [busca, setBusca]           = useState('');
  const [procurando, setProcurando] = useState(false);
  const [achada, setAchada]         = useState(null);   // sala do código digitado
  const [naoAchou, setNaoAchou]     = useState('');
  const [etapa, setEtapa]           = useState(ETAPAS.LISTA);
  const [salaSelecionada, setSalaSelecionada] = useState(null);
  const [senhaDigitada, setSenhaDigitada]     = useState([]);
  const [erroSenha, setErroSenha]   = useState(false);
  const [ajudaCodigo, setAjudaCodigo] = useState(false);
  const [usadas, setUsadas]         = useState(salasUsadas);

  useEffect(() => { aplicarTemaAluno(); }, []);

  /* O código é sempre em maiúsculas (NOVO01). Procura no servidor só o
     código inteiro, um pouquinho depois que a criança para de digitar. */
  const termo = busca.trim().toUpperCase();
  const mudarBusca = (valor) => {
    const v = valor.toUpperCase();
    setBusca(v);
    setAchada(null);
    setNaoAchou('');
    setProcurando(v.trim().length >= 4);
  };
  useEffect(() => {
    if (termo.length < 4) return;
    let cancelado = false;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/salas/codigo/${encodeURIComponent(termo)}`);
        const data = await res.json().catch(() => ({}));
        if (cancelado) return;
        if (res.ok) setAchada(data);
        else if (res.status === 404) setNaoAchou(termo.length >= 6 ? 'nao_existe' : '');
        else setNaoAchou(data.erro || 'erro');
      } catch {
        if (!cancelado) setNaoAchou('Não consegui falar com o servidor.');
      } finally {
        if (!cancelado) setProcurando(false);
      }
    }, 450);
    return () => { cancelado = true; clearTimeout(t); };
  }, [termo]);

  // O que aparece na tela: a sala do código, ou as já usadas neste aparelho
  const listaVisivel = termo !== '' ? (achada ? [achada] : []) : usadas;

  const entrarNaSala = (sala) => {
    setSalaSelecionada(sala);
    setSenhaDigitada([]);
    setErroSenha(false);
    setEtapa(ETAPAS.SENHA);
  };

  const adicionarEmoji = (emoji) => {
    if (senhaDigitada.length >= 4) return;
    setErroSenha(false);
    const nova = [...senhaDigitada, emoji];
    setSenhaDigitada(nova);

    if (nova.length === 4) {
      // Quem confere a senha é o servidor: ela não vem mais para o navegador.
      setTimeout(async () => {
        try {
          const res = await fetch(`${API}/aluno/sala/entrar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sala_id: salaSelecionada.id, senha: nova.join('') })
          });
          const data = await res.json();
          if (!res.ok) {
            setErroSenha(data.erro || true);
            setSenhaDigitada([]);
            // Sala encerrada ou que acabou o tempo some da lista deste aparelho
            if (res.status === 403 || res.status === 404) { esquecerSala(salaSelecionada.id); setUsadas(salasUsadas()); }
            return;
          }
          salvarAcessoSala(data.sala.id, data.token);
          lembrarSala({ ...salaSelecionada, ...data.sala });
          navigate('/aluno/login', { state: { sala: data.sala } });
        } catch {
          setErroSenha('Não consegui falar com o servidor.');
          setSenhaDigitada([]);
        }
      }, 300);
    }
  };

  return (
    <div className="area-aluno-container">
      <FundoAnimado />
      <header className="area-aluno-header">
        <div className="area-aluno-brand" onClick={() => navigate('/')}>
          <span className="brand-saber">Saber</span><span className="brand-plus">+</span>
        </div>
        <h1 className="area-aluno-titulo"><Backpack size={22} strokeWidth={1.75} /> Área do Aluno</h1>
        <div style={{width: 120}} />
      </header>

      {/* LISTA DE SALAS */}
      {etapa === ETAPAS.LISTA && (
        <main className="area-aluno-main">
          <div className="busca-sala-wrap">
            <label className="busca-sala-rotulo" htmlFor="codigo-sala">
              Qual é o código da sua sala?
              <small>Está escrito no quadro. Ex.: ABC123</small>
            </label>
            <div className="busca-sala-input">
              <span className="busca-icone"><Search size={20} strokeWidth={1.75} /></span>
              <input
                id="codigo-sala"
                type="text"
                placeholder="Digite o código aqui"
                value={busca}
                onChange={e => mudarBusca(e.target.value)}
                autoCapitalize="characters"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                maxLength={20}
              />
              {busca && (
                <button className="busca-limpar" onClick={() => mudarBusca('')} title="Limpar a busca" aria-label="Limpar o código">
                  <X size={18} strokeWidth={2.2} />
                </button>
              )}
            </div>
          </div>

          {termo === '' && usadas.length > 0 && (
            <h2 className="salas-secao-titulo"><History size={18} strokeWidth={2} /> Salas que você já usou aqui</h2>
          )}
          {achada && (
            <h2 className="salas-secao-titulo achou">Achamos! Toque na sua sala:</h2>
          )}

          {procurando ? (
            <div className="salas-vazio" role="status"><span><Hourglass size={40} strokeWidth={1.5} /></span><p>Procurando a sala...</p></div>
          ) : termo !== '' && termo.length < 4 ? (
            <p className="salas-dica" role="status">Continue digitando o código todo.</p>
          ) : termo !== '' && !achada && naoAchou ? (
            <div className="salas-vazio" role="alert">
              <span><SearchX size={44} strokeWidth={1.5} /></span>
              <p>{naoAchou === 'nao_existe' || naoAchou === '' ? 'Nenhuma sala com esse código.' : naoAchou}</p>
              <small>Confira as letras e os números no quadro, ou pergunte para a sua professora.</small>
            </div>
          ) : listaVisivel.length === 0 ? null : (
            <div className="salas-grid">
              {listaVisivel.map(sala => (
                <button key={sala.id} type="button" className="sala-card" onClick={() => entrarNaSala(sala)}
                  aria-label={`Entrar na sala ${sala.nome}, código ${sala.codigo}`}>
                  <div className="sala-card-header" style={{background: temaCor(sala.tema_senha)}}>
                    <span className="sala-tema-icon" aria-hidden="true">{temaIcone(sala.tema_senha)}</span>
                    <span className="sala-codigo-tag">{sala.codigo}</span>
                  </div>
                  <div className="sala-card-body">
                    <h3>{sala.nome}</h3>
                    <p className="sala-materia">{sala.serie} · {sala.materia}</p>
                    {sala.professor && <p className="sala-escola"><GraduationCap size={14} strokeWidth={2} /> {sala.professor}</p>}
                  </div>
                  <span className="sala-entrar-btn">Entrar →</span>
                </button>
              ))}
            </div>
          )}

          {/* Para quem esqueceu o código: em vez da lista de todas as salas,
              uma explicação de onde achar. */}
          {termo === '' && (
            <div className="ajuda-codigo">
              <button type="button" className="ver-todas-salas" onClick={() => setAjudaCodigo(v => !v)} aria-expanded={ajudaCodigo}>
                <List size={17} strokeWidth={2} /> Não sei o código
              </button>
              {ajudaCodigo && (
                <p className="ajuda-codigo-texto">
                  O código tem letras e números, tipo <strong>ABC123</strong>. A sua professora escreve no quadro
                  ou manda no grupo da turma. Se não achar, é só perguntar para ela!
                </p>
              )}
            </div>
          )}
        </main>
      )}

      {/* TECLADO VIRTUAL */}
      {etapa === ETAPAS.SENHA && salaSelecionada && (
        <main className="area-aluno-main centralizado">
          <div className="senha-card">
            <button className="senha-voltar" onClick={() => setEtapa(ETAPAS.LISTA)}>← Voltar</button>

            <div className="senha-info-sala">
              <span className="senha-tema-icon">{temaIcone(salaSelecionada.tema_senha)}</span>
              <h2>{salaSelecionada.nome}</h2>
              <p>{salaSelecionada.professor}</p>
            </div>

            <p className="senha-instrucao"><Lock size={17} strokeWidth={2} /> Digite a senha da sala!</p>

            <div className="senha-digitada">
              {[0,1,2,3].map(i => (
                <div key={i} className={`senha-slot ${senhaDigitada[i] ? 'preenchido' : ''} ${erroSenha ? 'erro' : ''}`}>
                  {senhaDigitada[i] || ''}
                </div>
              ))}
            </div>

            <p className="senha-erro" role="alert" style={{ visibility: erroSenha ? 'visible' : 'hidden' }}>
              <CircleAlert size={16} strokeWidth={2.2} /> {typeof erroSenha === 'string' ? erroSenha : 'Senha errada! Tente de novo.'}
            </p>

            <div className="teclado-virtual">
              {TEMAS[salaSelecionada.tema_senha]?.map((emoji, i) => (
                <button
                  key={i}
                  className="tecla-emoji"
                  onClick={() => adicionarEmoji(emoji)}
                  disabled={senhaDigitada.length >= 4}
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* O botão fica sempre no lugar (só some de vista): antes ele
                aparecia no 1º toque, o cartão crescia e a grade de emojis
                pulava, e o próximo toque caía no emoji errado. */}
            <button
              className="senha-apagar"
              onClick={() => setSenhaDigitada(prev => prev.slice(0, -1))}
              style={{ visibility: senhaDigitada.length > 0 ? 'visible' : 'hidden' }}
              aria-hidden={senhaDigitada.length === 0}
              tabIndex={senhaDigitada.length > 0 ? 0 : -1}
            >
              <Delete size={16} strokeWidth={2} /> Apagar
            </button>
          </div>
        </main>
      )}
    </div>
  );
}

function temaCor(tema) {
  return { frutas: '#FF6B6B', animais: '#4ECDC4', esportes: '#45B7D1' }[tema] || '#1A6FC4';
}

function temaIcone(tema) {
  return { frutas: '🍎', animais: '🐶', esportes: '⚽' }[tema] || '🏫';
}

export default AreaAluno;