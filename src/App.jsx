import { useLayoutEffect, useState, lazy, Suspense } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import Home from './pages/Home';
import MenuAcessibilidade from './acessibilidade/MenuAcessibilidade';

/* Cada tela vira um pedacinho separado, baixado só quando o usuário entra
   nela. Antes o celular baixava o site inteiro (todas as telas do professor,
   todos os jogos) só para mostrar a tela de escolher o acesso. */
import ErroDeTela from './components/ErroDeTela';
import Guarda from './components/Guarda';
import CarregandoSabi from './components/CarregandoSabi';
import SabiAjudante from './sabi/SabiAjudante';
import './CSS/Melhorias.css';

const LoginProfessor = lazy(() => import('./pages/LoginProfessor'));
const CadastroProfessor = lazy(() => import('./pages/CadastroProfessor'));
const RecuperarSenha = lazy(() => import('./pages/RecuperarSenha'));
const DashboardProfessor = lazy(() => import('./pages/DashboardProfessor'));
const CriarSala = lazy(() => import('./pages/CriarSala'));
const CriarAtividade = lazy(() => import('./pages/CriarAtividade'));
const PerfilProfessor = lazy(() => import('./pages/PerfilProfessor'));
const CriarQuiz = lazy(() => import('./pages/CriarQuiz'));
const CriarLigar = lazy(() => import('./pages/CriarLigar'));
const PinturaAluno = lazy(() => import('./pages/PinturaAluno'));
const CriarPintura = lazy(() => import('./pages/CriarPintura'));
const CriarRespostaAberta = lazy(() => import('./pages/CriarRespostaAberta'));
const AreaAluno = lazy(() => import('./pages/AreaAluno'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AlunoHome = lazy(() => import('./pages/AlunoHome'));
const ResponderQuiz = lazy(() => import('./pages/ResponderQuiz'));
const RevisaoAtividade = lazy(() => import('./pages/RevisaoAtividade'));
const Relatorios = lazy(() => import('./pages/Relatorios'));
const LigarAluno = lazy(() => import('./pages/LigarAluno'));
const Salas = lazy(() => import('./pages/Salas'));
const LoginAluno = lazy(() => import('./pages/LoginAluno'));
const CriarVF = lazy(() => import('./pages/CriarVF'));
const ResponderVF = lazy(() => import('./pages/ResponderVF'));
const MinhasAulas = lazy(() => import('./pages/MinhasAulas'));
const Biblioteca = lazy(() => import('./pages/Biblioteca'));
const SalaAoVivoAluno = lazy(() => import('./pages/SalaAoVivoAluno'));
const SalaAoVivoProfessor = lazy(() => import('./pages/SalaAoVivoProfessor'));
const ConquistasProfessor = lazy(() => import('./pages/ConquistasProfessor'));
const Ajuda = lazy(() => import('./pages/Ajuda'));
const Legal = lazy(() => import('./pages/Legal'));
const CriarOrdenar = lazy(() => import('./pages/CriarOrdenar'));
const CriarMemoria = lazy(() => import('./pages/CriarMemoria'));
const CriarGrupos = lazy(() => import('./pages/CriarGrupos'));
const OrdenarAluno = lazy(() => import('./pages/OrdenarAluno'));
const RespostaAbertaAluno = lazy(() => import('./pages/RespostaAbertaAluno'));
const MemoriaAluno = lazy(() => import('./pages/MemoriaAluno'));
const GruposAluno = lazy(() => import('./pages/GruposAluno'));
import './CSS/ordem.js';          // todas as folhas das telas, antes das globais
import './CSS/Transicoes.css';
import './CSS/ModoEscuroProfessor.css';
import './CSS/Celular.css';
import { temaEscuroProfessorLigado } from './components/BarraLateralProfessor';

/* Troca de página animada.

   O endereço muda na hora, mas a página mostrada (`mostrada`) só troca dentro de
   document.startViewTransition: o navegador tira uma "foto" da página velha,
   o React desenha a nova e as duas se cruzam com a animação de Transicoes.css
   (a velha sai para um lado, a nova entra pelo outro). Voltar (botão do
   navegador) inverte o sentido.

   Navegador sem esse recurso, ou quem pediu "Reduzir animações": a página
   troca na hora e só a animação de entrada em CSS toca. */
const TEM_VIEW_TRANSITION = typeof document !== 'undefined' && 'startViewTransition' in document;

function semAnimacao() {
  return document.body.classList.contains('a11y-sem-animacao') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Telas com painel (barra lateral + conteúdo): só o conteúdo desliza.
const temPainel = () => !!document.querySelector('.dashboard-main, .aluno-main');

function RotasAnimadas() {
  const location = useLocation();
  const tipoNavegacao = useNavigationType();
  const [mostrada, setMostrada] = useState(location);

  useLayoutEffect(() => {
    if (location.key === mostrada.key && location.pathname === mostrada.pathname) return;
    const html = document.documentElement;
    const trocar = (sincrono) => {
      if (sincrono) flushSync(() => setMostrada(location));
      else setMostrada(location);
      if (tipoNavegacao !== 'POP') window.scrollTo(0, 0);
    };

    // Mesma página (só mudou ?busca) ou sem animação: troca direto
    if (!TEM_VIEW_TRANSITION || semAnimacao() || location.pathname === mostrada.pathname) {
      trocar(false);
      return;
    }

    const painelAntes = temPainel();
    html.classList.toggle('vt-voltando', tipoNavegacao === 'POP');
    const transicao = document.startViewTransition(() => {
      trocar(true);
      // Painel nas duas pontas: a barra lateral fica parada e só o conteúdo anda
      html.classList.toggle('vt-painel', painelAntes && temPainel());
    });
    // Duas trocas seguidas (ex.: a guarda manda para o login) "pulam" a
    // primeira animação; sem este catch o navegador acusa erro no console.
    transicao.ready.catch(() => {});
    transicao.finished.catch(() => {}).finally(() => html.classList.remove('vt-voltando', 'vt-painel'));
  }, [location]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Modo escuro do professor: só vale nas telas /professor/*. Ao sair delas
     (login, telas do aluno) a classe é tirada e tudo volta ao normal.
     useLayoutEffect evita piscar a tela clara antes de escurecer. */
  useLayoutEffect(() => {
    const ligado = mostrada.pathname.startsWith('/professor') && temaEscuroProfessorLigado();
    document.body.classList.toggle('modo-escuro-prof', ligado);
  }, [mostrada.pathname]);

  return (
    <div key={mostrada.pathname} className={TEM_VIEW_TRANSITION ? 'pagina-animada com-vt' : 'pagina-animada'}>
      <ErroDeTela>
      <Suspense fallback={<CarregandoSabi />}>
        <Routes location={mostrada}>
          <Route path="/" element={<Home />} />
          <Route path="/privacidade" element={<Legal tipo="privacidade" />} />
          <Route path="/termos" element={<Legal tipo="termos" />} />
          <Route path="/login/professor" element={<LoginProfessor />} />
          <Route path="/cadastro/professor" element={<CadastroProfessor />} />
          <Route path="/esqueci-senha" element={<RecuperarSenha />} />
          <Route path="/redefinir-senha" element={<RecuperarSenha />} />
          <Route path="/professor/dashboard" element={<Guarda tipo="professor"><DashboardProfessor /></Guarda>} />
          <Route path="/professor/criar-sala" element={<Guarda tipo="professor"><CriarSala /></Guarda>} />
          <Route path="/professor/criar-atividade" element={<Guarda tipo="professor"><CriarAtividade /></Guarda>} />
          <Route path="/professor/perfil" element={<Guarda tipo="professor"><PerfilProfessor /></Guarda>} />
          <Route path="/professor/criar-quiz" element={<Guarda tipo="professor"><CriarQuiz /></Guarda>} />
          <Route path="/professor/criar-ligar" element={<Guarda tipo="professor"><CriarLigar /></Guarda>} />
          <Route path="/professor/criar-pintura" element={<Guarda tipo="professor"><CriarPintura /></Guarda>} />
          <Route path="/professor/criar-resposta-aberta" element={<Guarda tipo="professor"><CriarRespostaAberta /></Guarda>} />
          <Route path="/aluno/pintura" element={<Guarda tipo="aluno"><PinturaAluno /></Guarda>} />
          <Route path="/aluno/area" element={<AreaAluno />} />
          <Route path="/admin/dashboard" element={<Guarda tipo="admin"><AdminDashboard /></Guarda>} />
          <Route path="/aluno/home" element={<Guarda tipo="aluno"><AlunoHome /></Guarda>} />
          <Route path="/aluno/atividade/:id" element={<Guarda tipo="aluno"><ResponderQuiz /></Guarda>} />
          <Route path="/aluno/revisao/:id" element={<Guarda tipo="aluno"><RevisaoAtividade /></Guarda>} />
          <Route path="/professor/relatorios" element={<Guarda tipo="professor"><Relatorios /></Guarda>} />
          <Route path="/professor/minhas-aulas" element={<Guarda tipo="professor"><MinhasAulas /></Guarda>} />
          <Route path="/professor/biblioteca" element={<Guarda tipo="professor"><Biblioteca /></Guarda>} />
          <Route path="/aluno/ligar/:id" element={<Guarda tipo="aluno"><LigarAluno /></Guarda>} />
          <Route path="/professor/salas" element={<Guarda tipo="professor"><Salas /></Guarda>} />
          <Route path="/aluno/login" element={<LoginAluno />} />
          <Route path="/professor/criar-v-f" element={<Guarda tipo="professor"><CriarVF /></Guarda>} />
          <Route path="/aluno/atividade/v_f/:id" element={<Guarda tipo="aluno"><ResponderVF /></Guarda>} />

        {/* Modo ao vivo: a sala temporária em que todo mundo joga junto */}
          <Route path="/aluno/lobby" element={<SalaAoVivoAluno />} />
          <Route path="/professor/ao-vivo/:salaId" element={<Guarda tipo="professor"><SalaAoVivoProfessor /></Guarda>} />
          <Route path="/professor/conquistas" element={<Guarda tipo="professor"><ConquistasProfessor /></Guarda>} />
          <Route path="/professor/ajuda" element={<Guarda tipo="professor"><Ajuda /></Guarda>} />

        {/* Atividades novas: colocar em ordem, jogo da memória, separar em grupos */}
          <Route path="/professor/criar-ordenar" element={<Guarda tipo="professor"><CriarOrdenar /></Guarda>} />
          <Route path="/professor/criar-memoria" element={<Guarda tipo="professor"><CriarMemoria /></Guarda>} />
          <Route path="/professor/criar-grupos" element={<Guarda tipo="professor"><CriarGrupos /></Guarda>} />
          <Route path="/aluno/ordenar/:id" element={<Guarda tipo="aluno"><OrdenarAluno /></Guarda>} />
          <Route path="/aluno/resposta-aberta/:id" element={<Guarda tipo="aluno"><RespostaAbertaAluno /></Guarda>} />
          <Route path="/aluno/memoria/:id" element={<Guarda tipo="aluno"><MemoriaAluno /></Guarda>} />
          <Route path="/aluno/grupos/:id" element={<Guarda tipo="aluno"><GruposAluno /></Guarda>} />
        
        </Routes>
      </Suspense>
      </ErroDeTela>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <MenuAcessibilidade />
      <RotasAnimadas />
      <SabiAjudante />
    </BrowserRouter>
  );
}

export default App;