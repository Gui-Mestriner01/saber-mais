import { CONHECIMENTO, BOAS_VINDAS } from './conhecimento';

/* ==========================================================================
   MOTOR DO SABI — 25/12/2026

   Por que não um chatbot de IA? Para o Saber+ hoje, a melhor escolha é um
   assistente de regras com base de conhecimento própria (uma "busca" bem
   simples, tipo um RAG sem modelo de linguagem):
   - não inventa: só responde o que está escrito em conhecimento.js;
   - é instantâneo e funciona até sem internet (modo escola);
   - não manda nada para servidor nenhum: nenhuma frase de criança sai do
     aparelho, o que é o mais seguro pela LGPD;
   - custo zero.
   Se um dia valer a pena uma IA de verdade (só para professores), ela pode
   usar esta mesma base como fonte e o mesmo filtro de segurança.
   ========================================================================== */

export function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PALAVRAS_VAZIAS = new Set(['a', 'o', 'e', 'de', 'do', 'da', 'um', 'uma', 'eu', 'como', 'que', 'para', 'pra', 'no', 'na', 'em', 'meu', 'minha', 'os', 'as', 'se', 'me', 'por', 'com', 'onde', 'qual', 'quais', 'tem', 'e', 'ou', 'faco', 'fazer', 'posso', 'consigo', 'voce', 'sabi', 'oi', 'ola']);

/* Pedidos que o Sabi recusa SEMPRE, venha de quem vier. */
const PEDE_RESPOSTA = /(qual|quais|me (diz|fala|da|conta)|sabe|mostra).{0,30}(resposta|certa|correta|gabarito|alternativa certa)|resposta (certa|correta)|gabarito|\bcola\b|\bcolar\b|responde (pra|para|por) mim|faz (pra|para|por) mim|resolve/;
const DADO_PESSOAL = /(\b\d{8,}\b|@[a-z0-9-]+\.[a-z]|\brua\b|\bavenida\b|\bcpf\b|\btelefone\b|\bcelular\b|\bendereco\b|meu numero)/;
const OUTROS = /(senha|pin|nota|pontos|resposta)s? d[oa] (outro|outra|colega|amig[oa]|fulan)/;

export function perfilDaRota(caminho) {
  if (caminho.startsWith('/professor/') && !caminho.startsWith('/professor/ao-vivo')) return 'professor';
  if (caminho.startsWith('/aluno/') && caminho !== '/aluno/lobby') return 'aluno';
  return null; // nas outras telas o Sabi não aparece
}

function pontuar(item, tokens, frase, caminho) {
  let pontos = 0;
  for (const p of item.palavras) {
    if (p.includes(' ')) { if (frase.includes(p)) pontos += 3; }
    else if (tokens.includes(p)) pontos += 2;
    else if (p.length >= 5 && tokens.some(t => t.length >= 5 && (t.startsWith(p.slice(0, 5)) || p.startsWith(t.slice(0, 5))))) pontos += 1;
  }
  const naPergunta = normalizar(item.pergunta).split(' ').filter(t => t.length > 3 && !PALAVRAS_VAZIAS.has(t));
  pontos += naPergunta.filter(t => tokens.includes(t)).length * 0.5;
  if (pontos > 0 && item.paginas.some(pg => caminho.startsWith(pg))) pontos += 1;
  return pontos;
}

/* Responde a uma pergunta escrita. Devolve { texto, ir?, humor } */
export function responder(pergunta, perfil, caminho) {
  const frase = normalizar(pergunta);
  if (!frase) return null;

  if (perfil === 'aluno' && PEDE_RESPOSTA.test(frase)) {
    return {
      humor: 'carinho',
      texto: 'Essa eu não posso contar, senão a graça some! 😉 Leia a pergunta de novo com calma, use o botão "Ouvir a pergunta" e pense no que a professora explicou. Você consegue!',
    };
  }
  if (DADO_PESSOAL.test(frase)) {
    return {
      humor: 'carinho',
      texto: perfil === 'aluno'
        ? 'Opa! Não precisa me contar seu telefone, endereço ou outros dados. Eu não guardo nada disso. Me pergunte sobre o Saber+!'
        : 'Eu não preciso de dados pessoais para ajudar, e não guardo o que você escreve aqui. Me pergunte sobre como usar o Saber+.',
    };
  }
  if (OUTROS.test(frase)) {
    return { humor: 'duvida', texto: 'Isso é só da outra pessoa, e eu não mostro dados de ninguém. Posso te ajudar com outra coisa?' };
  }

  const tokens = frase.split(' ').filter(t => !PALAVRAS_VAZIAS.has(t));
  const candidatos = CONHECIMENTO
    .filter(i => i.perfil === perfil)
    .map(i => ({ i, pontos: pontuar(i, tokens, frase, caminho) }))
    .filter(x => x.pontos >= 2)
    .sort((a, b) => b.pontos - a.pontos);

  if (candidatos.length === 0) {
    return {
      humor: 'duvida',
      texto: perfil === 'aluno'
        ? 'Hmm, essa eu ainda não sei. 🤔 Tente perguntar de outro jeito, toque numa das sugestões, ou chame a sua professora!'
        : 'Ainda não sei responder isso, e prefiro não chutar. Veja as sugestões abaixo ou os vídeos da Central de ajuda.',
      ir: perfil === 'professor' ? { rotulo: 'Abrir a Central de ajuda', rota: '/professor/ajuda' } : undefined,
    };
  }
  const melhor = candidatos[0].i;
  return { humor: 'feliz', texto: melhor.resposta, ir: melhor.ir, id: melhor.id };
}

export function respostaPorId(id) {
  const item = CONHECIMENTO.find(i => i.id === id);
  return item ? { humor: 'feliz', texto: item.resposta, ir: item.ir, id: item.id } : null;
}

/* Sugestões da tela: primeiro as feitas para ela, depois as gerais */
export function sugestoes(perfil, caminho, quantas = 4) {
  const doPerfil = CONHECIMENTO.filter(i => i.perfil === perfil);
  const daTela = doPerfil.filter(i => i.paginas.some(pg => caminho.startsWith(pg)));
  const resto = doPerfil.filter(i => !daTela.includes(i) && i.paginas.length === 0);
  return [...daTela, ...resto].slice(0, quantas);
}

export function boasVindas(perfil, caminho) {
  return BOAS_VINDAS.find(b => b.perfil === perfil && caminho.startsWith(b.pagina)) || null;
}
