import React, { useState } from 'react';
import { useApp } from '../AppContext';

const calcStrength = (pwd) => {
  if (!pwd) return 0;
  let s = 0;
  if (pwd.length >= 8)          s++;
  if (/[A-Z]/.test(pwd))        s++;
  if (/[0-9]/.test(pwd))        s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  return s;
};

const ALL_PERMISSIONS = [
  { label: 'View Entrepreneur Pitches',   investor: true,  entrepreneur: false },
  { label: 'Submit Funding Pitches',       investor: false, entrepreneur: true  },
  { label: 'Fund Deals & Transfer',        investor: true,  entrepreneur: false },
  { label: 'Receive Investment Funds',     investor: false, entrepreneur: true  },
  { label: 'Review & Sign Documents',      investor: true,  entrepreneur: true  },
  { label: 'Upload Deal Documents',        investor: false, entrepreneur: true  },
  { label: 'Schedule & Host Video Calls',  investor: true,  entrepreneur: true  },
  { label: 'Access Investor Analytics',    investor: true,  entrepreneur: false },
  { label: 'Track Funding Milestones',     investor: false, entrepreneur: true  },
  { label: 'Withdraw from Wallet',         investor: true,  entrepreneur: true  },
];

export default function SecurityPage() {
  const { role } = useApp();
  const [pwd, setPwd]               = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg]         = useState('');
  const [otp, setOtp]               = useState(['', '', '', '', '', '']);
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);
  const [otpSent, setOtpSent]       = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [sessions]                  = useState([
    { device: 'Chrome – Windows 11',  location: 'Lahore, PK',  time: 'Now (Current)', active: true  },
    { device: 'Mobile – iOS Safari',  location: 'Karachi, PK', time: '2 hours ago',   active: false },
    { device: 'Firefox – MacBook',    location: 'London, UK',  time: 'Yesterday',     active: false },
  ]);

  const s      = calcStrength(pwd);
  const sLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const sColor = ['', '#ef4444', '#f59e0b', '#84cc16', '#10b981'];

  const handleOtp = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[i] = val; setOtp(next);
    if (val && i < 5) document.getElementById(`sotp-${i + 1}`)?.focus();
  };

  const verifyOtp = () => { setOtpVerified(true); setTwoFaEnabled(true); };

  const savePwd = () => {
    if (s < 3) { setPwdMsg('Password is too weak.'); return; }
    if (pwd !== confirmPwd) { setPwdMsg('Passwords do not match.'); return; }
    setPwdMsg('✅ Password updated successfully!');
    setTimeout(() => setPwdMsg(''), 3500);
    setPwd(''); setConfirmPwd('');
  };

  const isInvestor = role === 'investor';

  return (
    <div className="page-enter">
      <h1 className="page-title">🔐 Security &amp; Access</h1>
      <p className="page-subtitle">Manage your account security, 2FA, active sessions, and role permissions.</p>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* ── Left Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Password */}
          <div className="card" id="password-meter">
            <h3 style={{ marginBottom: 16 }}>🔑 Password Security</h3>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label className="form-label">New Password</label>
              <input className="form-input" type="password" placeholder="Type to test strength…"
                value={pwd} onChange={e => setPwd(e.target.value)} />
            </div>

            {/* Strength Bar */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Password Strength</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: sColor[s] }}>{sLabel[s] || '—'}</span>
              </div>
              <div className="strength-bar">
                <div className={`strength-fill strength-${s}`} style={{ background: sColor[s] }} />
              </div>
            </div>

            {/* Requirements checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
              {[
                { label: 'At least 8 characters',  ok: pwd.length >= 8 },
                { label: 'One uppercase letter',    ok: /[A-Z]/.test(pwd) },
                { label: 'One number',              ok: /[0-9]/.test(pwd) },
                { label: 'One special character',   ok: /[^A-Za-z0-9]/.test(pwd) },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: r.ok ? 'var(--success)' : 'var(--text-muted)' }}>
                  <span>{r.ok ? '✅' : '⬜'}</span> {r.label}
                </div>
              ))}
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" placeholder="Confirm…"
                value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} />
            </div>

            {pwdMsg && (
              <div className={`badge ${pwdMsg.startsWith('✅') ? 'badge-success' : 'badge-danger'}`}
                style={{ display: 'flex', marginBottom: 12, padding: '10px 14px', borderRadius: 10 }}>
                {pwdMsg}
              </div>
            )}

            <button className="btn btn-primary" style={{ width: '100%' }}
              disabled={s < 3 || !confirmPwd} onClick={savePwd}>
              💾 Update Password
            </button>
          </div>

          {/* Role & Full Permissions Table */}
          <div className="card" id="role-info">
            <h3 style={{ marginBottom: 14 }}>👤 Role &amp; Access Level</h3>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: '16px',
              background: isInvestor ? 'rgba(99,102,241,0.08)' : 'rgba(16,185,129,0.08)',
              border: `1px solid ${isInvestor ? 'rgba(99,102,241,0.3)' : 'rgba(16,185,129,0.3)'}`,
              borderRadius: 12, marginBottom: 16,
            }}>
              <div style={{ fontSize: '2.5rem' }}>{isInvestor ? '💰' : '🚀'}</div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>
                  {isInvestor ? 'Investor' : 'Entrepreneur'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current account role</div>
              </div>
              <span className={`badge ${isInvestor ? 'badge-primary' : 'badge-success'}`} style={{ marginLeft: 'auto' }}>
                Active
              </span>
            </div>

            {/* Full permissions comparison table */}
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10 }}>Permission Matrix</h4>
            <div className="table-wrap">
              <table className="perm-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th style={{ textAlign: 'center' }}>💰 Investor</th>
                    <th style={{ textAlign: 'center' }}>🚀 Entrepreneur</th>
                  </tr>
                </thead>
                <tbody>
                  {ALL_PERMISSIONS.map((p, i) => (
                    <tr key={i} style={{ background: (isInvestor ? p.investor : p.entrepreneur) ? 'rgba(79,70,229,0.04)' : 'transparent' }}>
                      <td>{p.label}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ color: p.investor ? 'var(--success)' : 'var(--danger)', fontSize: '1rem' }}>
                          {p.investor ? '✅' : '❌'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ color: p.entrepreneur ? 'var(--success)' : 'var(--danger)', fontSize: '1rem' }}>
                          {p.entrepreneur ? '✅' : '❌'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── Right Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* 2FA */}
          <div className="card" id="two-fa">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 style={{ marginBottom: 4 }}>🔒 Two-Factor Auth (2FA)</h3>
                <p style={{ fontSize: '0.8rem' }}>Add an extra layer of security to your account.</p>
              </div>
              <span className={`badge ${twoFaEnabled ? 'badge-success' : 'badge-warning'}`}>
                {twoFaEnabled ? '✓ Enabled' : '⚠ Disabled'}
              </span>
            </div>

            {!twoFaEnabled && !otpSent && (
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setOtpSent(true)}>
                📱 Enable 2FA via SMS
              </button>
            )}

            {otpSent && !otpVerified && (
              <div>
                <div style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.25)', borderRadius: 10, padding: '12px 14px', marginBottom: 16 }}>
                  <p style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>
                    📱 OTP sent to <strong>+92 3xx-xxxxxxx</strong> (demo). Use <strong style={{ color: 'white' }}>1 2 3 4 5 6</strong>.
                  </p>
                </div>
                <div className="otp-inputs" style={{ marginBottom: 16 }}>
                  {otp.map((d, i) => (
                    <input key={i} id={`sotp-${i}`} className="otp-input" maxLength={1}
                      value={d} onChange={e => handleOtp(i, e.target.value)}
                      onKeyDown={e => { if (e.key === 'Backspace' && !d && i > 0) document.getElementById(`sotp-${i - 1}`)?.focus(); }}
                    />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={verifyOtp}>✓ Verify OTP</button>
                  <button className="btn btn-ghost" onClick={() => { setOtpSent(false); setOtp(Array(6).fill('')); }}>Cancel</button>
                </div>
              </div>
            )}

            {otpVerified && (
              <div>
                <div className="badge badge-success" style={{ display: 'flex', padding: '12px 16px', borderRadius: 10, marginBottom: 16 }}>
                  ✅ Two-Factor Authentication is now active!
                </div>
                <button className="btn btn-danger" style={{ width: '100%' }}
                  onClick={() => { setTwoFaEnabled(false); setOtpSent(false); setOtpVerified(false); setOtp(Array(6).fill('')); }}>
                  Disable 2FA
                </button>
              </div>
            )}
          </div>

          {/* Active Sessions */}
          <div className="card" id="active-sessions">
            <h3 style={{ marginBottom: 16 }}>🖥️ Active Sessions</h3>
            {sessions.map((s, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12, alignItems: 'center',
                padding: '12px', marginBottom: 10, borderRadius: 10,
                background: s.active ? 'rgba(16,185,129,0.06)' : 'var(--bg-card2)',
                border: `1px solid ${s.active ? 'rgba(16,185,129,0.25)' : 'var(--border)'}`,
              }}>
                <div style={{ fontSize: '1.5rem' }}>{s.device.includes('Mobile') ? '📱' : '💻'}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{s.device}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.location} · {s.time}</div>
                </div>
                {s.active
                  ? <span className="badge badge-success">Current</span>
                  : <button className="btn btn-danger btn-sm">Revoke</button>
                }
              </div>
            ))}
          </div>

          {/* ── Danger Zone ── */}
          <div className="card" id="danger-zone">
            <h3 style={{ marginBottom: 4, color: 'var(--danger)' }}>⚠️ Danger Zone</h3>
            <p style={{ fontSize: '0.82rem', marginBottom: 16 }}>Irreversible account actions. Proceed with caution.</p>
            <div className="danger-zone">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Export My Data</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Download all your account data as JSON.</div>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => alert('Data export initiated (demo).')}>
                    📥 Export
                  </button>
                </div>
                <div style={{ height: 1, background: 'rgba(239,68,68,0.15)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--danger)' }}>Delete Account</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Permanently removes all your data. Cannot be undone.</div>
                  </div>
                  <button className="btn btn-danger btn-sm" disabled title="Contact support to delete your account">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
