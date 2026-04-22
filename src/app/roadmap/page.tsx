'use client'
import AuthGuard from '@/components/AuthGuard'
import Reveal from '@/components/Reveal'
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { getRoadmapData, updateRoadmapProgress, saveRoadmapData } from '@/lib/db'
import { generateRoadmap, RoadmapMonth } from '@/lib/gemini'
import { useRouter } from 'next/navigation'

const TYPE_CONFIG: Record<string, { color: string; icon: string; label: string }> = {
  exam:     { color: '#f472b6', icon: '📝', label: 'Exam' },
  docs:     { color: '#a78bfa', icon: '📄', label: 'Docs' },
  research: { color: '#22d3ee', icon: '🔍', label: 'Research' },
  apply:    { color: '#4ade80', icon: '🚀', label: 'Apply' },
  setup:    { color: '#fb923c', icon: '⚙️', label: 'Setup' },
  prep:     { color: '#fbbf24', icon: '🎯', label: 'Prep' },
  admin:    { color: '#94a3b8', icon: '🗂️', label: 'Admin' },
}

function RoadmapContent() {
  const router = useRouter()
  const { user } = useAuth()
  const [months, setMonths] = useState<RoadmapMonth[]>([])
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(new Set())
  const [activeMonth, setActiveMonth] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null)
  const [saveTimer, setSaveTimer] = useState<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!user) return
    loadRoadmap()
  }, [user])

  const loadRoadmap = async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await getRoadmapData(user.uid)
      if (data && data.months && data.months.length > 0) {
        setMonths(data.months)
        setCheckedTasks(new Set(data.completedTasks || []))
        // Set active month to current in-progress one
        const activeIdx = data.months.findIndex((_, i) => {
          const done = (data.completedTasks || []).filter(k => k.startsWith(data.months[i].month)).length
          return done < data.months[i].tasks.length
        })
        setActiveMonth(activeIdx >= 0 ? activeIdx : 0)
      }
    } catch (e) {
      console.error(e)
    }
    setLoading(false)
  }

  const handleGenerateNew = async () => {
    if (!user || !user.profile) return
    setGenerating(true)
    try {
      const p = user.profile
      const roadmap = await generateRoadmap({
        name: user.name,
        gpa: p.gpa || '0',
        ielts: p.ielts || '0',
        targetUniversities: p.dreamUniversity ? [p.dreamUniversity] : [],
        targetCountries: p.targetCountries || [],
        dreamUniversity: p.dreamUniversity || '',
        activities: p.activities || '',
      })
      await saveRoadmapData(user.uid, roadmap)
      setMonths(roadmap)
      setCheckedTasks(new Set())
      setActiveMonth(0)
    } catch (e) {
      console.error(e)
    }
    setGenerating(false)
  }

  const toggleTask = useCallback((key: string) => {
    setCheckedTasks(prev => {
      const n = new Set(prev)
      if (n.has(key)) n.delete(key)
      else n.add(key)
      
      // Debounced save to Firestore
      if (saveTimer) clearTimeout(saveTimer)
      const timer = setTimeout(() => {
        if (user) updateRoadmapProgress(user.uid, Array.from(n)).catch(() => {})
      }, 1000)
      setSaveTimer(timer)
      
      return n
    })
  }, [user, saveTimer])

  const switchMonth = (i: number) => { setActiveMonth(i); setAnimKey(k => k + 1) }

  if (loading) {
    return (
      <main style={{ paddingTop: 100, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#4ade80', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14 }}>Loading your roadmap...</div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    )
  }

  if (months.length === 0) {
    return (
      <main style={{ paddingTop: 100, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: 480 }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🗺️</div>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>No roadmap yet</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, marginBottom: 28 }}>
            Complete your profile first to generate a personalized AI roadmap.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-primary" onClick={() => router.push('/profile')}>Build Profile →</button>
            {user?.profile?.gpa && (
              <button className="btn-ghost" onClick={handleGenerateNew} disabled={generating}>
                {generating ? 'Generating...' : '✦ Generate from profile'}
              </button>
            )}
          </div>
        </div>
      </main>
    )
  }

  const totalTasks = months.reduce((a, m) => a + m.tasks.length, 0)
  const doneTasks = checkedTasks.size
  const progress = Math.round((doneTasks / totalTasks) * 100)
  const circ = 226

  const currentMonth = months[activeMonth]
  const monthDone = currentMonth ? currentMonth.tasks.filter((_, ti) => checkedTasks.has(`${currentMonth.month}-${ti}`)).length : 0

  return (
    <main style={{ paddingTop: 100, minHeight: '100vh' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#0e4f5c', top: 100, right: -50 }} />
        <div className="mesh-blob" style={{ width: 350, height: 350, background: '#3b1f6e', bottom: 100, left: -50, animationDelay: '4s' }} />
      </div>

      <div className="container" style={{ position: 'relative', paddingBottom: 80 }}>
        <Reveal type="up">
          <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div className="tag" style={{ marginBottom: 16 }}>Your Personal Plan</div>
              <h1 style={{ fontSize: 'clamp(40px,5vw,64px)', fontWeight: 800, letterSpacing: '-2.5px', fontFamily: '"DM Serif Display", serif', marginBottom: 12, lineHeight: 1.05 }}>
                Admission <span style={{ background: 'linear-gradient(135deg,#4ade80,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Roadmap</span>
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>
                {months[0]?.month} → {months[months.length - 1]?.month}
                {user?.profile?.dreamUniversity && ` · targeting ${user.profile.dreamUniversity}`}
              </p>
            </div>
            <button className="btn-ghost" onClick={handleGenerateNew} disabled={generating} style={{ fontSize: 13 }}>
              {generating ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  Regenerating...
                </span>
              ) : '↺ Regenerate with AI'}
            </button>
          </div>
        </Reveal>

        <Reveal type="up" delay={100}>
          <div className="glass-card" style={{ padding: 28, marginBottom: 40, display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 90, height: 90, flexShrink: 0 }} className="float-slow">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="36" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7" />
                <circle cx="45" cy="45" r="36" fill="none" stroke="url(#pgrd)" strokeWidth="7" strokeLinecap="round"
                  strokeDasharray={`${(progress / 100) * circ} ${circ}`} strokeDashoffset="56.5"
                  style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)' }}
                />
                <defs><linearGradient id="pgrd" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4ade80" /><stop offset="100%" stopColor="#22d3ee" />
                </linearGradient></defs>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: '#4ade80' }}>{progress}%</span>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Overall Progress</h3>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, marginBottom: 12 }}>{doneTasks} of {totalTasks} tasks completed · Auto-saved</p>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
            </div>
            <div style={{ display: 'flex', gap: 24 }}>
              {[
                { label: 'Months', value: months.length, color: '#22d3ee' },
                { label: 'Remaining', value: totalTasks - doneTasks, color: '#fbbf24' },
                { label: 'Done', value: doneTasks, color: '#4ade80' },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 32 }}>
          {/* Month sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {months.map((m, i) => {
              const done = m.tasks.filter((_, ti) => checkedTasks.has(`${m.month}-${ti}`)).length
              const isActive = activeMonth === i
              const complete = done === m.tasks.length
              return (
                <Reveal key={i} type="left" delay={i * 30}>
                  <button
                    onClick={() => switchMonth(i)}
                    onMouseEnter={() => setHoveredMonth(i)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    style={{
                      padding: '11px 14px', borderRadius: 12, width: '100%',
                      border: `1px solid ${isActive ? '#4ade80' : hoveredMonth === i ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)'}`,
                      background: isActive ? 'rgba(74,222,128,0.09)' : hoveredMonth === i ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)',
                      color: isActive ? '#fff' : 'rgba(255,255,255,0.45)',
                      cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s ease',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      fontFamily: 'inherit',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{m.month}</div>
                      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 1 }}>{done}/{m.tasks.length} done</div>
                    </div>
                    {complete && <span style={{ fontSize: 14, color: '#4ade80' }}>✓</span>}
                    {!complete && done > 0 && (
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 8px #fbbf24', flexShrink: 0 }} />
                    )}
                  </button>
                </Reveal>
              )
            })}
          </div>

          {/* Task panel */}
          {currentMonth && (
            <div key={animKey} style={{ animation: 'fadeUp 0.35s ease' }}>
              <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-1px', marginBottom: 4 }}>{currentMonth.month}</h2>
                  <div style={{ fontSize: 13, color: '#22d3ee', fontWeight: 600, marginBottom: 4 }}>Focus: {currentMonth.focus}</div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{monthDone} of {currentMonth.tasks.length} tasks complete</div>
                </div>
                {monthDone === currentMonth.tasks.length && currentMonth.tasks.length > 0 && (
                  <div className="tag" style={{ borderColor: 'rgba(74,222,128,0.3)', color: '#4ade80' }}>✓ Month Complete!</div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {currentMonth.tasks.map((task, ti) => {
                  const key = `${currentMonth.month}-${ti}`
                  const done = checkedTasks.has(key)
                  const cfg = TYPE_CONFIG[task.type] || TYPE_CONFIG.admin
                  return (
                    <div key={ti} className="glass-card" onClick={() => toggleTask(key)}
                      style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start', cursor: 'pointer', opacity: done ? 0.55 : 1, transition: 'all 0.25s ease', borderColor: done ? 'rgba(74,222,128,0.15)' : undefined }}
                    >
                      <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${done ? '#4ade80' : 'rgba(255,255,255,0.18)'}`, background: done ? '#4ade80' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.25s', marginTop: 1 }}>
                        {done && <span style={{ fontSize: 12, color: '#000', fontWeight: 800 }}>✓</span>}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, textDecoration: done ? 'line-through' : 'none', marginBottom: 4 }}>{task.title}</div>
                        {task.description && (
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>{task.description}</div>
                        )}
                      </div>
                      <span style={{ padding: '3px 10px', borderRadius: 100, background: `${cfg.color}14`, border: `1px solid ${cfg.color}28`, color: cfg.color, fontSize: 11, fontWeight: 600, flexShrink: 0, whiteSpace: 'nowrap' }}>{cfg.icon} {cfg.label}</span>
                    </div>
                  )
                })}
              </div>

              {/* Quick actions */}
              <div className="glass-card" style={{ padding: 18, marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn-ghost" style={{ fontSize: 12, padding: '8px 14px' }} onClick={() => router.push('/assistant')}>
                  💬 Ask AI about this month
                </button>
                <button className="btn-ghost" style={{ fontSize: 12, padding: '8px 14px' }} onClick={() => router.push('/documents')}>
                  📄 Generate documents
                </button>
                <button className="btn-ghost" style={{ fontSize: 12, padding: '8px 14px' }} onClick={() => router.push('/universities')}>
                  🎓 Browse universities
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </main>
  )
}

export default function Roadmap() {
  return <AuthGuard><RoadmapContent /></AuthGuard>
}
