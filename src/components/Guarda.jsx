import { Navigate, useLocation } from 'react-router-dom';
import { tokenAluno } from '../api';

/* ==========================================================================
   GUARDA DE ROTA — 25/12/2026

   Antes cada tela conferia sozinha se havia alguém logado, e algumas telas
   de atividade nem conferiam: abriam vazias ou com erro. Agora a guarda
   olha o crachá ANTES de abrir a tela:
   - professor: crachá do professor (localStorage `token`) ainda válido;
   - aluno: crachá do aluno (sessionStorage) ainda válido.
   Sem crachá, ou vencido, volta para a entrada certa.

   Isto é só conforto: quem protege os dados de verdade é o servidor, que
   confere o crachá em toda rota.
   ========================================================================== */
function lerCracha(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parte = token.split('.')[1];
    const json = JSON.parse(decodeURIComponent(escape(atob(parte.replace(/-/g, '+').replace(/_/g, '/')))));
    if (json.exp && json.exp * 1000 < Date.now()) return null; // venceu
    return json;
  } catch {
    return null;
  }
}

function Guarda({ tipo, children }) {
  const location = useLocation();

  if (tipo === 'aluno') {
    const c = lerCracha(tokenAluno());
    if (!c || c.tipo !== 'aluno') return <Navigate to="/aluno/area" replace />;
    return children;
  }

  const c = lerCracha(localStorage.getItem('token'));
  const permitido = tipo === 'admin' ? ['admin'] : ['professor', 'admin'];
  if (!c || !permitido.includes(c.tipo)) {
    return <Navigate to="/login/professor" replace state={{ voltarPara: location.pathname }} />;
  }
  return children;
}

export default Guarda;
