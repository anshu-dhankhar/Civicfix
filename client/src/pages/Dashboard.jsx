// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { getMyIssues, getNotifications, markNotificationRead } from '../api';
// import { useAuth } from '../context/AuthContext';

// const BADGE_META = {
//   newcomer:      { emoji: '🌱', label: 'Newcomer',      next: 5,  desc: 'Report 5 issues to level up' },
//   active_citizen:{ emoji: '⭐', label: 'Active Citizen', next: 20, desc: 'Report 20 issues to level up' },
//   ward_champion: { emoji: '🏆', label: 'Ward Champion',  next: 50, desc: 'Report 50 issues to level up' },
//   civic_hero:    { emoji: '🦸', label: 'Civic Hero',     next: null, desc: 'Top-tier contributor!' },
// };

// const STATUS_COLORS = {
//   pending: '#ef4444', assigned: '#eab308',
//   in_progress: '#3b82f6', resolved: '#22c55e', rejected: '#6b7280',
// };

// const CATEGORY_ICONS = {
//   pothole: '🕳️', streetlight: '💡', garbage: '🗑️',
//   water_leakage: '💧', sewage: '🚰', encroachment: '🚧', other: '📌',
// };

// export default function Dashboard() {
//   const { user } = useAuth();
//   const [issues, setIssues] = useState([]);
//   const [notifs, setNotifs] = useState([]);
//   const [tab, setTab] = useState('issues');
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     Promise.all([getMyIssues(), getNotifications()])
//       .then(([ir, nr]) => { setIssues(ir.data); setNotifs(nr.data); })
//       .finally(() => setLoading(false));
//   }, []);

//   const handleReadNotif = async (id) => {
//     await markNotificationRead(id);
//     setNotifs((p) => p.map((n) => (n._id === id ? { ...n, read: true } : n)));
//   };

//   const badge = BADGE_META[user?.badge] || BADGE_META.newcomer;
//   const progress = user ? Math.min((user.reportsCount / (badge.next || user.reportsCount)) * 100, 100) : 0;

//   const statusCounts = {
//     pending: issues.filter(i => i.status === 'pending').length,
//     in_progress: issues.filter(i => ['assigned','in_progress'].includes(i.status)).length,
//     resolved: issues.filter(i => i.status === 'resolved').length,
//   };

//   return (
//     <div className="page" style={{ maxWidth: 860 }}>
//       {/* Profile card */}
//       <div className="card" style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
//         <div style={{ fontSize: 56 }}>{badge.emoji}</div>
//         <div style={{ flex: 1 }}>
//           <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
//             <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22 }}>{user?.name}</h1>
//             <span style={{ fontSize: 12, fontWeight: 700, color: '#f97316', background: 'rgba(249,115,22,0.1)', padding: '2px 8px', borderRadius: 10 }}>
//               {badge.label}
//             </span>
//           </div>
//           <p style={{ color: '#8b949e', fontSize: 13, marginTop: 2 }}>{user?.ward} · {user?.email}</p>
//           {badge.next && (
//             <div style={{ marginTop: 10 }}>
//               <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6b7280', marginBottom: 4 }}>
//                 <span>{badge.desc}</span>
//                 <span>{user?.reportsCount}/{badge.next}</span>
//               </div>
//               <div style={{ height: 4, background: '#21262d', borderRadius: 2 }}>
//                 <div style={{ height: '100%', width: `${progress}%`, background: '#f97316', borderRadius: 2, transition: 'width 0.5s' }} />
//               </div>
//             </div>
//           )}
//         </div>
//         <div style={{ display: 'flex', gap: 20 }}>
//           {[['📋', issues.length, 'Total'], ['✅', statusCounts.resolved, 'Resolved'], ['⏳', statusCounts.pending, 'Pending']].map(([icon, val, label]) => (
//             <div key={label} style={{ textAlign: 'center' }}>
//               <div style={{ fontSize: icon === '📋' ? 18 : 16 }}>{icon}</div>
//               <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 700, color: '#f97316' }}>{val}</div>
//               <div style={{ fontSize: 11, color: '#6b7280' }}>{label}</div>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Tabs */}
//       <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid #30363d', paddingBottom: 0 }}>
//         {[['issues', `My Reports (${issues.length})`], ['notifs', `Notifications (${notifs.filter(n => !n.read).length} new)`]].map(([t, label]) => (
//           <button
//             key={t}
//             onClick={() => setTab(t)}
//             style={{
//               padding: '10px 16px', background: 'none', border: 'none',
//               borderBottom: tab === t ? '2px solid #f97316' : '2px solid transparent',
//               color: tab === t ? '#f97316' : '#8b949e', cursor: 'pointer',
//               fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 14, marginBottom: -1,
//             }}
//           >
//             {label}
//           </button>
//         ))}
//         <Link to="/report" className="btn btn-primary" style={{ marginLeft: 'auto', fontSize: 13 }}>
//           + Report Issue
//         </Link>
//       </div>

