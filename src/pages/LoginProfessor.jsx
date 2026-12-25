import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { AtSign, Lock } from 'lucide-react';

const CLIENTE_GOOGLE = '17269757270-gk04h1b82ljnu5ep0fdnctn7gru3aca1.apps.googleusercontent.com';
import '../CSS/Login.css';
import '../CSS/Legal.css';
import FundoAnimado from '../components/FundoAnimado';
import { API } from '../api';

function LoginProfessor() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail]           = useState('');
  const [senha, setSenha]           = useState('');
  const [erro, setErro]             = useState('');
  const [carregando, setCarregando] = useState(false);

  /* Guarda o login e entra. Vale para os dois caminhos: senha e Google. */
  const entrar = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('nomeUsuario', data.usuario.nome);
    localStorage.setItem('idUsuario', data.usuario.id);
    localStorage.setItem('tipoUsuario', data.usuario.tipo);

    // Sobra da antiga confirmação por e-mail: não é mais usada.
    localStorage.removeItem('saberPlusAparelho');

    localStorage.removeItem('fotoUsuario');
    if (data.usuario.fotoUrl) {
      localStorage.setItem(`fotoUsuario_${data.usuario.id}`, data.usuario.fotoUrl);
    } else {
      localStorage.removeItem(`fotoUsuario_${data.usuario.id}`);
    }

    // Veio de uma página protegida (crachá venceu no meio do trabalho): volta para ela
    const voltar = location.state?.voltarPara;
    if (data.usuario.tipo !== 'admin' && voltar && voltar.startsWith('/professor/')) navigate(voltar, { replace: true });
    else navigate(data.usuario.tipo === 'admin' ? '/admin/dashboard' : '/professor/dashboard');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const response = await fetch(`${API}/login/professor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErro(data.erro || 'Erro ao fazer login.');
        setCarregando(false);
        return;
      }

      entrar(data);

    } catch {
      setErro('Não foi possível conectar ao servidor.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-container">
      <FundoAnimado />
      <div className="login-content">
        <div className="brand">
          <span className="brand-saber">Saber</span><span className="brand-plus">+</span>
        </div>

        <div className="login-card">
          <h2>LOGIN DO PROFESSOR</h2>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <span className="input-icon"><AtSign size={18} strokeWidth={1.75} /></span>
              <input
                type="email"
                placeholder="Digite seu e-mail"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <span className="input-icon"><Lock size={18} strokeWidth={1.75} /></span>
              <input
                type="password"
                placeholder="Digite sua senha"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
              />
            </div>

            <button type="button" className="link-esqueci" onClick={() => navigate('/esqueci-senha')}>
              Esqueci minha senha
            </button>

            {erro && <div className="msg-erro">{erro}</div>}

            <button className="btn-entrar" type="submit" disabled={carregando}>
              {carregando ? 'Entrando...' : 'ENTRAR'}
            </button>
          </form>

          {/* DIVISOR E BOTÃO DO GOOGLE */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }}></div>
            <span style={{ margin: '0 10px', color: '#666', fontSize: '13px', fontWeight: '500' }}>ou entre com</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }}></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <GoogleOAuthProvider clientId={CLIENTE_GOOGLE}>
            <GoogleLogin
            onSuccess={async (credentialResponse) => {
              // Manda a credencial assinada pelo Google; quem confere é o servidor
              setCarregando(true);

              try {
                const response = await fetch(`${API}/login/google`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ credential: credentialResponse.credential }),
                });

                const data = await response.json();

                if (!response.ok) {
                  setErro(data.erro || 'Erro ao logar com o Google.');
                  setCarregando(false);
                  return;
                }

                entrar(data);

              } catch {
                setErro('Não foi possível conectar ao servidor.');
              } finally {
                setCarregando(false);
              }
            }}
            onError={() => {
              setErro('O login com o Google falhou.');
            }}
            theme="outline"
            size="large"
          />
            </GoogleOAuthProvider>
          </div>

          <p className="legal-aviso-google">
            Ao entrar com o Google pela primeira vez, você aceita os{' '}
            <Link to="/termos" target="_blank" rel="noopener">Termos de uso</Link> e a{' '}
            <Link to="/privacidade" target="_blank" rel="noopener">Política de privacidade</Link>.
          </p>

          <p className="cadastro-link">
            Não tem login? <span onClick={() => navigate('/cadastro/professor')}>Cadastrar-se &gt;</span>
          </p>
        </div>

        <button className="back-btn" onClick={() => navigate('/')}>← Voltar</button>
      </div>
    </div>
  );
}

export default LoginProfessor;
