import { useEffect, useRef, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import '../CSS/ConfirmarExclusao.css';

/* ==========================================================================
   CONFIRMAR EXCLUSÃO — 25/12/2026

   Janela de "tem certeza?" para apagar atividade ou sala. Diferente do
   window.confirm: explica o que some junto, dá para usar com teclado
   (Esc fecha, o foco começa no "Cancelar") e, quando o estrago é grande,
   pede para digitar o nome antes de liberar o botão.

   <ConfirmarExclusao
     titulo="Excluir a atividade?"
     texto="As respostas dos alunos também serão apagadas."
     nomeParaDigitar="Turma da manhã"   // opcional
     aoConfirmar={async () => ...}
     aoCancelar={() => ...}
   />
   ========================================================================== */
function ConfirmarExclusao({ titulo, texto, nomeParaDigitar, rotuloBotao = 'Excluir', aoConfirmar, aoCancelar }) {
  const [digitado, setDigitado] = useState('');
  const [apagando, setApagando] = useState(false);
  const [erro, setErro] = useState('');
  const cancelarRef = useRef(null);

  useEffect(() => {
    cancelarRef.current?.focus();
    const tecla = (e) => { if (e.key === 'Escape' && !apagando) aoCancelar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aoCancelar, apagando]);

  const liberado = !nomeParaDigitar || digitado.trim().toLowerCase() === String(nomeParaDigitar).trim().toLowerCase();

  const confirmar = async () => {
    if (!liberado || apagando) return;
    setApagando(true);
    setErro('');
    try {
      await aoConfirmar();
    } catch (e) {
      setErro(e.message || 'Não deu certo. Tente de novo.');
      setApagando(false);
    }
  };

  return (
    <div className="confirmar-fundo" onClick={() => !apagando && aoCancelar()}>
      <div
        className="confirmar-janela"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmar-titulo"
        aria-describedby="confirmar-texto"
        onClick={e => e.stopPropagation()}
      >
        <span className="confirmar-icone" aria-hidden="true"><TriangleAlert size={26} strokeWidth={2.2} /></span>
        <h2 id="confirmar-titulo">{titulo}</h2>
        <p id="confirmar-texto">{texto}</p>

        {nomeParaDigitar && (
          <label className="confirmar-digitar">
            Para confirmar, digite <strong>{nomeParaDigitar}</strong>:
            <input
              type="text"
              value={digitado}
              onChange={e => setDigitado(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        )}

        {erro && <p className="confirmar-erro" role="alert">{erro}</p>}

        <div className="confirmar-acoes">
          <button ref={cancelarRef} type="button" className="confirmar-cancelar" onClick={aoCancelar} disabled={apagando}>
            Cancelar
          </button>
          <button type="button" className="confirmar-excluir" onClick={confirmar} disabled={!liberado || apagando}>
            {apagando ? 'Excluindo...' : rotuloBotao}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmarExclusao;
