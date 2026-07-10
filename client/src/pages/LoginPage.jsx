import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.email || !form.password) { toast.error('Fill in both fields'); return; }
    setLoading(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      navigate(u.role === 'authority' ? '/authority' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect email or password');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 62px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(255,107,53,0.06) 0%, transparent 70%)' }}>
      <div style={{ width: '100%', maxWidth: 400, animation: 'fadeUp 0.35s ease both' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, background: 'var(--signal-dim)', border: '1px solid var(--signal-glow)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 16px' }}>🚦</div>
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>Welcome back</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Sign in to your CivicFix account</p>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input name="email" type="email" value={form.email} onChange={set}
                className="form-input" placeholder="you@example.com"
                onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={set}
                  className="form-input" placeholder="••••••••" style={{ paddingRight: 44 }}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 4 }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in…</> : 'Sign In'}
            </button>
          </div>

          <div className="divider" />

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
            No account yet?{' '}
            <Link to="/register" style={{ color: 'var(--signal)', fontWeight: 700 }}>Create one free</Link>
          </p>
        </div>

        {/* Demo hint */}
        <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--ink2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>
          💡 Register as <strong style={{ color: 'var(--text)' }}>Citizen</strong> to report issues, or <strong style={{ color: 'var(--text)' }}>Authority</strong> to manage them
        </div>
      </div>
    </div>
  );
}
