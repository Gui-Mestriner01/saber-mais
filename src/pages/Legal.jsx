import { useLayoutEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { aplicarTemaAluno } from '../temaAluno';
import '../CSS/Legal.css';

/* ==========================================================================
   POLÍTICA DE PRIVACIDADE E TERMOS DE USO (18/12/2026)

   Uma tela só para os dois textos: /privacidade e /termos. Ficam fora do
   login, para qualquer pessoa (inclusive pais e escolas) poder ler antes de
   usar. Ao mudar algo aqui, atualize também a data de ATUALIZADO_EM.
   ========================================================================== */

const ATUALIZADO_EM = '18 de dezembro de 2026';
const CONTATO = 'contato@sabermaisedu.com';
const RESPONSAVEIS = 'Guilherme Henrique Mestriner Marques e Gabriel Wataru Waki Silva';

function Privacidade() {
  return (
    <>
      <h1>Política de Privacidade</h1>
      <p className="legal-data">Atualizada em {ATUALIZADO_EM}</p>

      <p>
        Esta política explica quais dados o Saber+ (sabermaisedu.com) coleta, para que eles são usados e
        quais são os seus direitos, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD).
      </p>

      <h2>1. Quem é responsável pelos dados</h2>
      <p>
        O Saber+ é uma plataforma gratuita mantida por {RESPONSAVEIS}, que são os controladores dos dados
        tratados aqui. Para qualquer dúvida ou pedido sobre seus dados, escreva para{' '}
        <a href={`mailto:${CONTATO}`}>{CONTATO}</a>.
      </p>

      <h2>2. Quais dados coletamos</h2>
      <h3>Do professor</h3>
      <ul>
        <li>Nome, e-mail e senha (a senha é guardada criptografada, nunca em texto puro).</li>
        <li>Se você quiser preencher no perfil: telefone, instituição, matéria e foto.</li>
        <li>Se entrar com a conta Google: nome, e-mail e foto da sua conta Google.</li>
        <li>As salas e atividades que você cria, as notas e os comentários que dá aos alunos.</li>
      </ul>
      <h3>Do aluno</h3>
      <ul>
        <li>O nome que ele usa na sala e o avatar que escolhe.</li>
        <li>Um PIN de quatro números, guardado criptografado.</li>
        <li>
          As respostas às atividades, as pinturas enviadas, o tempo gasto, os pontos, as conquistas,
          as notas e os comentários do professor e a data do último acesso.
        </li>
      </ul>
      <p>
        <strong>Não pedimos e-mail, telefone, endereço, CPF nem foto dos alunos.</strong> Recomendamos
        que o aluno use só o primeiro nome.
      </p>
      <h3>Dados técnicos</h3>
      <p>
        O navegador guarda no próprio aparelho informações da sessão e das preferências, como o tema e as
        opções de acessibilidade. O Saber+ não usa cookies de publicidade nem ferramentas de rastreamento.
        O servidor de hospedagem pode registrar dados técnicos de acesso, como endereço IP, data e hora,
        para segurança.
      </p>

      <h2>3. Para que usamos os dados</h2>
      <ul>
        <li>Fazer a plataforma funcionar: entrar na conta, montar salas e atividades, corrigir, mostrar relatórios, pontos e ranking.</li>
        <li>Proteger as contas e o sistema contra acessos indevidos.</li>
        <li>Enviar e-mails de boas-vindas e de troca de senha.</li>
      </ul>
      <p>Não vendemos dados e não usamos os dados para publicidade.</p>

      <h2>4. Dados de crianças e adolescentes</h2>
      <p>
        O Saber+ é usado por alunos a convite do professor ou da escola. Por isso, coletamos apenas o mínimo
        necessário para as atividades funcionarem. O professor ou a escola que usa o Saber+ com a turma é
        responsável por informar os pais ou responsáveis e por obter o consentimento de pelo menos um deles,
        quando necessário, como prevê o artigo 14 da LGPD. Os pontos e o ranking de um aluno aparecem só para
        a própria sala. Pais e responsáveis podem pedir acesso ou exclusão dos dados do aluno pelo e-mail{' '}
        <a href={`mailto:${CONTATO}`}>{CONTATO}</a> ou falando com o professor da turma.
      </p>

      <h2>5. Com quem os dados são compartilhados</h2>
      <p>Só com os serviços necessários para o Saber+ funcionar:</p>
      <ul>
        <li><strong>Hostinger:</strong> hospedagem do site, do banco de dados e envio de e-mails.</li>
        <li><strong>Cloudinary:</strong> armazenamento das imagens das atividades e das pinturas.</li>
        <li><strong>Google:</strong> apenas para quem escolhe entrar com a conta Google.</li>
        <li><strong>VLibras (Governo Federal):</strong> quando alguém usa a tradução para Libras, o texto da página é enviado para ser traduzido.</li>
      </ul>
      <p>
        Alguns desses serviços podem guardar dados em servidores fora do Brasil. Não compartilhamos dados
        com outras empresas, a não ser por ordem judicial ou obrigação legal.
      </p>

      <h2>6. Como protegemos os dados</h2>
      <p>
        Senhas e PINs são criptografados, o site usa conexão segura (HTTPS), o número de tentativas de login
        é limitado, cada professor só acessa as próprias salas e o banco de dados tem cópia de segurança
        diária. Nenhum sistema é totalmente imune a falhas, mas trabalhamos para manter os dados protegidos.
      </p>

      <h2>7. Por quanto tempo guardamos</h2>
      <p>
        Os dados ficam guardados enquanto a conta do professor ou a sala existir. O professor pode remover
        alunos da sala a qualquer momento, e qualquer pessoa pode pedir a exclusão dos seus dados pelo e-mail
        de contato. As cópias de segurança são substituídas com o tempo.
      </p>

      <h2>8. Seus direitos</h2>
      <p>Pela LGPD, você pode pedir, a qualquer momento:</p>
      <ul>
        <li>a confirmação de que tratamos seus dados e o acesso a eles;</li>
        <li>a correção de dados incompletos ou errados;</li>
        <li>a exclusão dos dados;</li>
        <li>informações sobre com quem os dados são compartilhados;</li>
        <li>a revogação do consentimento.</li>
      </ul>
      <p>
        Basta escrever para <a href={`mailto:${CONTATO}`}>{CONTATO}</a>. Você também pode procurar a
        Autoridade Nacional de Proteção de Dados (ANPD).
      </p>

      <h2>9. Mudanças nesta política</h2>
      <p>
        Se esta política mudar, a nova versão será publicada nesta página, com a data de atualização.
        Veja também os <Link to="/termos">Termos de Uso</Link>.
      </p>
    </>
  );
}

