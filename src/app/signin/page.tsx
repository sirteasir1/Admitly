'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signIn, user, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)
  const next = searchParams.get('next') || '/profile'

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => { if (!loading && user) router.push(next) }, [user, loading, router, next])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Please fill in all fields'); return }
    setSubmitting(true); setError('')
    const result = await signIn(email, password)
    if (result.ok) {
      router.push(next)
    } else {
      setError(result.error || 'Sign in failed')
      setSubmitting(false)
    }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 80, position: 'relative' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#0e3b2c', top: -100, left: -100 }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#1e0a5c', bottom: -100, right: -80, animationDelay: '5s' }} />
      </div>
      <div className="dot-grid" style={{ position: 'fixed', inset: 0, opacity: 0.4 }} />

      <div style={{ width: '100%', maxWidth: 440, padding: '0 24px', position: 'relative', opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, #4ade80, #22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, color: '#000', margin: '0 auto 16px', boxShadow: '0 0 30px rgba(74,222,128,0.4)' }}>A</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-1px', fontFamily: '"DM Serif Display", serif', marginBottom: 6 }}>Welcome back</h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>Sign in to access your roadmap & documents</p>
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 6 }}>Email</label>
              <input className="glass-input" type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 6 }}>Password</label>
              <input className="glass-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            {error && <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: 13 }}>{error}</div>}
            <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: submitting ? 0.7 : 1 }}>
              {submitting ? <><span style={{ width: 16, height: 16, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />Signing in...</> : 'Sign In →'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
            No account? <Link href={`/signup?next=${next}`} style={{ color: '#4ade80', fontWeight: 600, textDecoration: 'none' }}>Sign up free →</Link>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  )
}

export default function SignIn() {
  return <Suspense><SignInForm /></Suspense>
}
