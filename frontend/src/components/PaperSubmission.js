import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { papersAPI } from '../services/api';

const TRACKS = [
  ['AI_ML', 'Artificial Intelligence & Machine Learning'],
  ['Data_Science', 'Data Science & Analytics'],
  ['Cloud_Computing', 'Cloud Computing & DevOps'],
  ['Cybersecurity', 'Cybersecurity & Privacy'],
  ['IoT', 'Internet of Things'],
  ['Blockchain', 'Blockchain & Web3'],
  ['HCI', 'Human-Computer Interaction'],
  ['Software_Eng', 'Software Engineering'],
];

export default function PaperSubmission({ onNavigate }) {
  const [form, setForm] = useState({
    title: '', abstract: '', keywords: '', track: '',
    co_authors: '', institution: '', file: null,
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.abstract || !form.track || !form.institution) {
      toast.error('Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      const res = await papersAPI.create(fd);
      setSubmitted(res.data);
      toast.success('Paper submitted successfully! AI analysis in progress...');
    } catch (err) {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Submission failed';
      toast.error(msg);
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div style={s.successCard}>
        <div style={s.successIcon}>✅</div>
        <h2 style={s.successTitle}>Paper Submitted!</h2>
        <div style={s.paperId}>Paper ID: {submitted.paper_id}</div>
        <p style={{ color: '#546E7A', marginBottom: 20 }}>
          Your paper is under AI analysis. Topics will be extracted and reviewers assigned automatically.
        </p>
        {submitted.ai_topics?.length > 0 && (
          <div style={s.topicsBox}>
            <strong>🤖 AI-Extracted Topics:</strong>
            <div style={s.topicsTags}>
              {submitted.ai_topics.map((t) => <span key={t} style={s.tag}>{t}</span>)}
            </div>
          </div>
        )}
        {submitted.ai_summary && (
          <div style={{ ...s.topicsBox, marginTop: 12 }}>
            <strong>📝 AI Summary:</strong>
            <p style={{ margin: '8px 0 0', color: '#546E7A', fontSize: 13 }}>{submitted.ai_summary}</p>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
          <button style={s.btn} onClick={() => setSubmitted(null)}>Submit Another</button>
          <button style={{ ...s.btn, background: '#43A047' }} onClick={() => onNavigate('papers')}>View My Papers</button>
        </div>
      </div>
    );
  }

  const field = (label, key, type = 'text', required = true) => (
    <div style={s.fieldGroup}>
      <label style={s.label}>{label}{required && <span style={{ color: '#f44336' }}> *</span>}</label>
      <input
        style={s.input} type={type} value={form[key]} required={required}
        onChange={(e) => set(key, e.target.value)} placeholder={label}
      />
    </div>
  );

  return (
    <div style={s.container}>
      <div style={s.pageHeader}>
        <h2 style={s.pageTitle}>📄 Submit Research Paper</h2>
        <p style={s.pageSub}>Fill in all required fields. AI will automatically extract topics and assign reviewers.</p>
      </div>
      <form onSubmit={handleSubmit} style={s.form}>
        {field('Paper Title', 'title')}
        <div style={s.twoCol}>
          {field('Institution / University', 'institution')}
          <div style={s.fieldGroup}>
            <label style={s.label}>Research Track <span style={{ color: '#f44336' }}>*</span></label>
            <select style={s.input} value={form.track} required onChange={(e) => set('track', e.target.value)}>
              <option value="">-- Select Track --</option>
              {TRACKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        {field('Co-Authors (comma separated)', 'co_authors', 'text', false)}
        <div style={s.fieldGroup}>
          <label style={s.label}>Abstract <span style={{ color: '#f44336' }}>*</span></label>
          <textarea
            style={{ ...s.input, height: 180, resize: 'vertical' }}
            value={form.abstract} required
            onChange={(e) => set('abstract', e.target.value)}
            placeholder="Write your paper abstract here (300–500 words)..."
          />
          <div style={{ fontSize: 11, color: '#90A4AE', textAlign: 'right', marginTop: 4 }}>
            {form.abstract.length} characters
          </div>
        </div>
        {field('Keywords (comma separated)', 'keywords', 'text', false)}
        <div style={s.fieldGroup}>
          <label style={s.label}>Paper File (PDF)</label>
          <div style={s.fileUploadBox}>
  <input
    type="file"
    id="fileInput"
    accept=".pdf,.doc,.docx"
    style={{ display: 'none' }}
    onChange={(e) => {
      const file = e.target.files[0];
      if (file) {
        set('file', file);
        set('fileName', file.name);
      }
    }}
  />
  <label htmlFor="fileInput" style={s.fileLabel}>
    <span style={{ fontSize: 32 }}>📄</span>
    <span style={s.fileLabelText}>
      {form.fileName || 'Click to choose PDF/DOC file'}
    </span>
    <span style={s.fileLabelSub}>
      Supported: PDF, DOC, DOCX (Max 10MB)
    </span>
  </label>
</div>
        </div>
        <div style={s.aiNote}>
          🤖 AI will automatically: extract topics from abstract, assign matching reviewers, score paper quality
        </div>
        <button style={s.submitBtn} disabled={loading}>
          {loading ? '⏳ Submitting...' : '🚀 Submit Paper'}
        </button>
      </form>
    </div>
  );
}

const s = {
  container: { maxWidth: 760, margin: '0 auto' },
  pageHeader: { marginBottom: 24 },
  pageTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A237E', margin: '0 0 8px' },
  pageSub: { fontSize: 14, color: '#546E7A', margin: 0 },
  form: { background: '#fff', borderRadius: 16, padding: 32, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  fieldGroup: { marginBottom: 20 },
  label: { display: 'block', fontSize: 12, fontWeight: 'bold', color: '#37474F', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { width: '100%', padding: '11px 14px', border: '2px solid #CFD8DC', borderRadius: 8, fontSize: 14, fontFamily: 'Arial', boxSizing: 'border-box', outline: 'none' },
  aiNote: { background: '#E3F2FD', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#1565C0', marginBottom: 20 },
  submitBtn: { width: '100%', padding: 14, background: 'linear-gradient(135deg, #1565C0, #0D47A1)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' },
  successCard: { maxWidth: 600, margin: '0 auto', background: '#fff', borderRadius: 16, padding: 40, textAlign: 'center', boxShadow: '0 2px 20px rgba(0,0,0,0.08)' },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A237E', marginBottom: 8 },
  paperId: { display: 'inline-block', background: '#E3F2FD', color: '#1565C0', padding: '8px 20px', borderRadius: 6, fontFamily: 'monospace', fontWeight: 'bold', fontSize: 18, marginBottom: 16 },
  topicsBox: { background: '#F5F7FA', borderRadius: 8, padding: 16, textAlign: 'left' },
  topicsTags: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  tag: { background: '#E3F2FD', color: '#1565C0', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 'bold' },
  btn: { padding: '12px 24px', background: '#1565C0', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 },
  fileUploadBox: {
    border: '2px dashed #CFD8DC',
    borderRadius: 8,
    overflow: 'hidden',
    cursor: 'pointer',
  },
  fileLabel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    cursor: 'pointer',
    gap: 8,
  },
  fileLabelText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1565C0',
  },
  fileLabelSub: {
    fontSize: 12,
    color: '#90A4AE',
  },
};