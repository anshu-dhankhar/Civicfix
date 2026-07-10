import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents, useMap } from 'react-leaflet';
import { Link, useSearchParams } from 'react-router-dom';
import { getMapIssues } from '../api';

const STATUS = {
  pending:     { color: '#ff4d4d', label: 'Pending' },
  assigned:    { color: '#f5a623', label: 'Assigned' },
  in_progress: { color: '#4a9eff', label: 'In Progress' },
  resolved:    { color: '#3ecf8e', label: 'Resolved' },
  rejected:    { color: '#4a5568', label: 'Rejected' },
};

const CATS = [
  { value:'',             icon:'🔍', label:'All' },
  { value:'pothole',      icon:'🕳️', label:'Pothole' },
  { value:'streetlight',  icon:'💡', label:'Streetlight' },
  { value:'garbage',      icon:'🗑️', label:'Garbage' },
  { value:'water_leakage',icon:'💧', label:'Water Leak' },
  { value:'sewage',       icon:'🚰', label:'Sewage' },
  { value:'encroachment', icon:'🚧', label:'Encroachment' },
  { value:'other',        icon:'📌', label:'Other' },
];

function timeAgo(date) {
  const d = Math.floor((Date.now() - new Date(date)) / 86400000);
  return d === 0 ? 'Today' : d === 1 ? '1 day ago' : `${d} days ago`;
}

function FlyToUser() {
  const map = useMap();
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(pos => {
      map.flyTo([pos.coords.latitude, pos.coords.longitude], 14, { duration: 1.5 });
    }, () => {});
  }, []);
  return null;
}

