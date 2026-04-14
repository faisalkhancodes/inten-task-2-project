import React, { useState } from 'react';
import { useApp } from '../AppContext';

const ENTREPRENEURS = [
  { name: 'Faisal Khan',    company: 'NovaTech AI',    pitch: 'AI-powered supply chain' },
  { name: 'Amara Osei',     company: 'GreenEdge',       pitch: 'Sustainable fintech platform' },
  { name: 'Lena Müller',    company: 'HealthTrackr',    pitch: 'Remote patient monitoring' },
];

/* ── 3-step Fund Deal wizard (investor only) ── */
function FundDealTab({ wallet, doTransaction }) {
  const [step, setStep]       = useState(1); // 1 select, 2 amount, 3 confirm
  const [picked, setPicked]   = useState(null);
  const [amount, setAmount]   = useState('');
  const [note, setNote]       = useState('');
  const [done, setDone]       = useState(false);
  const [error, setError]     = useState('');

  const next = () => {
    if (step === 1 && !picked) { setError('Select an entrepreneur first.'); return; }
    if (step === 2) {
      const n = parseFloat(amount);
      if (!n || n <= 0) { setError('Enter a valid amount.'); return; }
      if (n > wallet) { setError('Insufficient wallet balance.'); return; }
    }
    setError('');
    setStep(s => s + 1);
  };

  const confirm = () => {
    doTransaction({
      type: 'transfer',
      amount: parseFloat(amount),
      sender: 'You (Investor)',
      receiver: `${picked.name} – ${picked.company}`,
      status: 'Completed',
    });
    setDone(true);
  };

  const reset = () => { setStep(1); setPicked(null); setAmount(''); setNote(''); setDone(false); setError(''); };

  const stepLabel = ['', 'Select Entrepreneur', 'Set Amount', 'Confirm & Fund'];

  if (done) return (
    <div className="card" style={{ maxWidth: 500, textAlign: 'center', padding: '40px 32px' }}>
      <div style={{ fontSize: '4rem', marginBottom: 12 }}>🎉</div>
      <h3 style={{ marginBottom: 8 }}>Deal Funded Successfully!</h3>
      <p style={{ marginBottom: 6 }}>
        You transferred <strong style={{ color: 'var(--success)' }}>${parseFloat(amount).toLocaleString()}</strong> to
      </p>
      <p style={{ marginBottom: 24 }}>
        <strong style={{ color: 'var(--text-primary)' }}>{picked.name}</strong> · {picked.company}
      </p>
      <div className="badge badge-success" style={{ display: 'flex', justifyContent: 'center', padding: '10px 16px', borderRadius: 10, marginBottom: 20 }}>
        ✅ Transaction recorded in your wallet
      </div>
      <button className="btn btn-primary" style={{ width: '100%' }} onClick={reset}>
        + Fund Another Deal
      </button>
    </div>
  );

  return (
    <div className="card" style={{ maxWidth: 520 }} id="fund-deal-form">
      <h3 style={{ marginBottom: 20 }}>💸 Fund a Deal</h3>

      {/* Step progress */}
      <div className="deal-steps">
        {[1, 2, 3].map(n => (
          <div key={n} className={`deal-step ${step === n ? 'active' : step > n ? 'done' : ''}`}>
            <div className="deal-step-num">{step > n ? '✓' : n}</div>
            {stepLabel[n]}
          </div>
        ))}
      </div>

      {error && (
        <div className="badge badge-danger" style={{ display: 'flex', marginBottom: 16, padding: '10px 14px', borderRadius: 10 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Step 1: Select Entrepreneur */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ fontSize: '0.875rem', marginBottom: 4 }}>Choose who to fund:</p>
          {ENTREPRENEURS.map((e, i) => (
            <div
              key={i}
              onClick={() => { setPicked(e); setError(''); }}
              style={{
                padding: '14px 16px', borderRadius: 12, cursor: 'pointer',
                border: `2px solid ${picked?.name === e.name ? 'var(--primary)' : 'var(--border)'}`,
                background: picked?.name === e.name ? 'rgba(79,70,229,0.1)' : 'var(--bg-card2)',
                transition: 'var(--transition)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--success), var(--accent))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '1rem', flexShrink: 0,
                }}>{e.name[0]}</div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{e.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--accent)' }}>{e.company}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{e.pitch}</div>
                </div>
                {picked?.name === e.name && <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>✓ Selected</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Step 2: Amount */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{
            padding: '12px 16px', background: 'rgba(79,70,229,0.08)',
            border: '1px solid rgba(79,70,229,0.2)', borderRadius: 10,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: '1.5rem' }}>🚀</span>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{picked?.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{picked?.company} · {picked?.pitch}</div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Funding Amount (USD)</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 600 }}>$</span>
              <input className="form-input" style={{ paddingLeft: 28 }} type="number" placeholder="0.00"
                value={amount} onChange={e => { setAmount(e.target.value); setError(''); }} />
            </div>
          </div>

          <div>
            <div className="form-label" style={{ marginBottom: 8 }}>Quick Amounts</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[10000, 25000, 50000, 100000].map(a => (
                <button key={a} className="btn btn-secondary btn-sm" onClick={() => setAmount(String(a))}>
                  ${a.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Investment Note (optional)</label>
            <textarea className="form-input" placeholder="e.g. Seed round – platform equity" style={{ minHeight: 60 }}
              value={note} onChange={e => setNote(e.target.value)} />
          </div>

          <div style={{ padding: '10px 14px', background: 'var(--bg-card2)', borderRadius: 10, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            💳 Available balance: <strong style={{ color: 'var(--success)' }}>${wallet.toLocaleString()}</strong>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ fontWeight: 600, marginBottom: 4 }}>Review your investment:</p>
          {[
            ['To',         `${picked?.name} (${picked?.company})`],
            ['Pitch',      picked?.pitch],
            ['Amount',     `$${parseFloat(amount).toLocaleString()}`],
            ['Note',       note || '—'],
            ['After tx',   `$${(wallet - parseFloat(amount)).toLocaleString()}`],
          ].map(([label, val]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: label === 'Amount' ? 'var(--success)' : 'var(--text-primary)', textAlign: 'right', maxWidth: '60%' }}>{val}</span>
            </div>
          ))}
          <div style={{ marginTop: 6, padding: '10px 14px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, fontSize: '0.8rem', color: 'var(--success)' }}>
            ✅ By confirming, this investment will be recorded in your transaction history.
          </div>
        </div>
      )}

      {/* Navigation */}
      <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
        {step > 1 && <button className="btn btn-ghost" onClick={() => { setStep(s => s - 1); setError(''); }}>← Back</button>}
        {step < 3
          ? <button className="btn btn-primary" style={{ flex: 1 }} onClick={next}>Next →</button>
          : <button className="btn btn-success" style={{ flex: 1 }} onClick={confirm}>💸 Confirm Investment</button>
        }
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  const { wallet, transactions, doTransaction, role } = useApp();
  const [tab, setTab]           = useState('overview');
  const [amount, setAmount]     = useState('');
  const [txType, setTxType]     = useState('deposit');
  const [recipient, setRecipient] = useState('');
  const [msg, setMsg]           = useState('');

  const isInvestor = role === 'investor';

  const handleTx = () => {
    const num = parseFloat(amount);
    if (!num || num <= 0) { setMsg('Enter a valid amount.'); return; }
    if ((txType === 'withdraw' || txType === 'transfer') && num > wallet) { setMsg('Insufficient balance.'); return; }
    doTransaction({
      type: txType, amount: num,
      sender: txType === 'deposit' ? (recipient || 'External') : 'You',
      receiver: txType === 'deposit' ? 'You' : (recipient || 'External'),
      status: 'Completed',
    });
    setAmount(''); setRecipient('');
    setMsg(`✅ ${txType.charAt(0).toUpperCase() + txType.slice(1)} of $${num.toLocaleString()} processed!`);
    setTimeout(() => setMsg(''), 4000);
  };

  const income  = transactions.filter(t => t.type === 'deposit').reduce((a, t) => a + t.amount, 0);
  const expense = transactions.filter(t => t.type !== 'deposit').reduce((a, t) => a + t.amount, 0);
  const netPct  = income > 0 ? Math.round((income / (income + expense)) * 100) : 0;

  const TABS = isInvestor
    ? ['overview', 'transfer', 'fund-deal', 'history']
    : ['overview', 'transfer', 'history'];

  const TAB_LABELS = {
    overview: '📊 Overview',
    transfer: '💸 Send / Deposit',
    'fund-deal': '🤝 Fund a Deal',
    history: '📋 History',
  };

  return (
    <div className="page-enter">
      <h1 className="page-title">💳 Payments</h1>
      <p className="page-subtitle">Manage your wallet, send funds, and track every transaction.</p>

      {/* Wallet Card */}
      <div className="wallet-card" id="wallet-card" style={{ marginBottom: 24 }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
            💳 Nexus Wallet
          </div>
          <div className="wallet-balance">${wallet.toLocaleString()}</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem', marginBottom: 20 }}>Available Balance</div>

          <div style={{ display: 'flex', gap: 20 }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Total In</div>
              <div style={{ fontWeight: 700, color: '#34d399' }}>+${income.toLocaleString()}</div>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.1)' }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Total Out</div>
              <div style={{ fontWeight: 700, color: '#f87171' }}>-${expense.toLocaleString()}</div>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.1)' }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Transactions</div>
              <div style={{ fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>{transactions.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {TABS.map(t => (
          <button key={t} className={`btn btn-sm ${tab === t ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(t)}>
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="grid-3">
            {[
              { icon: '📥', label: 'Total Received', value: `$${income.toLocaleString()}`, color: 'green' },
              { icon: '📤', label: 'Total Sent',     value: `$${expense.toLocaleString()}`, color: 'red'   },
              { icon: '📈', label: 'Net Balance',    value: `$${(income - expense).toLocaleString()}`, color: 'purple' },
            ].map((s, i) => (
              <div key={i} className="stat-card">
                <div className={`stat-icon ${s.color}`}>{s.icon}</div>
                <div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Mini income/expense bar */}
          <div className="card" style={{ padding: '20px 24px' }}>
            <h4 style={{ marginBottom: 14 }}>💹 Income vs Expense Ratio</h4>
            <div style={{ height: 12, borderRadius: 99, background: 'var(--bg-card2)', overflow: 'hidden', marginBottom: 8 }}>
              <div style={{ width: `${netPct}%`, height: '100%', background: 'linear-gradient(90deg, var(--success), var(--accent))', borderRadius: 99, transition: 'width 1s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--success)' }}>● Income {netPct}%</span>
              <span style={{ color: 'var(--danger)' }}>● Expense {100 - netPct}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Send / Deposit */}
      {tab === 'transfer' && (
        <div className="card" id="transfer-form" style={{ maxWidth: 480 }}>
          <h3 style={{ marginBottom: 16 }}>💸 New Transaction</h3>

          {msg && (
            <div className={`badge ${msg.startsWith('✅') ? 'badge-success' : 'badge-danger'}`}
              style={{ display: 'flex', marginBottom: 16, padding: '12px 16px', borderRadius: 10 }}>
              {msg}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
            {['deposit', 'withdraw', 'transfer'].map(t => (
              <button key={t} type="button" onClick={() => setTxType(t)}
                style={{
                  padding: '12px 8px', borderRadius: 12, cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', fontSize: '0.8rem',
                  background: txType === t ? (t === 'deposit' ? 'rgba(16,185,129,0.15)' : t === 'withdraw' ? 'rgba(239,68,68,0.15)' : 'rgba(79,70,229,0.15)') : 'var(--bg-card2)',
                  border: `2px solid ${txType === t ? (t === 'deposit' ? 'rgba(16,185,129,0.4)' : t === 'withdraw' ? 'rgba(239,68,68,0.4)' : 'rgba(79,70,229,0.4)') : 'var(--border)'}`,
                  color: txType === t ? (t === 'deposit' ? '#10b981' : t === 'withdraw' ? '#ef4444' : 'var(--primary-light)') : 'var(--text-secondary)',
                  transition: 'var(--transition)',
                }}>
                {t === 'deposit' ? '📥 Deposit' : t === 'withdraw' ? '📤 Withdraw' : '↔️ Transfer'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Amount (USD)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 600 }}>$</span>
                <input className="form-input" style={{ paddingLeft: 28 }} type="number" placeholder="0.00"
                  value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">{txType === 'deposit' ? 'Sender / Source' : 'Recipient'}</label>
              <input className="form-input"
                placeholder={txType === 'deposit' ? 'e.g. Apex Capital' : 'e.g. Legal Services LLC'}
                value={recipient} onChange={e => setRecipient(e.target.value)} />
            </div>
            <div>
              <div className="form-label" style={{ marginBottom: 8 }}>Quick Amounts</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[1000, 5000, 10000, 25000, 50000].map(a => (
                  <button key={a} className="btn btn-secondary btn-sm" onClick={() => setAmount(String(a))}>
                    ${a.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleTx} style={{ width: '100%' }}>
              {txType === 'deposit' ? '📥 Deposit Funds' : txType === 'withdraw' ? '📤 Withdraw Funds' : '↔️ Transfer Funds'}
            </button>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              {['VISA', 'MASTERCARD', 'PAYPAL', 'STRIPE'].map(p => (
                <span key={p} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fund a Deal — Investor only */}
      {tab === 'fund-deal' && isInvestor && (
        <FundDealTab wallet={wallet} doTransaction={doTransaction} />
      )}

      {/* History */}
      {tab === 'history' && (
        <div className="card" id="transaction-history">
          <h3 style={{ marginBottom: 16 }}>📋 Transaction History</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Type</th><th>Amount</th><th>From</th><th>To</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {transactions.map((t, i) => (
                  <tr key={t.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      <span className={`badge ${t.type === 'deposit' ? 'badge-success' : t.type === 'withdraw' ? 'badge-danger' : 'badge-accent'}`}>
                        {t.type === 'deposit' ? '📥' : t.type === 'withdraw' ? '📤' : '↔️'} {t.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: t.type === 'deposit' ? 'var(--success)' : 'var(--danger)', fontFamily: 'Outfit' }}>
                      {t.type === 'deposit' ? '+' : '-'}${t.amount.toLocaleString()}
                    </td>
                    <td>{t.sender}</td>
                    <td>{t.receiver}</td>
                    <td><span className={`badge ${t.status === 'Completed' ? 'badge-success' : 'badge-warning'}`}>{t.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{t.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
