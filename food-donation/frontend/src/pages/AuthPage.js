import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receiver', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = mode === 'login'
        ? await login(form.email, form.password)
        : await register(form);
      navigate(user.role === 'donor' ? '/donor' : '/receiver');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">🍱</span>
          <h1>FoodShare</h1>
          <p>Connecting donors & receivers</p>
        </div>

        <div className="auth-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && (
            <>
              <div className="field">
                <label>Full Name</label>
                <input name="name" value={form.name} onChange={handle} placeholder="John Doe" required />
              </div>
              <div className="field">
                <label>Phone (optional)</label>
                <input name="phone" value={form.phone} onChange={handle} placeholder="+91 9876543210" />
              </div>
              <div className="field">
                <label>I want to</label>
                <div className="role-picker">
                  <label className={`role-btn ${form.role === 'donor' ? 'selected' : ''}`}>
                    <input type="radio" name="role" value="donor" checked={form.role === 'donor'} onChange={handle} hidden />
                    🤝 Donate Food
                  </label>
                  <label className={`role-btn ${form.role === 'receiver' ? 'selected' : ''}`}>
                    <input type="radio" name="role" value="receiver" checked={form.role === 'receiver'} onChange={handle} hidden />
                    🙏 Receive Food
                  </label>
                </div>
              </div>
            </>
          )}

          <div className="field">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handle} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={handle} placeholder="••••••••" required />
          </div>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? ' Register' : ' Login'}
          </button>
        </p>
      </div>
    </div>
  );
}