import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Send, BellOff, Bell } from 'lucide-react';
import { perfilDaRota, responder, respostaPorId, sugestoes, boasVindas } from './motorSabi';
import './Sabi.css';

/* ==========================================================================
   SABI, O AJUDANTE — 25/12/2026

   O Sabi fica num cantinho (esquerda, embaixo) das telas do professor e do
   aluno. Ele:
   - dá as boas-vindas na primeira vez que a pessoa abre uma tela importante;
   - abre uma conversa com sugestões da tela atual e uma caixa de pergunta;
   - responde só com o que está na base de conhecimento (conhecimento.js).

   Cuidados com TEA/TDAH e com quem trabalha:
   - a dica aparece uma vez por tela e só some quando a pessoa fecha
     (nada pulando sozinho); dá para desligar as dicas de vez;
   - sem animação quando a pessoa pede "Reduzir animações";
   - não aparece no modo ao vivo (tela projetada / partida correndo).
   ========================================================================== */

const ROSTOS = {
  feliz: '/sabi/rosto-feliz.webp',
  empolgado: '/sabi/rosto-empolgado.webp',
  duvida: '/sabi/rosto-duvida.webp',
  carinho: '/sabi/rosto-carinho.webp',
  pensa: '/sabi/rosto-pensa.webp',
};

const CHAVE_DICAS = 'sabiDicasDesligadas';
const chaveVisto = (perfil, pagina) => `sabiVisto_${perfil}_${pagina}`;
const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem memória */ } };

