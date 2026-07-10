// import { useEffect, useState } from 'react';
// import { useParams, Link } from 'react-router-dom';
// import { getIssue, upvoteIssue } from '../api';
// import { useAuth } from '../context/AuthContext';
// import { toast } from 'react-toastify';

// const STATUS_COLORS = {
//   pending: '#ef4444', assigned: '#eab308',
//   in_progress: '#3b82f6', resolved: '#22c55e', rejected: '#6b7280',
// };

// const CATEGORY_ICONS = {
//   pothole: '🕳️', streetlight: '💡', garbage: '🗑️',
//   water_leakage: '💧', sewage: '🚰', encroachment: '🚧', other: '📌',
// };

// function formatDate(d) {
//   return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
// }

// export default function IssueDetail() {
//   const { id } = useParams();
//   const { user } = useAuth();
//   const [issue, setIssue] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [upvoted, setUpvoted] = useState(false);
//   const [upvoteCount, setUpvoteCount] = useState(0);

//   useEffect(() => {
//     getIssue(id)
//       .then((r) => {
//         setIssue(r.data);
//         setUpvoteCount(r.data.upvotes?.length || 0);
//         if (user) setUpvoted(r.data.upvotes?.includes(user._id));
//       })
//       .catch(() => toast.error('Issue not found'))
//       .finally(() => setLoading(false));
//   }, [id, user]);

//   const handleUpvote = async () => {
//     if (!user) { toast.info('Please login to upvote'); return; }
//     try {
//       const res = await upvoteIssue(id);
//       setUpvoted(res.data.upvoted);
//       setUpvoteCount(res.data.upvotes);
//     } catch { toast.error('Failed to upvote'); }
//   };

//   if (loading) return <div className="loader">Loading issue…</div>;
//   if (!issue) return <div className="page"><p>Issue not found.</p></div>;

//   const daysSinceReport = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);

//   return (
//     <div className="page" style={{ maxWidth: 780 }}>
//       {/* Back */}
//       <Link to="/map" style={{ fontSize: 13, color: '#8b949e', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 20 }}>
//         ← Back to map
//       </Link>

//       {/* Header */}
//       <div style={{ marginBottom: 24 }}>
//         <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
//           <span className={`status-badge status-${issue.status}`}>{issue.status.replace('_', ' ')}</span>
//           <span className="category-chip">{CATEGORY_ICONS[issue.category]} {issue.category.replace('_', ' ')}</span>
//           <span className="category-chip">📍 {issue.ward}</span>
//           {issue.status !== 'resolved' && daysSinceReport > 7 && (
//             <span style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600, color: '#ef4444' }}>
//               ⚠️ Unresolved {daysSinceReport} days
//             </span>
//           )}
//         </div>
//         <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, marginBottom: 8, lineHeight: 1.3 }}>
//           {issue.title}
//         </h1>
//         <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#8b949e' }}>
//           <span>Reported by <strong style={{ color: '#e6edf3' }}>{issue.reporter?.name}</strong></span>
//           <span>·</span>
//           <span>{formatDate(issue.createdAt)}</span>
//         </div>
//       </div>

//       <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
//         {/* Left */}
//         <div>
//           {/* Photo */}
//           <img
//             src={issue.photo}
//             alt={issue.title}
//             style={{ width: '100%', borderRadius: 12, marginBottom: 20, maxHeight: 380, objectFit: 'cover' }}
//           />

//           {/* Description */}
//           <div className="card" style={{ marginBottom: 16 }}>
//             <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginBottom: 10 }}>Description</h3>
//             <p style={{ color: '#8b949e', lineHeight: 1.7, fontSize: 14 }}>{issue.description}</p>
//           </div>

//           {/* Resolution photo */}
//           {issue.resolutionPhoto && (
//             <div className="card" style={{ marginBottom: 16 }}>
//               <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginBottom: 10 }}>
//                 ✅ Resolution Photo
//               </h3>
//               <img
//                 src={issue.resolutionPhoto}
//                 alt="Resolution"
//                 style={{ width: '100%', borderRadius: 10, maxHeight: 300, objectFit: 'cover' }}
//               />
//             </div>
//           )}

