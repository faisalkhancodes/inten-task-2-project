import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../AppContext';

export default function VideoPage() {
  const { meetings } = useApp();
  const confirmedMeetings = meetings.filter(m => m.status === 'confirmed');

  const [callActive, setCallActive] = useState(false);
  const [micOn,      setMicOn]      = useState(true);
  const [camOn,      setCamOn]      = useState(true);
  const [sharing,    setSharing]    = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [recording,  setRecording]  = useState(false);
  const [chatOpen,   setChatOpen]   = useState(false);
  const [callTime,   setCallTime]   = useState(0);
  const [selectedMeeting, setSelectedMeeting] = useState('');

  const localVideoRef = useRef(null);
  const timerRef      = useRef(null);

  const participant = selectedMeeting
    ? confirmedMeetings.find(m => String(m.id) === selectedMeeting)?.participant ?? 'Participant'
    : 'Sarah (Investor)';

  useEffect(() => {
    if (callActive) {
      timerRef.current = setInterval(() => setCallTime(t => t + 1), 1000);
      navigator.mediaDevices?.getUserMedia({ video: true, audio: false })
        .then(stream => { if (localVideoRef.current) localVideoRef.current.srcObject = stream; })
        .catch(() => {});
    } else {
      clearInterval(timerRef.current);
      setCallTime(0);
      if (localVideoRef.current?.srcObject) {
        localVideoRef.current.srcObject.getTracks().forEach(t => t.stop());
        localVideoRef.current.srcObject = null;
      }
    }
    return () => clearInterval(timerRef.current);
  }, [callActive]);

  const endCall = () => {
    setCallActive(false); setSharing(false); setCamOn(true);
    setMicOn(true); setHandRaised(false); setRecording(false); setChatOpen(false);
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="page-enter">
      <h1 className="page-title">🎥 Video Calls</h1>
      <p className="page-subtitle">Connect face-to-face with investors and entrepreneurs in real time.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ── Meeting Selector (pre-call) ── */}
        {!callActive && (
          <div className="card" id="meeting-selector">
            <h3 style={{ marginBottom: 14 }}>📅 Join a Scheduled Meeting</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 1, minWidth: 200 }}>
                <label className="form-label">Select Meeting</label>
                <select className="form-input"
                  value={selectedMeeting}
                  onChange={e => setSelectedMeeting(e.target.value)}>
                  <option value="">— Quick Call (no schedule) —</option>
                  {confirmedMeetings.map(m => (
                    <option key={m.id} value={String(m.id)}>
                      {m.title} · {new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </option>
                  ))}
                </select>
              </div>
              <button
                className="btn btn-success"
                style={{ padding: '10px 24px', borderRadius: 99, fontSize: '0.95rem' }}
                id="start-call-btn"
                onClick={() => setCallActive(true)}
              >
                📞 {selectedMeeting ? 'Join Meeting' : 'Start Quick Call'}
              </button>
            </div>
            {selectedMeeting && (() => {
              const m = confirmedMeetings.find(x => String(x.id) === selectedMeeting);
              return m ? (
                <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(79,70,229,0.08)', border: '1px solid rgba(79,70,229,0.2)', borderRadius: 10, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ fontSize: '1.2rem' }}>🎥</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{m.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.participant}</div>
                  </div>
                  <span className="badge badge-success" style={{ marginLeft: 'auto' }}>Confirmed</span>
                </div>
              ) : null;
            })()}
          </div>
        )}

        {/* ── Live Call Status Bar ── */}
        {callActive && (
          <div style={{
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: 12, padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
            <span style={{ fontWeight: 600, color: '#10b981' }}>In Call with {participant}</span>
            {recording && <span className="badge badge-danger" style={{ animation: 'pulse 1.5s infinite' }}>🔴 REC</span>}
            <span style={{ marginLeft: 'auto', fontFamily: 'monospace', fontSize: '1.1rem', color: 'var(--text-primary)' }}>{fmt(callTime)}</span>
          </div>
        )}

        {/* ── Video Grid ── */}
        <div className="video-grid" id="video-area">
          {/* Remote tile */}
          <div className="video-tile" style={{ gridColumn: callActive ? 'auto' : '1 / -1', minHeight: 260 }}>
            {callActive ? (
              <div style={{
                width: '100%', height: '100%',
                background: 'linear-gradient(135deg, #1a1a3e, #2d1b69)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
              }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.8rem', fontWeight: 700,
                }}>{participant[0]}</div>
                <div style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{participant}</div>
                <div className="badge badge-success">🟢 Connected</div>
                {handRaised && (
                  <div style={{ position: 'absolute', top: 12, right: 12, fontSize: '1.6rem' }}>🖐️</div>
                )}
              </div>
            ) : (
              <div style={{
                width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 16, background: 'var(--bg-card2)',
              }}>
                <div style={{ fontSize: '3.5rem' }}>👤</div>
                <p style={{ color: 'var(--text-muted)' }}>Waiting for participant…</p>
              </div>
            )}
            <div style={{ position: 'absolute', bottom: 10, left: 12 }}>
              <span className="badge" style={{ background: 'rgba(0,0,0,0.6)', color: 'white', backdropFilter: 'blur(8px)' }}>
                {callActive ? participant : 'Remote'}
              </span>
            </div>
          </div>

          {/* Local video tile */}
          {callActive && (
            <div className="video-tile" style={{ minHeight: 200 }}>
              {camOn ? (
                <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{
                  width: '100%', height: '100%', background: '#1a1a2e',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
                }}>
                  <div style={{ fontSize: '2.5rem' }}>📷</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Camera off</p>
                </div>
              )}
              <div style={{ position: 'absolute', bottom: 8, left: 10 }}>
                <span className="badge" style={{ background: 'rgba(0,0,0,0.6)', color: 'white' }}>You</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Controls ── */}
        <div className="video-controls" id="call-controls">
          <button
            className={`control-btn ${!micOn ? 'active' : ''}`}
            title={micOn ? 'Mute' : 'Unmute'}
            onClick={() => setMicOn(v => !v)}
            disabled={!callActive}
          >{micOn ? '🎙️' : '🔇'}</button>

          <button
            className={`control-btn ${!camOn ? 'active' : ''}`}
            title={camOn ? 'Cam off' : 'Cam on'}
            onClick={() => setCamOn(v => !v)}
            disabled={!callActive}
          >{camOn ? '📹' : '🚫'}</button>

          <button
            className={`control-btn ${sharing ? 'active' : ''}`}
            title={sharing ? 'Stop Share' : 'Share Screen'}
            onClick={() => setSharing(v => !v)}
            disabled={!callActive}
          >{sharing ? '🛑' : '🖥️'}</button>

          <button
            className={`control-btn ${handRaised ? 'active' : ''}`}
            title={handRaised ? 'Lower Hand' : 'Raise Hand'}
            onClick={() => setHandRaised(v => !v)}
            disabled={!callActive}
          >🖐️</button>

          <button
            className={`control-btn ${recording ? 'active' : ''}`}
            title={recording ? 'Stop Recording' : 'Record'}
            onClick={() => setRecording(v => !v)}
            disabled={!callActive}
          >🔴</button>

          <button
            className={`control-btn ${chatOpen ? 'active' : ''}`}
            title="Chat"
            onClick={() => setChatOpen(v => !v)}
            disabled={!callActive}
          >💬</button>

          {callActive ? (
            <button className="control-btn end-call" id="end-call-btn" title="End Call" onClick={endCall}>
              📵
            </button>
          ) : (
            <button
              className="btn btn-success"
              id="start-call-btn-2"
              style={{ padding: '12px 28px', borderRadius: '99px', fontSize: '1rem' }}
              onClick={() => setCallActive(true)}
            >
              📞 Start Call
            </button>
          )}
        </div>

        {/* ── In-call chat panel ── */}
        {callActive && chatOpen && (
          <div className="card" style={{ animation: 'slideInLeft 0.25s ease' }}>
            <h4 style={{ marginBottom: 12 }}>💬 In-Call Chat</h4>
            <div style={{
              background: 'var(--bg-card2)', borderRadius: 10, padding: 14, minHeight: 100,
              marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>Chat messages will appear here…</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" placeholder="Type a message…" style={{ flex: 1 }} />
              <button className="btn btn-primary btn-sm">Send</button>
            </div>
          </div>
        )}

        {/* ── Feature Info Cards ── */}
        <div className="grid-3">
          {[
            { icon: '🔒', title: 'End-to-End Encrypted', desc: 'All calls are fully encrypted via WebRTC DTLS.' },
            { icon: '🖥️', title: 'Screen Sharing',       desc: 'Share your pitch deck or documents in real time.' },
            { icon: '📝', title: 'Meeting Notes',         desc: 'Auto-synced notes linked to your meeting calendar.' },
          ].map((f, i) => (
            <div key={i} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
              <div style={{ fontSize: '2rem', marginBottom: 10 }}>{f.icon}</div>
              <h4 style={{ marginBottom: 6, color: 'var(--text-primary)' }}>{f.title}</h4>
              <p style={{ fontSize: '0.8rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
