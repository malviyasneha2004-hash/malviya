import React, { useState, useRef, useEffect } from 'react';
import { chatbotAPI } from '../services/api';

export default function ChatbotPanel() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Hello! I am your AI Conference Assistant. I can help you with paper submissions, review status, schedules, and more. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    const userMsg = { role: 'user', content: msg };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await chatbotAPI.send(msg, messages);
      setMessages((p) => [...p, { role: 'assistant', content: res.data.reply }]);
    } catch {
      setMessages((p) => [...p, { role: 'assistant', content: '❌ Sorry, AI service is unavailable. Please try again later.' }]);
    }
    setLoading(false);
  };

  const suggestions = [
    'What is my paper status?',
    'How does peer review work?',
    'When is the conference?',
    'How do I submit a paper?',
  ];

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div style={s.headerIcon}>🤖</div>
        <div>
          <h2 style={s.title}>AI Conference Assistant</h2>
          <p style={s.subtitle}>Powered by GPT-4 · Ask me anything about the conference</p>
        </div>
        <div style={s.statusDot} />
      </div>
      <div style={s.chatWindow}>
        {messages.map((m, i) => (
          <div key={i} style={{ ...s.msgRow, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {m.role === 'assistant' && <div style={s.botAvatar}>🤖</div>}
            <div style={{ ...s.bubble, ...(m.role === 'user' ? s.userBubble : s.botBubble) }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ ...s.msgRow, justifyContent: 'flex-start' }}>
            <div style={s.botAvatar}>🤖</div>
            <div style={s.botBubble}>
              <span style={s.typing}>●●●</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      {messages.length <= 2 && (
        <div style={s.suggestions}>
          {suggestions.map((q) => (
            <button key={q} style={s.sugBtn} onClick={() => { setInput(q); }}>
              {q}
            </button>
          ))}
        </div>
      )}
      <div style={s.inputRow}>
        <input
          style={s.chatInput}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Type your question..."
          disabled={loading}
        />
        <button style={s.sendBtn} onClick={send} disabled={loading || !input.trim()}>
          {loading ? '⏳' : '➤'}
        </button>
      </div>
    </div>
  );
}

const s = {
  container: { maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)' },
  header: { display: 'flex', alignItems: 'center', gap: 16, background: 'linear-gradient(135deg, #1565C0, #0D47A1)', borderRadius: '16px 16px 0 0', padding: '20px 24px', color: '#fff' },
  headerIcon: { fontSize: 40, background: 'rgba(255,255,255,0.15)', borderRadius: '50%', width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', margin: '0 0 4px' },
  subtitle: { fontSize: 12, opacity: 0.75, margin: 0 },
  statusDot: { width: 10, height: 10, borderRadius: '50%', background: '#69F0AE', marginLeft: 'auto', boxShadow: '0 0 8px #69F0AE' },
  chatWindow: { flex: 1, overflowY: 'auto', padding: 20, background: '#F8FAFE', display: 'flex', flexDirection: 'column', gap: 16 },
  msgRow: { display: 'flex', gap: 10, alignItems: 'flex-end' },
  botAvatar: { width: 32, height: 32, borderRadius: '50%', background: '#E3F2FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 },
  bubble: { maxWidth: '75%', padding: '12px 16px', borderRadius: 16, fontSize: 14, lineHeight: 1.5 },
  botBubble: { background: '#fff', color: '#37474F', borderRadius: '16px 16px 16px 4px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  userBubble: { background: 'linear-gradient(135deg, #1565C0, #0D47A1)', color: '#fff', borderRadius: '16px 16px 4px 16px' },
  typing: { letterSpacing: 4, animation: 'pulse 1s infinite' },
  suggestions: { display: 'flex', gap: 8, flexWrap: 'wrap', padding: '12px 20px', background: '#fff', borderTop: '1px solid #E3F2FD' },
  sugBtn: { background: '#E3F2FD', color: '#1565C0', border: '1px solid #90CAF9', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontWeight: '500' },
  inputRow: { display: 'flex', gap: 8, padding: '16px 20px', background: '#fff', borderTop: '1px solid #E3F2FD', borderRadius: '0 0 16px 16px' },
  chatInput: { flex: 1, padding: '12px 16px', border: '2px solid #CFD8DC', borderRadius: 25, fontSize: 14, fontFamily: 'Arial', outline: 'none' },
  sendBtn: { background: 'linear-gradient(135deg, #1565C0, #0D47A1)', color: '#fff', border: 'none', borderRadius: '50%', width: 48, height: 48, fontSize: 20, cursor: 'pointer', flexShrink: 0 },
};