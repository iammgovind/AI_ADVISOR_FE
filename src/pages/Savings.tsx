import React, { useEffect, useState } from 'react'
import { getSavingsPlan, type SavingsPlan } from '../api/savings'

export default function Savings() {
  const [data, setData] = useState<SavingsPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getSavingsPlan()
      .then(setData)
      .catch((err: unknown) => {
        const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
        setError(detail ?? 'Failed to load savings plan')
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><p className="text-muted">Building your savings plan...</p></div>
  if (error) return <div className="page"><p className="error">{error}</p></div>
  if (!data) return null

  const capacityColor = data.savings_capacity >= 0 ? 'var(--success)' : 'var(--danger)'
  const rateColor = data.savings_rate_pct >= 30 ? 'var(--success)' : data.savings_rate_pct >= 0 ? '#f59e0b' : 'var(--danger)'
  const efPct = Math.min(100, (data.monthly_allocation.emergency_fund / (data.emergency_fund.target || 1)) * 100)

  return (
    <div className="page">
      <h2>Savings Plan</h2>

      {/* Top stat cards */}
      <div className="stat-cards">
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Savings Capacity</span>
          <span className="stat-value" style={{ fontSize: 20 }}>
            {data.savings_capacity >= 0 ? '+' : ''}₹{data.savings_capacity.toLocaleString()}
          </span>
        </div>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Savings Rate</span>
          <span className="stat-value" style={{ fontSize: 20 }}>
            {data.savings_rate_pct.toFixed(1)}%
          </span>
        </div>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Monthly Expense</span>
          <span className="stat-value" style={{ fontSize: 20 }}>₹{data.monthly_expense.toLocaleString()}</span>
        </div>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Total Budget</span>
          <span className="stat-value" style={{ fontSize: 20 }}>₹{data.total_budget.toLocaleString()}</span>
        </div>
      </div>

      {/* Recommendations */}
      {data.recommendations.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          {data.recommendations.map((r, i) => {
            const isSuccess = r.startsWith('✅')
            const isWarning = r.startsWith('⚠️')
            const bg = isSuccess ? 'rgba(22,163,74,0.1)' : isWarning ? 'rgba(13,148,136,0.1)' : 'rgba(5,150,105,0.1)'
            const border = isSuccess ? 'rgba(22,163,74,0.3)' : isWarning ? 'rgba(13,148,136,0.3)' : 'rgba(5,150,105,0.3)'
            const color = isSuccess ? '#16A34A' : isWarning ? '#0D9488' : '#059669'
            const icon = isSuccess
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              : isWarning
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            const text = r.replace(/^(✅|⚠️|ℹ️)\s*/, '')
            return (
              <div key={i} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 8, padding: '10px 14px', color, fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                {icon}{text}
              </div>
            )
          })}
        </div>
      )}

      <div className="risk-grid">
        {/* Monthly allocation */}
        <div className="chart-card">
          <h3>Monthly Allocation</h3>
          <div className="breakdown-list">
            {([
              { label: 'Goals', value: data.monthly_allocation.goals, color: '#6366f1' },
              { label: 'Emergency Fund', value: data.monthly_allocation.emergency_fund, color: '#f59e0b' },
              { label: 'Investable Surplus', value: data.monthly_allocation.investable_surplus, color: '#10b981' },
            ] as const).map((item) => (
              <div key={item.label} className="breakdown-row">
                <div className="breakdown-label">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, display: 'inline-block' }} />
                    {item.label}
                  </span>
                  <span style={{ color: item.color, fontWeight: 600 }}>₹{item.value.toLocaleString()}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{
                    width: data.monthly_allocation.total_allocated > 0
                      ? `${(item.value / data.monthly_allocation.total_allocated) * 100}%`
                      : '0%',
                    background: item.color
                  }} />
                </div>
              </div>
            ))}
            <div className="savings-total-row">
              <span className="text-muted">Total Allocated</span>
              <span style={{ fontWeight: 700 }}>₹{data.monthly_allocation.total_allocated.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Emergency fund */}
        <div className="chart-card">
          <h3>Emergency Fund</h3>
          <div className="ef-status">
            <span className={`alert-badge ${data.emergency_fund.status === 'sufficient' ? 'alert-ok' : 'alert-warning'}`}>
              {data.emergency_fund.status}
            </span>
          </div>
          <div className="breakdown-list" style={{ marginTop: 16 }}>
            <div className="breakdown-row">
              <div className="breakdown-label">
                <span className="text-muted">Target</span>
                <span>₹{data.emergency_fund.target.toLocaleString()}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${efPct}%`, background: '#f59e0b' }} />
              </div>
            </div>
          </div>
          <div className="category-table" style={{ marginTop: 16 }}>
            <table>
              <tbody>
                <tr><td className="text-muted">Monthly Contribution</td><td>₹{data.emergency_fund.monthly_contribution_suggested.toLocaleString()}</td></tr>
                <tr><td className="text-muted">Months to Build</td><td>{data.emergency_fund.months_to_build}</td></tr>
                <tr><td className="text-muted">3M Avg Expense</td><td>₹{data.avg_monthly_expense_3m.toLocaleString()}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Goal plans */}
      {data.goal_plans.length > 0 && (
        <>
          <h3>Goal-wise Savings Plan</h3>
          <div className="category-table">
            <table>
              <thead>
                <tr><th>Goal</th><th>Remaining</th><th>Months Left</th><th>Monthly Required</th><th>Feasible</th></tr>
              </thead>
              <tbody>
                {data.goal_plans.map((g) => (
                  <React.Fragment key={g.goal_id}>
                    <tr>
                      <td>
                        <div style={{ fontWeight: 600 }}>{g.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Target: {g.target_date}</div>
                      </td>
                      <td>₹{g.remaining_amount.toLocaleString()}</td>
                      <td>{g.months_left ?? g.months_remaining}</td>
                      <td style={{ fontWeight: 600 }}>₹{(g.monthly_saving_needed ?? g.monthly_required).toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                      <td>
                        <span className={`alert-badge ${g.feasible ? 'alert-ok' : 'alert-exceeded'}`}>
                          {g.feasible ? 'Yes' : 'No'}
                        </span>
                      </td>
                    </tr>
                    {!g.feasible && g.suggestion?.message && (
                      <tr>
                        <td colSpan={5} style={{ fontSize: 12, paddingTop: 0, paddingBottom: 8 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(5,150,105,0.1)', border: '1px solid rgba(5,150,105,0.25)', borderRadius: 6, padding: '4px 10px', color: '#059669', fontWeight: 600 }}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                            {g.suggestion.message}
                          </span>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
