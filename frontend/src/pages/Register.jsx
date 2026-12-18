import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import { Avatar } from '../components/ui';
import { fileToDataUrl } from '../utils/helpers';
import AuthArt from './AuthArt';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', avatar: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickImage = async (e) => {
    const f = e.target.files?.[0];
    if (f) setForm({ ...form, avatar: await fileToDataUrl(f) });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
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
            <h2>Create your account</h2>
            <p className="muted">Takes less than a minute.</p>
          </div>
          <div className="upload">
            <Avatar user={{ name: form.name, avatar: form.avatar }} size="lg" />
            <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
              <Camera size={16} /> Add photo
              <input type="file" accept="image/*" onChange={pickImage} />
            </label>
          </div>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="n">Full name</label>
              <input id="n" className="input" value={form.name} onChange={set('name')} required />
            </div>
            <div className="field">
              <label htmlFor="u">Username</label>
              <input id="u" className="input" value={form.username} onChange={set('username')} minLength={3} required />
            </div>
            <div className="field">
              <label htmlFor="e">Email</label>
              <input id="e" type="email" className="input" value={form.email} onChange={set('email')} required />
            </div>
            <div className="field full">
              <label htmlFor="p">Password</label>
              <div className="password-input-wrap">
                <input id="p" type={showPassword ? 'text' : 'password'} className="input" autoComplete="new-password" value={form.password} onChange={set('password')} minLength={6} required />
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
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            <UserPlus size={18} /> {busy ? 'Creating account...' : 'Create account'}
          </button>
          <p className="muted small" style={{ textAlign: 'center' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--coral)', fontWeight: 700 }}>Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
