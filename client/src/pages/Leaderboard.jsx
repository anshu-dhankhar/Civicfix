import { useEffect, useState } from 'react';
import { getIssueStats } from '../api';

const CATEGORY_ICONS = {
  pothole: '🕳️', streetlight: '💡', garbage: '🗑️',
  water_leakage: '💧', sewage: '🚰', encroachment: '🚧', other: '📌',
};

export default function Leaderboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIssueStats()
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading…</div>;

  const resolutionRate = stats
    ? Math.round((stats.resolvedIssues / (stats.totalIssues || 1)) * 100)
    : 0;

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, marginBottom: 6 }}>
          📊 Public Accountability Board
        </h1>
        <p style={{ color: '#8b949e', fontSize: 14 }}>
          Live data on civic issue reporting and resolution across all wards. Updated in real time.
        </p>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 32 }}>
        {[
          { icon: '📋', label: 'Total Reported', value: stats?.totalIssues || 0, color: '#8b949e' },
          { icon: '✅', label: 'Resolved', value: stats?.resolvedIssues || 0, color: '#22c55e' },
          { icon: '📈', label: 'Resolution Rate', value: `${resolutionRate}%`, color: resolutionRate >= 60 ? '#22c55e' : resolutionRate >= 30 ? '#eab308' : '#ef4444' },
          { icon: '🏘️', label: 'Wards Active', value: stats?.wardStats?.length || 0, color: '#3b82f6' },
        ].map((s) => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 30, fontWeight: 700, color: s.color }}>
              {s.value}
            </div>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Ward leaderboard */}
        <div className="card">
          <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, marginBottom: 16 }}>
            🏘️ Ward Rankings
          </h2>
          <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>
            Ranked by most-reported issues. Higher reports = more citizen engagement (or more neglect).
          </p>
          {stats?.wardStats?.slice(0, 10).map((w, i) => {
            const rate = Math.round((w.resolved / (w.total || 1)) * 100);
            return (
              <div
                key={w._id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 0', borderBottom: '1px solid #21262d',
                }}
              >
                <span style={{
                  fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 16,
                  color: i === 0 ? '#f97316' : i === 1 ? '#eab308' : i === 2 ? '#3b82f6' : '#6b7280',
                  width: 24, textAlign: 'center',
                }}>
                  {i + 1}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{w._id || 'Unknown'}</div>
                  <div style={{ fontSize: 11, color: '#6b7280', marginTop: 3 }}>
                    {w.total} reported · {w.resolved} resolved
                  </div>
                  <div style={{ height: 3, background: '#21262d', borderRadius: 2, marginTop: 5 }}>
                    <div style={{ height: '100%', width: `${rate}%`, background: rate >= 60 ? '#22c55e' : rate >= 30 ? '#eab308' : '#ef4444', borderRadius: 2 }} />
                  </div>
                </div>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15,
                  color: rate >= 60 ? '#22c55e' : rate >= 30 ? '#eab308' : '#ef4444',
                }}>
                  {rate}%
                </div>
              </div>
            );
          })}
        </div>

        {/* Category breakdown */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, marginBottom: 16 }}>
              📂 Issues by Category
            </h2>
            {stats?.categoryStats?.map((c) => {
              const pct = Math.round((c.count / (stats.totalIssues || 1)) * 100);
              return (
                <div key={c._id} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                    <span>{CATEGORY_ICONS[c._id]} {c._id?.replace('_', ' ')}</span>
                    <span style={{ color: '#8b949e' }}>{c.count} ({pct}%)</span>
                  </div>
                  <div style={{ height: 6, background: '#21262d', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: '#f97316', borderRadius: 3 }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Accountability call-out */}
          <div className="card" style={{ background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.2)' }}>
            <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, color: '#f97316', marginBottom: 8 }}>
              ⚠️ Accountability Notice
            </h3>
            <p style={{ fontSize: 13, color: '#8b949e', lineHeight: 1.7 }}>
              {stats?.totalIssues - stats?.resolvedIssues || 0} issues remain unresolved.
              Every issue on this board stays publicly visible until a ward officer marks it resolved.
              Resolution photos are required for verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
