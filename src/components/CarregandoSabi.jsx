import { useEffect, useState } from 'react';
import '../CSS/CarregandoSabi.css';

/* ==========================================================================
   TELA DE CARREGAMENTO COM O SABI — 25/12/2026

   Aparece enquanto uma tela está sendo baixada (troca de página no celular
   com internet fraca, primeira entrada). Regras:
   - NÃO atrasa nada: some no instante em que a tela fica pronta;
   - só aparece se a espera passar de 0,25 s (senão seria só um piscar);
   - depois de 8 s avisa que a internet parece lenta e oferece "Tentar de
     novo" — a pessoa não fica olhando para o nada;
   - respeita "Reduzir animações" (o Sabi fica parado).
   ========================================================================== */
const DICAS = [
  'Sabia que o quati usa o rabo listrado para se equilibrar nas árvores?',
  'Dica do Sabi: ler a pergunta duas vezes ajuda a acertar!',
  'Cada resposta certa vale pontos. Vamos juntos?',
  'Errar faz parte de aprender. O importante é tentar!',
  'Dica do Sabi: o botão "Ouvir a pergunta" lê para você.',
  'Sabia que o Saber+ funciona no celular, no tablet e no computador?',
];

function CarregandoSabi({ texto = 'Carregando...' }) {
  const [mostrar, setMostrar] = useState(false);
  const [demorando, setDemorando] = useState(false);
  const [dica] = useState(() => DICAS[Math.floor(Math.random() * DICAS.length)]);

  useEffect(() => {
    const t1 = setTimeout(() => setMostrar(true), 250);
    const t2 = setTimeout(() => setDemorando(true), 8000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!mostrar) return <div className="carregando-tela" aria-hidden="true" />;

  return (
    <div className="carregando-sabi" role="status" aria-live="polite">
      <div className="carregando-sabi-cartao">
        <img className="carregando-sabi-img" src="/sabi/sabi-aceno.webp" alt="" width="122" height="180" />
        <p className="carregando-sabi-texto">{demorando ? 'A internet parece lenta...' : texto}</p>
        <div className="carregando-sabi-barra" aria-hidden="true"><span /></div>
        <p className="carregando-sabi-dica">{dica}</p>
        {demorando && (
          <button type="button" className="carregando-sabi-tentar" onClick={() => window.location.reload()}>
            Tentar de novo
          </button>
        )}
      </div>
    </div>
  );
}

export default CarregandoSabi;
