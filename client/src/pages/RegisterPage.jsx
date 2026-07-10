import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const WARDS = Array.from({ length: 20 }, (_, i) => `Ward ${i + 1}`);

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', ward:'', role:'citizen' });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 2-step form

  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const nextStep = () => {
    if (!form.role) { toast.error('Select a role'); return; }
    if (step === 1) { setStep(2); return; }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password || !form.ward) {
      toast.error('Fill all required fields'); return;
    }
    if (form.password.length < 6) { toast.error('Password needs 6+ characters'); return; }
    setLoading(true);
    try {
      const u = await register(form);
      toast.success(`Welcome, ${u.name.split(' ')[0]}! 🎉`);
      navigate(u.role === 'authority' ? '/authority' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 62px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(255,107,53,0.06) 0%, transparent 70%)' }}>
      <div style={{ width: '100%', maxWidth: 440, animation: 'fadeUp 0.35s ease both' }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, background: 'var(--signal-dim)', border: '1px solid var(--signal-glow)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 16px' }}>🚦</div>
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>Join CivicFix</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Help fix your city — it's free</p>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
          {[1, 2].map(s => (
            <div key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: s <= step ? 'var(--signal)' : 'var(--border)', transition: 'background 0.3s' }} />
          ))}
        </div>

        <div className="card" style={{ padding: 28 }}>
          {step === 1 ? (
            <div style={{ animation: 'fadeUp 0.25s ease both' }}>
              <h3 style={{ fontSize: 15, marginBottom: 16 }}>Choose your role</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {[
                  { val: 'citizen', icon: '👤', title: 'Citizen', desc: 'Report problems, track resolution, upvote issues affecting you' },
                  { val: 'authority', icon: '🏛️', title: 'Ward Authority', desc: 'Manage and resolve issues in your jurisdiction' },
                ].map(r => (
                  <button key={r.val} type="button" onClick={() => setForm(p => ({ ...p, role: r.val }))}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 16px',
                      background: form.role === r.val ? 'var(--signal-dim)' : 'var(--ink3)',
                      border: `1px solid ${form.role === r.val ? 'var(--signal-glow)' : 'var(--border)'}`,
                      borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                    }}>
                    <span style={{ fontSize: 24, flexShrink: 0 }}>{r.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--bright)', marginBottom: 3 }}>{r.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>{r.desc}</div>
                    </div>
                    {form.role === r.val && <span style={{ marginLeft: 'auto', color: 'var(--signal)', fontSize: 18, flexShrink: 0 }}>✓</span>}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary" onClick={nextStep} style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
                Continue →
              </button>
            </div>
          ) : (
            <div style={{ animation: 'fadeUp 0.25s ease both' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <button onClick={() => setStep(1)} className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }}>← Back</button>
                <h3 style={{ fontSize: 15 }}>Your details</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input name="name" value={form.name} onChange={set} className="form-input" placeholder="Rahul Sharma" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input name="email" type="email" value={form.email} onChange={set} className="form-input" placeholder="rahul@email.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input name="password" type="password" value={form.password} onChange={set} className="form-input" placeholder="Min. 6 characters" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input name="phone" value={form.phone} onChange={set} className="form-input" placeholder="9876543210" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ward *</label>
                    <select name="ward" value={form.ward} onChange={set} className="form-select">
                      <option value="">Select ward</option>
                      {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', padding: 12, marginTop: 4 }}>
                  {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Creating…</> : 'Create Account'}
                </button>
              </div>
            </div>
          )}

          <div className="divider" />
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--signal)', fontWeight: 700 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
