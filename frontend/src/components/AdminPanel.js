import React, { useEffect, useState } from 'react';
import { papersAPI, authAPI, proceedingsAPI } from '../services/api';
import { toast } from 'react-toastify';

const STATUS_COLORS = { submitted: '#FF8F00', under_review: '#1565C0', accepted: '#43A047', rejected: '#EF5350', revision_required: '#7B1FA2', withdrawn: '#546E7A' };

export default function AdminPanel() {
  const [papers, setPapers] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genLoading, setGenLoading] = useState(false);
  const [confName, setConfName] = useState('International Conference on Computer Science 2025');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    Promise.all([papersAPI.list(), authAPI.reviewers()]).then(([p, r]) => {
      setPapers(p.data.results || p.data);
      setReviewers(r.data.results || r.data);
      setLoading(false);
    });
  }, []);

  const updateStatus = async (paperId, status) => {
    try {
      await papersAPI.updateStatus(paperId, status);
      setPapers((prev) => prev.map((p) => p.id === paperId ? { ...p, status } : p));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update status.'); }
  };

  const autoAssign = async (paperId) => {
    try {
      const res = await papersAPI.autoAssign(paperId);
      toast.success(res.data.message);
    } catch (err) { toast.error(err.response?.data?.error || 'Auto-assign failed.'); }
  };

  const generateProceedings = async () => {
    setGenLoading(true);
    try {
      const res = await proceedingsAPI.generate({ conference_name: confName });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'conference_proceedings.pdf';
      a.click();
      toast.success('Proceedings PDF downloaded!');
    } catch { toast.error('Failed to generate proceedings.'); }
    setGenLoading(false);
  };

  const filtered = filter === 'all' ? papers : papers.filter((p) => p.status === filter);

  return (
    <div>
      <h2 style={s.pageTitle}>⚙️ Admin Control Panel</h2>

      {/* Proceedings Generator */}
      <div style={s.proceedingsBox}>
        <div style={{ flex: 1 }}>
          <h3 style={s.boxTitle}>📖 Generate Proceedings PDF</h3>
          <input style={s.confInput} value={confName} onChange={(e) => setConfName(e.target.value)} placeholder="Conference name" />
        </div>
        <button style={s.procBtn} onClick={generateProceedings} disabled={genLoading}>
          {genLoading ? '⏳ Generating...' : '⬇️ Generate & Download PDF'}
        </button>
      </div>

      {/* Filter Bar */}
      <div style={s.filterBar}>
        {['all', 'submitted', 'under_review', 'accepted', 'rejected'].map((f) => (
          <button key={f} style={{ ...s.filterBtn, ...(filter === f ? s.filterActive : {}) }} onClick={() => setFilter(f)}>
            {f.replace('_', ' ').toUpperCase()} ({f === 'all' ? papers.length : papers.filter((p) => p.status === f).length})
          </button>
        ))}
      </div>

      {/* Papers Table */}
      {loading ? <div style={s.loading}>Loading...</div> : (
        <div style={s.tableWrapper}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Paper ID</th>
                <th style={s.th}>Title</th>
                <th style={s.th}>Author</th>
                <th style={s.th}>Track</th>
                <th style={s.th}>Status</th>
                <th style={s.th}>AI Score</th>
                <th style={s.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((paper, i) => (
                <tr key={paper.id} style={{ background: i % 2 === 0 ? '#fff' : '#F8FAFE' }}>
                  <td style={s.td}><code style={{ fontSize: 11 }}>{paper.paper_id}</code></td>
                  <td style={{ ...s.td, maxWidth: 200 }}>
                    <div style={{ fontSize: 13, fontWeight: 'bold', color: '#1A237E', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {paper.title}
                    </div>
                  </td>
                  <td style={s.td}>
                    <div style={{ fontSize: 13 }}>{paper.author_detail?.first_name} {paper.author_detail?.last_name}</div>
                  </td>
                  <td style={s.td}><span style={{ fontSize: 11, color: '#546E7A' }}>{paper.track?.replace('_', ' ')}</span></td>
                  <td style={s.td}>
                    <span style={{ ...s.statusBadge, background: (STATUS_COLORS[paper.status] || '#546E7A') + '20', color: STATUS_COLORS[paper.status] || '#546E7A' }}>
                      {paper.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={s.td}>
                    <span style={{ fontWeight: 'bold', color: '#1565C0' }}>{paper.ai_score || '—'}</span>
                  </td>
                  <td style={s.td}>
                    <div style={s.actionsCol}>
                      <select style={s.actionSelect} value={paper.status} onChange={(e) => updateStatus(paper.id, e.target.value)}>
                        <option value="submitted">Submitted</option>
                        <option value="under_review">Under Review</option>
                        <option value="accepted">Accept</option>
                        <option value="rejected">Reject</option>
                        <option value="revision_required">Needs Revision</option>
                      </select>
                      <button style={s.assignBtn} onClick={() => autoAssign(paper.id)} title="AI Auto-Assign Reviewer">🤖</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#90A4AE' }}>No papers found.</div>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  pageTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A237E', marginBottom: 20 },
  proceedingsBox: { background: 'linear-gradient(135deg, #1565C0, #0D47A1)', borderRadius: 16, padding: '20px 24px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' },
  boxTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff', margin: '0 0 10px' },
  confInput: { padding: '10px 14px', borderRadius: 8, border: 'none', fontSize: 14, width: '100%', boxSizing: 'border-box' },
  procBtn: { padding: '12px 24px', background: '#FFC107', color: '#1A237E', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 14, whiteSpace: 'nowrap' },
  filterBar: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 },
  filterBtn: { padding: '6px 16px', border: '2px solid #CFD8DC', borderRadius: 20, cursor: 'pointer', fontSize: 12, fontWeight: 'bold', background: '#fff', color: '#546E7A' },
  filterActive: { borderColor: '#1565C0', background: '#E3F2FD', color: '#1565C0' },
  loading: { textAlign: 'center', padding: 60, color: '#90A4AE' },
  tableWrapper: { background: '#fff', borderRadius: 12, overflow: 'auto', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 900 },
  thead: { background: '#F5F7FA' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 'bold', color: '#546E7A', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid #E3F2FD' },
  td: { padding: '12px 16px', borderBottom: '1px solid #F5F7FA', fontSize: 13 },
  statusBadge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 'bold' },
  actionsCol: { display: 'flex', gap: 6, alignItems: 'center' },
  actionSelect: { padding: '6px 8px', border: '2px solid #CFD8DC', borderRadius: 6, fontSize: 12, cursor: 'pointer' },
  assignBtn: { padding: '6px 10px', background: '#E3F2FD', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
};