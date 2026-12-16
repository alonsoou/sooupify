import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { Field } from '../ui/ui.jsx';
import { Brand } from './Landing.jsx';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const demo = async () => {
    setBusy(true); setError('');
    try { await login('demo@sooupify.app', 'demo1234'); navigate('/app'); } catch (err) { setError(err.message); setBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (isLogin) await login(f.email, f.password);
      else await register(f.name, f.email, f.password);
      navigate(isLogin ? '/app' : '/app?new=1');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-form">
        <Brand />
        <div>
          <h1>{isLogin ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h1>
          <p className="muted" style={{ margin: '6px 0 0' }}>{isLogin ? 'Accede para gestionar tus tiendas.' : 'Gratis. Sin tarjeta. Tu tienda lista en minutos.'}</p>
        </div>
        <form className="stack" style={{ gap: 14 }} onSubmit={submit}>
          {!isLogin && <Field label="Nombre"><input className="input" value={f.name} onChange={set('name')} required autoComplete="name" autoFocus /></Field>}
          <Field label="Email"><input className="input" type="email" value={f.email} onChange={set('email')} required autoComplete="email" autoFocus={isLogin} /></Field>
          <Field label="Contraseña" hint={!isLogin ? 'Mínimo 8 caracteres' : undefined}>
            <input className="input" type="password" value={f.password} onChange={set('password')} required minLength={isLogin ? 1 : 8} autoComplete={isLogin ? 'current-password' : 'new-password'} />
          </Field>
          {error && <div className="error-box">{error}</div>}
          <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Un momento…' : isLogin ? 'Iniciar sesión' : 'Crear cuenta'}</button>
        </form>
        <div className="row"><div className="divider grow" /><span className="small muted">o</span><div className="divider grow" /></div>
        <button type="button" className="btn btn-lg btn-block" onClick={demo} disabled={busy}>Entrar con la cuenta demo</button>
        <p className="muted" style={{ margin: 0 }}>
          {isLogin ? <>¿No tienes cuenta? <Link to="/register">Regístrate</Link></> : <>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></>}
        </p>
      </div>
      <div className="auth-side">
        <div className="orb" style={{ width: 380, height: 380, background: '#4f46e5', top: -80, right: -60 }} />
        <div className="orb" style={{ width: 300, height: 300, background: '#c2a383', top: 180, left: -80, opacity: 0.35 }} />
        <blockquote>“Monté mi tienda en una tarde y la diseñé exactamente como la imaginaba. Sin tocar una línea de código.”</blockquote>
        <span style={{ color: '#a3a3a3', position: 'relative' }}>Marta · Fundadora de una tienda de cerámica</span>
      </div>
    </div>
  );
}
