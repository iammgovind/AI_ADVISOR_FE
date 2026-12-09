import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../api/auth'

export default function Register() {
  const [form, setForm] = useState({ email: '', password: '', full_name: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await register(form.email, form.password, form.full_name)
      navigate('/login')
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(detail ?? 'Registration failed')
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(180deg,#042F35 0%,#034744 55%,#007D65 100%)',
      padding: '24px',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, padding: '44px 40px',
        width: '100%', maxWidth: 420,
        boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
      }}>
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

        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>Create account</h1>
        <p style={{ color: '#64748B', fontSize: 13, marginBottom: 28 }}>Start your AI-powered finance journey</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Full Name</label>
            <input placeholder="Your full name" value={form.full_name} onChange={set('full_name')} required
              style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '11px 14px', fontSize: 14, color: '#0F172A', outline: 'none' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Email address</label>
            <input placeholder="you@example.com" type="email" value={form.email} onChange={set('email')} required
              style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '11px 14px', fontSize: 14, color: '#0F172A', outline: 'none' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Password</label>
            <input placeholder="••••••••" type="password" value={form.password} onChange={set('password')} required
              style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '11px 14px', fontSize: 14, color: '#0F172A', outline: 'none' }} />
          </div>
          {error && <p style={{ color: '#DC2626', fontSize: 13, margin: 0 }}>{error}</p>}
          <button type="submit" style={{
            marginTop: 4, padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            background: 'linear-gradient(135deg,#059669,#047857)',
            color: '#fff', border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(5,150,105,0.3)',
          }}>
            Create Account
          </button>
        </form>

        <p style={{ textAlign: 'center', color: '#64748B', fontSize: 13, marginTop: 20 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#059669', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  )
}
