import React from 'react';

export default function Sidebar({ isOpen }) {
  if (!isOpen) return null;

  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div style={s.sidebar}>
      <div style={s.topGlow} />

      {/* Conference Branding */}
      <div style={s.brandSection}>
        <div style={s.logoCircle}>🎓</div>
        <h2 style={s.confName}>
          International Conference
        </h2>
        <p style={s.confSubName}>
          on Computer Science
        </p>
        <div style={s.yearBadge}>2025</div>
      </div>

      <div style={s.divider} />

      {/* Date */}
      <div style={s.dateBox}>
        <div style={s.dateIcon}>📅</div>
        <div style={s.dateText}>{now}</div>
      </div>

      <div style={s.divider} />

      {/* Stats */}
      <div style={s.statsSection}>
        <div style={s.statRow}>
          <span style={s.statIcon}>📄</span>
          <span style={s.statLabel}>Papers</span>
        </div>
        <div style={s.statRow}>
          <span style={s.statIcon}>👥</span>
          <span style={s.statLabel}>Researchers</span>
        </div>
        <div style={s.statRow}>
          <span style={s.statIcon}>🤖</span>
          <span style={s.statLabel}>AI Powered</span>
        </div>
        <div style={s.statRow}>
          <span style={s.statIcon}>🌍</span>
          <span style={s.statLabel}>International</span>
        </div>
      </div>

      <div style={s.divider} />

      {/* Bottom */}
      <div style={s.bottomSection}>
        <div style={s.poweredBy}>
          <div style={s.poweredText}>Powered by</div>
          <div style={s.poweredName}>🤖 Groq AI + LLaMA</div>
        </div>
        <div style={s.versionBadge}>v1.0.0</div>
      </div>
    </div>
  );
}

const s = {
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100vh',
    width: 220,
    background: '#0D1117',
    borderRight: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 99,
    boxShadow: '4px 0 20px rgba(0,0,0,0.3)',
    overflowY: 'auto',
  },
  topGlow: {
    height: 3,
    background: 'linear-gradient(90deg, #4FC3F7, #81C784, #CE93D8)',
    flexShrink: 0,
  },

  // Brand
  brandSection: {
    padding: '24px 16px',
    textAlign: 'center',
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 30,
    margin: '0 auto 16px',
    boxShadow: '0 4px 20px rgba(79,195,247,0.3)',
  },
  confName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    margin: '0 0 4px',
    lineHeight: 1.3,
  },
  confSubName: {
    fontSize: 12,
    color: '#4FC3F7',
    margin: '0 0 12px',
  },
  yearBadge: {
    display: 'inline-block',
    background: 'rgba(79,195,247,0.1)',
    border: '1px solid rgba(79,195,247,0.3)',
    color: '#4FC3F7',
    padding: '4px 16px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: '2px',
  },

  divider: {
    height: 1,
    background: 'rgba(255,255,255,0.06)',
    margin: '4px 16px',
    flexShrink: 0,
  },

  // Date
  dateBox: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    padding: '12px 16px',
  },
  dateIcon: { fontSize: 16, flexShrink: 0 },
  dateText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 1.5,
  },

  // Stats
  statsSection: {
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  statRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '8px 12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.05)',
  },
  statIcon: { fontSize: 16 },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
  },

  // Bottom
  bottomSection: {
    padding: '16px',
    marginTop: 'auto',
  },
  poweredBy: {
    background: 'rgba(79,195,247,0.05)',
    border: '1px solid rgba(79,195,247,0.1)',
    borderRadius: 8,
    padding: '10px 12px',
    marginBottom: 8,
  },
  poweredText: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: 4,
  },
  poweredName: {
    fontSize: 12,
    color: '#4FC3F7',
    fontWeight: '600',
  },
  versionBadge: {
    textAlign: 'center',
    fontSize: 10,
    color: 'rgba(255,255,255,0.2)',
    letterSpacing: '1px',
  },
};