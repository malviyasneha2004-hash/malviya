import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { reviewsAPI } from '../services/api';
import { toast } from 'react-toastify';

export default function ReviewPanel() {
  const { user } = useSelector((s) => s.auth);
  const [assignments, setAssignments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ originality: 7, methodology: 7, clarity: 7, contribution: 7, recommendation: 'accept', comments: '', confidential_comments: '' });
  const [loading, setLoading] = useState(false);
  const [allReviews, setAllReviews] = useState([]);

  useEffect(() => {
    if (user?.role === 'reviewer') {
      reviewsAPI.myAssignments().then((r) => setAssignments(r.data.results || r.data));
    } else if (user?.role === 'admin') {
      reviewsAPI.list().then((r) => setAllReviews(r.data.results || r.data));
    }
  }, [user]);

  const submitReview = async () => {
    if (!form.comments.trim()) { toast.error('Please add review comments.'); return; }
    setLoading(true);
    try {
      await reviewsAPI.create({
        assignment: selected.id,
        paper: selected.paper,
        ...form,
      });
      toast.success('Review submitted! AI will analyze all reviews and make a decision.');
      setSelected(null);
      reviewsAPI.myAssignments().then((r) => setAssignments(r.data.results || r.data));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit review.');
    }
    setLoading(false);
  };

  const ScoreSlider = ({ label, field }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 'bold', color: '#37474F' }}>{label}</label>
        <span style={{ fontSize: 18, fontWeight: 'bold', color: '#1565C0' }}>{form[field]}/10</span>
      </div>
      <input type="range" min="1" max="10" value={form[field]}
        onChange={(e) => setForm((p) => ({ ...p, [field]: Number(e.target.value) }))}
        style={{ width: '100%', accentColor: '#1565C0' }}
      />
    </div>
  );

  if (selected) {
    const avgScore = Math.round((form.originality + form.methodology + form.clarity + form.contribution) / 4 * 10) / 10;
    return (
      <div style={s.container}>
        <div style={s.backRow}>
          <button style={s.backBtn} onClick={() => setSelected(null)}>← Back</button>
          <h2 style={s.panelTitle}>Write Review</h2>
        </div>
        <div style={s.card}>
          <h3 style={{ color: '#1A237E', marginBottom: 4 }}>{selected.paper_detail?.title}</h3>
          <p style={{ color: '#546E7A', fontSize: 13 }}>By: {selected.paper_detail?.author_detail?.first_name} {selected.paper_detail?.author_detail?.last_name}</p>
          <p style={{ color: '#546E7A', fontSize: 13, marginBottom: 16 }}>Track: {selected.paper_detail?.track}</p>
          <div style={{ background: '#F5F7FA', borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <strong style={{ fontSize: 13, color: '#37474F' }}>Abstract:</strong>
            <p style={{ fontSize: 13, color: '#546E7A', marginTop: 8, lineHeight: 1.6 }}>{selected.paper_detail?.abstract}</p>
          </div>
          <div style={{ background: '#E8F5E9', borderRadius: 8, padding: '12px 20px', marginBottom: 20, textAlign: 'center' }}>
            <div style={{ fontSize: 14, color: '#2E7D32' }}>Current Average Score</div>
            <div style={{ fontSize: 32, fontWeight: 'bold', color: '#1B5E20' }}>{avgScore}/10</div>
          </div>
          <ScoreSlider label="🔬 Originality" field="originality" />
          <ScoreSlider label="⚙️ Methodology" field="methodology" />
          <ScoreSlider label="📖 Clarity & Writing" field="clarity" />
          <ScoreSlider label="💡 Scientific Contribution" field="contribution" />
          <div style={{ marginBottom: 16 }}>
            <label style={s.label}>Recommendation</label>
            <select style={s.input} value={form.recommendation} onChange={(e) => setForm((p) => ({ ...p, recommendation: e.target.value }))}>
              <option value="accept">Accept</option>
              <option value="minor_revision">Minor Revision</option>
              <option value="major_revision">Major Revision</option>
              <option value="reject">Reject</option>
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={s.label}>Review Comments (for authors) *</label>
            <textarea style={{ ...s.input, height: 120, resize: 'vertical' }}
              value={form.comments} onChange={(e) => setForm((p) => ({ ...p, comments: e.target.value }))}
              placeholder="Detailed feedback for the authors..."
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={s.label}>Confidential Comments (for PC chairs only)</label>
            <textarea style={{ ...s.input, height: 80, resize: 'vertical' }}
              value={form.confidential_comments} onChange={(e) => setForm((p) => ({ ...p, confidential_comments: e.target.value }))}
              placeholder="Confidential notes..."
            />
          </div>
          <button style={s.submitBtn} onClick={submitReview} disabled={loading}>
            {loading ? '⏳ Submitting...' : '✅ Submit Review'}
          </button>
        </div>
      </div>
    );
  }

  if (user?.role === 'admin') {
    return (
      <div style={s.container}>
        <h2 style={s.pageTitle}>📋 All Reviews (Admin View)</h2>
        <div style={s.reviewsGrid}>
          {allReviews.map((r) => (
            <div key={r.id} style={s.reviewCard}>
              <div style={s.reviewHeader}>
                <span style={{ fontWeight: 'bold', fontSize: 14, color: '#1A237E' }}>{r.paper_detail?.title?.substring(0, 60)}...</span>
                <span style={{ ...s.badge, background: '#E3F2FD', color: '#1565C0' }}>{r.overall_score}/10</span>
              </div>
              <p style={{ fontSize: 13, color: '#546E7A', margin: '8px 0' }}>
                Reviewer: {r.reviewer_detail?.first_name} {r.reviewer_detail?.last_name}
              </p>
              <p style={{ fontSize: 13, color: '#546E7A' }}>
                Recommendation: <strong style={{ color: r.recommendation === 'accept' ? '#43A047' : '#EF5350' }}>{r.recommendation?.replace('_', ' ')}</strong>
              </p>
            </div>
          ))}
          {allReviews.length === 0 && <p style={{ color: '#90A4AE', padding: 40 }}>No reviews submitted yet.</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={s.container}>
      <h2 style={s.pageTitle}>🔍 My Review Assignments</h2>
      <div style={s.assignmentsGrid}>
        {assignments.map((a) => (
          <div key={a.id} style={s.assignCard}>
            <div style={s.assignHeader}>
              <span style={{ fontSize: 13, fontWeight: 'bold', color: '#1A237E' }}>{a.paper_detail?.title}</span>
              <span style={{ ...s.badge, ...(a.is_completed ? { background: '#E8F5E9', color: '#43A047' } : { background: '#FFF8E1', color: '#FF8F00' }) }}>
                {a.is_completed ? '✅ Done' : '⏳ Pending'}
              </span>
            </div>
            <p style={{ fontSize: 12, color: '#546E7A', margin: '6px 0' }}>Track: {a.paper_detail?.track?.replace('_', ' ')}</p>
            <p style={{ fontSize: 12, color: '#546E7A', marginBottom: 12 }}>Authors: {a.paper_detail?.co_authors || 'N/A'}</p>
            {!a.is_completed && (
              <button style={s.reviewBtn} onClick={() => setSelected(a)}>Write Review →</button>
            )}
          </div>
        ))}
        {assignments.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: '#90A4AE' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <p>No review assignments yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  container: { maxWidth: 900, margin: '0 auto' },
  pageTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A237E', marginBottom: 20 },
  panelTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E', margin: 0 },
  backRow: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 },
  backBtn: { background: 'none', border: '2px solid #1565C0', color: '#1565C0', padding: '6px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' },
  card: { background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  label: { display: 'block', fontSize: 12, fontWeight: 'bold', color: '#37474F', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { width: '100%', padding: '10px 14px', border: '2px solid #CFD8DC', borderRadius: 8, fontSize: 14, fontFamily: 'Arial', boxSizing: 'border-box', outline: 'none' },
  submitBtn: { width: '100%', padding: 14, background: 'linear-gradient(135deg, #43A047, #2E7D32)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' },
  assignmentsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 },
  reviewsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 },
  assignCard: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  reviewCard: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  assignHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  reviewHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  badge: { fontSize: 12, padding: '3px 10px', borderRadius: 20, fontWeight: 'bold', flexShrink: 0, marginLeft: 8 },
  reviewBtn: { background: '#1565C0', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 13 },
};