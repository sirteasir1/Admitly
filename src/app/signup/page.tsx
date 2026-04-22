'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

function SignUpForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signUp, user, loading } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState<'form' | 'success'>('form')
  const next = searchParams.get('next') || '/profile'

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => { if (!loading && user && step === 'form') router.push(next) }, [user, loading, router, next, step])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter your name'); return }
    if (!email || !password) { setError('Please fill in all fields'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setSubmitting(true); setError('')
    const result = await signUp(name.trim(), email, password)
    if (result.ok) {
      setStep('success')
      setTimeout(() => router.push(next), 1800)
    } else {
      setError(result.error || 'Sign up failed')
      setSubmitting(false)
    }
  }

  const PERKS = [
    { icon: '🗺️', text: 'Personalized 8-month admission roadmap' },
    { icon: '📊', text: 'Real-time admission probability by university' },
    { icon: '📄', text: 'AI SOP, CV & recommendation letter generator' },
    { icon: '🎓', text: '37+ universities across 12 countries' },
  ]

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 80, position: 'relative' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#1e0a5c', top: -100, right: -100 }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#0e3b2c', bottom: -100, left: -80, animationDelay: '4s' }} />
      </div>
      <div className="dot-grid" style={{ position: 'fixed', inset: 0, opacity: 0.4 }} />

      <div style={{ width: '100%', maxWidth: 860, padding: '0 24px', position: 'relative', opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s ease', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <div style={{ width: 42, height: 42, borderRadius: 13, background: 'linear-gradient(135deg, #4ade80, #22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: '#000', boxShadow: '0 0 24px rgba(74,222,128,0.35)' }}>A</div>
            <span style={{ fontSize: 20, fontWeight: 700 }}>AdmitAI</span>
          </div>
          <h1 style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-1.5px', fontFamily: '"DM Serif Display", serif', marginBottom: 14, lineHeight: 1.1 }}>
            Start your journey<br />
            <span style={{ background: 'linear-gradient(135deg, #4ade80, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>to your dream uni</span>
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', marginBottom: 32, lineHeight: 1.6 }}>Join 12,400+ students who used AdmitAI to get into top universities worldwide.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PERKS.map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>{p.icon}</div>
                <span style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.6)' }}>{p.text}</span>
              </div>
            ))}
          </div>
        </div>

        {step === 'success' ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Welcome, {name}!</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginBottom: 20 }}>Account created! Redirecting to your profile...</p>
            <div style={{ width: '100%', height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'linear-gradient(90deg, #4ade80, #22d3ee)', animation: 'grow 1.8s linear forwards', borderRadius: 2 }} />
            </div>
            <style>{`@keyframes grow { from { width: 0; } to { width: 100%; } }`}</style>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Create your account</h2>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>Free forever · No credit card required</p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                <input className="glass-input" placeholder="Aisha Bekova" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</label>
                <input className="glass-input" type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Password</label>
                <input className="glass-input" type="password" placeholder="min 6 characters" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
              </div>
              {error && <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: 13 }}>{error}</div>}
              <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: submitting ? 0.7 : 1 }}>
                {submitting ? <><span style={{ width: 16, height: 16, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />Creating account...</> : 'Create Free Account →'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
              Already have an account? <Link href="/signin" style={{ color: '#4ade80', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  )
}

export default function SignUp() {
  return <Suspense><SignUpForm /></Suspense>
}
