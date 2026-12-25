/* ==========================================================================
   BASE DE CONHECIMENTO DO SABI — 25/12/2026

   Tudo o que o Sabi sabe está AQUI, escrito a partir das telas reais do
   Saber+ e dos roteiros da Central de ajuda. Ele não inventa: se a pergunta
   não bate com nada desta lista, ele diz que ainda não sabe e mostra onde
   procurar. Por isso, quando uma tela mudar, mude o texto aqui também.

   Cada item:
   - perfil:   'professor' | 'aluno'
   - paginas:  começos de endereço onde o item é mais útil (ganha prioridade)
   - pergunta: o texto do botão de sugestão
   - palavras: palavras que a pessoa costuma usar (sem acento, minúsculas)
   - resposta: o que o Sabi responde
   - ir:       atalho opcional { rotulo, rota }

   Regras que valem para tudo (ver motorSabi.js):
   - nunca dá a resposta de uma atividade nem resolve por ninguém;
   - não pede nem guarda dado pessoal; não fala com servidor nenhum;
   - não mostra nada de outros alunos ou de outros professores.
   ========================================================================== */

export const CONHECIMENTO = [
  /* ============================ PROFESSOR ============================ */
  {
    id: 'p-criar-sala', perfil: 'professor', paginas: ['/professor/salas', '/professor/criar-sala', '/professor/dashboard'],
    pergunta: 'Como eu crio uma sala?',
    palavras: ['criar sala', 'nova sala', 'turma', 'cadastrar turma', 'sala nova', 'abrir sala'],
    resposta: 'É rapidinho! Toque em "Nova sala". Escolha se ela é permanente (para o ano todo, cada aluno com o seu PIN) ou temporária (fica no ar por 6 horas, sem senha). Depois preencha nome, série, matéria e ano letivo e toque em "Criar sala". Na hora aparecem o código e a senha de emojis para passar para a turma.',
    ir: { rotulo: 'Criar uma sala', rota: '/professor/criar-sala' },
  },
  {
    id: 'p-permanente-temporaria', perfil: 'professor', paginas: ['/professor/criar-sala'],
    pergunta: 'Qual a diferença entre sala permanente e temporária?',
    palavras: ['permanente', 'temporaria', 'diferenca', 'tipo de sala', '6 horas', 'avulsa'],
    resposta: 'A permanente é para o ano letivo inteiro: cada criança cria um PIN de 4 números e os pontos ficam guardados. A temporária expira em 6 horas e não tem senha: serve para uma aula avulsa ou uma atividade pontual.',
  },
  {
    id: 'p-codigo-senha', perfil: 'professor', paginas: ['/professor/salas'],
    pergunta: 'Onde fica o código e a senha da sala?',
    palavras: ['codigo', 'senha', 'emoji', 'emojis', 'acesso', 'passar para turma', 'olho', 'copiar codigo'],
    resposta: 'Em "Salas", cada cartão mostra o código da turma. A senha de emojis fica escondida: toque no ícone de olho para ver. Os dois têm botão de copiar. As crianças digitam o código e depois tocam nos emojis, na ordem certa.',
    ir: { rotulo: 'Ir para Salas', rota: '/professor/salas' },
  },
  {
    id: 'p-pin-esquecido', perfil: 'professor', paginas: ['/professor/salas'],
    pergunta: 'Um aluno esqueceu o PIN. E agora?',
    palavras: ['esqueceu pin', 'pin', 'trocar pin', 'novo pin', 'aluno nao lembra', 'senha do aluno'],
    resposta: 'Em "Salas", toque em "Ver detalhes" na turma. Na lista de alunos, toque em "PIN" ao lado do nome e crie um PIN novo de 4 números. Passe o número só para a criança.',
    ir: { rotulo: 'Ir para Salas', rota: '/professor/salas' },
  },
  {
    id: 'p-remover-aluno', perfil: 'professor', paginas: ['/professor/salas'],
    pergunta: 'Como tiro um aluno da sala?',
    palavras: ['remover aluno', 'tirar aluno', 'apagar aluno', 'excluir aluno', 'aluno errado', 'nome errado'],
    resposta: 'Em "Salas" > "Ver detalhes", toque na lixeira ao lado do nome do aluno. Ele sai da sala e perde as insígnias dela; as respostas que já enviou continuam nos relatórios.',
  },
  {
    id: 'p-encerrar-sala', perfil: 'professor', paginas: ['/professor/salas'],
    pergunta: 'Como encerro ou apago uma sala?',
    palavras: ['encerrar', 'fechar sala', 'reativar', 'reabrir', 'excluir sala', 'apagar sala', 'deletar sala'],
    resposta: '"Encerrar" tira a sala do ar: os alunos não entram mais, mas tudo fica guardado e você pode "Reativar" quando quiser. Só uma sala encerrada mostra o botão "Excluir", que apaga de vez alunos, atividades e respostas. Para confirmar, o site pede para você digitar o nome da sala.',
  },
  {
    id: 'p-criar-atividade', perfil: 'professor', paginas: ['/professor/minhas-aulas', '/professor/criar-atividade', '/professor/dashboard'],
    pergunta: 'Como crio uma atividade?',
    palavras: ['criar atividade', 'nova atividade', 'montar atividade', 'fazer atividade', 'atividade nova', 'tarefa'],
    resposta: 'Toque em "Criar atividade" (ou "Nova atividade" em Atividades). Escolha a sala, depois o tipo de atividade, e toque em "Montar atividade". Ao salvar, a turma já vê a atividade na hora.',
    ir: { rotulo: 'Criar atividade', rota: '/professor/criar-atividade' },
  },
  {
    id: 'p-tipos', perfil: 'professor', paginas: ['/professor/criar-atividade'],
    pergunta: 'Quais tipos de atividade existem?',
    palavras: ['tipos', 'tipo de atividade', 'modalidade', 'opcoes', 'quais atividades', 'ligar', 'memoria', 'ordenar', 'grupos', 'pintar'],
    resposta: 'São 7: Quiz (múltipla escolha, verdadeiro ou falso e puzzle), Resposta aberta (a criança escreve), Ligar correspondentes, Pintar cenário, Colocar em ordem, Jogo da memória e Separar em grupos. Misturar os tipos ajuda a turma a não cansar.',
  },
  {
    id: 'p-quiz', perfil: 'professor', paginas: ['/professor/criar-quiz', '/professor/criar-atividade'],
    pergunta: 'Como monto um quiz?',
    palavras: ['quiz', 'pergunta', 'alternativa', 'resposta certa', 'marcar certa', 'verdadeiro ou falso', 'puzzle', 'adicionar pergunta'],
    resposta: 'Escreva o título. Escolha o tipo da primeira pergunta: Quiz, Verdadeiro ou falso, ou Puzzle. Escreva a pergunta e as respostas e marque a certa no círculo. Do lado dá para mudar o tempo, os pontos e o tema. Use "Adicionar pergunta" para as próximas e, no fim, escolha o prazo e toque em "Salvar atividade".',
  },
  {
    id: 'p-prazo', perfil: 'professor', paginas: ['/professor/criar-quiz', '/professor/criar-ligar', '/professor/criar-pintura', '/professor/criar-ordenar', '/professor/criar-memoria', '/professor/criar-grupos', '/professor/criar-resposta-aberta'],
    pergunta: 'Como funciona o prazo?',
    palavras: ['prazo', 'data', 'ate quando', 'entregar', 'encerra', 'dias', 'hora limite'],
    resposta: 'No fim do editor, em "Prazo para entregar", escolha sem prazo, 1 hora, 1 dia, 3 dias, 1 semana ou outra data. Depois do prazo a atividade fecha e aparece como encerrada para os alunos.',
  },
  {
    id: 'p-pintura', perfil: 'professor', paginas: ['/professor/criar-pintura'],
    pergunta: 'Como funciona a atividade de pintura?',
    palavras: ['pintura', 'pintar', 'desenho', 'colorir', 'imagem para pintar', 'imprimir'],
    resposta: 'Você sobe um desenho e escreve a instrução (por exemplo, "pinte o céu de azul"). A criança pinta na tela com o dedo ou o mouse, troca de cor e usa a borracha, que apaga só a tinta dela. A entrega aparece no relatório, onde dá para abrir em tela cheia e baixar com o nome do aluno.',
  },
  {
    id: 'p-resposta-aberta', perfil: 'professor', paginas: ['/professor/criar-resposta-aberta', '/professor/relatorios'],
    pergunta: 'Como corrijo resposta aberta e pintura?',
    palavras: ['corrigir', 'nota', 'resposta aberta', 'comentario', 'avaliar', 'dar nota', 'correcao'],
    resposta: 'Essas não têm correção automática. Abra "Relatórios", toque em "Ver relatório" na atividade e vá em "Por aluno". Lá você dá uma nota de 0 a 10 e pode escrever um comentário.',
    ir: { rotulo: 'Abrir Relatórios', rota: '/professor/relatorios' },
  },
  {
    id: 'p-editar', perfil: 'professor', paginas: ['/professor/minhas-aulas'],
    pergunta: 'Posso editar uma atividade?',
    palavras: ['editar', 'mudar atividade', 'alterar', 'corrigir erro', 'trocar pergunta'],
    resposta: 'Pode! Em "Atividades", abra a sala e toque em "Editar" na atividade. Atividade de outro professor (da biblioteca) você não edita direto: use "Adaptar" para fazer a sua cópia.',
  },
  {
    id: 'p-excluir', perfil: 'professor', paginas: ['/professor/minhas-aulas'],
    pergunta: 'Como apago uma atividade?',
    palavras: ['apagar atividade', 'excluir atividade', 'deletar', 'remover atividade', 'atividade errada'],
    resposta: 'Em "Atividades", toque em "Excluir" na atividade e confirme. Se a turma já respondeu, as respostas saem dos relatórios junto. Os pontos que as crianças ganharam continuam com elas.',
  },
  {
    id: 'p-copiar', perfil: 'professor', paginas: ['/professor/minhas-aulas'],
    pergunta: 'Como uso a mesma atividade em outra turma?',
    palavras: ['copiar', 'outra turma', 'outra sala', 'duplicar', 'reaproveitar', 'clonar'],
    resposta: 'Em "Atividades", toque em "Copiar" e escolha a sala de destino. A cópia é sua e independente: mudar uma não mexe na outra.',
  },
  {
    id: 'p-biblioteca', perfil: 'professor', paginas: ['/professor/biblioteca'],
    pergunta: 'Como funciona a biblioteca?',
    palavras: ['biblioteca', 'atividade pronta', 'publicar', 'publica', 'outros professores', 'adaptar', 'usar na minha sala'],
    resposta: 'Na Biblioteca ficam as atividades que outros professores deixaram públicas. "Usar na minha sala" traz a atividade pronta; "Adaptar" abre no editor para você mudar. Para ajudar os colegas, publique as suas: em "Atividades", toque em "Publicar".',
    ir: { rotulo: 'Abrir a Biblioteca', rota: '/professor/biblioteca' },
  },
  {
    id: 'p-relatorios', perfil: 'professor', paginas: ['/professor/relatorios', '/professor/dashboard'],
    pergunta: 'Como vejo como a turma foi?',
    palavras: ['relatorio', 'resultado', 'desempenho', 'quem fez', 'quem falta', 'notas', 'acerto', 'item por item'],
    resposta: 'Em "Relatórios", cada atividade mostra quantos já fizeram e quantos faltam. Em "Ver relatório" você vê quem ainda não fez, a porcentagem de acerto e, item por item, a pergunta em que a turma mais errou. Na aba "Por aluno" ficam as respostas de cada criança.',
    ir: { rotulo: 'Abrir Relatórios', rota: '/professor/relatorios' },
  },
  {
    id: 'p-ao-vivo', perfil: 'professor', paginas: ['/professor/salas', '/professor/dashboard'],
    pergunta: 'Como faço uma aula ao vivo?',
    palavras: ['ao vivo', 'aula ao vivo', 'placar', 'podio', 'tempo real', 'partida', 'projetar', 'kahoot'],
    resposta: 'Em "Salas", toque em "Começar aula ao vivo" na turma. Projete a tela: ela mostra o código e a senha. Toque em "Chamar a turma", escolha um quiz e o tempo por pergunta e, quando as crianças entrarem, "Começar a partida". No fim aparece o pódio e as notas vão sozinhas para os Relatórios. Perguntas do tipo Puzzle ficam de fora do ao vivo.',
    ir: { rotulo: 'Ir para Salas', rota: '/professor/salas' },
  },
  {
    id: 'p-pontos-alunos', perfil: 'professor', paginas: ['/professor/criar-quiz', '/professor/dashboard'],
    pergunta: 'Como funcionam os pontos dos alunos?',
    palavras: ['pontos', 'pontuacao', 'nivel', 'ranking', 'insignia', 'gamificacao', 'estrelas', 'moedas'],
    resposta: 'Cada pergunta vale pontos (o padrão é 10, e você muda no editor). Somando pontos a criança sobe de nível, de Iniciante até Mestre, e ganha insígnias. O ranking só mostra colegas da mesma sala. No Saber+ não existem moedas nem loja.',
  },
  {
    id: 'p-conquistas', perfil: 'professor', paginas: ['/professor/conquistas'],
    pergunta: 'O que são as minhas conquistas?',
    palavras: ['conquistas', 'insignias do professor', 'medalhas', 'colecao'],
    resposta: 'São insígnias que aparecem sozinhas conforme você cria atividades, conduz aulas ao vivo e corrige entregas. Elas também lembram quando há respostas esperando nota há mais de uma semana.',
  },
  {
    id: 'p-alunos-entram', perfil: 'professor', paginas: ['/professor/dashboard', '/professor/salas'],
    pergunta: 'Como os alunos entram?',
    palavras: ['alunos entram', 'login aluno', 'acesso aluno', 'como aluno entra', 'email aluno', 'cadastro aluno'],
    resposta: 'A criança abre o site, toca em "Acesso aluno", digita o código da sala e toca nos emojis da senha. No primeiro acesso ela escreve o nome e cria um PIN de 4 números; nas próximas vezes só toca no nome e digita o PIN. Não precisa de e-mail.',
  },
  {
    id: 'p-perfil', perfil: 'professor', paginas: ['/professor/perfil'],
    pergunta: 'Como mudo meus dados ou minha senha?',
    palavras: ['perfil', 'meus dados', 'foto', 'telefone', 'senha', 'esqueci senha', 'trocar senha', 'escola'],
    resposta: 'Em "Meu perfil" você muda nome, telefone, matéria, escola e foto (o e-mail não muda). Para trocar a senha, saia e use "Esqueci minha senha" na tela de login: chega um link no seu e-mail que vale por 1 hora.',
    ir: { rotulo: 'Abrir meu perfil', rota: '/professor/perfil' },
  },
  {
    id: 'p-acessibilidade', perfil: 'professor', paginas: [],
    pergunta: 'O Saber+ tem acessibilidade?',
    palavras: ['acessibilidade', 'libras', 'vlibras', 'letra maior', 'contraste', 'ler em voz alta', 'daltonico', 'animacao', 'tea', 'tdah'],
    resposta: 'Tem. O botão azul redondo no canto abre as opções: texto maior, alto contraste, fonte mais fácil de ler, ler em voz alta, régua de leitura, ajuste para daltonismo e "Reduzir animações". O VLibras traduz os textos para Libras. As perguntas dos alunos também têm o botão "Ouvir a pergunta".',
  },
  {
    id: 'p-privacidade', perfil: 'professor', paginas: [],
    pergunta: 'E a privacidade das crianças?',
    palavras: ['privacidade', 'lgpd', 'dados', 'pais', 'responsaveis', 'autorizacao', 'seguranca'],
    resposta: 'O Saber+ não pede e-mail, telefone, endereço, CPF nem foto dos alunos: só o nome e um PIN guardado de forma protegida. O ranking só aparece dentro da própria sala. Antes de usar com a turma, a escola ou você avisa os responsáveis. Os detalhes estão na Política de Privacidade.',
    ir: { rotulo: 'Ler a política', rota: '/privacidade' },
  },
  {
    id: 'p-ajuda', perfil: 'professor', paginas: [],
    pergunta: 'Tem vídeo mostrando como usar?',
    palavras: ['video', 'tutorial', 'ajuda', 'aprender', 'como usar', 'passo a passo'],
    resposta: 'Tem! A Central de ajuda tem vídeos curtos, com legenda, do primeiro dia ao dia a dia: criar conta, criar sala, montar atividade, pintura, biblioteca, relatórios e aula ao vivo.',
    ir: { rotulo: 'Abrir a Central de ajuda', rota: '/professor/ajuda' },
  },

  /* ============================== ALUNO ============================== */
  {
    id: 'a-entrar', perfil: 'aluno', paginas: ['/aluno/area', '/aluno/login'],
    pergunta: 'Como eu entro na minha sala?',
    palavras: ['entrar', 'como entro', 'sala', 'codigo', 'login'],
    resposta: 'Primeiro digite o código que a professora escreveu no quadro. Depois toque nos emojis da senha, na ordem certa. Aí é só tocar no seu nome e digitar o seu PIN!',
  },
  {
    id: 'a-esqueci-codigo', perfil: 'aluno', paginas: ['/aluno/area'],
    pergunta: 'Não sei o código da sala',
    palavras: ['nao sei codigo', 'esqueci codigo', 'qual codigo', 'codigo da sala', 'cade codigo'],
    resposta: 'O código tem letras e números, tipo ABC123. Ele fica no quadro ou no grupo da turma. Se não achar, é só perguntar para a sua professora!',
  },
  {
    id: 'a-errei-emoji', perfil: 'aluno', paginas: ['/aluno/area'],
    pergunta: 'Toquei no emoji errado',
    palavras: ['emoji errado', 'errei', 'apagar', 'senha errada', 'emojis'],
    resposta: 'Sem problema! Toque em "Apagar" para tirar o último emoji. Se a senha der errada, os quadrinhos esvaziam e você tenta de novo.',
  },
  {
    id: 'a-esqueci-pin', perfil: 'aluno', paginas: ['/aluno/login'],
    pergunta: 'Esqueci o meu PIN',
    palavras: ['esqueci pin', 'pin', 'esqueci senha', 'numero', 'nao lembro'],
    resposta: 'Acontece! Peça para a sua professora: ela consegue criar um PIN novo para você. Escolha um número fácil de lembrar e não conte para os colegas.',
  },
  {
    id: 'a-comecar', perfil: 'aluno', paginas: ['/aluno/home'],
    pergunta: 'Como começo uma atividade?',
    palavras: ['comecar', 'fazer atividade', 'onde atividade', 'atividade', 'tarefa', 'iniciar'],
    resposta: 'Na página inicial, procure a atividade e toque em "Fazer". Vai aparecer o "Prepare-se!" contando quantas perguntas tem. Quando estiver pronto, toque em "Começar".',
  },
  {
    id: 'a-quiz', perfil: 'aluno', paginas: ['/aluno/atividade'],
    pergunta: 'Como eu respondo?',
    palavras: ['responder', 'como responde', 'quiz', 'escolher', 'proxima', 'enviar'],
    resposta: 'Leia a pergunta com calma e toque na resposta que você acha certa. Depois toque em "Próxima". Na última pergunta, toque em "Enviar". Se quiser, o botão "Ouvir a pergunta" lê para você!',
  },
  {
    id: 'a-tempo', perfil: 'aluno', paginas: ['/aluno/atividade'],
    pergunta: 'E se o tempo acabar?',
    palavras: ['tempo', 'relogio', 'acabou tempo', 'segundos', 'rapido'],
    resposta: 'O relógio redondo mostra quantos segundos faltam. Se o tempo acabar, a pergunta fecha e vai para a próxima sozinha. Não precisa ter pressa: leia tudo com atenção.',
  },
  {
    id: 'a-vf', perfil: 'aluno', paginas: ['/aluno/atividade'],
    pergunta: 'Como funciona verdadeiro ou falso?',
    palavras: ['verdadeiro', 'falso', 'v ou f', 'afirmacao'],
    resposta: 'Leia a frase. Se ela estiver certa, toque em "Verdadeiro". Se estiver errada, toque em "Falso".',
  },
  {
    id: 'a-ligar', perfil: 'aluno', paginas: ['/aluno/ligar'],
    pergunta: 'Como faço a de ligar?',
    palavras: ['ligar', 'liga', 'par', 'pares', 'conectar', 'correspondente'],
    resposta: 'Toque em um item de um lado e depois no par dele do outro lado. Quando ligar todos, envie!',
  },
  {
    id: 'a-memoria', perfil: 'aluno', paginas: ['/aluno/memoria'],
    pergunta: 'Como joga o jogo da memória?',
    palavras: ['memoria', 'cartas', 'virar', 'pares', 'jogo'],
    resposta: 'Toque em duas cartas para virar. Se forem iguais, elas ficam viradas. Se não, elas voltam: tente lembrar onde estava cada uma!',
  },
  {
    id: 'a-ordenar', perfil: 'aluno', paginas: ['/aluno/ordenar', '/aluno/atividade'],
    pergunta: 'Como coloco em ordem?',
    palavras: ['ordem', 'ordenar', 'sequencia', 'puzzle', 'setas', 'subir', 'descer'],
    resposta: 'Use as setinhas para subir ou descer cada item até ficar na ordem certa. Depois envie!',
  },
  {
    id: 'a-grupos', perfil: 'aluno', paginas: ['/aluno/grupos'],
    pergunta: 'Como separo em grupos?',
    palavras: ['grupos', 'separar', 'grupo', 'categoria'],
    resposta: 'Toque em um item e depois no grupo a que ele pertence. Errou? Toque no item dentro do grupo para ele voltar. Quando todos estiverem no lugar, envie!',
  },
  {
    id: 'a-pintura', perfil: 'aluno', paginas: ['/aluno/pintura', '/aluno/atividade'],
    pergunta: 'Como eu pinto?',
    palavras: ['pintar', 'pintura', 'cor', 'pincel', 'borracha', 'desenho', 'colorir'],
    resposta: 'Leia o que a professora pediu lá em cima. Escolha uma cor, pinte com o dedo (ou o mouse) e mude a grossura do pincel se quiser. A borracha apaga só a sua tinta, o desenho fica inteiro. Quando terminar, toque em "Enviar".',
  },
  {
    id: 'a-resposta-aberta', perfil: 'aluno', paginas: ['/aluno/resposta-aberta'],
    pergunta: 'Como faço a de escrever?',
    palavras: ['escrever', 'resposta aberta', 'texto', 'digitar'],
    resposta: 'Leia a pergunta e escreva a sua resposta com as suas palavras. Depois toque em "Enviar". A professora lê e dá a nota.',
  },
  {
    id: 'a-pontos', perfil: 'aluno', paginas: ['/aluno/home'],
    pergunta: 'Como ganho pontos?',
    palavras: ['pontos', 'ganhar pontos', 'estrelas', 'nivel', 'moedas', 'subir de nivel', 'recompensa'],
    resposta: 'Cada resposta certa vale pontos. No fim da atividade você vê as estrelas e quantos pontos ganhou. Juntando pontos você sobe de nível: Iniciante, Aprendiz, Explorador, Aventureiro, Especialista e Mestre! No Saber+ não tem moedas: são pontos, estrelas e insígnias.',
  },
  {
    id: 'a-insignias', perfil: 'aluno', paginas: ['/aluno/home'],
    pergunta: 'O que são as insígnias?',
    palavras: ['insignias', 'medalhas', 'conquistas', 'premio', 'bronze', 'prata', 'ouro'],
    resposta: 'São medalhas que você ganha fazendo coisas legais, como a primeira atividade ou fazer várias seguidas. Elas podem ser de bronze, prata ou ouro. Veja todas em "Conquistas"!',
  },
  {
    id: 'a-colegas', perfil: 'aluno', paginas: ['/aluno/home'],
    pergunta: 'Onde vejo os meus colegas?',
    palavras: ['colegas', 'ranking', 'podio', 'turma', 'amigos', 'quem esta ganhando'],
    resposta: 'Em "Colegas" aparece o pódio da sua turma e todo mundo que estuda com você. Lembre: o mais importante é aprender, e cada um tem o seu ritmo!',
  },
  {
    id: 'a-refazer', perfil: 'aluno', paginas: ['/aluno/home', '/aluno/revisao'],
    pergunta: 'Posso refazer a atividade?',
    palavras: ['refazer', 'de novo', 'mudar resposta', 'errei', 'voltar', 'outra vez'],
    resposta: 'Depois de enviar não dá para mudar. Mas você pode abrir a atividade feita para ver a revisão: ela mostra o que você acertou e qual era a resposta certa nas que errou. Assim você aprende para a próxima!',
  },
  {
    id: 'a-encerrada', perfil: 'aluno', paginas: ['/aluno/home'],
    pergunta: 'Por que não consigo fazer uma atividade?',
    palavras: ['nao consigo', 'encerrada', 'fechada', 'prazo', 'bloqueada', 'perdi'],
    resposta: 'Quando o prazo acaba, a atividade fecha e aparece como encerrada. Se achar que ainda devia estar aberta, fale com a sua professora.',
  },
  {
    id: 'a-acessibilidade', perfil: 'aluno', paginas: [],
    pergunta: 'Dá para aumentar a letra?',
    palavras: ['letra', 'maior', 'aumentar', 'nao enxergo', 'ler', 'ouvir', 'voz', 'libras', 'animacao'],
    resposta: 'Dá sim! Toque no botão azul redondo no canto da tela: ali você aumenta a letra, liga a leitura em voz alta e diminui as animações. Nas perguntas também tem o botão "Ouvir a pergunta".',
  },
  {
    id: 'a-sair', perfil: 'aluno', paginas: ['/aluno/home'],
    pergunta: 'Como eu saio?',
    palavras: ['sair', 'trocar de aluno', 'deslogar', 'fechar'],
    resposta: 'Toque no botão de sair, lá em cima. Faça isso sempre que terminar, ainda mais se o aparelho for da escola.',
  },
];

