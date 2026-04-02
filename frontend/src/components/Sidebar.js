import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const allNavItems = [
  { key: 'dashboard', icon: '🏠', label: 'Dashboard', roles: ['admin', 'author', 'reviewer'] },
  { key: 'submit', icon: '📄', label: 'Submit Paper', roles: ['author'] },
  { key: 'papers', icon: '📚', label: 'My Papers', roles: ['author', 'admin'] },
  { key: 'review', icon: '🔍', label: 'Review Panel', roles: ['reviewer', 'admin'] },
  { key: 'schedule', icon: '📅', label: 'Schedule', roles: ['admin', 'author', 'reviewer'] },
  { key: 'payment', icon: '💳', label: 'Payments', roles: ['author', 'admin'] },
  { key: 'chatbot', icon: '💬', label: 'AI Chatbot', roles: ['admin', 'author', 'reviewer'] },
  { key: 'analytics', icon: '📊', label: 'Analytics', roles: ['admin', 'author', 'reviewer'] },
  { key: 'admin', icon: '⚙️', label: 'Admin Panel', roles: ['admin'] },
];

export default function Sidebar({ activeSection, onNavigate, isOpen }) {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();

  const navItems = allNavItems.filter((item) => item.roles.includes(user?.role || 'author'));

  const handleLogout = async () => {
    try {
      await authAPI.logout(localStorage.getItem('refresh_token'));
    } catch {}
    dispatch(logout());
    toast.info('Logged out successfully.');
  };

  return (
    <div style={{ ...s.sidebar, width: isOpen ? 260 : 70 }}>
      <div style={s.brand}>
        <span style={s.brandIcon}>🎓</span>
        {isOpen && <span style={s.brandText}>Conf. Organizer</span>}
      </div>

      {isOpen && user && (
        <div style={s.userCard}>
          <div style={s.avatar}>{user.first_name?.[0]}{user.last_name?.[0]}</div>
          <div>
            <div style={s.userName}>{user.first_name} {user.last_name}</div>
            <div style={s.userRole}>{user.role?.toUpperCase()}</div>
          </div>
        </div>
      )}

      <nav style={s.nav}>
        {navItems.map((item) => (
          <button
            key={item.key}
            style={{
              ...s.navItem,
              ...(activeSection === item.key ? s.navItemActive : {}),
            }}
            onClick={() => onNavigate(item.key)}
            title={item.label}
          >
            <span style={s.navIcon}>{item.icon}</span>
            {isOpen && <span style={s.navLabel}>{item.label}</span>}
          </button>
        ))}
      </nav>

      <button style={s.logoutBtn} onClick={handleLogout} title="Logout">
        <span>🚪</span>
        {isOpen && <span style={{ marginLeft: 10 }}>Logout</span>}
      </button>
    </div>
  );
}

const s = {
  sidebar: {
    position: 'fixed', top: 0, left: 0, height: '100vh',
    background: 'linear-gradient(180deg, #0D47A1 0%, #1565C0 50%, #1976D2 100%)',
    display: 'flex', flexDirection: 'column',
    transition: 'width 0.3s', overflow: 'hidden',
    zIndex: 100, boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
  },
  brand: {
    display: 'flex', alignItems: 'center', padding: '20px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.15)',
  },
  brandIcon: { fontSize: 28, flexShrink: 0 },
  brandText: { fontSize: 14, fontWeight: 'bold', color: '#fff', marginLeft: 10, whiteSpace: 'nowrap' },
  userCard: {
    display: 'flex', alignItems: 'center', padding: '16px',
    background: 'rgba(255,255,255,0.1)', margin: '12px',
    borderRadius: 10, gap: 10,
  },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'rgba(255,255,255,0.2)', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    fontSize: 14, fontWeight: 'bold', color: '#fff', flexShrink: 0,
  },
  userName: { fontSize: 13, fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap' },
  userRole: { fontSize: 10, color: 'rgba(255,255,255,0.6)', letterSpacing: '1px' },
  nav: { flex: 1, padding: '8px 0', overflowY: 'auto' },
  navItem: {
    width: '100%', display: 'flex', alignItems: 'center',
    padding: '12px 16px', border: 'none', background: 'none',
    color: 'rgba(255,255,255,0.7)', cursor: 'pointer',
    transition: 'all 0.2s', textAlign: 'left', borderRadius: 0,
    whiteSpace: 'nowrap',
  },
  navItemActive: {
    background: 'rgba(255,255,255,0.15)',
    color: '#fff', borderLeft: '3px solid #FFC107',
  },
  navIcon: { fontSize: 18, flexShrink: 0, width: 24, textAlign: 'center' },
  navLabel: { marginLeft: 12, fontSize: 14, fontWeight: '500' },
  logoutBtn: {
    display: 'flex', alignItems: 'center', padding: '16px',
    border: 'none', background: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.8)', cursor: 'pointer',
    fontSize: 14, margin: 12, borderRadius: 8, whiteSpace: 'nowrap',
  },
};