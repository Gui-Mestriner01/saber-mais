import { useState, useRef } from 'react';
import { Plus, Trash2, ImagePlus, RefreshCw, ArrowUp, ArrowDown } from 'lucide-react';
import EditorAtividade, { usarConteudoInicial } from '../components/EditorAtividade';
import { API } from '../api';

/* ==========================================================================
   EDITOR — RESPOSTA ABERTA

   O professor escreve as perguntas (com imagem, se quiser) e o aluno responde
   com as próprias palavras em RespostaAbertaAluno. A correção é à mão, no
   relatório. Liberada para as turmas em 08/11/2026, quando a tela do aluno
   ficou pronta. Formato guardado: { perguntas: [{ texto, imagem }] }.
   ========================================================================== */

let contador = 0;
const novaId = () => `ra${Date.now()}_${contador++}`;

const novaPergunta = () => ({ id: novaId(), texto: '', arquivo: null, previa: null });

function CriarRespostaAberta() {
  // Vem preenchido quando o professor está editando a própria atividade ou
  // copiando uma da biblioteca; vazio quando está criando do zero.
  const inicial = usarConteudoInicial();

  const [perguntas, setPerguntas] = useState(() => {
    const lista = (inicial?.perguntas || []).map(p => ({
      id: novaId(),
      texto: String(p?.texto ?? ''),
      arquivo: null,
      previa: p?.imagem || null,
    }));
    return lista.length > 0 ? lista : [novaPergunta()];
  });
  const campos = useRef({});

  const mudar = (i, mudancas) =>
    setPerguntas(lista => lista.map((p, j) => (j === i ? { ...p, ...mudancas } : p)));

  const mover = (i, direcao) => {
    const destino = i + direcao;
    if (destino < 0 || destino >= perguntas.length) return;
    setPerguntas(lista => {
      const nova = [...lista];
      [nova[i], nova[destino]] = [nova[destino], nova[i]];
      return nova;
    });
  };

  const escolherImagem = (i, file) => {
    if (!file) return;
    mudar(i, { arquivo: file, previa: URL.createObjectURL(file) });
  };

  const validar = () => {
    if (perguntas.length === 0) return 'Coloque pelo menos uma pergunta.';
    const vazia = perguntas.findIndex(p => !p.texto.trim());
    if (vazia >= 0) return `A pergunta ${vazia + 1} está em branco.`;
    return null;
  };

  /* As imagens novas sobem antes, uma a uma (mesmo caminho do V/F); a que já
     estava salva (edição ou cópia da biblioteca) continua com o mesmo link. */
  const aoSalvar = async (titulo, salaId, extras) => {
    const cracha = { Authorization: `Bearer ${localStorage.getItem('token')}` };

    const prontas = [];
    for (const p of perguntas) {
      let imagem = p.arquivo ? null : (p.previa && !p.previa.startsWith('blob:') ? p.previa : null);
      if (p.arquivo) {
        const envelope = new FormData();
        envelope.append('imagem', p.arquivo);
        const envio = await fetch(`${API}/professor/pintura/upload`, { method: 'POST', headers: cracha, body: envelope });
        const dados = await envio.json();
        if (!envio.ok) throw new Error(dados.erro || 'Não consegui enviar uma das imagens.');
        imagem = dados.url;
      }
      prontas.push({ texto: p.texto.trim(), imagem });
    }

    const conteudo = { perguntas: prontas };
    const cabecalho = { ...cracha, 'Content-Type': 'application/json' };
    const res = extras.editandoId
      ? await fetch(`${API}/professor/atividade/${extras.editandoId}`, {
          method: 'PUT',
          headers: cabecalho,
          body: JSON.stringify({ titulo, conteudo, publica: extras.publica, tema: extras.tema, tempo_limite: extras.tempoLimite }),
        })
      : await fetch(`${API}/professor/atividade`, {
          method: 'POST',
          headers: cabecalho,
          body: JSON.stringify({
            titulo, tipo: 'resposta_aberta', sala_id: salaId, conteudo,
            tempo_limite: extras.tempoLimite, publica: extras.publica, tema: extras.tema, origem_id: extras.origemId,
          }),
        });
    const dados = await res.json();
    if (!res.ok) throw new Error(dados.erro || 'Não consegui salvar.');
  };

  return (
    <EditorAtividade
      tipo="resposta_aberta"
      nomeTipo="Resposta aberta"
      explicacao="O aluno escreve a resposta com as próprias palavras e você corrige depois, uma por uma."
      validar={validar}
      aoSalvar={aoSalvar}
    >
      <section className="editor-cartao">
        <h2>Perguntas</h2>
        <p className="editor-dica">
          {perguntas.length === 1 ? '1 pergunta' : `${perguntas.length} perguntas`} · a correção é feita por você, à mão.
        </p>

        {perguntas.map((p, i) => (
          <div key={p.id} className="editor-item">
            <div className="editor-item-topo">
              <span className="editor-selo">{i + 1}</span>
              <h3>Pergunta {i + 1}</h3>

              <div className="editor-item-acoes">
                <button className="editor-icone-btn" onClick={() => mover(i, -1)} disabled={i === 0} title="Subir">
                  <ArrowUp size={16} strokeWidth={2} />
                </button>
                <button className="editor-icone-btn" onClick={() => mover(i, 1)} disabled={i === perguntas.length - 1} title="Descer">
                  <ArrowDown size={16} strokeWidth={2} />
                </button>
                <button
                  className="editor-icone-btn perigo"
                  onClick={() => setPerguntas(lista => lista.filter((_, j) => j !== i))}
                  disabled={perguntas.length === 1}
                  title="Apagar pergunta"
                >
                  <Trash2 size={16} strokeWidth={2} />
                </button>
              </div>
            </div>

            <label className="editor-campo">
              <span>Enunciado</span>
              <input
                className="editor-input"
                value={p.texto}
                onChange={e => mudar(i, { texto: e.target.value })}
                placeholder="Ex.: Conte com as suas palavras o que aconteceu na história"
                maxLength={300}
              />
            </label>

            <label className="editor-campo">
              <span>Imagem (opcional)</span>
              <div
                className={`editor-imagem pequena ${p.previa ? 'tem-foto' : ''}`}
                onClick={() => campos.current[p.id]?.click()}
              >
                {p.previa ? (
                  <>
                    <img src={p.previa} alt={`imagem da pergunta ${i + 1}`} />
                    <div className="editor-imagem-acoes">
                      <button className="editor-mini-btn" onClick={e => { e.stopPropagation(); campos.current[p.id]?.click(); }}>
                        <RefreshCw size={14} strokeWidth={2.2} /> Trocar
                      </button>
                      <button
                        className="editor-mini-btn perigo"
                        onClick={e => { e.stopPropagation(); mudar(i, { arquivo: null, previa: null }); }}
                      >
                        <Trash2 size={14} strokeWidth={2.2} /> Tirar
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <ImagePlus size={24} strokeWidth={1.6} />
                    <p>Clique para adicionar uma imagem</p>
                  </>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                ref={el => { campos.current[p.id] = el; }}
                onChange={e => escolherImagem(i, e.target.files[0])}
              />
            </label>
          </div>
        ))}

        <button className="editor-adicionar" onClick={() => setPerguntas(lista => [...lista, novaPergunta()])}>
          <Plus size={16} strokeWidth={2.2} /> Adicionar pergunta
        </button>
      </section>
    </EditorAtividade>
  );
}

export default CriarRespostaAberta;
