import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuthStore } from '../store/auth'
import { getUsers } from '../api/users'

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
    }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{
          background: '#fff', borderRadius: 20, padding: '44px 40px',
          width: '100%', maxWidth: 420,
          boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
        }}>
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 11,
              background: 'linear-gradient(135deg,#2FFFD0,#00DFA2)',
              display: 'grid', placeItems: 'center', fontSize: 20, color: '#042F35', flexShrink: 0, fontWeight: 800,
            }}>✦</div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>FinanceAI</div>
              <div style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>Agentic AI Finance</div>
            </div>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>Welcome back</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginBottom: 28 }}>Sign in to your account to continue</p>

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
                background: loading ? '#a7f3d0' : 'linear-gradient(135deg,#059669,#047857)',
                color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 14px rgba(5,150,105,0.3)',
                transition: 'opacity 0.15s',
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
