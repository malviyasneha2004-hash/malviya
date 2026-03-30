import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { analyticsAPI } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#4FC3F7', '#81C784', '#FFB74D', '#CE93D8', '#F48FB1', '#80DEEA'];

export default function DashboardHome({ onNavigate }) {
  const { user } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.stats()
      .then((r) => { setStats(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={s.loading}>
      <div style={s.loadingDot} />
      <span>Loading dashboard...</span>
    </div>
  );

  const adminCards = [
    { label: 'Total Papers', value: stats?.total_papers || 0, icon: '📄', color: '#4FC3F7', bg: '#4FC3F7', nav: 'papers' },
    { label: 'Under Review', value: stats?.under_review || 0, icon: '🔍', color: '#FFB74D', bg: '#FFB74D', nav: 'review' },
    { label: 'Accepted', value: stats?.accepted || 0, icon: '✅', color: '#81C784', bg: '#81C784', nav: 'papers' },
    { label: 'Rejected', value: stats?.rejected || 0, icon: '❌', color: '#F48FB1', bg: '#F48FB1', nav: 'papers' },
    { label: 'Total Users', value: stats?.total_users || 0, icon: '👥', color: '#CE93D8', bg: '#CE93D8', nav: 'admin' },
    { label: 'Scheduled', value: stats?.scheduled_papers || 0, icon: '📅', color: '#80DEEA', bg: '#80DEEA', nav: 'schedule' },
  ];

  const authorCards = [
    { label: 'My Papers', value: stats?.my_papers || 0, icon: '📄', color: '#4FC3F7', nav: 'papers' },
    { label: 'Under Review', value: stats?.under_review || 0, icon: '🔍', color: '#FFB74D', nav: 'papers' },
    { label: 'Accepted', value: stats?.accepted || 0, icon: '✅', color: '#81C784', nav: 'papers' },
    { label: 'Rejected', value: stats?.rejected || 0, icon: '❌', color: '#F48FB1', nav: 'papers' },
  ];

  const reviewerCards = [
    { label: 'Total Assigned', value: stats?.total_assigned || 0, icon: '📋', color: '#4FC3F7', nav: 'review' },
    { label: 'Completed', value: stats?.completed || 0, icon: '✅', color: '#81C784', nav: 'review' },
    { label: 'Pending', value: stats?.pending || 0, icon: '⏳', color: '#FFB74D', nav: 'review' },
    { label: 'Avg Score', value: (stats?.avg_score_given || 0).toFixed(1), icon: '⭐', color: '#CE93D8', nav: 'review' },
  ];

  const cards = user?.role === 'admin' ? adminCards
    : user?.role === 'reviewer' ? reviewerCards : authorCards;

  const byTrack = (stats?.papers_by_track || []).map((t) => ({
    name: t.track?.replace('_', ' ') || 'Other',
    Papers: t.count,
  }));

  const byStatus = (stats?.papers_by_status || []).map((t) => ({
    name: t.status?.replace('_', ' '),
    value: t.count,
  }));

  return (
    <div>
      {/* Welcome Banner */}
      <div style={s.welcomeBanner}>
        <div style={s.bannerBg1} />
        <div style={s.bannerBg2} />
        <div style={s.bannerBg3} />
        <div style={s.bannerContent}>
          <div>
            <h2 style={s.welcomeTitle}>
              Welcome back, {user?.first_name}! 👋
            </h2>
            <p style={s.welcomeSub}>
              Here's your conference overview for today.
            </p>
            <div style={s.bannerTags}>
              <span style={s.tag}>🤖 AI Powered</span>
              <span style={s.tag}>📊 Real-time</span>
              <span style={s.tag}>⚡ Live</span>
            </div>
          </div>
          {user?.role === 'author' && (
            <button style={s.quickBtn} onClick={() => onNavigate('submit')}>
              + Submit New Paper
            </button>
          )}
          {user?.role === 'admin' && (
            <button style={s.quickBtn} onClick={() => onNavigate('admin')}>
              ⚙️ Admin Panel
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div style={s.cardsGrid}>
        {cards.map((card) => (
          <div
            key={card.label}
            style={s.card}
            onClick={() => onNavigate(card.nav)}
          >
            {/* Top glow line */}
            <div style={{ ...s.cardTopLine, background: card.color }} />

            <div style={s.cardInner}>
              {/* Icon */}
              <div style={{
                ...s.cardIconBox,
                background: card.color + '18',
                border: `1px solid ${card.color}33`,
              }}>
                <span style={s.cardIconText}>{card.icon}</span>
              </div>

              {/* Value */}
              <div style={{ ...s.cardValue, color: card.color }}>
                {card.value}
              </div>
              <div style={s.cardLabel}>{card.label}</div>

              {/* Bottom trend line */}
              <div style={s.cardTrend}>
                <div style={{
                  ...s.trendLine,
                  background: `linear-gradient(90deg, transparent, ${card.color}66, transparent)`
                }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {user?.role === 'admin' && (
        <div style={s.chartsGrid}>
          {byTrack.length > 0 && (
            <div style={s.chartCard}>
              <div style={s.chartHeader}>
                <span style={s.chartDot} />
                <h3 style={s.chartTitle}>Papers by Research Track</h3>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={byTrack}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.4)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} />
                  <Tooltip
                    contentStyle={{
                      background: '#1A1F2E',
                      border: '1px solid rgba(79,195,247,0.2)',
                      borderRadius: 8,
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="Papers" fill="#4FC3F7" radius={[4, 4, 0, 0]}
                    background={{ fill: 'rgba(255,255,255,0.02)', radius: 4 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          {byStatus.length > 0 && (
            <div style={s.chartCard}>
              <div style={s.chartHeader}>
                <span style={s.chartDot} />
                <h3 style={s.chartTitle}>Status Distribution</h3>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={byStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelStyle={{ fill: 'rgba(255,255,255,0.7)', fontSize: 10 }}
                  >
                    {byStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#1A1F2E',
                      border: '1px solid rgba(79,195,247,0.2)',
                      borderRadius: 8,
                      color: '#fff'
                    }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div style={s.quickActions}>
        <div style={s.chartHeader}>
          <span style={s.chartDot} />
          <h3 style={s.chartTitle}>Quick Actions</h3>
        </div>
        <div style={s.actionsGrid}>
          {[
            { icon: '💬', label: 'AI Chatbot', nav: 'chatbot', color: '#CE93D8' },
            { icon: '📅', label: 'Schedule', nav: 'schedule', color: '#80DEEA' },
            { icon: '📊', label: 'Analytics', nav: 'analytics', color: '#4FC3F7' },
            ...(user?.role === 'author' ? [
              { icon: '💳', label: 'Payments', nav: 'payment', color: '#FFB74D' }
            ] : []),
            ...(user?.role === 'admin' ? [
              { icon: '⚙️', label: 'Admin Panel', nav: 'admin', color: '#F48FB1' }
            ] : []),
          ].map((a) => (
            <button
              key={a.label}
              style={{
                ...s.actionBtn,
                border: `1px solid ${a.color}33`,
                background: a.color + '0D',
              }}
              onClick={() => onNavigate(a.nav)}
            >
              <span style={{ fontSize: 24 }}>{a.icon}</span>
              <span style={{ ...s.actionLabel, color: a.color }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const s = {
  loading: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 12, padding: 60, color: 'rgba(255,255,255,0.4)', fontSize: 16,
  },
  loadingDot: {
    width: 10, height: 10, borderRadius: '50%',
    background: '#4FC3F7', boxShadow: '0 0 8px #4FC3F7',
  },

  // Welcome Banner
  welcomeBanner: {
    position: 'relative',
    background: 'linear-gradient(135deg, #0D2137 0%, #0A1628 50%, #0D1B2A 100%)',
    borderRadius: 16,
    padding: '28px 32px',
    marginBottom: 24,
    border: '1px solid rgba(79,195,247,0.15)',
    overflow: 'hidden',
    boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
  },
  bannerBg1: {
    position: 'absolute', top: -40, right: -40,
    width: 180, height: 180, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(79,195,247,0.12) 0%, transparent 70%)',
  },
  bannerBg2: {
    position: 'absolute', bottom: -30, right: 200,
    width: 120, height: 120, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(129,199,132,0.08) 0%, transparent 70%)',
  },
  bannerBg3: {
    position: 'absolute', top: 10, left: '40%',
    width: 80, height: 80, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(206,147,216,0.06) 0%, transparent 70%)',
  },
  bannerContent: {
    position: 'relative', zIndex: 1,
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', flexWrap: 'wrap', gap: 16,
  },
  welcomeTitle: {
    fontSize: 26, fontWeight: '800',
    color: '#FFFFFF', margin: '0 0 6px',
    textShadow: '0 0 20px rgba(79,195,247,0.2)',
  },
  welcomeSub: {
    fontSize: 14, color: 'rgba(255,255,255,0.55)',
    margin: '0 0 12px',
  },
  bannerTags: { display: 'flex', gap: 8 },
  tag: {
    background: 'rgba(79,195,247,0.1)',
    border: '1px solid rgba(79,195,247,0.2)',
    color: '#4FC3F7', fontSize: 11, fontWeight: '600',
    padding: '4px 12px', borderRadius: 20,
    letterSpacing: '0.5px',
  },
  quickBtn: {
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    color: '#fff', border: 'none',
    padding: '12px 24px', borderRadius: 10,
    fontSize: 14, fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(79,195,247,0.3)',
    letterSpacing: '0.3px',
  },

  // Stats Cards
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    gap: 16, marginBottom: 24,
  },
  card: {
    background: '#13181F',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16,
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform 0.2s, border-color 0.2s',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  },
  cardTopLine: { height: 3, width: '100%' },
  cardInner: { padding: '20px 16px', textAlign: 'center' },
  cardIconBox: {
    width: 56, height: 56, borderRadius: 14,
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', margin: '0 auto 14px',
  },
  cardIconText: { fontSize: 26 },
  cardValue: {
    fontSize: 36, fontWeight: '800',
    lineHeight: 1, marginBottom: 6,
    textShadow: '0 0 20px currentColor',
  },
  cardLabel: {
    fontSize: 12, color: 'rgba(255,255,255,0.5)',
    fontWeight: '500', letterSpacing: '0.5px',
  },
  cardTrend: { marginTop: 14 },
  trendLine: { height: 1, width: '100%', borderRadius: 1 },

  // Charts
  chartsGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr',
    gap: 16, marginBottom: 24,
  },
  chartCard: {
    background: '#13181F',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16, padding: '20px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  },
  chartHeader: {
    display: 'flex', alignItems: 'center',
    gap: 8, marginBottom: 16,
  },
  chartDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: '#4FC3F7',
    boxShadow: '0 0 8px #4FC3F7',
    display: 'inline-block',
  },
  chartTitle: {
    fontSize: 14, fontWeight: '700',
    color: '#FFFFFF', margin: 0, letterSpacing: '0.3px',
  },

  // Quick Actions
  quickActions: {
    background: '#13181F',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16, padding: '20px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  },
  actionsGrid: {
    display: 'flex', gap: 12, flexWrap: 'wrap',
  },
  actionBtn: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 8,
    padding: '16px 24px', borderRadius: 12,
    cursor: 'pointer', minWidth: 100,
    transition: 'transform 0.2s',
  },
  actionLabel: {
    fontSize: 12, fontWeight: '700',
    letterSpacing: '0.3px',
  },
};