'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Reveal from '@/components/Reveal'
import { useAuth } from '@/context/AuthContext'
import { saveUserProfile, saveRoadmapData, getUserCertificates, uploadCertificate, deleteCertificate, UploadedFile } from '@/lib/db'
import { generateRoadmap, analyzeProfile } from '@/lib/gemini'
import AuthGuard from '@/components/AuthGuard'

const COUNTRIES = ['Kazakhstan','Uzbekistan','Kyrgyzstan','Tajikistan','Turkmenistan','Russia','Ukraine','Georgia','Azerbaijan','Armenia','India','Pakistan','China','Indonesia','Nigeria','Ghana','Egypt','Brazil','Colombia','Other']
const TARGET_COUNTRIES = ['USA','Canada','Germany','UK','Netherlands','Singapore','Australia','Switzerland','Sweden','South Korea','Japan','Finland']
const PROGRAMS = ['Computer Science','Data Science','Artificial Intelligence','Software Engineering','Electrical Engineering','Mechanical Engineering','Business / MBA','Economics','Medicine','Law','Architecture','Design','Physics','Mathematics','Biology','Chemistry','Other']

const TABS = ['Profile', 'Academic', 'Countries', 'Roadmap', 'Documents']

function formatBytes(b: number) {
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB'
  return (b / (1024 * 1024)).toFixed(1) + ' MB'
}

function fileIcon(type: string) {
  if (type.includes('pdf')) return '📄'
  if (type.includes('image')) return '🖼️'
  if (type.includes('word') || type.includes('document')) return '📝'
  return '📎'
}

