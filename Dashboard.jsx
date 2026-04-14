import React from 'react';
import { useApp } from '../AppContext';

export default function Dashboard() {
  const {
    user, role, meetings, requests, wallet,
    transactions, navigateTo, acceptRequest, declineRequest, setTourActive,
  } = useApp();

  const confirmed  = meetings.filter(m => m.status === 'confirmed');
  const upcoming   = confirmed.filter(m => new Date(m.date) >= new Date()).slice(0, 3);
  const isInvestor = role === 'investor';

  const fmt = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const totalInvested = transactions.filter(t => t.type === 'deposit').reduce((a, t) => a + t.amount, 0);
  const totalFunded   = transactions.filter(t => t.type === 'transfer').reduce((a, t) => a + t.amount, 0);

  /* ── INVESTOR-SPECIFIC STATS ── */
  const investorStats = [
    { icon: '💰', label: 'Total Invested', value: `$${(totalInvested / 1000).toFixed(0)}k`, color: 'purple' },
    { icon: '📊', label: 'Active Deals',   value: confirmed.length,                          color: 'teal'   },
    { icon: '💸', label: 'Funds Deployed', value: `$${(totalFunded / 1000).toFixed(0)}k`,   color: 'amber'  },
    { icon: '💳', label: 'Wallet Balance', value: `$${(wallet / 1000).toFixed(0)}k`,         color: 'green'  },
  ];

  /* ── ENTREPRENEUR-SPECIFIC STATS ── */
  const entStats = [
    { icon: '📅', label: 'Confirmed Meetings', value: confirmed.length,                          color: 'purple' },
    { icon: '💰', label: 'Funds Raised',        value: `$${(totalInvested / 1000).toFixed(0)}k`, color: 'green'  },
    { icon: '📨', label: 'Pending Requests',    value: requests.length,                           color: 'amber'  },
    { icon: '💳', label: 'Wallet Balance',       value: `$${(wallet / 1000).toFixed(0)}k`,        color: 'teal'   },
  ];

  const stats = isInvestor ? investorStats : entStats;

  /* ── INVESTOR DEAL PIPELINE ── */
  const DEALS = [
    { company: 'GreenTech AI',    stage: 'Term Sheet',    amount: '$50k',  status: 'Active'   },
    { company: 'FinEdge Inc',     stage: 'Due Diligence', amount: '$120k', status: 'Pending'  },
    { company: 'NovaMedics',      stage: 'Signed',        amount: '$35k',  status: 'Closed'   },
  ];

  /* ── ENTREPRENEUR PITCH PROGRESS ── */
  const PITCHES = [
    { investor: 'Apex Capital',    stage: 'Pitch Reviewed', pct: 75, color: 'var(--primary)'  },
    { investor: 'NexVentures',     stage: 'Intro Call Done', pct: 50, color: 'var(--accent)'  },
    { investor: 'Green Valley VC', stage: 'Awaiting Reply',  pct: 20, color: 'var(--warning)' },
  ];

  return (
    <div className="page-enter">
      {/* ── Welcome Banner ── */}
      <div className="card" style={{
        background: `linear-gradient(135deg, ${isInvestor ? '#312e81, #1e1b4b' : '#064e3b, #022c22'})`,
        border: `1px solid ${isInvestor ? 'rgba(99,102,241,0.3)' : 'rgba(16,185,129,0.3)'}`,
        marginBottom: 28, padding: '28px 32px',
      }}>
        <div className="flex-between">
          <div>
            <div style={{ fontSize: '0.8rem', color: isInvestor ? '#818cf8' : '#34d399', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {isInvestor ? '💰 Investor Portal' : '🚀 Entrepreneur Hub'}
            </div>
            <h1 style={{ marginBottom: 6 }}>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
            <p style={{ fontSize: '0.9rem' }}>
              {isInvestor
                ? 'You have active portfolio deals and incoming meeting requests today.'
                : 'Your pitches are live. Stay on top of your schedule and documents.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
            {isInvestor && (
              <button className="btn btn-success" onClick={() => navigateTo('payments')}
                style={{ flexShrink: 0 }}>
                💸 Fund a Deal
              </button>
            )}
            {!isInvestor && (
              <button className="btn btn-secondary" onClick={() => navigateTo('calendar')}
                style={{ flexShrink: 0 }}>
                📅 Schedule Pitch
              </button>
            )}
            <button className="btn btn-primary" id="tour-start" onClick={() => setTourActive(true)}
              style={{ flexShrink: 0 }}>
              🗺️ Tour
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card" id={i === 0 ? 'stat-meetings' : i === 1 ? 'stat-wallet' : i === 2 ? 'stat-requests' : 'stat-transactions'}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Role-specific Middle Section ── */}
      {isInvestor ? (
        /* ─ INVESTOR: Deal Pipeline + Upcoming Meetings ─ */
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="card">
            <div className="flex-between" style={{ marginBottom: 18 }}>
              <h3>📊 Deal Pipeline</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigateTo('documents')}>View Docs</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Company</th><th>Stage</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {DEALS.map((d, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{d.company}</td>
                      <td>{d.stage}</td>
                      <td style={{ fontWeight: 700, color: 'var(--success)' }}>{d.amount}</td>
                      <td>
                        <span className={`badge ${d.status === 'Active' ? 'badge-success' : d.status === 'Pending' ? 'badge-warning' : 'badge-accent'}`}>
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={() => navigateTo('payments')}>
              💸 Fund a New Deal
            </button>
          </div>

          <div className="card" id="upcoming-meetings">
            <div className="flex-between" style={{ marginBottom: 18 }}>
              <h3>📅 Upcoming Meetings</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigateTo('calendar')}>View All</button>
            </div>
            {upcoming.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>No upcoming meetings</p>
            ) : upcoming.map(m => (
              <div key={m.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14, padding: '12px', background: 'var(--bg-card2)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>🎥</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 2 }}>{m.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{fmt(m.date)}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{m.participant}</div>
                </div>
                <span className="badge badge-success">✓</span>
              </div>
            ))}
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }} onClick={() => navigateTo('video')}>
              🎥 Open Video Calls
            </button>
          </div>
        </div>
      ) : (
        /* ─ ENTREPRENEUR: Pitch Progress + Meeting Requests ─ */
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="card">
            <div className="flex-between" style={{ marginBottom: 18 }}>
              <h3>🚀 Pitch Progress</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigateTo('documents')}>View Docs</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {PITCHES.map((p, i) => (
                <div key={i}>
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{p.investor}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.stage}</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 99, background: 'var(--bg-card2)', overflow: 'hidden' }}>
                    <div style={{ width: `${p.pct}%`, height: '100%', borderRadius: 99, background: p.color, transition: 'width 0.8s ease' }} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 3 }}>{p.pct}% complete</div>
                </div>
              ))}
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => navigateTo('calendar')}>
              📅 Schedule a Pitch Call
            </button>
          </div>

          <div className="card" id="meeting-requests">
            <div className="flex-between" style={{ marginBottom: 18 }}>
              <h3>📨 Meeting Requests</h3>
              <span className="badge badge-warning">{requests.length} Pending</span>
            </div>
            {requests.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>No pending requests</p>
            ) : requests.map(r => (
              <div key={r.id} style={{ background: 'var(--bg-card2)', borderRadius: 10, border: '1px solid var(--border)', padding: '14px', marginBottom: 12 }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 4 }}>{r.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>from {r.from} · {fmt(r.date)}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-success btn-sm" onClick={() => acceptRequest(r.id)}>✓ Accept</button>
                  <button className="btn btn-danger btn-sm" onClick={() => declineRequest(r.id)}>✕ Decline</button>
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }} onClick={() => navigateTo('calendar')}>
              + Schedule New Meeting
            </button>
          </div>
        </div>
      )}

      {/* ── Recent Transactions (both roles) ── */}
      <div className="card" id="recent-transactions">
        <div className="flex-between" style={{ marginBottom: 18 }}>
          <h3>💳 Recent Transactions</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => navigateTo('payments')}>View All</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th><th>Amount</th><th>From</th><th>To</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 4).map(t => (
                <tr key={t.id}>
                  <td><span className={`badge ${t.type === 'deposit' ? 'badge-success' : t.type === 'withdraw' ? 'badge-danger' : 'badge-accent'}`}>{t.type}</span></td>
                  <td style={{ fontWeight: 700, color: t.type === 'deposit' ? 'var(--success)' : 'var(--danger)' }}>
                    {t.type === 'deposit' ? '+' : '-'}${t.amount.toLocaleString()}
                  </td>
                  <td>{t.sender}</td><td>{t.receiver}</td>
                  <td><span className={`badge ${t.status === 'Completed' ? 'badge-success' : 'badge-warning'}`}>{t.status}</span></td>
                  <td>{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
