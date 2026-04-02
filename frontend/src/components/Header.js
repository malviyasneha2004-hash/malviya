import React from 'react';
import { useSelector } from 'react-redux';

export default function Header({ onToggleSidebar }) {
  const { user } = useSelector((s) => s.auth);
  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric',
    month: 'long', day: 'numeric'
  });

  const roleColor = {
    admin: '#FF8A65',
    author: '#4FC3F7',
    reviewer: '#81C784',
  };

  return (
    <header style={s.header}>
      {/* Top decorative bar */}
      <div style={s.topBar} />

      <div style={s.inner}>
        <div style={s.left}>
          <button style={s.menuBtn} onClick={onToggleSidebar}>☰</button>
          <div style={s.separator} />

          {/* Title with decorative elements */}
          <div style={s.titleArea}>
            {/* Left bracket design */}
            <div style={s.bracket}>
              <div style={s.bracketTop} />
              <div style={s.bracketBottom} />
            </div>
            <div>
              <div style={s.pageTitle}>AI Conference Organizer</div>
              <div style={s.date}>{now}</div>
            </div>
          </div>
        </div>

        <div style={s.right}>
          {/* Live indicator */}
          <div style={s.liveBox}>
            <div style={s.liveDot} />
            <span style={s.liveText}>LIVE</span>
          </div>

          {/* Divider */}
          <div style={s.vDivider} />

          {/* User */}
          <div style={s.userInfo}>
            <div style={{ textAlign: 'right' }}>
              <div style={s.name}>
                {user?.first_name} {user?.last_name}
              </div>
              <div style={{
                ...s.role,
                color: roleColor[user?.role] || '#4FC3F7',
              }}>
                {user?.role?.toUpperCase()}
              </div>
            </div>
            <div style={{
              ...s.avatar,
              boxShadow: `0 0 12px ${roleColor[user?.role] || '#4FC3F7'}66`,
            }}>
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

const s = {
  header: {
    background: '#0D1117',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    position: 'sticky', top: 0, zIndex: 50,
    boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
  },
  topBar: {
    height: 2,
    background: 'linear-gradient(90deg, #4FC3F7 0%, #81C784 40%, #CE93D8 70%, #FFB74D 100%)',
  },
  inner: {
    height: 60,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
  },
  left: { display: 'flex', alignItems: 'center', gap: 16 },
  menuBtn: {
    background: 'rgba(79,195,247,0.08)',
    border: '1px solid rgba(79,195,247,0.2)',
    color: '#4FC3F7', fontSize: 16, cursor: 'pointer',
    width: 36, height: 36, borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.2s',
  },
  separator: {
    width: 1, height: 30,
    background: 'rgba(255,255,255,0.08)',
  },
  titleArea: {
    display: 'flex', alignItems: 'center', gap: 10,
  },
  bracket: {
    display: 'flex', flexDirection: 'column',
    gap: 2, padding: '2px 0',
  },
  bracketTop: {
    width: 8, height: 8,
    borderTop: '2px solid #4FC3F7',
    borderLeft: '2px solid #4FC3F7',
    borderRadius: '2px 0 0 0',
  },
  bracketBottom: {
    width: 8, height: 8,
    borderBottom: '2px solid #4FC3F7',
    borderLeft: '2px solid #4FC3F7',
    borderRadius: '0 0 0 2px',
  },
  pageTitle: {
    fontSize: 15, fontWeight: '700',
    color: '#FFFFFF', letterSpacing: '0.5px',
  },
  date: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
    marginTop: 2, letterSpacing: '0.3px',
  },
  right: { display: 'flex', alignItems: 'center', gap: 14 },
  liveBox: {
    display: 'flex', alignItems: 'center', gap: 6,
    background: 'rgba(129,199,132,0.08)',
    border: '1px solid rgba(129,199,132,0.2)',
    padding: '5px 12px', borderRadius: 20,
  },
  liveDot: {
    width: 7, height: 7, borderRadius: '50%',
    background: '#81C784', boxShadow: '0 0 8px #81C784',
  },
  liveText: {
    fontSize: 10, fontWeight: '800',
    color: '#81C784', letterSpacing: '1.5px',
  },
  vDivider: {
    width: 1, height: 28,
    background: 'rgba(255,255,255,0.08)',
  },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10 },
  name: {
    fontSize: 13, fontWeight: '600',
    color: '#FFFFFF', letterSpacing: '0.3px',
  },
  role: {
    fontSize: 10, fontWeight: '700',
    letterSpacing: '1px', textAlign: 'right',
  },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: '700', color: '#fff',
  },
};