//           {/* Status Timeline */}
//           <div className="card">
//             <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginBottom: 16 }}>Status Timeline</h3>
//             <div style={{ position: 'relative', paddingLeft: 24 }}>
//               <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 2, background: '#30363d' }} />
//               {issue.statusHistory?.map((h, i) => (
//                 <div key={i} style={{ position: 'relative', marginBottom: 20 }}>
//                   <div style={{
//                     position: 'absolute', left: -20, top: 3, width: 12, height: 12,
//                     borderRadius: '50%', background: STATUS_COLORS[h.status] || '#8b949e',
//                     border: '2px solid #0d1117',
//                   }} />
//                   <div style={{ fontSize: 12, fontWeight: 700, color: '#e6edf3', textTransform: 'capitalize', marginBottom: 2 }}>
//                     {h.status.replace('_', ' ')}
//                   </div>
//                   {h.note && <p style={{ fontSize: 13, color: '#8b949e', marginBottom: 3 }}>{h.note}</p>}
//                   <div style={{ fontSize: 11, color: '#6b7280' }}>
//                     {h.updatedBy?.name && `By ${h.updatedBy.name} · `}{formatDate(h.timestamp)}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Right sidebar */}
//         <div>
//           {/* Upvote */}
//           <div className="card" style={{ textAlign: 'center', marginBottom: 14 }}>
//             <div style={{ fontSize: 36, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: '#f97316', marginBottom: 4 }}>
//               {upvoteCount}
//             </div>
//             <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 14 }}>citizens affected</div>
//             <button
//               className={`btn ${upvoted ? 'btn-primary' : 'btn-secondary'}`}
//               onClick={handleUpvote}
//               style={{ width: '100%', justifyContent: 'center' }}
//             >
//               {upvoted ? '⬆️ Upvoted' : "⬆ I'm affected too"}
//             </button>
//           </div>

//           {/* Location */}
//           <div className="card" style={{ marginBottom: 14 }}>
//             <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, marginBottom: 10 }}>📍 Location</h3>
//             <p style={{ fontSize: 13, color: '#8b949e', marginBottom: 6 }}>{issue.address || 'No address provided'}</p>
//             <p style={{ fontSize: 12, color: '#6b7280' }}>
//               {issue.location?.coordinates?.[1]?.toFixed(5)}, {issue.location?.coordinates?.[0]?.toFixed(5)}
//             </p>
//             <a
//               href={`https://maps.google.com/?q=${issue.location?.coordinates?.[1]},${issue.location?.coordinates?.[0]}`}
//               target="_blank"
//               rel="noreferrer"
//               className="btn btn-secondary"
//               style={{ marginTop: 10, width: '100%', justifyContent: 'center', fontSize: 12 }}
//             >
//               Open in Google Maps ↗
//             </a>
//           </div>

//           {/* Meta */}
//           <div className="card">
//             <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, marginBottom: 10 }}>Details</h3>
//             {[
//               ['Ward', issue.ward],
//               ['Category', issue.category?.replace('_', ' ')],
//               ['Status', issue.status?.replace('_', ' ')],
//               ['Reported', `${daysSinceReport} days ago`],
//               ['Assigned to', issue.assignedTo?.name || 'Unassigned'],
//               issue.resolvedAt ? ['Resolved on', formatDate(issue.resolvedAt)] : null,
//             ].filter(Boolean).map(([k, v]) => (
//               <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid #21262d' }}>
//                 <span style={{ color: '#6b7280' }}>{k}</span>
//                 <span style={{ color: '#e6edf3', fontWeight: 500, textTransform: 'capitalize' }}>{v}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }




import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getIssue, upvoteIssue } from '../api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const STATUS_INFO = {
  pending:    { color:'#ff4d4d', label:'Pending',     icon:'🔴' },
  assigned:   { color:'#f5a623', label:'Assigned',    icon:'🟡' },
  in_progress:{ color:'#4a9eff', label:'In Progress', icon:'🔵' },
  resolved:   { color:'#3ecf8e', label:'Resolved',    icon:'🟢' },
  rejected:   { color:'#4a5568', label:'Rejected',    icon:'⚫' },
};

