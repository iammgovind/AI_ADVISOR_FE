import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuthStore } from '../store/auth'
import { getUsers } from '../api/users'

import robotImg from '../images/Robot.png'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const tokens = await login(email, password)
      localStorage.setItem('access_token', tokens.access_token)
      localStorage.setItem('refresh_token', tokens.refresh_token)
      const users = await getUsers()
      const me = users.find((u) => u.email === email) ?? null
      setUser(me)
      navigate('/dashboard')
    } catch {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(180deg,#042F35 0%,#034744 55%,#007D65 100%)',
      overflow: 'hidden', height: '100vh',
    }}>
      {/* Left panel — image */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '48px', position: 'relative', overflow: 'hidden',
      }} className="auth-left-panel">
        {/* decorative circles */}
        <div style={{ position: 'absolute', top: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'rgba(47,255,208,0.06)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, right: -40, width: 350, height: 350, borderRadius: '50%', background: 'rgba(47,255,208,0.04)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'left', maxWidth: 420, width: '100%' }}>
          {/* Text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 40, textAlign: 'left' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(47,255,208,0.15)', border: '1px solid rgba(47,255,208,0.3)', borderRadius: 20, padding: '3px 10px', marginBottom: 16, width: 'fit-content' }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#2FFFD0', display: 'inline-block' }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: '#2FFFD0', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Powered by Agentic AI</span>
            </div>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff', marginBottom: 14, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
              Agentic AI for<br /><span style={{ color: '#2FFFD0' }}>Smarter Finances</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 1.8, maxWidth: 340 }}>
              Autonomous AI agents that plan, track, invest, and optimize your money — so you can focus on what matters.
            </p>
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 40 }}>
            {[{ val: '10K+', label: 'Users' }, { val: '₹2.4M', label: 'Managed' }, { val: '99%', label: 'Uptime' }].map((s) => (
              <div key={s.label} style={{ background: 'rgba(47,255,208,0.08)', border: '1px solid rgba(47,255,208,0.2)', borderRadius: 12, padding: '12px 18px', textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#2FFFD0' }}>{s.val}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Feature pills */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {['Plan', 'Track', 'Invest', 'Optimize'].map((t) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, padding: '6px 14px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2FFFD0', display: 'inline-block' }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 500 }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width: '420px', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px 36px',
        background: '#fff',
        borderRadius: '24px 0 0 24px',
        overflowY: 'auto',
        position: 'relative',
      }}>
        <div style={{ width: '100%', position: 'relative', zIndex: 1 }}>
          {/* Brand + Robot row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 11,
                background: 'linear-gradient(135deg,#2FFFD0,#00DFA2)',
                display: 'grid', placeItems: 'center', fontSize: 20, color: '#042F35', flexShrink: 0, fontWeight: 800,
              }}>✦</div>
              <div>
                <div style={{
                  fontSize: 17, fontWeight: 800, lineHeight: 1.2,
                  background: 'linear-gradient(90deg,#042F35,#0D9488,#2FFFD0,#0D9488,#042F35)',
                  backgroundSize: '300% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  animation: 'nav-shimmer 4s linear infinite',
                }}>FinanceAI</div>
                <div style={{
                  fontSize: 11, fontWeight: 500,
                  background: 'linear-gradient(90deg,#64748B,#0D9488,#059669,#0D9488,#64748B)',
                  backgroundSize: '300% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  animation: 'nav-shimmer 5s linear infinite',
                }}>Agentic AI Finance</div>
              </div>
            </div>
            <img src={robotImg} alt="AI" style={{
              width: 140, height: 'auto',
              filter: 'drop-shadow(0 0 16px rgba(4,47,53,0.2))',
              animation: 'robot-float 3.5s ease-in-out infinite',
              flexShrink: 0,
              position: 'absolute',
              right: -20,
              top: -10,
              opacity: 0.95,
              zIndex: 0,
              pointerEvents: 'none',
            }} />
          </div>

          <h1 style={{
            fontSize: 26, fontWeight: 800, marginBottom: 6,
            background: 'linear-gradient(90deg,#042F35,#0D9488,#2FFFD0,#0D9488,#042F35)',
            backgroundSize: '300% auto',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'nav-shimmer 4s linear infinite',
          }}>Welcome back</h1>
          <p style={{
            fontSize: 13, marginBottom: 28,
            background: 'linear-gradient(90deg,#64748B,#0D9488,#059669,#0D9488,#64748B)',
            backgroundSize: '300% auto',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'nav-shimmer 6s linear infinite',
          }}>Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Email address</label>
              <input
                placeholder="you@example.com" type="email"
                value={email} onChange={(e) => setEmail(e.target.value)} required
                style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '11px 14px', fontSize: 14, color: '#0F172A', outline: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Password</label>
              <input
                placeholder="••••••••" type="password"
                value={password} onChange={(e) => setPassword(e.target.value)} required
                style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '11px 14px', fontSize: 14, color: '#0F172A', outline: 'none' }}
              />
            </div>
            {error && <p style={{ color: '#DC2626', fontSize: 13, margin: 0 }}>{error}</p>}
            <button
              type="submit" disabled={loading}
              style={{
                marginTop: 4, padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 700,
                background: loading ? '#a7f3d0' : 'linear-gradient(135deg,#042F35,#0D9488)',
                color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 14px rgba(4,47,53,0.3)',
              }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#64748B', fontSize: 13, marginTop: 20 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#059669', fontWeight: 600, textDecoration: 'none' }}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