function Termos() {
  return (
    <>
      <h1>Termos de Uso</h1>
      <p className="legal-data">Atualizados em {ATUALIZADO_EM}</p>

      <p>
        Ao criar uma conta ou usar o Saber+ (sabermaisedu.com), você concorda com estes termos e com a{' '}
        <Link to="/privacidade">Política de Privacidade</Link>.
      </p>

      <h2>1. O que é o Saber+</h2>
      <p>
        O Saber+ é uma plataforma gratuita em que professores criam salas e atividades interativas e os alunos
        respondem pelo computador ou pelo celular. A plataforma é mantida por {RESPONSAVEIS}.
      </p>

      <h2>2. Conta do professor</h2>
      <ul>
        <li>Para criar uma conta de professor, é preciso ser maior de 18 anos e informar dados verdadeiros.</li>
        <li>Você é responsável por guardar a sua senha e por tudo o que é feito na sua conta.</li>
        <li>O código e a senha de emojis da sala devem ser passados apenas aos seus alunos.</li>
      </ul>

      <h2>3. Uso com os alunos</h2>
      <p>
        O professor ou a escola que usa o Saber+ com uma turma é responsável por ter a autorização da escola e
        por informar os pais ou responsáveis sobre o uso da plataforma, obtendo o consentimento deles quando
        necessário. O aluno deve usar o Saber+ com a orientação do professor.
      </p>

      <h2>4. Conteúdo das atividades</h2>
      <ul>
        <li>As atividades que você cria são suas. Você é responsável pelos textos e imagens que usa nelas.</li>
        <li>Não é permitido publicar conteúdo ofensivo, ilegal, discriminatório ou que viole direitos autorais de outras pessoas.</li>
        <li>
          Ao deixar uma atividade pública na biblioteca, você permite que outros professores a usem e adaptem
          gratuitamente dentro do Saber+. Você pode deixá-la privada de novo quando quiser.
        </li>
      </ul>

      <h2>5. O que não é permitido</h2>
      <ul>
        <li>Tentar acessar contas, salas ou dados de outras pessoas.</li>
        <li>Tentar burlar a segurança, sobrecarregar o sistema ou usar robôs para acessá-lo.</li>
        <li>Usar o Saber+ para fins comerciais sem autorização, ou copiar o sistema.</li>
      </ul>
      <p>Contas que desrespeitarem estes termos podem ser suspensas ou excluídas.</p>

      <h2>6. Disponibilidade</h2>
      <p>
        O Saber+ é oferecido gratuitamente, do jeito que está. Fazemos o possível para mantê-lo no ar, mas ele
        pode passar por manutenções, mudanças ou interrupções. Recomendamos guardar também em outro lugar as
        notas que forem importantes para a escola.
      </p>

      <h2>7. Propriedade</h2>
      <p>
        O nome, a marca, o visual e o código do Saber+ pertencem aos seus responsáveis. O conteúdo que você
        cria continua sendo seu.
      </p>

      <h2>8. Mudanças e contato</h2>
      <p>
        Estes termos podem ser atualizados, e a nova versão será publicada nesta página. Eles seguem as leis
        brasileiras. Dúvidas: <a href={`mailto:${CONTATO}`}>{CONTATO}</a>.
      </p>
    </>
  );
}

export default function Legal({ tipo }) {
  const navigate = useNavigate();
  useLayoutEffect(() => { aplicarTemaAluno(); window.scrollTo(0, 0); }, [tipo]);

  return (
    <div className="legal-container">
      <header className="legal-topo">
        <Link to="/" className="legal-marca" aria-label="Voltar para o início do Saber+">
          <span className="brand-saber">Saber</span><span className="brand-plus">+</span>
        </Link>
        <nav className="legal-abas" aria-label="Documentos">
          <Link to="/privacidade" className={tipo === 'privacidade' ? 'ativa' : ''}>Privacidade</Link>
          <Link to="/termos" className={tipo === 'termos' ? 'ativa' : ''}>Termos de uso</Link>
        </nav>
      </header>

      <main className="legal-texto">
        {tipo === 'termos' ? <Termos /> : <Privacidade />}
        <button className="legal-voltar" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}>
          ← Voltar
        </button>
      </main>
    </div>
  );
}
