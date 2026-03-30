import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { scheduleAPI } from '../services/api';
import { toast } from 'react-toastify';

export default function ScheduleView() {
  const { user } = useSelector((s) => s.auth);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [date, setDate] = useState('2025-12-15');

  const loadSchedule = () => {
    setLoading(true);
    scheduleAPI.list().then((r) => {
      setSchedule(r.data.results || r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { loadSchedule(); }, []);

  const generateSchedule = async () => {
    setGenerating(true);
    try {
      const res = await scheduleAPI.generate({ conference_date: date });
      setSchedule(res.data.slots || []);
      toast.success(`Schedule generated for ${res.data.slots?.length || 0} papers!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed.');
    }
    setGenerating(false);
  };

  const grouped = schedule.reduce((acc, slot) => {
    const key = slot.room_detail?.name || 'Unknown Room';
    if (!acc[key]) acc[key] = [];
    acc[key].push(slot);
    return acc;
  }, {});

  const roomColors = { 'Hall A': '#1565C0', 'Hall B': '#43A047', 'Hall C': '#FF8F00', 'Hall D': '#7B1FA2' };

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div>
          <h2 style={s.title}>📅 Conference Schedule</h2>
          <p style={s.subtitle}>{schedule.length} presentations scheduled</p>
        </div>
        {user?.role === 'admin' && (
          <div style={s.genBox}>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={s.dateInput} />
            <button style={s.genBtn} onClick={generateSchedule} disabled={generating}>
              {generating ? '⏳ Generating...' : '🤖 Generate Schedule'}
            </button>
          </div>
        )}
      </div>

      {loading ? <div style={s.loading}>Loading schedule...</div> : (
        Object.keys(grouped).length === 0 ? (
          <div style={s.empty}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📭</div>
            <p style={{ color: '#90A4AE' }}>No schedule generated yet.{user?.role === 'admin' && ' Use the button above to generate.'}</p>
          </div>
        ) : (
          <div style={s.grid}>
            {Object.entries(grouped).map(([room, slots]) => {
              const color = roomColors[room] || '#546E7A';
              return (
                <div key={room} style={s.roomCol}>
                  <div style={{ ...s.roomHeader, background: color }}>
                    <span style={{ fontSize: 20 }}>🏛️</span>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: 16 }}>{room}</div>
                      <div style={{ fontSize: 12, opacity: 0.85 }}>{slots.length} presentations</div>
                    </div>
                  </div>
                  <div style={s.slotsList}>
                    {slots.sort((a, b) => a.start_time > b.start_time ? 1 : -1).map((slot) => (
                      <div key={slot.id} style={s.slotCard}>
                        <div style={{ ...s.timeTag, color }}>
                          ⏰ {slot.start_time} – {slot.end_time}
                        </div>
                        <div style={s.slotTitle}>{slot.paper_detail?.title}</div>
                        <div style={s.slotAuthor}>👤 {slot.paper_detail?.author_detail?.first_name} {slot.paper_detail?.author_detail?.last_name}</div>
                        <div style={s.slotTrack}>🏷️ {slot.paper_detail?.track?.replace('_', ' ')}</div>
                        {slot.paper_detail?.ai_topics?.length > 0 && (
                          <div style={s.topicTags}>
                            {slot.paper_detail.ai_topics.slice(0, 3).map((t) => (
                              <span key={t} style={{ ...s.topicTag, background: color + '15', color }}>{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}

const s = {
  container: {},
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1A237E', margin: '0 0 4px' },
  subtitle: { fontSize: 14, color: '#546E7A', margin: 0 },
  genBox: { display: 'flex', gap: 10, alignItems: 'center' },
  dateInput: { padding: '10px 12px', border: '2px solid #CFD8DC', borderRadius: 8, fontSize: 14 },
  genBtn: { padding: '10px 20px', background: 'linear-gradient(135deg, #1565C0, #0D47A1)', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 },
  loading: { textAlign: 'center', padding: 60, color: '#90A4AE' },
  empty: { textAlign: 'center', padding: 80 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  roomCol: { background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  roomHeader: { padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, color: '#fff' },
  slotsList: { padding: 12, display: 'flex', flexDirection: 'column', gap: 10 },
  slotCard: { background: '#F8FAFE', borderRadius: 10, padding: 14, border: '1px solid #E3F2FD' },
  timeTag: { fontSize: 12, fontWeight: 'bold', marginBottom: 6 },
  slotTitle: { fontSize: 13, fontWeight: 'bold', color: '#1A237E', marginBottom: 6, lineHeight: 1.4 },
  slotAuthor: { fontSize: 12, color: '#546E7A', marginBottom: 3 },
  slotTrack: { fontSize: 12, color: '#546E7A', marginBottom: 8 },
  topicTags: { display: 'flex', gap: 4, flexWrap: 'wrap' },
  topicTag: { fontSize: 11, padding: '2px 8px', borderRadius: 10, fontWeight: 'bold' },
};