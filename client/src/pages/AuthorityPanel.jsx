import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAuthorityIssues, updateIssueStatus } from '../api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const NEXT = { pending:'assigned', assigned:'in_progress', in_progress:'resolved' };
const CAT_ICON = { pothole:'🕳️', streetlight:'💡', garbage:'🗑️', water_leakage:'💧', sewage:'🚰', encroachment:'🚧', other:'📌' };
const STATUS_COLOR = { pending:'#ff4d4d', assigned:'#f5a623', in_progress:'#4a9eff', resolved:'#3ecf8e', rejected:'#4a5568' };

export default function AuthorityPanel() {
  const { user } = useAuth();
  const [data, setData] = useState({ issues:[], total:0, pendingCount:0, resolvedCount:0 });
  const [filters, setFilters] = useState({ status:'', category:'' });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // { issue, nextStatus }
  const [note, setNote] = useState('');
  const [resPhoto, setResPhoto] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
    getAuthorityIssues(params).then(r => setData(r.data)).catch(() => toast.error('Load failed')).finally(() => setLoading(false));
  };

  useEffect(load, [filters]);

  const doUpdate = async () => {
    if (!selected) return;
    setUpdating(selected.issue._id);
    try {
      const fd = new FormData();
      fd.append('status', selected.nextStatus);
      fd.append('note', note || `Marked as ${selected.nextStatus.replace('_',' ')}`);
      if (resPhoto) fd.append('resolutionPhoto', resPhoto);
      await updateIssueStatus(selected.issue._id, fd);
      toast.success(`✅ Marked as ${selected.nextStatus.replace('_',' ')}`);
      setSelected(null); setNote(''); setResPhoto(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setUpdating(null); }
  };

  const statusTabs = ['', 'pending', 'assigned', 'in_progress', 'resolved', 'rejected'];

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, letterSpacing:'-0.03em', marginBottom:4 }}>Authority Panel</h1>
          <p style={{ color:'var(--muted)', fontSize:14 }}>
            Managing <strong style={{ color:'var(--signal)' }}>{user?.ward}</strong> · {user?.email}
          </p>
        </div>
        <div style={{ display:'flex', gap:16 }}>
          {[
            { label:'Total', val:data.total, color:'var(--muted)' },
            { label:'Pending', val:data.pendingCount, color:'var(--pending)' },
            { label:'Resolved', val:data.resolvedCount, color:'var(--resolved)' },
          ].map(s => (
            <div key={s.label} style={{ textAlign:'center', background:'var(--ink2)', border:'1px solid var(--border)', borderRadius:10, padding:'10px 18px' }}>
              <div style={{ fontSize:22, fontWeight:800, color:s.color, letterSpacing:'-0.03em' }}>{s.val}</div>
              <div style={{ fontSize:11, color:'var(--muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:6, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        {statusTabs.map(s => (
          <button key={s} onClick={() => setFilters(p => ({ ...p, status:s }))}
            style={{
              padding:'5px 14px', borderRadius:20, fontSize:12, fontWeight:600, cursor:'pointer',
              background: filters.status===s ? 'var(--signal-dim)' : 'var(--ink2)',
              border: `1px solid ${filters.status===s ? 'var(--signal-glow)' : 'var(--border)'}`,
              color: filters.status===s ? 'var(--signal)' : 'var(--muted)',
            }}>
            {s ? `${s.replace('_',' ')} (${data.issues.filter(i=>i.status===s).length})` : `All (${data.total})`}
          </button>
        ))}
      </div>

      {/* Issue list */}
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : data.issues.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--muted)' }}>
          <div style={{ fontSize:40, marginBottom:12 }}>✅</div>
          <p>No issues in this filter</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {data.issues.map(issue => {
            const days = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);
            const urgent = issue.status === 'pending' && (issue.upvotes?.length >= 5 || days > 5);
            const nextStatus = NEXT[issue.status];
            return (
              <div key={issue._id} className="card"
                style={{ display:'flex', gap:14, alignItems:'center', padding:16, borderLeft: urgent ? '3px solid var(--pending)' : undefined }}>
                <img src={issue.photo} alt="" style={{ width:72, height:72, objectFit:'cover', borderRadius:10, flexShrink:0 }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:5, flexWrap:'wrap' }}>
                    <span style={{ fontWeight:700, fontSize:14, color:'var(--bright)' }}>
                      {CAT_ICON[issue.category]} {issue.title}
                    </span>
                    <span className={`badge badge-${issue.status}`}>{issue.status.replace('_',' ')}</span>
                    {urgent && <span style={{ fontSize:11, fontWeight:800, color:'var(--pending)' }}>⚠️ HIGH PRIORITY</span>}
                  </div>
                  <div style={{ fontSize:12, color:'var(--muted)', display:'flex', gap:8, marginBottom:4 }}>
                    <span>👤 {issue.reporter?.name}</span><span>·</span>
                    <span>{days}d ago</span><span>·</span>
                    <span>⬆ {issue.upvotes?.length || 0}</span>
                  </div>
                  <Link to={`/issues/${issue._id}`} style={{ fontSize:12, color:'var(--signal)', fontWeight:600 }}>
                    View full details →
                  </Link>
                </div>
                {/* Actions */}
                <div style={{ display:'flex', flexDirection:'column', gap:6, flexShrink:0 }}>
                  {nextStatus && (
                    <button className="btn btn-primary btn-sm"
                      onClick={() => { setSelected({ issue, nextStatus }); setNote(''); setResPhoto(null); }}
                      disabled={updating === issue._id}>
                      {updating === issue._id ? '…' : `→ ${nextStatus.replace('_',' ')}`}
                    </button>
                  )}
                  {issue.status !== 'rejected' && issue.status !== 'resolved' && (
                    <button className="btn btn-danger btn-sm"
                      onClick={() => { setSelected({ issue, nextStatus:'rejected' }); setNote(''); setResPhoto(null); }}>
                      Reject
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Update Modal */}
      {selected && (
        <div onClick={() => setSelected(null)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999, padding:20 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background:'var(--ink2)', border:'1px solid var(--border2)', borderRadius:16, padding:28, width:'100%', maxWidth:480, animation:'fadeUp 0.2s ease both' }}>
            <h3 style={{ fontSize:18, marginBottom:6 }}>Update Status</h3>
            <p style={{ fontSize:13, color:'var(--muted)', marginBottom:20 }}>
              "{selected.issue.title}" →{' '}
              <span style={{ fontWeight:800, color: STATUS_COLOR[selected.nextStatus] || 'var(--signal)' }}>
                {selected.nextStatus.replace('_',' ')}
              </span>
            </p>

            <div className="form-group" style={{ marginBottom:14 }}>
              <label className="form-label">Note for citizen</label>
              <textarea value={note} onChange={e => setNote(e.target.value)}
                className="form-textarea" rows={3}
                placeholder="e.g. Team dispatched, work begins tomorrow morning..." />
            </div>

            {selected.nextStatus === 'resolved' && (
              <div className="form-group" style={{ marginBottom:20 }}>
                <label className="form-label">Resolution Photo (recommended)</label>
                <input type="file" accept="image/*" onChange={e => setResPhoto(e.target.files[0])}
                  style={{ background:'var(--ink3)', border:'1px solid var(--border)', borderRadius:8, padding:'8px 12px', color:'var(--text)', width:'100%', fontSize:13 }} />
                {resPhoto && <p style={{ fontSize:11, color:'var(--resolved)', marginTop:4 }}>✓ {resPhoto.name}</p>}
              </div>
            )}

            <div style={{ display:'flex', gap:10 }}>
              <button className="btn btn-secondary" onClick={() => setSelected(null)} style={{ flex:1, justifyContent:'center' }}>Cancel</button>
              <button className="btn btn-primary" onClick={doUpdate} disabled={!!updating}
                style={{ flex:2, justifyContent:'center' }}>
                {updating ? <><span className="spinner" style={{ width:16, height:16, borderWidth:2 }} /> Updating…</> : 'Confirm Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
