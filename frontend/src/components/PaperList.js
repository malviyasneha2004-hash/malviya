import React, { useEffect, useState } from 'react';
import { papersAPI } from '../services/api';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const STATUS_COLORS = {
  submitted: '#FF8F00',
  under_review: '#1565C0',
  accepted: '#43A047',
  rejected: '#EF5350',
  revision_required: '#7B1FA2'
};

const STATUS_ICONS = {
  submitted: '📤',
  under_review: '🔍',
  accepted: '✅',
  rejected: '❌',
  revision_required: '✏️'
};

export default function PaperList({ onNavigate }) {
  const { user } = useSelector((s) => s.auth);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    papersAPI.list().then((r) => {
      setPapers(r.data.results || r.data);
      setLoading(false);
    });
  }, []);

  const downloadCertificate = async (paperId) => {
    try {
      toast.info('Generating certificate...');
      const res = await fetch(
        `http://localhost:8000/api/proceedings/certificate/${paperId}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`
          }
        }
      );
      if (!res.ok) {
        toast.error('Certificate download failed.');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate_${paperId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Certificate downloaded! 🎓');
    } catch (err) {
      toast.error('Certificate download failed.');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: '#90A4AE' }}>
        Loading papers...
      </div>
    );
  }

  return (
    <div>
      <div style={s.header}>
        <h2 style={s.title}>
          📚 {user?.role === 'admin' ? 'All Papers' : 'My Papers'} ({papers.length})
        </h2>
        {user?.role === 'author' && (
          <button style={s.newBtn} onClick={() => onNavigate('submit')}>
            + Submit New Paper
          </button>
        )}
      </div>

      {papers.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📭</div>
          <p style={{ color: '#90A4AE', fontSize: 16 }}>
            No papers submitted yet.
          </p>
          {user?.role === 'author' && (
            <button style={s.newBtn} onClick={() => onNavigate('submit')}>
              Submit Your First Paper
            </button>
          )}
        </div>
      ) : (
        <div style={s.list}>
          {papers.map((paper) => (
            <div key={paper.id} style={s.card}>
              {/* Card Header */}
              <div
                style={s.cardHeader}
                onClick={() => setExpanded(
                  expanded === paper.id ? null : paper.id
                )}
              >
                <div style={{ flex: 1 }}>
                  <div style={s.badgeRow}>
                    <code style={s.idBadge}>{paper.paper_id}</code>
                    <span style={{
                      ...s.statusBadge,
                      background: (STATUS_COLORS[paper.status] || '#546E7A') + '20',
                      color: STATUS_COLORS[paper.status] || '#546E7A',
                    }}>
                      {STATUS_ICONS[paper.status]} {paper.status?.replace('_', ' ')}
                    </span>
                    {paper.ai_score > 0 && (
                      <span style={s.scoreBadge}>
                        ⭐ AI Score: {paper.ai_score}/10
                      </span>
                    )}
                  </div>
                  <div style={s.paperTitle}>{paper.title}</div>
                  <div style={s.paperMeta}>
                    {paper.track?.replace('_', ' ')} · {paper.institution} · {new Date(paper.submitted_at).toLocaleDateString()}
                  </div>
                </div>
                <span style={{ fontSize: 18, color: '#90A4AE', marginLeft: 16 }}>
                  {expanded === paper.id ? '▲' : '▼'}
                </span>
              </div>

              {/* Expanded Content */}
              {expanded === paper.id && (
                <div style={s.expandedContent}>
                  <div style={s.abstractBox}>
                    <strong style={s.sectionLabel}>ABSTRACT</strong>
                    <p style={s.abstractText}>{paper.abstract}</p>
                  </div>

                  {paper.ai_topics?.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <strong style={s.sectionLabel}>
                        🤖 AI-EXTRACTED TOPICS
                      </strong>
                      <div style={s.topicTags}>
                        {paper.ai_topics.map((t) => (
                          <span key={t} style={s.topicTag}>{t}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {paper.ai_summary && (
                    <div style={s.summaryBox}>
                      💡 <em>{paper.ai_summary}</em>
                    </div>
                  )}

                  {/* Certificate Button */}
                  {paper.status === 'accepted' && (
                    <div style={s.certSection}>
                      <div style={s.certInfo}>
                        🎉 Congratulations! Your paper was accepted.
                      </div>
                      <button
                        style={s.certBtn}
                        onClick={() => downloadCertificate(paper.paper_id)}
                      >
                        🎓 Download Certificate
                      </button>
                    </div>
                  )}

                  {paper.status === 'rejected' && (
                    <div style={s.rejectedBox}>
                      📭 This paper was not accepted. You may submit
                      an improved version.
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    margin: 0,
  },
  newBtn: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: 14,
  },
  empty: {
    textAlign: 'center',
    padding: 80,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  card: {
    background: '#13181F',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
  },
  cardHeader: {
    padding: '16px 20px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  idBadge: {
    fontSize: 11,
    background: 'rgba(79,195,247,0.1)',
    color: '#4FC3F7',
    padding: '2px 8px',
    borderRadius: 4,
    border: '1px solid rgba(79,195,247,0.2)',
  },
  statusBadge: {
    padding: '3px 10px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 'bold',
  },
  scoreBadge: {
    fontSize: 12,
    color: '#FFB74D',
    fontWeight: 'bold',
  },
  paperTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  paperMeta: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
  },
  expandedContent: {
    padding: '0 20px 20px',
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  abstractBox: {
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 8,
    padding: 16,
    margin: '16px 0 12px',
  },
  sectionLabel: {
    display: 'block',
    fontSize: 11,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '1px',
    marginBottom: 8,
  },
  abstractText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    lineHeight: 1.6,
    margin: 0,
  },
  topicTags: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 8,
  },
  topicTag: {
    background: 'rgba(79,195,247,0.1)',
    color: '#4FC3F7',
    border: '1px solid rgba(79,195,247,0.2)',
    padding: '4px 12px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 'bold',
  },
  summaryBox: {
    background: 'rgba(129,199,132,0.08)',
    border: '1px solid rgba(129,199,132,0.2)',
    borderRadius: 8,
    padding: '12px 16px',
    fontSize: 13,
    color: '#81C784',
    marginBottom: 12,
  },
  certSection: {
    background: 'rgba(255,183,77,0.08)',
    border: '1px solid rgba(255,183,77,0.2)',
    borderRadius: 10,
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  certInfo: {
    fontSize: 14,
    color: '#FFB74D',
    fontWeight: '600',
  },
  certBtn: {
    background: 'linear-gradient(135deg, #FFB74D, #FF8F00)',
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: 14,
    boxShadow: '0 4px 12px rgba(255,183,77,0.3)',
  },
  rejectedBox: {
    background: 'rgba(239,83,80,0.08)',
    border: '1px solid rgba(239,83,80,0.2)',
    borderRadius: 8,
    padding: '12px 16px',
    fontSize: 13,
    color: '#EF5350',
    marginTop: 12,
  },
};