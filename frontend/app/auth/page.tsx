'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { api, saveSession } from '@/lib/api'

export default function AuthPage() {
  const router = useRouter()
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Login fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register fields
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!loginEmail || !loginPassword) return setError('Please fill all fields.')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email: loginEmail, password: loginPassword })
      saveSession(data.data.accessToken, data.data.refreshToken, data.data.user)
      toast.success('Welcome back!')
      router.push('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!regName || !regEmail || !regPassword) return setError('Please fill all fields.')
    if (regPassword.length < 6) return setError('Password must be at least 6 characters.')
    if (!/\d/.test(regPassword)) return setError('Password must contain a number.')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', { name: regName, email: regEmail, password: regPassword })
      saveSession(data.data.accessToken, data.data.refreshToken, data.data.user)
      toast.success('Account created!')
      router.push('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">

      {/* BG glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(200,255,0,0.06) 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-md animate-fade-up">

        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="font-display text-6xl tracking-wider mb-2" style={{ color: '#c8ff00' }}>
            TASKFLOW
          </h1>
          <p className="text-xs text-[#444460] tracking-widest uppercase">
            Scalable · Secure · Role-Based
          </p>
        </div>

        {/* Card */}
        <div className="card p-8">

          {/* Tabs */}
          <div className="flex gap-1 mb-7 p-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.4)' }}>
            {(['login', 'register'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError('') }}
                className="flex-1 py-2.5 rounded-md text-xs uppercase tracking-widest transition-all"
                style={{
                  background: tab === t ? '#c8ff00' : 'transparent',
                  color: tab === t ? '#0a0a10' : '#444460',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg text-xs"
              style={{ background: 'rgba(255,77,28,0.1)', border: '1px solid rgba(255,77,28,0.25)', color: '#ff7755' }}>
              {error}
            </div>
          )}

          {/* LOGIN */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="form-label">Email</label>
                <input type="email" className="input-base" placeholder="you@example.com"
                  value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Password</label>
                <input type="password" className="input-base" placeholder="••••••••"
                  value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn-volt w-full justify-center mt-2" disabled={loading}>
                {loading ? <><span className="spinner" />Signing in...</> : 'Sign In →'}
              </button>
              <p className="text-center text-xs text-[#333355] mt-3">
                Demo: admin@demo.com / admin123
              </p>
            </form>
          )}

          {/* REGISTER */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="form-label">Full Name</label>
                <input type="text" className="input-base" placeholder="John Doe"
                  value={regName} onChange={e => setRegName(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input type="email" className="input-base" placeholder="you@example.com"
                  value={regEmail} onChange={e => setRegEmail(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Password</label>
                <input type="password" className="input-base" placeholder="Min 6 chars + number"
                  value={regPassword} onChange={e => setRegPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn-volt w-full justify-center mt-2" disabled={loading}>
                {loading ? <><span className="spinner" />Creating account...</> : 'Create Account →'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[#22222a] text-xs mt-6">
          JWT Auth · RBAC · REST API v1
        </p>
      </div>
    </div>
  )
}
