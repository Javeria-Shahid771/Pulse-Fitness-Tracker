import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import AuthArt from './AuthArt';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.identifier, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <AuthArt />
      <div className="auth-form">
        <form className="auth-card stack" onSubmit={submit}>
          <div>
            <h2>Welcome back</h2>
            <p className="muted">Log in to pick up where you left off.</p>
          </div>
          <div className="field">
            <label htmlFor="id">Username or email</label>
            <input id="id" className="input" autoFocus value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} required />
          </div>
          <div className="field">
            <label htmlFor="pw">Password</label>
            <div className="password-input-wrap">
              <input id="pw" type={showPassword ? 'text' : 'password'} className="input" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            <LogIn size={18} /> {busy ? 'Logging in...' : 'Log in'}
          </button>
          <p className="muted small" style={{ textAlign: 'center' }}>
            New to Pulse? <Link to="/register" style={{ color: 'var(--coral)', fontWeight: 700 }}>Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
