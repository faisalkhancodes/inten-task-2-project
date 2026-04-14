import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useApp } from '../AppContext';

const SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const BUSY  = ['10:00', '14:00'];

export default function CalendarPage() {
  const { meetings, requests, addMeeting, acceptRequest, declineRequest } = useApp();
  const [selected, setSelected] = useState(new Date());
  const [slot, setSlot]   = useState('');
  const [title, setTitle] = useState('');
  const [participant, setParticipant] = useState('');
  const [success, setSuccess] = useState('');

  const meetingDates = meetings.map(m => new Date(m.date).toDateString());

  const tileClassName = ({ date }) =>
    meetingDates.includes(date.toDateString()) ? 'has-meeting' : null;

  const dayMeetings = meetings.filter(m =>
    new Date(m.date).toDateString() === selected.toDateString()
  );

  const handleSchedule = () => {
    if (!slot || !title || !participant) return;
    const [h, min] = slot.split(':');
    const date = new Date(selected);
    date.setHours(parseInt(h), parseInt(min));
    addMeeting({ title, date, participant, status: 'confirmed' });
    setTitle(''); setParticipant(''); setSlot('');
    setSuccess('Meeting scheduled successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const fmt = (d) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div>
      <h1 className="page-title">📅 Meeting Calendar</h1>
      <p className="page-subtitle">Schedule, manage, and track all your meetings in one place.</p>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* Left: Calendar + Schedule */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" id="calendar-widget">
            <Calendar
              onChange={setSelected}
              value={selected}
              tileClassName={tileClassName}
            />
          </div>

          {/* Schedule Form */}
          <div className="card" id="schedule-form">
            <h3 style={{ marginBottom: 16 }}>📆 Schedule a Meeting</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Selected: <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(selected)}</strong>
            </p>

            {success && (
              <div className="badge badge-success" style={{ display: 'flex', marginBottom: 14, padding: '10px 14px', borderRadius: 10 }}>
                ✅ {success}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Meeting Title</label>
                <input className="form-input" placeholder="e.g. Pitch Review" value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Participant</label>
                <input className="form-input" placeholder="e.g. Apex Capital" value={participant} onChange={e => setParticipant(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {SLOTS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => !BUSY.includes(s) && setSlot(s)}
                      style={{
                        padding: '8px 4px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, cursor: BUSY.includes(s) ? 'not-allowed' : 'pointer',
                        background: slot === s ? 'var(--primary)' : BUSY.includes(s) ? 'rgba(239,68,68,0.1)' : 'var(--bg-card2)',
                        border: `1px solid ${slot === s ? 'var(--primary)' : BUSY.includes(s) ? 'rgba(239,68,68,0.3)' : 'var(--border)'}`,
                        color: slot === s ? '#fff' : BUSY.includes(s) ? 'var(--danger)' : 'var(--text-secondary)',
                        opacity: BUSY.includes(s) ? 0.6 : 1,
                        transition: 'var(--transition)', fontFamily: 'inherit',
                      }}
                    >
                      {BUSY.includes(s) ? '🔴' : '🟢'} {s}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 6 }}>🔴 Busy &nbsp;&nbsp; 🟢 Available</p>
              </div>
              <button className="btn btn-primary" onClick={handleSchedule} id="schedule-btn">
                + Schedule Meeting
              </button>
            </div>
          </div>
        </div>

        {/* Right: Meetings for selected day & Requests */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Day's meetings */}
          <div className="card" id="day-meetings">
            <h3 style={{ marginBottom: 16 }}>
              🗓️ {fmtDate(selected)}
              <span className="badge badge-primary" style={{ marginLeft: 10 }}>{dayMeetings.length} meetings</span>
            </h3>

            {dayMeetings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📭</div>
                <p>No meetings scheduled for this day</p>
              </div>
            ) : dayMeetings.map(m => (
              <div key={m.id} style={{
                display: 'flex', gap: 14, padding: '14px', borderRadius: 12,
                background: 'var(--bg-card2)', border: '1px solid var(--border)', marginBottom: 12
              }}>
                <div style={{
                  width: 48, background: m.status === 'confirmed' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                  border: `1px solid ${m.status === 'confirmed' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                  borderRadius: 10, display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>{fmt(m.date).split(' ')[1]}</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 800 }}>{fmt(m.date).split(':')[0].replace(' ','')}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3 }}>{m.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{m.participant} · {fmt(m.date)}</div>
                </div>
                <span className={`badge ${m.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>
                  {m.status === 'confirmed' ? '✓' : '⏳'}
                </span>
              </div>
            ))}
          </div>

          {/* Incoming Requests */}
          <div className="card" id="requests-panel">
            <div className="flex-between" style={{ marginBottom: 16 }}>
              <h3>📨 Incoming Requests</h3>
              {requests.length > 0 && <span className="badge badge-warning">{requests.length} New</span>}
            </div>
            {requests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)' }}>
                <p>All requests handled ✅</p>
              </div>
            ) : requests.map(r => (
              <div key={r.id} style={{
                background: 'var(--bg-card2)', borderRadius: 12,
                border: '1px solid var(--border)', padding: '14px', marginBottom: 12
              }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{r.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                  from <strong style={{ color: 'var(--accent)' }}>{r.from}</strong> ·{' '}
                  {new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-success btn-sm" onClick={() => acceptRequest(r.id)}>✓ Accept</button>
                  <button className="btn btn-danger btn-sm" onClick={() => declineRequest(r.id)}>✕ Decline</button>
                </div>
              </div>
            ))}
          </div>

          {/* All Confirmed */}
          <div className="card">
            <h3 style={{ marginBottom: 16 }}>✅ All Confirmed Meetings</h3>
            {meetings.filter(m=>m.status==='confirmed').map(m => (
              <div key={m.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-primary)' }}>{m.title}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{new Date(m.date).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</div>
                </div>
                <span className="badge badge-success">✓</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
