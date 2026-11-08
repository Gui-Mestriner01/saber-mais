import { useState } from 'react';
import { Check, PenLine } from 'lucide-react';
import { useAtividadeAluno, JogoAluno, JanelaConfirmar, ResultadoAtividade } from '../components/JogoAluno';

/* ==========================================================================
   ALUNO — RESPOSTA ABERTA (08/11/2026)

   A criança lê cada pergunta e escreve a resposta com as próprias palavras.
   Não tem gabarito: o servidor guarda o texto, dá os pontos de participação
   e a atividade fica "esperando a correção" até o professor dar a nota no
   relatório. A nota e o recado aparecem depois em "Ver resultado".
   ========================================================================== */

const LIMITE = 1000; // caracteres por resposta — o servidor corta no mesmo valor

function RespostaAbertaAluno() {
  const { atividade, conteudo, erro, enviar, voltar, tema } = useAtividadeAluno();

  const perguntas = conteudo?.perguntas || [];
  const [textos, setTextos] = useState({});
  const [confirmar, setConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [erroEnvio, setErroEnvio] = useState('');

  const escritas = perguntas.filter((_, i) => (textos[i] || '').trim()).length;
  const emBranco = perguntas.map((_, i) => i).filter(i => !(textos[i] || '').trim());
  const comecou = escritas > 0;

  const mandar = async () => {
    setEnviando(true);
    setErroEnvio('');
    try {
      const r = await enviar({ respostas: perguntas.map((_, i) => (textos[i] || '').trim()) });
      setResultado(r);
      setConfirmar(false);
    } catch (e) {
      setErroEnvio(e.message || 'Não consegui enviar. Confira a internet e tente de novo.');
      setConfirmar(false);
    } finally {
      setEnviando(false);
    }
  };

  if (resultado) {
    return (
      <JogoAluno titulo={atividade?.titulo} voltar={voltar} tema={tema}>
        <ResultadoAtividade
          titulo="Respostas enviadas!"
          pontos={resultado.pontos}
          subtitulo="Agora o professor vai ler e dar a nota. Você vê a nota em “Ver resultado”."
          voltar={voltar}
        />
      </JogoAluno>
    );
  }

  return (
    <JogoAluno titulo={atividade?.titulo} voltar={voltar} tema={tema} emAndamento={comecou}>
      {erro && <p className="editor-erro">{erro}</p>}
      {!conteudo && !erro && <p className="jogo-carregando">Preparando a atividade…</p>}

      {conteudo && (
        <>
          <div className="jogo-enunciado">
            <h2>Escreva com as suas palavras</h2>
            <p>
              {perguntas.length === 1 ? 'Responda a pergunta abaixo.' : `Responda as ${perguntas.length} perguntas abaixo.`}
              {' '}Não tem resposta errada: o professor vai ler o que você escreveu.
            </p>
          </div>

          <ol className="aberta-lista">
            {perguntas.map((p, i) => {
              const texto = textos[i] || '';
              return (
                <li key={i} className={`aberta-item ${texto.trim() ? 'feita' : ''}`}>
                  <label htmlFor={`aberta-${i}`} className="aberta-pergunta">
                    <span className="aberta-numero">{i + 1}</span>
                    <span>{p.texto || `Pergunta ${i + 1}`}</span>
                  </label>
                  {p.imagem && <img className="aberta-imagem" src={p.imagem} alt={`Imagem da pergunta ${i + 1}`} />}
                  <textarea
                    id={`aberta-${i}`}
                    className="aberta-campo"
                    value={texto}
                    onChange={e => setTextos(t => ({ ...t, [i]: e.target.value.slice(0, LIMITE) }))}
                    placeholder="Escreva aqui a sua resposta…"
                    rows={4}
                  />
                  <span className="aberta-contador">{texto.length}/{LIMITE}</span>
                </li>
              );
            })}
          </ol>

          {erroEnvio && <p className="editor-erro" style={{ marginTop: 16 }}>{erroEnvio}</p>}

          <div className="jogo-acoes">
            <button className="jogo-btn" onClick={() => setConfirmar(true)} disabled={!comecou}>
              <Check size={20} strokeWidth={2.6} /> Terminei!
            </button>
          </div>
          {!comecou && (
            <p className="aberta-dica"><PenLine size={15} strokeWidth={2.4} /> Escreva pelo menos uma resposta para enviar.</p>
          )}
        </>
      )}

      {confirmar && (
        <JanelaConfirmar
          titulo="Enviar suas respostas?"
          texto={emBranco.length > 0
            ? `Ainda ${emBranco.length === 1 ? 'falta a pergunta' : 'faltam as perguntas'} ${emBranco.map(i => i + 1).join(', ')}. Depois de enviar não dá mais para mudar.`
            : 'Depois de enviar não dá mais para mudar.'}
          aoConfirmar={mandar}
          aoCancelar={() => setConfirmar(false)}
          enviando={enviando}
        />
      )}
    </JogoAluno>
  );
}

export default RespostaAbertaAluno;
