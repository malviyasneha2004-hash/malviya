import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveSection } from '../store';
import { logout } from '../store';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const allNavItems = [
  { key: 'dashboard', icon: '🏠', label: 'Home', roles: ['admin', 'author', 'reviewer'] },
  { key: 'submit', icon: '📄', label: 'Submit', roles: ['author'] },
  { key: 'papers', icon: '📚', label: 'Papers', roles: ['author', 'admin'] },
  { key: 'review', icon: '🔍', label: 'Review', roles: ['reviewer', 'admin'] },
  { key: 'schedule', icon: '📅', label: 'Schedule', roles: ['admin', 'author', 'reviewer'] },
  { key: 'payment', icon: '💳', label: 'Payment', roles: ['author', 'admin'] },
  { key: 'chatbot', icon: '💬', label: 'Chatbot', roles: ['admin', 'author', 'reviewer'] },
  { key: 'analytics', icon: '📊', label: 'Analytics', roles: ['admin', 'author', 'reviewer'] },
  { key: 'admin', icon: '⚙️', label: 'Admin', roles: ['admin'] },
];

export default function Header({ onToggleSidebar }) {
  const { user } = useSelector((s) => s.auth);
  const { activeSection } = useSelector((s) => s.ui);
  const dispatch = useDispatch();

  const navItems = allNavItems.filter((item) =>
    item.roles.includes(user?.role || 'author')
  );

  const handleLogout = async () => {
    try {
      await authAPI.logout(localStorage.getItem('refresh_token'));
    } catch {}
    dispatch(logout());
    toast.info('Logged out successfully.');
  };

  const roleColor = {
    admin: '#FF8A65',
    author: '#4FC3F7',
    reviewer: '#81C784',
  };

  return (
    <header style={s.header}>
      {/* Top rainbow line */}
      <div style={s.topBar} />

      <div style={s.inner}>
        {/* LEFT — Conference Name */}
        <div style={s.brandArea}>
          <button style={s.menuBtn} onClick={onToggleSidebar}>☰</button>
          <div style={s.brandBox}>
            <div style={s.brandIconBox}>
              <span style={{ fontSize: 20 }}>🎓</span>
            </div>
            <div>
              <div style={s.brandName}>
                International Conference
              </div>
              <div style={s.brandSub}>
                on Computer Science 2025
              </div>
            </div>
          </div>
        </div>

        {/* CENTER — Navigation */}
        <nav style={s.navBar}>
          {navItems.map((item) => (
            <button
              key={item.key}
              style={{
                ...s.navItem,
                ...(activeSection === item.key ? s.navItemActive : {}),
              }}
              onClick={() => dispatch(setActiveSection(item.key))}
            >
              <span style={s.navIcon}>{item.icon}</span>
              <span style={s.navLabel}>{item.label}</span>
              {activeSection === item.key && (
                <div style={s.activeDot} />
              )}
            </button>
          ))}
        </nav>

        {/* RIGHT — User + Logout */}
        <div style={s.rightArea}>
          <div style={s.liveBox}>
            <div style={s.liveDot} />
            <span style={s.liveText}>LIVE</span>
          </div>

          <div style={s.userBox}>
            <div style={s.avatar}>
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div>
              <div style={s.userName}>
                {user?.first_name} {user?.last_name}
              </div>
              <div style={{
                ...s.userRole,
                color: roleColor[user?.role] || '#4FC3F7',
              }}>
                {user?.role?.toUpperCase()}
              </div>
            </div>
          </div>

          <button style={s.logoutBtn} onClick={handleLogout}>
            🚪
          </button>
        </div>
      </div>
    </header>
  );
}

const s = {
  header: {
    background: '#0D1117',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
  },
  topBar: {
    height: 3,
    background: 'linear-gradient(90deg, #4FC3F7 0%, #81C784 35%, #CE93D8 65%, #FFB74D 100%)',
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 16px',
    height: 58,
    gap: 12,
  },

  // Brand
  brandArea: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  menuBtn: {
    background: 'rgba(79,195,247,0.08)',
    border: '1px solid rgba(79,195,247,0.2)',
    color: '#4FC3F7',
    fontSize: 16,
    cursor: 'pointer',
    width: 32,
    height: 32,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  brandBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(79,195,247,0.06)',
    border: '1px solid rgba(79,195,247,0.15)',
    borderRadius: 10,
    padding: '6px 12px',
  },
  brandIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(79,195,247,0.3)',
  },
  brandName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    whiteSpace: 'nowrap',
    lineHeight: 1.2,
  },
  brandSub: {
    fontSize: 10,
    color: '#4FC3F7',
    whiteSpace: 'nowrap',
    letterSpacing: '0.3px',
  },

  // Navigation
  navBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    flex: 1,
    justifyContent: 'center',
    overflowX: 'auto',
    padding: '0 8px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    padding: '7px 10px',
    border: 'none',
    background: 'none',
    color: 'rgba(255,255,255,0.45)',
    cursor: 'pointer',
    borderRadius: 8,
    fontSize: 12,
    fontWeight: '500',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
    position: 'relative',
    flexShrink: 0,
  },
  navItemActive: {
    background: 'rgba(79,195,247,0.12)',
    color: '#4FC3F7',
    border: '1px solid rgba(79,195,247,0.2)',
  },
  navIcon: { fontSize: 14 },
  navLabel: { fontSize: 12 },
  activeDot: {
    position: 'absolute',
    bottom: -1,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 4,
    height: 4,
    borderRadius: '50%',
    background: '#4FC3F7',
    boxShadow: '0 0 6px #4FC3F7',
  },

  // Right
  rightArea: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  liveBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    background: 'rgba(129,199,132,0.08)',
    border: '1px solid rgba(129,199,132,0.2)',
    padding: '4px 10px',
    borderRadius: 20,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: '#81C784',
    boxShadow: '0 0 6px #81C784',
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#81C784',
    letterSpacing: '1px',
  },
  userBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    boxShadow: '0 2px 8px rgba(79,195,247,0.3)',
    flexShrink: 0,
  },
  userName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    whiteSpace: 'nowrap',
  },
  userRole: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: '1px',
  },
  logoutBtn: {
    background: 'rgba(255,82,82,0.08)',
    border: '1px solid rgba(255,82,82,0.2)',
    color: '#EF5350',
    fontSize: 16,
    cursor: 'pointer',
    width: 32,
    height: 32,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
};