const CAT_ICON = { pothole:'🕳️', streetlight:'💡', garbage:'🗑️', water_leakage:'💧', sewage:'🚰', encroachment:'🚧', other:'📌' };

function fmt(d) {
  return new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

export default function IssueDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upvoted, setUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [imgFull, setImgFull] = useState(false);
  const [activeImg, setActiveImg] = useState('before');

  useEffect(() => {
    getIssue(id)
      .then(r => {
        setIssue(r.data);
        setUpvoteCount(r.data.upvotes?.length || 0);
        if (user) setUpvoted(r.data.upvotes?.some(u => u === user._id || u?._id === user._id));
      })
      .catch(() => toast.error('Issue not found'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleUpvote = async () => {
    if (!user) { toast.info('Login to upvote'); return; }
    try {
      const res = await upvoteIssue(id);
      setUpvoted(res.data.upvoted);
      setUpvoteCount(res.data.upvotes);
      toast.success(res.data.upvoted ? 'Upvoted!' : 'Upvote removed');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loader" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  if (!issue) return <div className="page"><p>Issue not found.</p></div>;

  const days = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);
  const info = STATUS_INFO[issue.status] || STATUS_INFO.pending;
  const isUrgent = issue.status === 'pending' && days > 7;

  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <Link to="/map" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--muted)', marginBottom: 24 }}>
        ← Back to map
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>
        {/* ── Left ── */}
        <div>
          {/* Title block */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge badge-${issue.status}`}>{info.label}</span>
              <span className="chip">{CAT_ICON[issue.category]} {issue.category?.replace('_',' ')}</span>
              <span className="chip">📍 {issue.ward}</span>
              {isUrgent && (
                <span style={{ background:'rgba(255,77,77,0.1)', border:'1px solid rgba(255,77,77,0.3)', borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:700, color:'var(--pending)' }}>
                  ⚠️ {days} days unresolved
                </span>
              )}
            </div>
            <h1 style={{ fontSize: 24, marginBottom: 8, lineHeight: 1.25, letterSpacing:'-0.02em' }}>{issue.title}</h1>
            <div style={{ fontSize: 13, color:'var(--muted)', display:'flex', gap:12, flexWrap:'wrap' }}>
              <span>Reported by <strong style={{ color:'var(--text)' }}>{issue.reporter?.name}</strong></span>
              <span>·</span>
              <span>{fmt(issue.createdAt)}</span>
            </div>
          </div>

          {/* Image viewer */}
          <div style={{ position:'relative', marginBottom:16, borderRadius:12, overflow:'hidden', border:'1px solid var(--border)', background:'var(--ink3)' }}>
            {issue.resolutionPhoto ? (
              <>
                <div style={{ display:'flex', borderBottom:'1px solid var(--border)' }}>
                  {['before','after'].map(t => (
                    <button key={t} onClick={() => setActiveImg(t)}
                      style={{ flex:1, padding:'8px', background: activeImg===t ? 'var(--ink2)':'none', border:'none', cursor:'pointer', fontSize:13, fontWeight:600, color: activeImg===t ? 'var(--bright)':'var(--muted)', transition:'all 0.15s' }}>
                      {t==='before' ? '📸 Before' : '✅ After (fixed)'}
                    </button>
                  ))}
                </div>
                <img src={activeImg==='before' ? issue.photo : issue.resolutionPhoto}
                  alt={activeImg} onClick={() => setImgFull(true)}
                  style={{ width:'100%', maxHeight:360, objectFit:'cover', cursor:'zoom-in', display:'block' }} />
              </>
            ) : (
              <img src={issue.photo} alt="issue" onClick={() => setImgFull(true)}
                style={{ width:'100%', maxHeight:360, objectFit:'cover', cursor:'zoom-in', display:'block' }} />
            )}
          </div>

          {/* Description */}
          <div className="card" style={{ marginBottom:14 }}>
            <h3 style={{ fontSize:14, fontWeight:700, marginBottom:10, color:'var(--subtle)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Description</h3>
            <p style={{ fontSize:14, color:'var(--text)', lineHeight:1.7 }}>{issue.description}</p>
          </div>

          {/* Status Timeline */}
          <div className="card">
            <h3 style={{ fontSize:14, fontWeight:700, marginBottom:16, color:'var(--subtle)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Status Timeline</h3>
            <div style={{ position:'relative', paddingLeft:22 }}>
              <div style={{ position:'absolute', left:7, top:8, bottom:8, width:1, background:'var(--border)' }} />
              {issue.statusHistory?.map((h, i) => {
                const hInfo = STATUS_INFO[h.status] || {};
                return (
                  <div key={i} style={{ position:'relative', marginBottom: i < issue.statusHistory.length-1 ? 20 : 0 }}>
                    <div style={{
                      position:'absolute', left:-18, top:2, width:12, height:12, borderRadius:'50%',
                      background: hInfo.color || '#888', border:'2px solid var(--ink2)', zIndex:1,
                    }} />
                    <div style={{ fontSize:13, fontWeight:700, color:'var(--bright)', marginBottom:2, textTransform:'capitalize' }}>
                      {h.status.replace('_',' ')}
                    </div>
                    {h.note && <p style={{ fontSize:13, color:'var(--muted)', marginBottom:3, lineHeight:1.5 }}>{h.note}</p>}
                    <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'var(--mono)' }}>
                      {h.updatedBy?.name && `${h.updatedBy.name} · `}{fmt(h.timestamp)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Right sidebar ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {/* Upvote */}
          <div className="card" style={{ textAlign:'center', padding:24 }}>
            <div style={{ fontSize:42, fontWeight:800, letterSpacing:'-0.04em', color: upvoted ? 'var(--signal)' : 'var(--bright)', marginBottom:4 }}>
              {upvoteCount}
            </div>
            <div style={{ fontSize:12, color:'var(--muted)', marginBottom:16 }}>citizens affected</div>
            <button className={`btn ${upvoted ? 'btn-primary' : 'btn-secondary'}`}
              onClick={handleUpvote}
              style={{ width:'100%', justifyContent:'center', padding:'10px' }}>
              {upvoted ? '✓ Upvoted' : '⬆ I\'m affected too'}
            </button>
            {!user && <p style={{ fontSize:11, color:'var(--muted)', marginTop:8 }}><Link to="/login" style={{ color:'var(--signal)' }}>Login</Link> to upvote</p>}
          </div>

          {/* Details */}
          <div className="card">
            <h3 style={{ fontSize:12, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:12 }}>Details</h3>
            {[
              ['Ward', issue.ward],
              ['Category', issue.category?.replace('_',' ')],
              ['Reported', `${days} day${days!==1?'s':''} ago`],
              ['Assigned to', issue.assignedTo?.name || '—'],
              ...(issue.resolvedAt ? [['Resolved on', fmt(issue.resolvedAt)]] : []),
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--border)', fontSize:13 }}>
                <span style={{ color:'var(--muted)' }}>{k}</span>
                <span style={{ color:'var(--bright)', fontWeight:500, textTransform:'capitalize' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Location */}
          <div className="card">
            <h3 style={{ fontSize:12, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:10 }}>Location</h3>
            {issue.address && <p style={{ fontSize:13, color:'var(--text)', marginBottom:6 }}>{issue.address}</p>}
            <p style={{ fontSize:11, color:'var(--muted)', fontFamily:'var(--mono)', marginBottom:12 }}>
              {issue.location?.coordinates?.[1]?.toFixed(5)}, {issue.location?.coordinates?.[0]?.toFixed(5)}
            </p>
            <a href={`https://maps.google.com/?q=${issue.location?.coordinates?.[1]},${issue.location?.coordinates?.[0]}`}
              target="_blank" rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ width:'100%', justifyContent:'center' }}>
              Open in Google Maps ↗
            </a>
          </div>

          {/* Share */}
          <button className="btn btn-secondary btn-sm" style={{ justifyContent:'center' }}
            onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Link copied!'); }}>
            🔗 Copy Link to Share
          </button>
        </div>
      </div>

      {/* Fullscreen image */}
      {imgFull && (
        <div onClick={() => setImgFull(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.92)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', cursor:'zoom-out' }}>
          <img src={issue.photo} alt="full" style={{ maxWidth:'95vw', maxHeight:'95vh', objectFit:'contain', borderRadius:8 }} />
        </div>
      )}
    </div>
  );
}