export default function MapPage() {
  const [searchParams] = useSearchParams();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    category: searchParams.get('category') || '',
    ward: '',
  });

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
    getMapIssues(params).then(r => setIssues(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [filters]);

  const filtered = issues; // already filtered by server
  const counts = {
    total: filtered.length,
    pending: filtered.filter(i => i.status === 'pending').length,
    resolved: filtered.filter(i => i.status === 'resolved').length,
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 62px)', overflow: 'hidden' }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: 310, flexShrink: 0, background: 'var(--ink2)',
        borderRight: '1px solid var(--border)', display: 'flex',
        flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: 16, marginBottom: 2 }}>Live Issue Map</h2>
              <p style={{ fontSize: 12, color: 'var(--muted)' }}>
                {loading ? 'Loading…' : `${counts.total} issues`}
                {counts.pending > 0 && ` · ${counts.pending} pending`}
              </p>
            </div>
            <Link to="/report" className="btn btn-primary btn-sm">+ Report</Link>
          </div>
        </div>

        {/* Status filter */}
        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Filter by status</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <button onClick={() => setFilters(p => ({ ...p, status: '' }))}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 7px', background: !filters.status ? 'var(--ink3)' : 'none', border: 'none', borderRadius: 6, cursor: 'pointer', color: 'var(--text)', fontSize: 13, textAlign: 'left' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--muted)' }} />
              <span style={{ flex: 1 }}>All statuses</span>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>{filtered.length}</span>
            </button>
            {Object.entries(STATUS).map(([s, info]) => (
              <button key={s} onClick={() => setFilters(p => ({ ...p, status: p.status === s ? '' : s }))}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 7px', background: filters.status === s ? 'var(--ink3)' : 'none', border: `1px solid ${filters.status === s ? 'var(--border)' : 'transparent'}`, borderRadius: 6, cursor: 'pointer', color: 'var(--text)', fontSize: 13, textAlign: 'left' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: info.color, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{info.label}</span>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{issues.filter(i => i.status === s).length}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category filter */}
        <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Category</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATS.map(c => (
              <button key={c.value} onClick={() => setFilters(p => ({ ...p, category: c.value }))}
                style={{
                  padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  background: filters.category === c.value ? 'var(--signal-dim)' : 'var(--ink3)',
                  border: `1px solid ${filters.category === c.value ? 'var(--signal-glow)' : 'var(--border)'}`,
                  color: filters.category === c.value ? 'var(--signal)' : 'var(--muted)',
                }}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Issue list */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              No issues match your filters
            </div>
          ) : filtered.map(issue => (
            <button key={issue._id} onClick={() => setSelectedIssue(issue)}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '12px 18px', borderBottom: '1px solid var(--border)',
                background: selectedIssue?._id === issue._id ? 'var(--ink3)' : 'none',
                border: 'none', cursor: 'pointer', transition: 'background 0.1s',
                borderLeft: selectedIssue?._id === issue._id ? '2px solid var(--signal)' : '2px solid transparent',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--bright)', lineHeight: 1.3, flex: 1 }}>
                  {issue.title}
                </span>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS[issue.status]?.color, flexShrink: 0, marginTop: 4 }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, display: 'flex', gap: 6 }}>
                <span>{issue.ward}</span><span>·</span>
                <span>{timeAgo(issue.createdAt)}</span><span>·</span>
                <span>⬆ {issue.upvotes?.length || 0}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Map + Detail Panel ── */}
      <div style={{ flex: 1, position: 'relative', display: 'flex' }}>
        <MapContainer center={[20.5937, 78.9629]} zoom={5}
          style={{ flex: 1, height: '100%' }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='© CartoDB'
          />
          <FlyToUser />
          {filtered.map(issue => {
            const [lng, lat] = issue.location.coordinates;
            const color = STATUS[issue.status]?.color || '#888';
            const isPending = issue.status === 'pending';
            const radius = 7 + Math.min(issue.upvotes?.length || 0, 8);
            return (
              <CircleMarker key={issue._id} center={[lat, lng]}
                radius={radius}
                fillColor={color} color={color}
                weight={isPending ? 2 : 1} fillOpacity={0.85}
                eventHandlers={{ click: () => setSelectedIssue(issue) }}>
                <Popup>
                  <div style={{ padding: 14, minWidth: 220 }}>
                    {issue.photo && (
                      <img src={issue.photo} alt="" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8, marginBottom: 10 }} />
                    )}
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--bright)', marginBottom: 6, lineHeight: 1.3 }}>{issue.title}</div>
                    <span className={`badge badge-${issue.status}`}>{issue.status.replace('_',' ')}</span>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8, marginBottom: 8 }}>
                      📍 {issue.ward} · {timeAgo(issue.createdAt)} · ⬆ {issue.upvotes?.length || 0}
                    </div>
                    <Link to={`/issues/${issue._id}`} style={{ fontSize: 13, color: 'var(--signal)', fontWeight: 700 }}>
                      View details →
                    </Link>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Selected issue panel */}
        {selectedIssue && (
          <div style={{
            position: 'absolute', top: 16, right: 16, width: 280, zIndex: 1000,
            animation: 'fadeUp 0.2s ease both',
          }}>
            <div className="card-glass" style={{ padding: 0, overflow: 'hidden' }}>
              {selectedIssue.photo && (
                <img src={selectedIssue.photo} alt="" style={{ width: '100%', height: 130, objectFit: 'cover' }} />
              )}
              <div style={{ padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <span className={`badge badge-${selectedIssue.status}`}>{selectedIssue.status.replace('_',' ')}</span>
                  <button onClick={() => setSelectedIssue(null)} className="btn btn-ghost btn-sm btn-icon" style={{ fontSize: 16 }}>×</button>
                </div>
                <h3 style={{ fontSize: 14, marginBottom: 6, lineHeight: 1.3 }}>{selectedIssue.title}</h3>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12, lineHeight: 1.5 }}>
                  📍 {selectedIssue.ward} · ⬆ {selectedIssue.upvotes?.length || 0} · {timeAgo(selectedIssue.createdAt)}
                </p>
                <Link to={`/issues/${selectedIssue._id}`} className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                  View Full Details →
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