/* Frase de boas-vindas de cada tela (a primeira vez que a pessoa passa por ela) */
export const BOAS_VINDAS = [
  { perfil: 'professor', pagina: '/professor/dashboard', texto: 'Olá, professor! Eu sou o Sabi e vou te acompanhar por aqui. Se tiver dúvida em qualquer tela, é só me chamar aqui no cantinho.' },
  { perfil: 'professor', pagina: '/professor/criar-sala', texto: 'Vamos criar sua sala? É rapidinho! Escolha o tipo, dê um nome para a turma e pronto: eu mostro o código e a senha de emojis no final.' },
  { perfil: 'professor', pagina: '/professor/criar-atividade', texto: 'Hora de montar uma atividade! Escolha a sala e o tipo. Se for a primeira vez, o Quiz é um ótimo começo.' },
  { perfil: 'professor', pagina: '/professor/relatorios', texto: 'Aqui você vê quem já fez, quem falta e qual pergunta deu mais trabalho para a turma.' },
  { perfil: 'professor', pagina: '/professor/biblioteca', texto: 'Sem tempo para montar do zero? Aqui tem atividades prontas de outros professores para usar na sua sala.' },
  { perfil: 'aluno', pagina: '/aluno/area', texto: 'Oi! Eu sou o Sabi! 🐾 Digite o código que está no quadro para achar a sua sala.' },
  { perfil: 'aluno', pagina: '/aluno/home', texto: 'Oi! Eu sou o Sabi, seu companheiro em cada descoberta! As suas atividades estão aqui. Toque em "Fazer" para começar.' },
  { perfil: 'aluno', pagina: '/aluno/atividade', texto: 'Oi! Eu sou o Sabi! Vou te acompanhar nessa atividade. Leia as perguntinhas com atenção e, se precisar de ajuda, pode me chamar!' },
];