function SabiAjudante({ caminho }) {
  const navigate = useNavigate();
  const perfil = perfilDaRota(caminho);

  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState('');
  const [dicasDesligadas, setDicasDesligadas] = useState(() => ler(CHAVE_DICAS) === '1');
  const [balao, setBalao] = useState(null); // boas-vindas da tela
  const entradaRef = useRef(null);
  const fimRef = useRef(null);
  const botaoRef = useRef(null);

  // Boas-vindas: uma vez por tela, depois de um instante (a tela carrega primeiro)
  useEffect(() => {
    if (!perfil || dicasDesligadas) return;
    const bv = boasVindas(perfil, caminho);
    if (!bv || ler(chaveVisto(perfil, bv.pagina))) return;
    const t = setTimeout(() => setBalao(bv), 900);
    return () => clearTimeout(t);
  }, [perfil, caminho, dicasDesligadas]);

  // Rola só a conversa (scrollIntoView rolava a página inteira no celular)
  // O balão nunca atrapalha: qualquer toque fora do Sabi conta como "Entendi"
  useEffect(() => {
    if (!balao) return;
    const fora = (e) => {
      if (e.target.closest && e.target.closest('.sabi')) return;
      gravar(chaveVisto(perfil, balao.pagina), '1');
      setBalao(null);
    };
    window.addEventListener('pointerdown', fora, true);
    return () => window.removeEventListener('pointerdown', fora, true);
  }, [balao, perfil]);

  useEffect(() => { const c = fimRef.current?.parentElement; if (c) c.scrollTop = c.scrollHeight; }, [mensagens]);

  useEffect(() => {
    if (!aberto) return;
    const tecla = (e) => { if (e.key === 'Escape') fechar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  // No celular o painel ocupa a parte de baixo: os botões flutuantes saem da frente
  useEffect(() => {
    document.body.classList.toggle('sabi-aberto', aberto);
    return () => document.body.classList.remove('sabi-aberto');
  }, [aberto]);

  const lista = useMemo(() => (perfil ? sugestoes(perfil, caminho) : []), [perfil, caminho]);

  if (!perfil) return null;

  const fecharBalao = () => {
    if (balao) gravar(chaveVisto(perfil, balao.pagina), '1');
    setBalao(null);
  };

  const abrir = () => {
    fecharBalao();
    if (mensagens.length === 0) {
      const bv = boasVindas(perfil, caminho);
      setMensagens([{ de: 'sabi', humor: 'feliz', texto: bv ? bv.texto : (perfil === 'aluno'
        ? 'Oi! Eu sou o Sabi! Em que posso te ajudar?'
        : 'Olá! Eu sou o Sabi. Posso explicar qualquer parte do Saber+. Escolha uma dúvida ou escreva a sua.') }]);
    }
    setAberto(true);
    setTimeout(() => entradaRef.current?.focus(), 50);
  };

  function fechar() {
    setAberto(false);
    setTimeout(() => botaoRef.current?.focus(), 30);
  }

  const perguntar = (pergunta, id) => {
    const r = id ? respostaPorId(id) : responder(pergunta, perfil, caminho);
    if (!r) return;
    setMensagens(m => [...m, { de: 'voce', texto: pergunta }, { de: 'sabi', ...r }]);
  };

  const enviar = (e) => {
    e.preventDefault();
    const p = texto.trim().slice(0, 200);
    if (!p) return;
    setTexto('');
    perguntar(p);
  };

  const trocarDicas = () => {
    const novo = !dicasDesligadas;
    setDicasDesligadas(novo);
    gravar(CHAVE_DICAS, novo ? '1' : '0');
    if (novo) setBalao(null);
  };

  const irPara = (rota) => { setAberto(false); navigate(rota); };

  return (
    <div className={`sabi sabi-${perfil}`}>
      {balao && !aberto && (
        <div className="sabi-balao" role="status" aria-live="polite">
          <p>{balao.texto}</p>
          <div className="sabi-balao-acoes">
            <button type="button" onClick={fecharBalao}>Entendi</button>
            <button type="button" className="sabi-link" onClick={abrir}>Tenho uma dúvida</button>
          </div>
        </div>
      )}

      {aberto && (
        <div className="sabi-painel" role="dialog" aria-modal="false" aria-labelledby="sabi-titulo">
          <header className="sabi-topo">
            <img src={ROSTOS.feliz} alt="" width="44" height="44" />
            <div>
              <h2 id="sabi-titulo">Sabi</h2>
              <span>{perfil === 'aluno' ? 'Seu companheiro em cada descoberta' : 'Ajudante do Saber+'}</span>
            </div>
            <button type="button" className="sabi-icone" onClick={trocarDicas}
              aria-label={dicasDesligadas ? 'Ligar as dicas automáticas do Sabi' : 'Desligar as dicas automáticas do Sabi'}
              title={dicasDesligadas ? 'Ligar dicas automáticas' : 'Desligar dicas automáticas'}>
              {dicasDesligadas ? <Bell size={18} /> : <BellOff size={18} />}
            </button>
            <button type="button" className="sabi-icone" onClick={fechar} aria-label="Fechar o Sabi">
              <X size={20} />
            </button>
          </header>

          <div className="sabi-conversa" aria-live="polite">
            {mensagens.map((m, i) => (
              <div key={i} className={`sabi-msg ${m.de === 'sabi' ? 'do-sabi' : 'da-pessoa'}`}>
                {m.de === 'sabi' && <img src={ROSTOS[m.humor] || ROSTOS.feliz} alt="" width="32" height="32" />}
                <div className="sabi-msg-texto">
                  <p>{m.texto}</p>
                  {m.ir && <button type="button" className="sabi-ir" onClick={() => irPara(m.ir.rota)}>{m.ir.rotulo} →</button>}
                </div>
              </div>
            ))}
            <div ref={fimRef} />
          </div>

          {lista.length > 0 && (
            <div className="sabi-sugestoes" aria-label="Dúvidas comuns nesta tela">
              {lista.map(s => (
                <button key={s.id} type="button" onClick={() => perguntar(s.pergunta, s.id)}>{s.pergunta}</button>
              ))}
            </div>
          )}

          <form className="sabi-perguntar" onSubmit={enviar}>
            <label htmlFor="sabi-entrada" className="sabi-escondido">Escreva a sua dúvida para o Sabi</label>
            <input
              id="sabi-entrada"
              ref={entradaRef}
              value={texto}
              onChange={e => setTexto(e.target.value)}
              placeholder={perfil === 'aluno' ? 'Escreva sua dúvida...' : 'Pergunte sobre o Saber+...'}
              maxLength={200}
              autoComplete="off"
            />
            <button type="submit" aria-label="Enviar pergunta" disabled={!texto.trim()}><Send size={18} /></button>
          </form>
        </div>
      )}

      <button
        ref={botaoRef}
        type="button"
        className={`sabi-botao ${balao ? 'chamando' : ''}`}
        onClick={aberto ? fechar : abrir}
        aria-expanded={aberto}
        aria-label={aberto ? 'Fechar o Sabi' : 'Abrir o Sabi, o ajudante do Saber+'}
      >
        <img src={ROSTOS.feliz} alt="" width="56" height="56" />
      </button>
    </div>
  );
}

/* Ao trocar de tela o Sabi recomeça do zero (conversa e dica da tela nova):
   a "key" com o endereço faz o React montar um Sabi novo. */
function SabiNaTela() {
  const { pathname } = useLocation();
  return <SabiAjudante key={pathname} caminho={pathname} />;
}

export default SabiNaTela;
