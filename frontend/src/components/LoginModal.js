import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { loginStart, loginSuccess, loginFailure } from '../store';
import { authAPI } from '../services/api';

export default function LoginModal({ onClose }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    email: '', password: '', password_confirm: '',
    first_name: '', last_name: '', username: '',
    role: 'author', institution: '', research_area: '', country: '',
  });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    dispatch(loginStart());
    try {
      const res = await authAPI.login({ email: form.email, password: form.password });
      dispatch(loginSuccess(res.data));
      toast.success(`Welcome back, ${res.data.user.first_name}!`);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Invalid credentials';
      dispatch(loginFailure(msg));
      toast.error(msg);
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      dispatch(loginSuccess(res.data));
      toast.success('Account created! Welcome!');
      onClose();
    } catch (err) {
      const errors = err.response?.data;
      const msg = errors ? Object.values(errors).flat().join(', ') : 'Registration failed';
      toast.error(msg);
    }
    setLoading(false);
  };

  const inp = (label, key, type = 'text', required = true) => (
    <div style={s.fieldGroup}>
      <label style={s.label}>
        {label}{required && <span style={{ color: '#f44336' }}> *</span>}
      </label>
      <input
        style={s.input}
        type={type}
        value={form[key]}
        required={required}
        onChange={(e) => set(key, e.target.value)}
        placeholder={label}
      />
    </div>
  );

  return (
    <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.header}>
          <h2 style={s.title}>🎓 Conference Portal</h2>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={s.tabs}>
          {['login', 'register'].map((m) => (
            <button
              key={m}
              style={{ ...s.tab, ...(mode === m ? s.tabActive : {}) }}
              onClick={() => setMode(m)}
            >
              {m === 'login' ? '🔐 Login' : '✍️ Register'}
            </button>
          ))}
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin}>
            {inp('Email Address', 'email', 'email')}
            {inp('Password', 'password', 'password')}
            <button style={s.submitBtn} disabled={loading}>
              {loading ? 'Logging in...' : '🚀 Login'}
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleRegister}
            style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: 8 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {inp('First Name', 'first_name')}
              {inp('Last Name', 'last_name')}
              {inp('Email', 'email', 'email')}
              {inp('Username', 'username')}
            </div>
            {inp('Password', 'password', 'password')}
            {inp('Confirm Password', 'password_confirm', 'password')}
            <div style={s.fieldGroup}>
              <label style={s.label}>
                Role <span style={{ color: '#f44336' }}>*</span>
              </label>
              <select
                style={s.input}
                value={form.role}
                onChange={(e) => set('role', e.target.value)}
              >
                <option value="author">Author</option>
                <option value="reviewer">Reviewer</option>
              </select>
            </div>
            {inp('Institution', 'institution')}
            {inp('Research Area', 'research_area', 'text', false)}
            {inp('Country', 'country', 'text', false)}
            <button style={s.submitBtn} disabled={loading}>
              {loading ? 'Creating account...' : '✅ Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: '#fff',
    borderRadius: 16,
    width: '100%',
    maxWidth: 520,
    padding: 32,
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1565C0', margin: 0 },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: 20,
    cursor: 'pointer',
    color: '#666',
  },
  tabs: {
    display: 'flex',
    marginBottom: 24,
    borderBottom: '2px solid #E3F2FD',
  },
  tab: {
    flex: 1,
    padding: '10px',
    border: 'none',
    background: 'none',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer',
    color: '#90A4AE',
  },
  tabActive: {
    color: '#1565C0',
    borderBottom: '2px solid #1565C0',
    marginBottom: -2,
  },
  fieldGroup: { marginBottom: 16 },
  label: {
    display: 'block',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#37474F',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    border: '2px solid #CFD8DC',
    borderRadius: 8,
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'Arial',
  },
  submitBtn: {
    width: '100%',
    padding: 14,
    background: 'linear-gradient(135deg, #1565C0, #0D47A1)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontSize: 16,
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: 8,
  },
};
