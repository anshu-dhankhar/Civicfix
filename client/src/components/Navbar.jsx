// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { useState } from 'react';

// const BADGE_EMOJI = {
//   newcomer: '🌱',
//   active_citizen: '⭐',
//   ward_champion: '🏆',
//   civic_hero: '🦸',
// };

// export default function Navbar() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [menuOpen, setMenuOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate('/');
//   };

//   const isActive = (path) => location.pathname === path;

//   return (
//     <nav style={styles.nav}>
//       <div style={styles.inner}>
//         <Link to="/" style={styles.logo}>
//           <span style={styles.logoIcon}>🚦</span>
//           <span style={styles.logoText}>CivicFix</span>
//         </Link>

//         <div style={styles.links}>
//           <Link to="/map" style={{ ...styles.link, ...(isActive('/map') ? styles.linkActive : {}) }}>
//             Map
//           </Link>
//           <Link
//             to="/leaderboard"
//             style={{ ...styles.link, ...(isActive('/leaderboard') ? styles.linkActive : {}) }}
//           >
//             Leaderboard
//           </Link>
//           {user && (
//             <Link
//               to="/report"
//               style={{ ...styles.link, ...(isActive('/report') ? styles.linkActive : {}) }}
//             >
//               Report Issue
//             </Link>
//           )}
//           {user?.role === 'authority' && (
//             <Link
//               to="/authority"
//               style={{ ...styles.link, ...(isActive('/authority') ? styles.linkActive : {}) }}
//             >
//               Authority Panel
//             </Link>
//           )}
//         </div>

//         <div style={styles.actions}>
//           {user ? (
//             <>
//               <Link to="/dashboard" style={styles.userChip}>
//                 <span>{BADGE_EMOJI[user.badge] || '🌱'}</span>
//                 <span style={styles.userName}>{user.name.split(' ')[0]}</span>
//               </Link>
//               <button onClick={handleLogout} className="btn btn-ghost" style={{ fontSize: 13 }}>
//                 Logout
//               </button>
//             </>
//           ) : (
//             <>
//               <Link to="/login" className="btn btn-ghost">
//                 Login
//               </Link>
//               <Link to="/register" className="btn btn-primary">
//                 Sign Up
//               </Link>
//             </>
//           )}
//         </div>
//       </div>
//     </nav>
//   );
// }

// const styles = {
//   nav: {
//     position: 'sticky',
//     top: 0,
//     zIndex: 1000,
//     background: 'rgba(13,17,23,0.95)',
//     backdropFilter: 'blur(12px)',
//     borderBottom: '1px solid #30363d',
//   },
//   inner: {
//     maxWidth: 1200,
//     margin: '0 auto',
//     padding: '0 20px',
//     height: 60,
//     display: 'flex',
//     alignItems: 'center',
//     gap: 24,
//   },
//   logo: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: 8,
//     fontFamily: "'Space Grotesk', sans-serif",
//     fontWeight: 700,
//     fontSize: 20,
//     color: '#f97316',
//     marginRight: 12,
//     flexShrink: 0,
//   },
//   logoIcon: { fontSize: 22 },
//   logoText: {},
//   links: { display: 'flex', gap: 4, flex: 1 },
//   link: {
//     padding: '6px 12px',
//     borderRadius: 8,
//     fontSize: 14,
//     fontWeight: 500,
//     color: '#8b949e',
//     transition: 'color 0.15s',
//   },
//   linkActive: { color: '#e6edf3', background: '#21262d' },
//   actions: { display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' },
//   userChip: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: 6,
//     background: '#21262d',
//     border: '1px solid #30363d',
//     borderRadius: 20,
//     padding: '4px 12px',
//     fontSize: 13,
//     fontWeight: 600,
//     cursor: 'pointer',
//   },
//   userName: { color: '#e6edf3' },
// };







import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { getNotifications } from '../api';

const BADGE = { newcomer:'🌱', active_citizen:'⭐', ward_champion:'🏆', civic_hero:'🦸' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (user) {
      getNotifications().then(r => {
        setUnread(r.data.filter(n => !n.read).length);
      }).catch(() => {});
    }
  }, [user, pathname]);

  const isActive = p => pathname === p;

  const navLinks = [
    { to: '/map', label: 'Live Map', icon: '🗺️' },
    { to: '/leaderboard', label: 'Leaderboard', icon: '📊' },
    ...(user ? [{ to: '/report', label: 'Report Issue', icon: '📸', highlight: true }] : []),
    ...(user?.role === 'authority' ? [{ to: '/authority', label: 'Authority Panel', icon: '🏛️' }] : []),
  ];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: scrolled ? 'rgba(10,14,20,0.95)' : 'rgba(10,14,20,0.8)',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      borderBottom: `1px solid ${scrolled ? '#232d3f' : 'transparent'}`,
      transition: 'all 0.25s',
    }}>
      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '0 24px', height: 62, display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 9, marginRight: 16, flexShrink: 0 }}>
          <div style={{
            width: 32, height: 32, background: 'var(--signal)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
            boxShadow: '0 0 12px var(--signal-glow)',
          }}>🚦</div>
          <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--bright)', letterSpacing: '-0.03em' }}>
            Civic<span style={{ color: 'var(--signal)' }}>Fix</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <div style={{ display: 'flex', gap: 2, flex: 1 }} className="desktop-nav">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} style={{
              padding: '6px 13px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              color: isActive(link.to) ? 'var(--bright)' : 'var(--muted)',
              background: link.highlight
                ? isActive(link.to) ? 'var(--signal)' : 'var(--signal-dim)'
                : isActive(link.to) ? 'var(--ink3)' : 'transparent',
              border: link.highlight ? '1px solid var(--signal-glow)' : '1px solid transparent',
              transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <span>{link.icon}</span> {link.label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          {user ? (
            <>
              <Link to="/dashboard" style={{ position: 'relative' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  background: 'var(--ink3)', border: '1px solid var(--border)',
                  borderRadius: 24, padding: '5px 12px 5px 8px', cursor: 'pointer',
                  transition: 'border-color 0.15s',
                }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: 'var(--signal-dim)', border: '1px solid var(--signal-glow)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
                  }}>{BADGE[user.badge] || '🌱'}</div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--bright)' }}>
                    {user.name.split(' ')[0]}
                  </span>
                  {unread > 0 && (
                    <span style={{
                      background: 'var(--signal)', color: '#fff', borderRadius: 10,
                      fontSize: 10, fontWeight: 800, padding: '1px 5px', minWidth: 16, textAlign: 'center',
                    }}>{unread}</span>
                  )}
                </div>
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} className="btn btn-ghost btn-sm"
                style={{ fontSize: 12 }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up Free</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
