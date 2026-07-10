import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createIssue } from '../api';

const CATS = [
  { value:'pothole',       icon:'🕳️', label:'Pothole',        color:'#ff4d4d' },
  { value:'streetlight',   icon:'💡', label:'Streetlight',    color:'#f5a623' },
  { value:'garbage',       icon:'🗑️', label:'Garbage',        color:'#3ecf8e' },
  { value:'water_leakage', icon:'💧', label:'Water Leak',     color:'#4a9eff' },
  { value:'sewage',        icon:'🚰', label:'Sewage',         color:'#a855f7' },
  { value:'encroachment',  icon:'🚧', label:'Encroachment',   color:'#f97316' },
  { value:'other',         icon:'📌', label:'Other',          color:'#64748b' },
];
const WARDS = Array.from({ length: 20 }, (_, i) => `Ward ${i + 1}`);

export default function ReportPage() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [step, setStep] = useState(1); // 3-step wizard
  const [form, setForm] = useState({ title:'', description:'', category:'', ward:'', address:'' });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [coords, setCoords] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Photo must be under 5MB'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const getGPS = () => {
    if (!navigator.geolocation) { toast.error('Browser does not support GPS'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGpsLoading(false); toast.success('📍 Location captured!'); },
      () => { setGpsLoading(false); toast.error('Could not get location — allow browser permission'); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const goNext = () => {
    if (step === 1 && !form.category) { toast.error('Select an issue category'); return; }
    if (step === 2) {
      if (!form.title.trim()) { toast.error('Add a title'); return; }
      if (!form.description.trim()) { toast.error('Describe the issue'); return; }
      if (!form.ward) { toast.error('Select your ward'); return; }
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    if (!photo) { toast.error('Add a photo — it\'s required'); return; }
    if (!coords) { toast.error('Capture your GPS location'); return; }
    const fd = new FormData();
    Object.entries(form).forEach(([k,v]) => fd.append(k, v));
    fd.append('photo', photo);
    fd.append('lat', coords.lat);
    fd.append('lng', coords.lng);
    setSubmitting(true);
    try {
      const res = await createIssue(fd);
      toast.success('✅ Issue reported!');
      navigate(`/issues/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  const selectedCat = CATS.find(c => c.value === form.category);

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, letterSpacing: '-0.03em', marginBottom: 6 }}>Report an Issue</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Your report goes live on the public map instantly.</p>
      </div>

      {/* Step progress */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 }}>
        {['Category', 'Details', 'Evidence'].map((label, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
            {i > 0 && <div style={{ position: 'absolute', left: 0, top: 14, width: '50%', height: 1, background: step > i ? 'var(--signal)' : 'var(--border)', zIndex: 0 }} />}
            {i < 2 && <div style={{ position: 'absolute', right: 0, top: 14, width: '50%', height: 1, background: step > i+1 ? 'var(--signal)' : 'var(--border)', zIndex: 0 }} />}
            <div style={{
              width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: step > i+1 ? 'var(--signal)' : step === i+1 ? 'var(--signal-dim)' : 'var(--ink3)',
              border: `2px solid ${step >= i+1 ? 'var(--signal)' : 'var(--border)'}`,
              fontSize: 12, fontWeight: 700, color: step > i+1 ? '#fff' : step === i+1 ? 'var(--signal)' : 'var(--muted)',
              zIndex: 1, transition: 'all 0.3s',
            }}>
              {step > i+1 ? '✓' : i+1}
            </div>
            <div style={{ fontSize: 11, marginTop: 6, fontWeight: 600, color: step === i+1 ? 'var(--bright)' : 'var(--muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* ── Step 1: Category ── */}
      {step === 1 && (
        <div style={{ animation: 'fadeUp 0.25s ease both' }}>
          <h2 style={{ fontSize: 17, marginBottom: 16 }}>What type of issue is it?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10, marginBottom: 28 }}>
            {CATS.map(c => (
              <button key={c.value} type="button" onClick={() => setForm(p => ({ ...p, category: c.value }))}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px',
                  background: form.category === c.value ? `${c.color}15` : 'var(--ink2)',
                  border: `1px solid ${form.category === c.value ? c.color : 'var(--border)'}`,
                  borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                  boxShadow: form.category === c.value ? `0 0 0 1px ${c.color}40` : 'none',
                }}>
                <span style={{ fontSize: 24 }}>{c.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: form.category === c.value ? 'var(--bright)' : 'var(--text)' }}>{c.label}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={goNext} disabled={!form.category}
            style={{ width: '100%', justifyContent: 'center', padding: 13 }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── Step 2: Details ── */}
      {step === 2 && (
        <div style={{ animation: 'fadeUp 0.25s ease both' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <span style={{ fontSize: 22 }}>{selectedCat?.icon}</span>
            <h2 style={{ fontSize: 17 }}>Tell us about the {selectedCat?.label}</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input name="title" value={form.title} onChange={set} className="form-input"
                placeholder={`e.g. Large ${selectedCat?.label.toLowerCase()} near bus stop`} maxLength={100} />
              <div style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'right', marginTop: 3 }}>{form.title.length}/100</div>
            </div>
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea name="description" value={form.description} onChange={set}
                className="form-textarea" rows={4}
                placeholder="How severe is it? How long has it been there? Any danger to people?" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Ward *</label>
                <select name="ward" value={form.ward} onChange={set} className="form-select">
                  <option value="">Select ward</option>
                  {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Landmark (optional)</label>
                <input name="address" value={form.address} onChange={set} className="form-input" placeholder="Near City Bank..." />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: 'center', padding: 12 }}>← Back</button>
            <button className="btn btn-primary" onClick={goNext} style={{ flex: 2, justifyContent: 'center', padding: 12 }}>Continue →</button>
          </div>
        </div>
      )}

      {/* ── Step 3: Evidence ── */}
      {step === 3 && (
        <div style={{ animation: 'fadeUp 0.25s ease both' }}>
          <h2 style={{ fontSize: 17, marginBottom: 20 }}>Add photo & location</h2>

          {/* Photo drop zone */}
          <div style={{ marginBottom: 20 }}>
            <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>Photo Evidence *</label>
            {preview ? (
              <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' }}>
                <img src={preview} alt="preview" style={{ width: '100%', maxHeight: 280, objectFit: 'cover', display: 'block' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)' }} />
                <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: '#fff', fontWeight: 600 }}>✓ Photo added — {photo?.name}</span>
                  <button onClick={() => { setPhoto(null); setPreview(null); }} className="btn btn-sm"
                    style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
                    Change
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  border: `2px dashed ${dragOver ? 'var(--signal)' : 'var(--border)'}`,
                  borderRadius: 12, padding: '36px 20px', textAlign: 'center', cursor: 'pointer',
                  background: dragOver ? 'var(--signal-dim)' : 'var(--ink2)', transition: 'all 0.2s',
                }}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              >
                <div style={{ fontSize: 40, marginBottom: 12 }}>📸</div>
                <div style={{ fontWeight: 600, color: 'var(--bright)', marginBottom: 4 }}>Drop a photo or click to upload</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>JPG, PNG, WEBP — max 5MB</div>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }} />
          </div>

          {/* GPS */}
          <div style={{ marginBottom: 28 }}>
            <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>GPS Location *</label>
            {coords ? (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                background: 'rgba(62,207,142,0.08)', border: '1px solid rgba(62,207,142,0.25)',
                borderRadius: 10,
              }}>
                <span style={{ fontSize: 20 }}>📍</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#3ecf8e' }}>Location captured</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
                    {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                  </div>
                </div>
                <button onClick={getGPS} className="btn btn-sm btn-secondary" style={{ marginLeft: 'auto' }}>Recapture</button>
              </div>
            ) : (
              <button type="button" onClick={getGPS} disabled={gpsLoading} className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
                {gpsLoading
                  ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Getting your location…</>
                  : '📍 Capture My Location'
                }
              </button>
            )}
            <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
              Browser will ask for permission. Required for map placement.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)} style={{ flex: 1, justifyContent: 'center', padding: 12 }}>← Back</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting || !photo || !coords}
              style={{ flex: 2, justifyContent: 'center', padding: 12 }}>
              {submitting ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Submitting…</> : '🚀 Submit Report'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
