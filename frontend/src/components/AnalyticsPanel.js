import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';

const COLORS = ['#1565C0', '#43A047', '#EF5350', '#FF8F00', '#7B1FA2', '#00838F', '#E91E63', '#FF5722'];

export default function AnalyticsPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.stats().then((r) => { setStats(r.data); setLoading(false); });
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#90A4AE' }}>Loading analytics...</div>;

  const byTrack = (stats?.papers_by_track || []).map((t) => ({
    name: t.track?.replace('_', ' ') || 'Other',
    Papers: t.count,
  }));
  const byStatus = (stats?.papers_by_status || []).map((t) => ({
    name: t.status?.replace('_', ' '),
    value: t.count,
  }));
  const monthly = (stats?.monthly_submissions || []).map((m) => ({
    month: m.month,
    Submissions: m.count,
  }));

  const KPI = ({ label, value, icon, color, sub }) => (
    <div style={{ background: '#fff', borderRadius: 12, padding: '20px 16px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: color + '15', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, margin: '0 auto 12px' }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1A237E' }}>{value}</div>
      <div style={{ fontSize: 12, color: '#90A4AE', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color, marginTop: 2, fontWeight: 'bold' }}>{sub}</div>}
    </div>
  );

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 'bold', color: '#1A237E', marginBottom: 24 }}>📊 Analytics Dashboard</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
        <KPI icon="📄" label="Total Papers" value={stats?.total_papers || 0} color="#1565C0" />
        <KPI icon="✅" label="Accepted" value={stats?.accepted || 0} color="#43A047" sub={stats?.total_papers ? `${Math.round(stats.accepted / stats.total_papers * 100)}% acceptance` : ''} />
        <KPI icon="❌" label="Rejected" value={stats?.rejected || 0} color="#EF5350" />
        <KPI icon="🔍" label="Under Review" value={stats?.under_review || 0} color="#FF8F00" />
        <KPI icon="👥" label="Total Users" value={stats?.total_users || 0} color="#7B1FA2" />
        <KPI icon="⭐" label="Avg Review Score" value={(stats?.avg_review_score || 0).toFixed(1)} color="#00838F" sub="/10" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {byTrack.length > 0 && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 'bold', color: '#1A237E', marginBottom: 16 }}>📊 Papers by Research Track</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={byTrack}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3F2FD" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Papers" fill="#1565C0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {byStatus.length > 0 && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 'bold', color: '#1A237E', marginBottom: 16 }}>🥧 Status Distribution</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {monthly.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 'bold', color: '#1A237E', marginBottom: 16 }}>📈 Monthly Submissions Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E3F2FD" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="Submissions" stroke="#1565C0" strokeWidth={2} dot={{ fill: '#1565C0', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}