import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { getIssueStats, getMapIssues } from '../api';

const CATS = [
  { v:'pothole',      icon:'🕳️', label:'Pothole',       color:'#ff4d4d' },
  { v:'streetlight',  icon:'💡', label:'Streetlight',   color:'#f5a623' },
  { v:'garbage',      icon:'🗑️', label:'Garbage',       color:'#3ecf8e' },
  { v:'water_leakage',icon:'💧', label:'Water Leak',    color:'#4a9eff' },
  { v:'sewage',       icon:'🚰', label:'Sewage',        color:'#a855f7' },
  { v:'encroachment', icon:'🚧', label:'Encroachment',  color:'#f97316' },
  { v:'other',        icon:'📌', label:'Other',         color:'#64748b' },
];

function AnimCounter({ target, duration = 1500 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const start = Date.now();
        const tick = () => {
          const p = Math.min((Date.now() - start) / duration, 1);
          setVal(Math.floor(p * target));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);
  return <span ref={ref}>{val.toLocaleString()}</span>;
}

export default function Home() {
  const [stats, setStats] = useState(null);
  const [recentIssues, setRecentIssues] = useState([]);

  useEffect(() => {
    getIssueStats().then(r => setStats(r.data)).catch(() => {});
    getMapIssues({}).then(r => setRecentIssues(r.data.slice(0, 6))).catch(() => {});
  }, []);

  return (
    <div style={{ overflowX: 'hidden' }}>

      {/* ── HERO ── */}
      <section style={{
        minHeight: '92vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        padding: '80px 24px 60px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Background grid */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
          backgroundSize: '48px 48px', opacity: 0.3,
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, black, transparent)',
        }} />
        {/* Glow */}
        <div style={{
          position: 'absolute', top: '35%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 600, height: 400, background: 'radial-gradient(ellipse, rgba(255,107,53,0.12) 0%, transparent 70%)',
          zIndex: 0, pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 720, animation: 'fadeUp 0.6s ease both' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 24,
            background: 'var(--signal-dim)', border: '1px solid var(--signal-glow)',
            borderRadius: 20, padding: '5px 14px',
            fontSize: 12, fontWeight: 700, color: 'var(--signal)', letterSpacing: '0.05em', textTransform: 'uppercase',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--signal)', animation: 'pulse 1.5s infinite' }} />
            Live Public Accountability Platform
          </div>

          <h1 style={{ fontSize: 'clamp(36px, 7vw, 72px)', fontWeight: 800, marginBottom: 20, letterSpacing: '-0.04em', lineHeight: 1.05 }}>
            Your city's problems.<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--signal) 0%, #ff9a6c 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Publicly tracked.</span>
          </h1>

          <p style={{ fontSize: 18, color: 'var(--subtle)', lineHeight: 1.7, marginBottom: 36, maxWidth: 540, margin: '0 auto 36px' }}>
            Report potholes, broken streetlights, and garbage dumps with photo and GPS.
            Ward officers are notified instantly. Issues stay on the public map until resolved.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/report" className="btn btn-primary btn-lg" style={{ gap: 8 }}>
              <span>📸</span> Report an Issue
            </Link>
            <Link to="/map" className="btn btn-secondary btn-lg" style={{ gap: 8 }}>
              <span>🗺️</span> View Live Map
            </Link>
          </div>

          {/* Social proof */}
          {stats && (
            <div style={{ display: 'flex', gap: 28, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' }}>
              {[
                { val: stats.totalIssues, label: 'issues reported' },
                { val: stats.resolvedIssues, label: 'resolved' },
                { val: stats.wardStats?.length || 0, label: 'wards covered' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--bright)', letterSpacing: '-0.03em' }}>
                    <AnimCounter target={s.val} />
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── LIVE ISSUES STRIP ── */}
      {recentIssues.length > 0 && (
        <section style={{ padding: '0 0 48px', overflow: 'hidden' }}>
          <div style={{ maxWidth: 1160, margin: '0 auto', padding: '0 24px', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--pending)', animation: 'pulse 1.5s infinite' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Live Issues</span>
            </div>
            <Link to="/map" style={{ fontSize: 13, color: 'var(--signal)', fontWeight: 600 }}>View all →</Link>
          </div>
          <div style={{ display: 'flex', gap: 14, padding: '4px 24px', overflowX: 'auto', scrollbarWidth: 'none', maxWidth: 1160, margin: '0 auto' }}>
            {recentIssues.map(issue => {
              const days = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);
              const cat = CATS.find(c => c.v === issue.category) || CATS[6];
              return (
                <Link to={`/issues/${issue._id}`} key={issue._id} style={{ flexShrink: 0, width: 200, display: 'block' }}>
                  <div className="card" style={{ padding: 0, overflow: 'hidden', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                    <div style={{ height: 110, background: 'var(--ink3)', position: 'relative', overflow: 'hidden' }}>
                      {issue.photo
                        ? <img src={issue.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>{cat.icon}</div>
                      }
                      <div style={{ position: 'absolute', top: 8, left: 8 }}>
                        <span className={`badge badge-${issue.status}`}>{issue.status.replace('_',' ')}</span>
                      </div>
                    </div>
                    <div style={{ padding: '10px 12px' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--bright)', lineHeight: 1.3, marginBottom: 4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {issue.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {issue.ward} · {days === 0 ? 'Today' : `${days}d ago`}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '64px 24px', background: 'var(--ink2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--signal)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>The Process</p>
            <h2 style={{ fontSize: 'clamp(24px, 4vw, 38px)', letterSpacing: '-0.03em' }}>From problem to resolved in 4 steps</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
            {[
              { icon: '📸', title: 'You report', desc: 'Photo + GPS + description. Takes 60 seconds.' },
              { icon: '📡', title: 'Authority notified', desc: 'Ward officer gets an instant real-time alert.' },
              { icon: '🗺️', title: 'Goes public', desc: 'Issue appears on the map, visible to everyone.' },
              { icon: '✅', title: 'Fixed with proof', desc: 'Officer uploads a resolution photo. You\'re notified.' },
            ].map((s, i) => (
              <div key={i} style={{ padding: '28px 24px', borderRadius: 0, position: 'relative', borderLeft: i > 0 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ fontSize: 32, marginBottom: 14 }}>{s.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--signal)', fontFamily: 'var(--mono)', marginBottom: 6, letterSpacing: '0.05em' }}>
                  {String(i+1).padStart(2,'0')}
                </div>
                <h3 style={{ fontSize: 16, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.65 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORY GRID ── */}
      <section style={{ padding: '64px 24px' }}>
        <div style={{ maxWidth: 1160, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 28 }}>
            <h2 style={{ fontSize: 26, letterSpacing: '-0.03em' }}>What can you report?</h2>
            <Link to="/map" style={{ fontSize: 13, color: 'var(--signal)', fontWeight: 600 }}>Browse map →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
            {CATS.map(c => (
              <Link to={`/map?category=${c.v}`} key={c.v}
                style={{ display: 'block', textDecoration: 'none' }}>
                <div className="card" style={{ padding: '20px 16px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', borderColor: 'transparent' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = c.color; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  <div style={{ fontSize: 30, marginBottom: 10 }}>{c.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--bright)' }}>{c.label}</div>
                  {stats && (
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, fontFamily: 'var(--mono)' }}>
                      {stats.categoryStats?.find(x => x._id === c.v)?.count || 0} reports
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── ACCOUNTABILITY CTA ── */}
      <section style={{ padding: '80px 24px', background: 'var(--ink2)', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(26px, 5vw, 44px)', letterSpacing: '-0.04em', marginBottom: 16, lineHeight: 1.1 }}>
            Silence doesn't fix potholes.
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>
            Every unresolved issue stays on the public map with a visible age counter.
            {stats ? ` Right now, ${stats.totalIssues - stats.resolvedIssues} issues are waiting.` : ''}
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Join CivicFix — It's Free
          </Link>
        </div>
      </section>

    </div>
  );
}
// HOMEOF
// echo "Home done"