function ProfileContent() {
  const router = useRouter()
  const { user, updateUserProfile, refreshProfile } = useAuth()
  const [tab, setTab] = useState(0)
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState('')
  const [error, setError] = useState('')
  const [saveMsg, setSaveMsg] = useState('')
  const [form, setForm] = useState({
    name: '', country: '', gpa: '', ielts: '', toefl: '',
    activities: '', targetCountries: [] as string[],
    dreamUniversity: '', program: '',
  })
  const [chance, setChance] = useState(0)

  // Documents tab state
  const [certs, setCerts] = useState<UploadedFile[]>([])
  const [certsLoading, setCertsLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load profile
  useEffect(() => {
    if (!user) return
    const p = user.profile
    setForm({
      name: p?.name || user.name || '',
      country: p?.country || '',
      gpa: p?.gpa || '',
      ielts: p?.ielts || '',
      toefl: p?.toefl || '',
      activities: p?.activities || '',
      targetCountries: p?.targetCountries || [],
      dreamUniversity: p?.dreamUniversity || '',
      program: (p as any)?.program || '',
    })
  }, [user])

  // Load certs when switching to Documents tab
  useEffect(() => {
    if (tab === 4 && user) loadCerts()
  }, [tab, user])

  const loadCerts = async () => {
    if (!user) return
    setCertsLoading(true)
    try {
      const data = await getUserCertificates(user.uid)
      setCerts(data)
    } catch (e) { console.error(e) }
    setCertsLoading(false)
  }

  // Live chance calc
  useEffect(() => {
    const gpa = parseFloat(form.gpa) || 0
    const ielts = parseFloat(form.ielts) || 0
    const acts = form.activities.split(',').filter(s => s.trim()).length
    const base = Math.min(93, Math.round((gpa / 4.0) * 42 + (ielts / 9.0) * 33 + Math.min(acts, 5) * 3 + 2))
    let v = chance
    const timer = setInterval(() => {
      v = v < base ? Math.min(base, v + 3) : v > base ? Math.max(base, v - 3) : base
      setChance(v)
      if (v === base) clearInterval(timer)
    }, 20)
    return () => clearInterval(timer)
  }, [form.gpa, form.ielts, form.activities])

  const update = (k: string, v: string | string[]) => setForm(p => ({ ...p, [k]: v }))
  const toggleTarget = (c: string) => update('targetCountries',
    form.targetCountries.includes(c) ? form.targetCountries.filter(x => x !== c) : [...form.targetCountries, c])

  const saveToFirebase = async () => {
    if (!user) return
    setSaving(true)
    try {
      await saveUserProfile(user.uid, {
        uid: user.uid, name: form.name, country: form.country,
        gpa: form.gpa, ielts: form.ielts, toefl: form.toefl,
        activities: form.activities, targetCountries: form.targetCountries,
        dreamUniversity: form.dreamUniversity, program: form.program,
      } as any)
      await refreshProfile()
      setSaveMsg('Saved ✓')
      setTimeout(() => setSaveMsg(''), 2000)
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const handleGenerate = async () => {
    setGenerating(true); setError('')
    try {
      await saveToFirebase()
      const [analysis, roadmap] = await Promise.all([
        analyzeProfile({
          gpa: form.gpa || '0', ielts: form.ielts || '0',
          activities: form.activities || 'None',
          targetUni: form.dreamUniversity || form.targetCountries.join(', ') || 'Top universities',
        }),
        generateRoadmap({
          name: form.name, gpa: form.gpa || '0', ielts: form.ielts || '0',
          targetUniversities: form.dreamUniversity ? [form.dreamUniversity] : [],
          targetCountries: form.targetCountries, dreamUniversity: form.dreamUniversity,
          activities: form.activities,
        })
      ])
      setAiAnalysis(analysis)
      if (user) await saveRoadmapData(user.uid, roadmap)
      setGenerated(true)
    } catch (e: any) {
      setError(e?.message?.includes('GEMINI') ? 'Gemini API key not configured.' : e?.message || 'Failed to generate')
    }
    setGenerating(false)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || !user) return
    setUploading(true); setUploadError('')
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) { setUploadError(`${file.name} is too large (max 10MB)`); continue }
      try {
        const uploaded = await uploadCertificate(user.uid, file)
        setCerts(prev => [uploaded, ...prev])
      } catch (e: any) {
        setUploadError(e?.message || 'Upload failed')
      }
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async (cert: UploadedFile) => {
    if (!user || !confirm(`Delete "${cert.name}"?`)) return
    try {
      await deleteCertificate(user.uid, cert.path)
      setCerts(prev => prev.filter(c => c.path !== cert.path))
    } catch (e: any) { setUploadError(e?.message || 'Delete failed') }
  }

  const chanceColor = chance > 70 ? '#4ade80' : chance > 44 ? '#fbbf24' : '#f87171'
  const profileComplete = !!(form.gpa && form.ielts && form.targetCountries.length > 0)

  return (
    <main style={{ paddingTop: 100, minHeight: '100vh' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#0e3b2c', top: 0, left: -100 }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#1e0a5c', bottom: 0, right: -80, animationDelay: '6s' }} />
      </div>

      <div className="container" style={{ position: 'relative', paddingBottom: 100, maxWidth: 800 }}>
        <Reveal type="up">
          <div style={{ marginBottom: 32 }}>
            <div className="tag" style={{ marginBottom: 12 }}>Your Profile</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <h1 style={{ fontSize: 'clamp(30px,4vw,50px)', fontWeight: 800, letterSpacing: '-2px', fontFamily: '"DM Serif Display", serif', margin: 0 }}>
                Academic <span style={{ background: 'linear-gradient(135deg,#4ade80,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Passport</span>
              </h1>
              {profileComplete && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 100, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)' }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 6px #4ade80', display: 'inline-block' }} />
                  <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 600 }}>Profile Complete</span>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* Tabs */}
        <div style={{ display: 'flex', marginBottom: 28, background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: 4, border: '1px solid rgba(255,255,255,0.07)' }}>
          {TABS.map((t, i) => (
            <button key={i} onClick={() => setTab(i)} style={{
              flex: 1, padding: '9px 6px', borderRadius: 10, fontFamily: 'inherit',
              background: tab === i ? 'rgba(74,222,128,0.12)' : 'transparent',
              border: tab === i ? '1px solid rgba(74,222,128,0.22)' : '1px solid transparent',
              color: tab === i ? '#4ade80' : i < tab ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.28)',
              fontSize: 12, fontWeight: tab === i ? 700 : 500, cursor: 'pointer', transition: 'all 0.2s',
            }}>
              <span style={{ display: 'block', fontSize: 9, marginBottom: 1, opacity: 0.5 }}>
                {i < tab && tab < 4 ? '✓' : `0${i + 1}`}
              </span>
              {t}
            </button>
          ))}
        </div>

        {/* ── Tab 0: Profile ─────────────────────────── */}
        {tab === 0 && (
          <div className="glass-card" style={{ padding: 28, animation: 'fadeUp 0.35s ease' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 22 }}>Personal Information</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                <input className="glass-input" placeholder="Your full name" value={form.name} onChange={e => update('name', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Country</label>
                <select className="glass-input" value={form.country} onChange={e => update('country', e.target.value)}>
                  <option value="" style={{ background: '#111' }}>Select country</option>
                  {COUNTRIES.map(c => <option key={c} value={c} style={{ background: '#111' }}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Desired Program</label>
                <select className="glass-input" value={form.program} onChange={e => update('program', e.target.value)}>
                  <option value="" style={{ background: '#111' }}>Select program</option>
                  {PROGRAMS.map(p => <option key={p} value={p} style={{ background: '#111' }}>{p}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dream University</label>
                <input className="glass-input" placeholder="e.g. MIT, TU Munich, University of Toronto..." value={form.dreamUniversity} onChange={e => update('dreamUniversity', e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 22, alignItems: 'center' }}>
              {saveMsg && <span style={{ fontSize: 12, color: '#4ade80' }}>{saveMsg}</span>}
              <button className="btn-ghost" style={{ fontSize: 13 }} onClick={saveToFirebase} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => { saveToFirebase(); setTab(1) }}>Next: Academic →</button>
            </div>
          </div>
        )}

        {/* ── Tab 1: Academic ─────────────────────────── */}
        {tab === 1 && (
          <div className="glass-card" style={{ padding: 28, animation: 'fadeUp 0.35s ease' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 22 }}>Academic Profile</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>GPA (out of 4.0)</label>
                <input className="glass-input" placeholder="e.g. 3.6" type="number" min="0" max="4" step="0.01" value={form.gpa} onChange={e => update('gpa', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>IELTS Score (0–9)</label>
                <input className="glass-input" placeholder="e.g. 6.5" type="number" min="0" max="9" step="0.5" value={form.ielts} onChange={e => update('ielts', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>TOEFL (optional)</label>
                <input className="glass-input" placeholder="e.g. 100" type="number" value={form.toefl} onChange={e => update('toefl', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Activities (comma-separated)</label>
                <input className="glass-input" placeholder="Olympiad, Research, Internship..." value={form.activities} onChange={e => update('activities', e.target.value)} />
              </div>
            </div>

            {(form.gpa || form.ielts) && (
              <div style={{ marginTop: 18, padding: 16, borderRadius: 12, background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.14)' }}>
                <div style={{ fontSize: 11, color: '#4ade80', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>✦ Live Strength</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {[
                    { label: 'GPA', val: form.gpa || '—', color: '#4ade80' },
                    { label: 'IELTS', val: form.ielts || '—', color: '#22d3ee' },
                    { label: 'Activities', val: form.activities.split(',').filter(s => s.trim()).length, color: '#a78bfa' },
                    { label: 'Avg Chance', val: `${chance}%`, color: chanceColor },
                  ].map((s, i) => (
                    <div key={i} style={{ textAlign: 'center', flex: 1, minWidth: 60 }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.val}</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                {/* Weakness hints */}
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {parseFloat(form.ielts) > 0 && parseFloat(form.ielts) < 6.5 && (
                    <div style={{ padding: '7px 12px', borderRadius: 8, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)', fontSize: 12, color: '#f87171' }}>
                      ⚠️ IELTS {form.ielts} is below the 6.5 minimum. This will block most applications.
                    </div>
                  )}
                  {parseFloat(form.ielts) >= 6.5 && parseFloat(form.ielts) < 7.0 && (
                    <div style={{ padding: '7px 12px', borderRadius: 8, background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.18)', fontSize: 12, color: '#fbbf24' }}>
                      💡 IELTS {form.ielts} is borderline. Retaking to 7.0+ significantly boosts your shortlist.
                    </div>
                  )}
                  {form.activities.split(',').filter(s => s.trim()).length < 2 && (
                    <div style={{ padding: '7px 12px', borderRadius: 8, background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.18)', fontSize: 12, color: '#fbbf24' }}>
                      💡 Few activities listed. Adding research, projects, or awards strengthens your profile.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn-ghost" onClick={() => setTab(0)}>← Back</button>
              <button className="btn-ghost" style={{ fontSize: 13 }} onClick={saveToFirebase} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => { saveToFirebase(); setTab(2) }}>Next: Countries →</button>
            </div>
          </div>
        )}

        {/* ── Tab 2: Countries ─────────────────────────── */}
        {tab === 2 && (
          <div className="glass-card" style={{ padding: 28, animation: 'fadeUp 0.35s ease' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Target Countries</h2>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', marginBottom: 20 }}>Select all countries you'd like to study in.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 22 }}>
              {TARGET_COUNTRIES.map(c => {
                const sel = form.targetCountries.includes(c)
                return (
                  <div key={c} onClick={() => toggleTarget(c)} style={{ padding: '12px 8px', borderRadius: 10, textAlign: 'center', background: sel ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${sel ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.07)'}`, color: sel ? '#4ade80' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.2s', fontWeight: sel ? 700 : 400, fontSize: 12 }}>
                    {sel && <div style={{ fontSize: 9, marginBottom: 2 }}>✓</div>}
                    {c}
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-ghost" onClick={() => setTab(1)}>← Back</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => { saveToFirebase(); setTab(3) }}>Generate Roadmap →</button>
            </div>
          </div>
        )}

        {/* ── Tab 3: Roadmap Generate ─────────────────── */}
        {tab === 3 && (
          <div style={{ animation: 'fadeUp 0.35s ease' }}>
            <div className="glass-card" style={{ padding: 24, marginBottom: 14, textAlign: 'center', borderColor: 'rgba(74,222,128,0.18)' }}>
              <div style={{ position: 'relative', width: 110, height: 110, margin: '0 auto 14px' }}>
                <svg width="110" height="110" viewBox="0 0 110 110">
                  <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                  <circle cx="55" cy="55" r="46" fill="none" stroke="url(#cg2)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${(chance / 100) * 289} 289`} strokeDashoffset="72" style={{ transition: 'stroke-dasharray 0.2s' }} />
                  <defs><linearGradient id="cg2" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#4ade80" /><stop offset="100%" stopColor="#22d3ee" /></linearGradient></defs>
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: chanceColor }}>{chance}%</div>
                  <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)' }}>avg chance</div>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{form.name || user?.name}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>GPA {form.gpa || '—'} · IELTS {form.ielts || '—'} · {form.activities.split(',').filter(s => s.trim()).length} activities</div>
              {form.targetCountries.length > 0 && (
                <div style={{ display: 'flex', gap: 5, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10 }}>
                  {form.targetCountries.map(c => <span key={c} style={{ padding: '3px 9px', borderRadius: 100, background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.18)', color: '#4ade80', fontSize: 11 }}>{c}</span>)}
                </div>
              )}
            </div>

            {error && <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}

            {!generated ? (
              <button className="btn-primary" style={{ width: '100%', marginBottom: 10, fontSize: 15, padding: '15px' }} onClick={handleGenerate} disabled={generating}>
                {generating
                  ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span style={{ width: 18, height: 18, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />Gemini is building your roadmap...</span>
                  : '✦ Generate AI Roadmap & Analysis →'}
              </button>
            ) : (
              <div>
                {aiAnalysis && (
                  <div className="glass-card" style={{ padding: 22, marginBottom: 12, borderColor: 'rgba(34,211,238,0.18)' }}>
                    <div style={{ fontSize: 12, color: '#22d3ee', fontWeight: 600, marginBottom: 10 }}>✦ AI Profile Analysis</div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{aiAnalysis}</div>
                  </div>
                )}
                <div className="glass-card" style={{ padding: 20, textAlign: 'center', borderColor: 'rgba(74,222,128,0.22)', marginBottom: 10 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#4ade80', marginBottom: 4 }}>🎉 Roadmap Generated!</div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 14 }}>Your 8-month plan is ready and saved.</div>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                    <button className="btn-primary" onClick={() => router.push('/roadmap')}>View Roadmap →</button>
                    <button className="btn-ghost" onClick={() => router.push('/assistant')}>Ask AI about gaps →</button>
                  </div>
                </div>
              </div>
            )}
            <button className="btn-ghost" style={{ width: '100%' }} onClick={() => setTab(0)}>← Edit Profile</button>
          </div>
        )}

        {/* ── Tab 4: Documents ─────────────────────────── */}
        {tab === 4 && (
          <div style={{ animation: 'fadeUp 0.35s ease' }}>
            <div className="glass-card" style={{ padding: 28, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>My Documents & Certificates</h2>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Upload IELTS certificates, diplomas, awards, transcripts — all in one place.</p>
                </div>
                <button className="btn-primary" style={{ fontSize: 13, padding: '9px 18px', flexShrink: 0 }} onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  {uploading ? '⏳ Uploading...' : '+ Upload File'}
                </button>
              </div>

              <input ref={fileInputRef} type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip" style={{ display: 'none' }} onChange={handleFileUpload} />

              {uploadError && (
                <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: 13, marginBottom: 14 }}>
                  ⚠️ {uploadError}
                </div>
              )}

              {/* Upload hint */}
              <div style={{ padding: '14px 16px', borderRadius: 12, background: 'rgba(74,222,128,0.05)', border: '1px dashed rgba(74,222,128,0.2)', marginBottom: 20, textAlign: 'center', cursor: 'pointer' }}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = 'rgba(74,222,128,0.5)' }}
                onDragLeave={e => { e.currentTarget.style.borderColor = 'rgba(74,222,128,0.2)' }}
                onDrop={async e => {
                  e.preventDefault()
                  e.currentTarget.style.borderColor = 'rgba(74,222,128,0.2)'
                  if (!user) return
                  const files = Array.from(e.dataTransfer.files)
                  setUploading(true)
                  for (const file of files) {
                    try {
                      const up = await uploadCertificate(user.uid, file)
                      setCerts(prev => [up, ...prev])
                    } catch (err: any) { setUploadError(err?.message || 'Upload failed') }
                  }
                  setUploading(false)
                }}
              >
                <div style={{ fontSize: 24, marginBottom: 6 }}>📁</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>Drop files here or click to upload</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 4 }}>PDF, DOC, JPG, PNG, ZIP · Max 10MB each</div>
              </div>

              {/* File list */}
              {certsLoading ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>Loading...</div>
              ) : certs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>No documents yet. Upload your IELTS certificate, diploma, or awards.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {certs.map((cert, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', transition: 'border-color 0.2s' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.12)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)'}
                    >
                      <span style={{ fontSize: 22, flexShrink: 0 }}>{fileIcon(cert.type)}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cert.name}</div>
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                          {formatBytes(cert.size)} · {new Date(cert.uploadedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <a href={cert.url} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.2)', color: '#22d3ee', fontSize: 12, fontWeight: 600, textDecoration: 'none', flexShrink: 0 }}>View</a>
                      <button onClick={() => handleDelete(cert)} style={{ padding: '6px 10px', borderRadius: 8, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)', color: '#f87171', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Firebase Storage note */}
            <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
              💡 Files are stored in Firebase Storage and only accessible to you. Make sure Firebase Storage is enabled in your Firebase Console (Build → Storage → Get started).
            </div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </main>
  )
}

export default function Profile() {
  return <AuthGuard><ProfileContent /></AuthGuard>
}