//       {loading ? (
//         <div className="loader">Loading…</div>
//       ) : tab === 'issues' ? (
//         issues.length === 0 ? (
//           <div style={{ textAlign: 'center', padding: 60, color: '#8b949e' }}>
//             <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
//             <p style={{ marginBottom: 16 }}>You haven't reported any issues yet.</p>
//             <Link to="/report" className="btn btn-primary">Report your first issue</Link>
//           </div>
//         ) : (
//           <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
//             {issues.map((issue) => (
//               <Link to={`/issues/${issue._id}`} key={issue._id} style={{ display: 'block' }}>
//                 <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
//                   <img
//                     src={issue.photo}
//                     alt=""
//                     style={{ width: 68, height: 68, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
//                   />
//                   <div style={{ flex: 1, minWidth: 0 }}>
//                     <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4, flexWrap: 'wrap' }}>
//                       <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, fontWeight: 600 }}>
//                         {CATEGORY_ICONS[issue.category]} {issue.title}
//                       </span>
//                       <span className={`status-badge status-${issue.status}`}>{issue.status.replace('_', ' ')}</span>
//                     </div>
//                     <div style={{ fontSize: 12, color: '#6b7280' }}>
//                       {issue.ward} · ⬆ {issue.upvotes?.length || 0} upvotes ·{' '}
//                       {new Date(issue.createdAt).toLocaleDateString('en-IN')}
//                     </div>
//                     {issue.assignedTo && (
//                       <div style={{ fontSize: 12, color: '#3b82f6', marginTop: 2 }}>
//                         Assigned to {issue.assignedTo.name}
//                       </div>
//                     )}
//                   </div>
//                   <span style={{ color: '#6b7280', fontSize: 18 }}>→</span>
//                 </div>
//               </Link>
//             ))}
//           </div>
//         )
//       ) : (
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
//           {notifs.length === 0 ? (
//             <div style={{ textAlign: 'center', padding: 60, color: '#8b949e' }}>
//               <div style={{ fontSize: 40, marginBottom: 10 }}>🔔</div>
//               <p>No notifications yet</p>
//             </div>
//           ) : notifs.map((n) => (
//             <div
//               key={n._id}
//               className="card"
//               onClick={() => !n.read && handleReadNotif(n._id)}
//               style={{ cursor: n.read ? 'default' : 'pointer', opacity: n.read ? 0.6 : 1, borderLeft: n.read ? 'none' : '3px solid #f97316' }}
//             >
//               <div style={{ display: 'flex', justifyContent: 'space-between' }}>
//                 <span style={{ fontSize: 13 }}>{n.message}</span>
//                 {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f97316', flexShrink: 0, marginTop: 4 }} />}
//               </div>
//               <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>
//                 {new Date(n.createdAt).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }





import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyIssues, getNotifications, markNotificationRead } from '../api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const BADGE = {
  newcomer:      { emoji:'🌱', label:'Newcomer',      next:5,  color:'#3ecf8e' },
  active_citizen:{ emoji:'⭐', label:'Active Citizen', next:20, color:'#f5a623' },
  ward_champion: { emoji:'🏆', label:'Ward Champion',  next:50, color:'#4a9eff' },
  civic_hero:    { emoji:'🦸', label:'Civic Hero',     next:null, color:'#ff6b35' },
};

