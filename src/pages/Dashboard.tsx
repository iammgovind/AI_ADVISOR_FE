import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { getDashboard, type DashboardData } from '../api/dashboard'
import { useAuthStore } from '../store/auth'
import robotImg from '../images/DashbordRobot.png'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const COLORS = ['#059669','#0D9488','#D97706','#6366F1','#DC2626','#06B6D4','#F97316','#10B981']
const alertColor: Record<string, string> = { ok: '#16A34A', warning: '#D97706', exceeded: '#DC2626' }

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    getDashboard(year, month).then(setData).catch(() => setData(null))
  }, [year, month])

  const trendData = data?.spending_trend.map((t) => ({
    label: `${MONTHS[t.month - 1]} ${t.year}`,
    total: t.total,
  }))

  const mom = data?.expense_summary.month_over_month_change_pct ?? 0

  return (
    <div className="page">
      {/* ── Greeting + Period controls inline ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.02em' }}>
            {getGreeting()}, {user?.full_name?.split(' ')[0] ?? 'User'}! 👋
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your AI finance team is working for you.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: '6px 12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>📅</span>
          <select value={month} onChange={(e) => setMonth(+e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', fontWeight: 600, fontSize: 13, color: 'var(--text)', padding: 0, width: 'auto' }}>
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} min={2020} max={2100}
            style={{ border: 'none', outline: 'none', background: 'transparent', fontWeight: 600, fontSize: 13, color: 'var(--text)', padding: 0, width: 52, textAlign: 'center' }} />
        </div>
      </div>

      {/* ── Stat cards (always visible, above hero) ── */}
      <div className="stat-cards" style={{ marginBottom: 16 }}>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Total Spent</span>
          <span className="stat-value">₹{data?.expense_summary.total_this_month.toFixed(0) ?? 0}</span>
        </div>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Transactions</span>
          <span className="stat-value">{data?.expense_summary.this_month.count ?? 0}</span>
        </div>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">vs Last Month</span>
          <span className="stat-value" style={{ fontSize: 24 }}>
            {mom >= 0 ? '▲' : '▼'} {Math.abs(mom).toFixed(1)}%
          </span>
        </div>
        <div className="stat-card stat-card-teal">
          <span className="stat-label">Top Category</span>
          <span className="stat-value" style={{ fontSize: 20, textTransform: 'capitalize' }}>
            {data?.expense_summary.top_category ?? '—'}
          </span>
        </div>
      </div>

      {/* ── Hero Banner ── */}
      <div style={{
        borderRadius: 16,
        background: 'linear-gradient(135deg, #042F35 0%, #065f46 40%, #0D9488 100%)',
        padding: '20px 28px',
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -30, right: 180, width: 160, height: 160, borderRadius: '50%', background: 'rgba(47,255,208,0.07)', pointerEvents: 'none' }} />

        <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(47,255,208,0.15)', border: '1px solid rgba(47,255,208,0.3)', borderRadius: 20, padding: '3px 10px', marginBottom: 8 }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#2FFFD0', display: 'inline-block' }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: '#2FFFD0', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Powered by Agentic AI</span>
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: 6, letterSpacing: '-0.01em' }}>
            Agentic AI for <span style={{ color: '#2FFFD0' }}>Smarter Finances</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, lineHeight: 1.5, maxWidth: 340, marginBottom: 14 }}>
            Autonomous AI agents that plan, track, invest, and optimize your money.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <NavLink to="/chat" style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 8,
              background: 'linear-gradient(90deg,#2FFFD0,#00DFA2)',
              color: '#042F35', fontSize: 12, fontWeight: 700,
              textDecoration: 'none', boxShadow: '0 4px 14px rgba(47,255,208,0.3)',
            }}>✦ Ask AI Agent</NavLink>
            <NavLink to="/goals" style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 8,
              background: 'rgba(255,255,255,0.08)',
              color: '#fff', fontSize: 12, fontWeight: 600,
              textDecoration: 'none', border: '1.5px solid rgba(255,255,255,0.22)',
            }}>Create a Goal</NavLink>
          </div>
        </div>

        <div style={{ position: 'relative', flexShrink: 0, zIndex: 1 }}>
          {/* Spark glow rings */}
          <div style={{ position: 'absolute', inset: -28, borderRadius: '50%', background: 'radial-gradient(circle,rgba(47,255,208,0.22) 0%,rgba(47,255,208,0.05) 60%,transparent 100%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', inset: -12, borderRadius: '50%', border: '1.5px solid rgba(47,255,208,0.3)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', inset: -44, borderRadius: '50%', border: '1px solid rgba(47,255,208,0.1)', pointerEvents: 'none' }} />
          {/* Spark dots */}
          <div style={{ position: 'absolute', top: 0, right: -4, width: 7, height: 7, borderRadius: '50%', background: '#2FFFD0', boxShadow: '0 0 8px #2FFFD0', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: 8, left: -6, width: 5, height: 5, borderRadius: '50%', background: '#00DFA2', boxShadow: '0 0 6px #00DFA2', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: '40%', right: -10, width: 4, height: 4, borderRadius: '50%', background: '#2FFFD0', boxShadow: '0 0 5px #2FFFD0', pointerEvents: 'none' }} />
          <img src={robotImg} alt="AI Robot" style={{
            height: 130, width: 'auto',
            objectFit: 'contain', position: 'relative', zIndex: 1,
            filter: 'drop-shadow(0 0 24px rgba(47,255,208,0.45))',
            animation: 'robot-float 4s ease-in-out infinite',
            transformStyle: 'preserve-3d',
            perspective: '400px',
            userSelect: 'none',
          }} />
        </div>
      </div>

      {!data ? (
        <p className="empty">No data for this period.</p>
      ) : (
        <>
          {/* ── Budget overview ── */}
          {data.budget_overview.total_budgets > 0 && (
            <>
              <h3>Budget Overview</h3>
              <div className="stat-cards" style={{ marginBottom: 14 }}>
                <div className="stat-card">
                  <span className="stat-label">Utilization</span>
                  <span className="stat-value">{data.budget_overview.overall_utilization_pct.toFixed(1)}%</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Exceeded</span>
                  <span className="stat-value" style={{ color: 'var(--danger)' }}>{data.budget_overview.exceeded}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Warning</span>
                  <span className="stat-value" style={{ color: 'var(--warning)' }}>{data.budget_overview.warning}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">On Track</span>
                  <span className="stat-value" style={{ color: 'var(--success)' }}>{data.budget_overview.ok}</span>
                </div>
              </div>

              {data.budget_overview.alerts.length > 0 && (
                <div className="budget-alerts">
                  {data.budget_overview.alerts.map((a) => (
                    <div key={a.budget_id} className="budget-alert-row">
                      <span className={`badge badge-${a.category}`}>{a.category}</span>
                      <span className={`alert-badge alert-${a.alert}`}>{a.alert}</span>
                      <div className="progress-track" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${Math.min(a.utilization_pct, 100)}%`, background: alertColor[a.alert] }} />
                      </div>
                      <span style={{ color: alertColor[a.alert], fontSize: 13, whiteSpace: 'nowrap' }}>
                        {a.utilization_pct.toFixed(1)}% — ₹{a.spent.toFixed(0)} / ₹{a.limit_amount.toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── Spending trend ── */}
          <h3>Spending Trend</h3>
          <div className="chart-card" style={{ marginBottom: 20 }}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [`₹${Number(v).toFixed(0)}`, 'Spent']}
                  contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: 13 }}
                />
                <Area type="monotone" dataKey="total" stroke="#059669" fill="url(#trendGrad)" strokeWidth={2.5} dot={{ fill: '#059669', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* ── Category breakdown ── */}
          <h3>Category Breakdown</h3>
          <div className="charts-grid">
            <div className="chart-card">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.category_breakdown} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <XAxis dataKey="category" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v) => [`₹${Number(v).toFixed(0)}`, 'Total']}
                    contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: 13 }}
                  />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                    {data.category_breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <div className="category-table">
                <table>
                  <thead>
                    <tr><th>Category</th><th>Total</th><th>Count</th></tr>
                  </thead>
                  <tbody>
                    {data.category_breakdown.map((c) => (
                      <tr key={c.category}>
                        <td className="capitalize">{c.category}</td>
                        <td>₹{c.total.toFixed(0)}</td>
                        <td>{c.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
