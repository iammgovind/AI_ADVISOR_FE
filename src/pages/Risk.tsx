import { useEffect, useState } from 'react'
import { getRiskAssessment, type RiskAssessment } from '../api/risk'

const levelColor: Record<string, string> = {
  conservative: '#0D9488',
  moderate: '#059669',
  aggressive: '#2FFFD0',
}

const allocationColors: Record<string, string> = {
  equity: '#6366f1',
  debt: '#22d3ee',
  gold: '#f59e0b',
  cash: '#10b981',
}

export default function Risk() {
  const [data, setData] = useState<RiskAssessment | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getRiskAssessment()
      .then(setData)
      .catch((err: unknown) => {
        const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
        setError(detail ?? 'Failed to load risk assessment')
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><p className="text-muted">Analyzing your financial profile...</p></div>
  if (error) return <div className="page"><p className="error">{error}</p></div>
  if (!data) return null

  const color = levelColor[data.risk_level] ?? '#6366f1'
  const breakdown = Object.entries(data.score_breakdown) as [string, number][]
  const allocation = Object.entries(data.recommended_allocation) as [string, number][]

  return (
    <div className="page">
      <h2>Risk Assessment</h2>

      {/* Score hero */}
      <div style={{
        background: 'linear-gradient(135deg,#042F35 0%,#034744 55%,#007D65 100%)',
        borderRadius: 16, padding: '28px 32px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 28,
        border: '1px solid rgba(47,255,208,0.2)',
        boxShadow: '0 4px 24px rgba(4,47,53,0.2)',
      }}>
        {/* Circular score */}
        <div style={{ flexShrink: 0, position: 'relative', width: 110, height: 110 }}>
          <svg width="110" height="110" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8"/>
            <circle cx="55" cy="55" r="48" fill="none" stroke="url(#scoreGrad)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(data.risk_score / 100) * 301.6} 301.6`}
              transform="rotate(-90 55 55)"
            />
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2FFFD0"/>
                <stop offset="100%" stopColor="#00DFA2"/>
              </linearGradient>
            </defs>
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 28, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{data.risk_score}</span>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>/100</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{
            display: 'inline-block', fontSize: 11, fontWeight: 800,
            padding: '4px 14px', borderRadius: 20,
            background: 'linear-gradient(90deg,#2FFFD0,#00DFA2)',
            color: '#042F35', letterSpacing: '0.1em', width: 'fit-content',
          }}>{data.risk_level.toUpperCase()}</span>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 1.65, maxWidth: 480, margin: 0 }}>{data.description}</p>
        </div>
      </div>

      {/* Warnings */}
      {data.warnings.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          {data.warnings.map((w, i) => (
            <div key={i} style={{ background: 'rgba(13,148,136,0.08)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: 8, padding: '10px 14px', color: '#0D9488', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              {w}
            </div>
          ))}
        </div>
      )}

      <div className="risk-grid">
        {/* Score breakdown */}
        <div className="chart-card">
          <h3>Score Breakdown</h3>
          <div className="breakdown-list">
            {breakdown.map(([key, val]) => (
              <div key={key} className="breakdown-row">
                <div className="breakdown-label">
                  <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                  <span style={{ color }}>{val}<span className="text-muted">/25</span></span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${(val / 25) * 100}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended allocation */}
        <div className="chart-card">
          <h3>Recommended Allocation</h3>
          <div className="allocation-bars">
            {allocation.map(([key, pct]) => (
              <div key={key} className="allocation-row">
                <div className="breakdown-label">
                  <span className="capitalize" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: allocationColors[key] ?? '#6366f1', display: 'inline-block' }} />
                    {key}
                  </span>
                  <span style={{ color: allocationColors[key] ?? '#6366f1', fontWeight: 700 }}>{pct}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: allocationColors[key] ?? '#6366f1' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="risk-grid">
        {/* Suitable investments */}
        <div className="chart-card">
          <h3>Suitable Investments</h3>
          <div className="suitable-list">
            {data.suitable_investments.map((inv, i) => (
              <div key={i} className="suitable-item">
                <span className="suitable-dot" style={{ background: color }} />
                {inv}
              </div>
            ))}
          </div>
        </div>

        {/* Profile summary */}
        <div className="chart-card">
          <h3>Profile Summary</h3>
          <div className="category-table">
            <table>
              <tbody>
                <tr><td className="text-muted">Monthly Expense</td><td>₹{data.profile_summary.monthly_expense.toLocaleString()}</td></tr>
                <tr><td className="text-muted">Total Budget</td><td>₹{data.profile_summary.total_budget.toLocaleString()}</td></tr>
                <tr>
                  <td className="text-muted">Budget Utilization</td>
                  <td style={{ color: data.profile_summary.budget_utilization_pct > 100 ? 'var(--danger)' : 'var(--success)' }}>
                    {data.profile_summary.budget_utilization_pct.toFixed(1)}%
                  </td>
                </tr>
                <tr><td className="text-muted">Total Goals</td><td>{data.profile_summary.total_goals}</td></tr>
                <tr><td className="text-muted">Avg Goal Progress</td><td>{data.profile_summary.avg_goal_progress_pct}%</td></tr>
                <tr><td className="text-muted">Holdings</td><td>{data.profile_summary.total_holdings}</td></tr>
                <tr>
                  <td className="text-muted">Portfolio P&L</td>
                  <td style={{ color: data.profile_summary.portfolio_pl_pct >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {data.profile_summary.portfolio_pl_pct}%
                  </td>
                </tr>
                <tr>
                  <td className="text-muted">Investment Types</td>
                  <td>{data.profile_summary.investment_types.length ? data.profile_summary.investment_types.join(', ') : '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
