import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserRound, AtSign, Lock } from 'lucide-react';
import '../CSS/Cadastro.css';
import '../CSS/Legal.css';
import FundoAnimado from '../components/FundoAnimado';
import { API } from '../api';

export default function CadastroProfessor() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmarSenha: '' });
  const [erro, setErro]       = useState('');
  const [sucesso, setSucesso] = useState('');
  const [loading, setLoading] = useState(false);
  const [aceitou, setAceitou] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (form.senha !== form.confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    if (form.senha.length < 8) {
      setErro('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (!aceitou) {
      setErro('Para criar a conta, aceite os Termos de uso e a Política de privacidade.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/cadastro/professor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome:  form.nome,
          email: form.email,
          senha: form.senha,
          aceitou_termos: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.erro);

      /* Já entra logada (06/11/2026): o servidor devolve o crachá junto com
         a conta nova, igual ao login. Antes a professora caía de volta na
         tela de login e tinha que digitar tudo de novo. */
      setSucesso('Conta criada! Entrando…');
      setForm({ nome: '', email: '', senha: '', confirmarSenha: '' });

      if (data.token && data.usuario) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('nomeUsuario', data.usuario.nome);
        localStorage.setItem('idUsuario', data.usuario.id);
        localStorage.setItem('tipoUsuario', data.usuario.tipo);
        localStorage.removeItem('fotoUsuario');
        setTimeout(() => navigate('/professor/dashboard'), 900);
      } else {
        // Servidor antigo, sem crachá no cadastro: segue pelo login.
        setTimeout(() => navigate('/login/professor'), 1500);
      }

    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cadastro-container">
      <FundoAnimado />
      <div className="cadastro-content">
        <div className="brand">
          <span className="brand-saber">Saber</span>
          <span className="brand-plus">+</span>
        </div>

        <div className="cadastro-card">
          <h2>CADASTRO DO PROFESSOR</h2>
          <p className="subtitulo">Crie sua conta para gerenciar suas turmas!</p>

          {erro    && <p className="msg-erro">{erro}</p>}
          {sucesso && <p className="msg-sucesso">{sucesso}</p>}

          <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:14}}>

            <span className="campo-label">Nome Completo</span>
            <div className="input-group">
              <span className="input-icon"><UserRound size={18} strokeWidth={1.75} /></span>
              <input name="nome" value={form.nome} onChange={handleChange} required placeholder="Seu nome completo" />
            </div>

            <span className="campo-label">E-mail</span>
            <div className="input-group">
              <span className="input-icon"><AtSign size={18} strokeWidth={1.75} /></span>
              <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="seu@email.com" />
            </div>

            <span className="campo-label">Senha</span>
            <div className="input-group">
              <span className="input-icon"><Lock size={18} strokeWidth={1.75} /></span>
              <input name="senha" type="password" value={form.senha} onChange={handleChange} required placeholder="Mínimo 8 caracteres" />
            </div>

            <span className="campo-label">Confirmar Senha</span>
            <div className="input-group">
              <span className="input-icon"><Lock size={18} strokeWidth={1.75} /></span>
              <input name="confirmarSenha" type="password" value={form.confirmarSenha} onChange={handleChange} required placeholder="Repita sua senha" />
            </div>

            <label className="legal-aceite">
              <input type="checkbox" checked={aceitou} onChange={e => setAceitou(e.target.checked)} />
              <span>
                Li e aceito os <Link to="/termos" target="_blank" rel="noopener">Termos de uso</Link> e a{' '}
                <Link to="/privacidade" target="_blank" rel="noopener">Política de privacidade</Link>.
              </span>
            </label>

            <button type="submit" className="btn-cadastrar-professor" disabled={loading}>
              {loading ? 'Cadastrando...' : 'CRIAR CONTA →'}
            </button>
          </form>

          <hr className="divisor" />

          <p className="cadastro-link">
            Já tem conta? <span onClick={() => navigate('/login/professor')}>Fazer login &gt;</span>
          </p>
        </div>

        <button className="back-btn" onClick={() => navigate('/')}>← Voltar</button>
      </div>
    </div>
  );
}