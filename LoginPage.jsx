import React, { useState } from 'react';
import { useApp } from '../AppContext';

export default function LoginPage() {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('entrepreneur');
  const [step, setStep] = useState(1); // 1=login, 2=otp
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [strength, setStrength] = useState(0);
  const [error, setError] = useState('');

  const calcStrength = (pwd) => {
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };

  const handlePwd = (e) => {
    setPassword(e.target.value);
    setStrength(calcStrength(e.target.value));
  };

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#84cc16', '#10b981'];

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setError('');
    setStep(2);
  };

  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) {
      document.getElementById(`otp-${i + 1}`)?.focus();
    }
  };

  const handleVerify = () => {
    login(email, password, role);
  };

  return (
    <div className="auth-page" style={{ background: 'radial-gradient(ellipse at 20% 50%, rgba(79,70,229,0.12) 0%, transparent 60%), var(--bg-dark)' }}>
      <div style={{ width: '100%', maxWidth: 480, padding: '0 16px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div className="sidebar-logo-icon" style={{ width: 44, height: 44, fontSize: '1.4rem' }}>⚡</div>
            <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.8rem' }}>Nexus</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Investor & Entrepreneur Collaboration Platform</p>
        </div>

        <div className="auth-card">
          {step === 1 ? (
            <>
              <h2 style={{ marginBottom: 6 }}>Welcome back 👋</h2>
              <p style={{ fontSize: '0.875rem', marginBottom: 24 }}>Sign in to your Nexus account</p>

              {error && (
                <div className="badge badge-danger" style={{ display: 'flex', marginBottom: 16, padding: '10px 14px', borderRadius: 10 }}>
                  ⚠️ {error}
                </div>
              )}

              {/* Role Selector */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 22 }}>
                {['investor', 'entrepreneur'].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    style={{
                      padding: '12px', borderRadius: 12, cursor: 'pointer', transition: 'var(--transition)',
                      background: role === r ? 'rgba(79,70,229,0.15)' : 'var(--bg-card2)',
                      border: role === r ? '2px solid var(--primary)' : '2px solid var(--border)',
                      color: role === r ? 'var(--primary-light)' : 'var(--text-secondary)',
                      fontWeight: 600, fontFamily: 'inherit', fontSize: '0.875rem',
                    }}
                  >
                    {r === 'investor' ? '💰 Investor' : '🚀 Entrepreneur'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleLogin}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" type="email" placeholder="you@nexus.io"
                      value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input className="form-input" type="password" placeholder="Enter password"
                      value={password} onChange={handlePwd} />
                    {password.length > 0 && (
                      <div style={{ marginTop: 6 }}>
                        <div className="strength-bar">
                          <div className={`strength-fill strength-${strength}`}
                            style={{ background: strengthColor[strength] }} />
                        </div>
                        <div style={{ fontSize: '0.75rem', color: strengthColor[strength], marginTop: 4, fontWeight: 600 }}>
                          Password strength: {strengthLabel[strength]}
                        </div>
                      </div>
                    )}
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '13px' }}>
                    Continue →
                  </button>
                </div>
              </form>

              <div className="divider" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => { setEmail('investor@nexus.io'); setPassword('Password1!'); setRole('investor'); }}>
                  💰 Investor Demo
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => { setEmail('founder@nexus.io'); setPassword('Password1!'); setRole('entrepreneur'); }}>
                  🚀 Founder Demo
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🔐</div>
                <h2 style={{ marginBottom: 6 }}>Two-Factor Auth</h2>
                <p style={{ fontSize: '0.875rem' }}>
                  We sent a 6-digit OTP to <strong>{email}</strong>.<br />
                  Use <strong style={{ color: 'var(--accent)' }}>123456</strong> for demo.
                </p>
              </div>
              <div className="otp-inputs" style={{ marginBottom: 24 }}>
                {otp.map((d, i) => (
                  <input key={i} id={`otp-${i}`} className="otp-input"
                    maxLength={1} value={d}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => { if (e.key === 'Backspace' && !d && i > 0) document.getElementById(`otp-${i-1}`)?.focus(); }}
                  />
                ))}
              </div>
              <button className="btn btn-primary" style={{ width: '100%', padding: '13px' }} onClick={handleVerify}>
                Verify & Sign In ✓
              </button>
              <button className="btn btn-ghost" style={{ width: '100%', marginTop: 10 }} onClick={() => setStep(1)}>
                ← Back
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