const STATUS_INFO = {
  pending:     { color:'#ff4d4d', label:'Pending' },
  assigned:    { color:'#f5a623', label:'Assigned' },
  in_progress: { color:'#4a9eff', label:'In Progress' },
  resolved:    { color:'#3ecf8e', label:'Resolved' },
  rejected:    { color:'#4a5568', label:'Rejected' },
};

const CAT_ICON = { pothole:'🕳️', streetlight:'💡', garbage:'🗑️', water_leakage:'💧', sewage:'🚰', encroachment:'🚧', other:'📌' };

export default function Dashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [tab, setTab] = useState('issues');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    Promise.all([getMyIssues(), getNotifications()])
      .then(([ir, nr]) => { setIssues(ir.data); setNotifs(nr.data); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const handleRead = async (id) => {
    await markNotificationRead(id).catch(() => {});
    setNotifs(p => p.map(n => n._id === id ? { ...n, read: true } : n));
  };

  const badge = BADGE[user?.badge] || BADGE.newcomer;
  const progress = badge.next ? Math.min(((user?.reportsCount || 0) / badge.next) * 100, 100) : 100;
  const unread = notifs.filter(n => !n.read).length;
  const filteredIssues = filter ? issues.filter(i => i.status === filter) : issues;

  const statCounts = {
    total: issues.length,
    pending: issues.filter(i => i.status === 'pending').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
    upvotes: issues.reduce((sum, i) => sum + (i.upvotes?.length || 0), 0),
  };

  return (
    <div className="page" style={{ maxWidth: 880 }}>

      {/* Profile Card */}
      <div className="card" style={{ padding:24, marginBottom:20, background:'linear-gradient(135deg, var(--ink2) 0%, var(--ink3) 100%)', borderColor:'var(--border2)' }}>
        <div style={{ display:'flex', gap:20, alignItems:'flex-start', flexWrap:'wrap' }}>
          <div style={{
            width:64, height:64, borderRadius:18,
            background:`${badge.color}18`, border:`2px solid ${badge.color}40`,
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, flexShrink:0,
          }}>{badge.emoji}</div>
          <div style={{ flex:1, minWidth:200 }}>
            <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:3, flexWrap:'wrap' }}>
              <h1 style={{ fontSize:22 }}>{user?.name}</h1>
              <span style={{ background:`${badge.color}20`, border:`1px solid ${badge.color}40`, borderRadius:20, padding:'2px 10px', fontSize:11, fontWeight:700, color:badge.color }}>
                {badge.label}
              </span>
            </div>
            <p style={{ fontSize:13, color:'var(--muted)', marginBottom:12 }}>{user?.ward} · {user?.email}</p>
            {badge.next && (
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--muted)', marginBottom:5 }}>
                  <span>Progress to next level</span>
                  <span style={{ fontFamily:'var(--mono)' }}>{user?.reportsCount}/{badge.next}</span>
                </div>
                <div style={{ height:5, background:'var(--border)', borderRadius:3, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${progress}%`, background:badge.color, borderRadius:3, transition:'width 1s ease' }} />
                </div>
              </div>
            )}
          </div>
          {/* Stats */}
          <div style={{ display:'flex', gap:24, flexShrink:0 }}>
            {[
              { label:'Reports', val:statCounts.total, icon:'📋' },
              { label:'Resolved', val:statCounts.resolved, icon:'✅' },
              { label:'Upvotes', val:statCounts.upvotes, icon:'⬆' },
            ].map(s => (
              <div key={s.label} style={{ textAlign:'center' }}>
                <div style={{ fontSize:13, marginBottom:4 }}>{s.icon}</div>
                <div style={{ fontSize:24, fontWeight:800, color:'var(--signal)', letterSpacing:'-0.03em' }}>{s.val}</div>
                <div style={{ fontSize:11, color:'var(--muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, marginBottom:20, borderBottom:'1px solid var(--border)', paddingBottom:0, alignItems:'center' }}>
        {[
          { id:'issues', label:`My Issues (${issues.length})` },
          { id:'notifs', label:`Notifications${unread > 0 ? ` (${unread})` : ''}` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              padding:'10px 16px', background:'none', border:'none', cursor:'pointer',
              borderBottom: tab===t.id ? '2px solid var(--signal)' : '2px solid transparent',
              color: tab===t.id ? 'var(--signal)' : 'var(--muted)',
              fontFamily:'var(--font)', fontWeight:700, fontSize:14, marginBottom:-1,
              transition:'all 0.15s',
            }}>{t.label}</button>
        ))}
        <Link to="/report" className="btn btn-primary btn-sm" style={{ marginLeft:'auto' }}>+ New Report</Link>
      </div>

      {/* Issues Tab */}
      {tab === 'issues' && (
        <>
          {/* Status filter pills */}
          {issues.length > 0 && (
            <div style={{ display:'flex', gap:6, marginBottom:16, flexWrap:'wrap' }}>
              {['', 'pending', 'assigned', 'in_progress', 'resolved', 'rejected'].map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  style={{
                    padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600, cursor:'pointer',
                    background: filter===s ? 'var(--signal-dim)' : 'var(--ink2)',
                    border: `1px solid ${filter===s ? 'var(--signal-glow)' : 'var(--border)'}`,
                    color: filter===s ? 'var(--signal)' : 'var(--muted)',
                  }}>
                  {s ? `${s.replace('_',' ')} (${issues.filter(i=>i.status===s).length})` : `All (${issues.length})`}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : filteredIssues.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--muted)' }}>
              <div style={{ fontSize:48, marginBottom:12 }}>📋</div>
              <p style={{ marginBottom:20, fontSize:15 }}>
                {filter ? `No ${filter.replace('_',' ')} issues` : "You haven't reported any issues yet"}
              </p>
              {!filter && <Link to="/report" className="btn btn-primary">Report your first issue</Link>}
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {filteredIssues.map(issue => {
                const days = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);
                const sInfo = STATUS_INFO[issue.status] || {};
                return (
                  <Link to={`/issues/${issue._id}`} key={issue._id} style={{ display:'block' }}>
                    <div className="card" style={{ display:'flex', gap:14, alignItems:'center', padding:16, transition:'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor='var(--border2)'; e.currentTarget.style.transform='translateX(3px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='translateX(0)'; }}>
                      <img src={issue.photo} alt="" style={{ width:64, height:64, objectFit:'cover', borderRadius:10, flexShrink:0 }} />
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:5, flexWrap:'wrap' }}>
                          <span style={{ fontWeight:700, fontSize:14, color:'var(--bright)' }}>
                            {CAT_ICON[issue.category]} {issue.title}
                          </span>
                          <span className={`badge badge-${issue.status}`}>{issue.status.replace('_',' ')}</span>
                        </div>
                        <div style={{ fontSize:12, color:'var(--muted)', display:'flex', gap:8 }}>
                          <span>{issue.ward}</span><span>·</span>
                          <span>⬆ {issue.upvotes?.length || 0}</span><span>·</span>
                          <span>{days === 0 ? 'Today' : `${days}d ago`}</span>
                        </div>
                        {issue.assignedTo && (
                          <div style={{ fontSize:12, color:'var(--progress)', marginTop:4 }}>👤 {issue.assignedTo.name}</div>
                        )}
                      </div>
                      <span style={{ color:'var(--muted)', fontSize:18, flexShrink:0 }}>›</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Notifications Tab */}
      {tab === 'notifs' && (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {notifs.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--muted)' }}>
              <div style={{ fontSize:40, marginBottom:10 }}>🔔</div>
              <p>No notifications yet</p>
            </div>
          ) : notifs.map(n => (
            <div key={n._id} onClick={() => !n.read && handleRead(n._id)}
              className="card"
              style={{ cursor: n.read ? 'default' : 'pointer', opacity: n.read ? 0.55 : 1, borderLeft: n.read ? `1px solid var(--border)` : `3px solid var(--signal)`, padding:'14px 18px', transition:'all 0.15s' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:14, color:'var(--bright)', marginBottom:4, lineHeight:1.4 }}>{n.message}</p>
                  <p style={{ fontSize:11, color:'var(--muted)', fontFamily:'var(--mono)' }}>
                    {new Date(n.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                {!n.read && <span style={{ width:8, height:8, borderRadius:'50%', background:'var(--signal)', flexShrink:0, marginTop:5, marginLeft:12 }} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
