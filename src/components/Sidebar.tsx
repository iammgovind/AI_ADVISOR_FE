import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { logout as logoutRequest } from '../api/auth'
import { useState, useEffect } from 'react'
import robotImg from '../images/Robot.png'
import { getMe, updateMe } from '../api/users'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> },
  { to: '/expenses', label: 'Expenses', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 6v2m0 8v2"/></svg> },
  { to: '/budgets', label: 'Budgets', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/><path d="M22 2 12 12"/></svg> },
  { to: '/goals', label: 'Goals', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> },
  { to: '/investments', label: 'Investments', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg> },
  { to: '/chat', label: '🤖 Agent Chat', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
  { to: '/risk', label: 'Risk', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
  { to: '/savings', label: 'Savings', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg> },
  { to: '/analytics', label: 'Analytics', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> },
]

export default function Sidebar() {
  const { user, setUser, logout: clearSession } = useAuthStore()
  const navigate = useNavigate()
  const [editIncome, setEditIncome] = useState(false)
  const [incomeVal, setIncomeVal] = useState('')

  useEffect(() => {
    getMe().then((me) => {
      setUser(me)
      setIncomeVal(me.monthly_income ? String(me.monthly_income) : '')
    }).catch(() => {})
  }, [])

  const handleSaveIncome = async (e: React.FormEvent) => {
    e.preventDefault()
    const updated = await updateMe({ monthly_income: Number(incomeVal) })
    setUser(updated)
    setEditIncome(false)
  }

  const handleLogout = async () => {
    try { await logoutRequest() } finally { clearSession(); navigate('/login') }
  }

  const initials = user?.full_name
    ?.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() ?? 'U'

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#042F35" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-name">FinanceAI</span>
          <span className="sidebar-brand-sub">Agentic AI Finance</span>
        </div>
      </div>

      {/* Nav */}
      <nav>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            {({ isActive }) => (
              <>
                <span style={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{l.icon}</span>
                <span style={isActive ? {
                  color: '#042F35', fontWeight: 700, WebkitTextFillColor: '#042F35',
                } : {
                  background: 'linear-gradient(90deg,#a8f0e0,#fff,#2FFFD0,#fff,#a8f0e0)',
                  backgroundSize: '300% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  animation: 'nav-shimmer 4s linear infinite',
                }}>{l.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div style={{ marginBottom: 8, fontSize: 12 }}>
          {editIncome ? (
            <form onSubmit={handleSaveIncome} style={{ display: 'flex', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '0 8px', flex: 1 }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>₹</span>
                <input
                  type="text" inputMode="decimal" value={incomeVal}
                  onChange={(e) => setIncomeVal(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="Monthly income" autoFocus
                  style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 12, padding: '6px 4px', width: '100%', boxShadow: 'none' }}
                />
              </div>
              <button type="submit" style={{ padding: '4px 10px', fontSize: 12, borderRadius: 7 }}>✓</button>
              <button type="button" onClick={() => setEditIncome(false)} style={{ padding: '4px 8px', fontSize: 12, borderRadius: 7, background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.4)', transform: 'none', boxShadow: 'none' }}>✕</button>
            </form>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'rgba(255,255,255,0.4)' }}>
              <span style={{ fontSize: 11 }}>Income: <strong style={{ color: 'rgba(255,255,255,0.75)' }}>{user?.monthly_income ? `₹${Number(user.monthly_income).toLocaleString()}` : 'Not set'}</strong></span>
              <button onClick={() => setEditIncome(true)} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: 12, padding: '2px 6px', cursor: 'pointer', transform: 'none', boxShadow: 'none' }}>✏️</button>
            </div>
          )}
        </div>
        <div className="account-row">
          <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0, flex: 1, textDecoration: 'none', color: 'inherit' }}>
            <img src={robotImg} alt="avatar" style={{
              width: 32, height: 32, borderRadius: '50%',
              objectFit: 'cover', flexShrink: 0,
              border: '2px solid rgba(47,255,208,0.5)',
              background: 'linear-gradient(135deg,#042F35,#0D9488)',
            }} />
            <div className="account-details">
              <span className="user-name">{user?.full_name}</span>
              <span className="user-role">My Profile</span>
            </div>
          </NavLink>
          <button onClick={handleLogout} className="logout-btn" title="Log out" aria-label="Log out">↗</button>
        </div>
      </div>
    </aside>
  )
}
