'use client'
import AuthGuard from '@/components/AuthGuard'
import Reveal from '@/components/Reveal'
import { useState, useEffect } from 'react'
import { generateSOP, generateCV, generateLOR } from '@/lib/gemini'
import { useAuth } from '@/context/AuthContext'
import { saveGeneratedDoc, getUserDocuments, GeneratedDoc } from '@/lib/db'

const DOC_TYPES = [
  { id: 'sop', icon: '📝', label: 'Statement of Purpose', color: '#4ade80', desc: 'A compelling personal statement tailored to your target university and program.', badge: 'Most Important' },
  { id: 'cv', icon: '📄', label: 'CV / Resume', color: '#22d3ee', desc: 'Academic CV formatted to international standards, ATS-friendly.', badge: 'Required' },
  { id: 'lor', icon: '✉️', label: 'Recommendation Letter', color: '#a78bfa', desc: 'Professional recommendation letter draft for your professor or employer.', badge: 'Need 2–3' },
]

const SOP_FIELDS = ['Target University', 'Program', 'Career Goal', 'Key Achievement / Strength']
const CV_FIELDS = ['Current Education (degree, university)', 'Work/Research Experience', 'Achievements & Awards', 'Technical Skills']
const LOR_FIELDS = ["Recommender's Name & Title", 'Your Relationship (e.g. Professor in Advanced ML)', 'Your Key Achievement they witnessed', 'Target Program']

function getFields(id: string) {
  if (id === 'sop') return SOP_FIELDS
  if (id === 'cv') return CV_FIELDS
  if (id === 'lor') return LOR_FIELDS
  return []
}

function DocumentsContent() {
  const { user } = useAuth()
  const [selected, setSelected] = useState('sop')
  const [form, setForm] = useState<Record<string, string>>({})
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [generatedContent, setGeneratedContent] = useState('')
  const [showDoc, setShowDoc] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [savedDocs, setSavedDocs] = useState<GeneratedDoc[]>([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [activeDocTitle, setActiveDocTitle] = useState('')

  useEffect(() => {
    if (user) loadSavedDocs()
  }, [user])

  const loadSavedDocs = async () => {
    if (!user) return
    setLoadingDocs(true)
    try {
      const docs = await getUserDocuments(user.uid)
      setSavedDocs(docs)
    } catch (e) { console.error(e) }
    setLoadingDocs(false)
  }

  const generate = async () => {
    setGenerating(true)
    setProgress(0)
    setError('')
    setShowDoc(false)

    // Animate progress
    let prog = 0
    const progressInterval = setInterval(() => {
      prog = Math.min(prog + Math.random() * 6, 88)
      setProgress(prog)
    }, 250)

    try {
      let content = ''
      const p = user?.profile

      if (selected === 'sop') {
        content = await generateSOP({
          name: p?.name || user?.name || 'Student',
          university: form['Target University'] || 'Target University',
          program: form['Program'] || p?.program || 'Computer Science',
          gpa: p?.gpa || '3.5',
          ielts: p?.ielts || '7.0',
          careerGoal: form['Career Goal'] || 'Software Engineer at a leading tech company',
          keyStrength: form['Key Achievement / Strength'] || 'Strong research background',
          country: p?.country || '',
          activities: p?.activities || '',
        })
        setActiveDocTitle(`SOP — ${form['Target University'] || 'University'}`)
      } else if (selected === 'cv') {
        content = await generateCV({
          name: p?.name || user?.name || 'Student',
          email: user?.email || '',
          education: form['Current Education (degree, university)'] || 'Bachelor\'s in Computer Science',
          experience: form['Work/Research Experience'] || 'Research assistant',
          achievements: form['Achievements & Awards'] || 'Dean\'s List',
          skills: form['Technical Skills'] || 'Python, Data Analysis',
          program: p?.program || 'Graduate Program',
        })
        setActiveDocTitle('Academic CV')
      } else if (selected === 'lor') {
        content = await generateLOR({
          recommenderName: form["Recommender's Name & Title"] || 'Professor',
          relationship: form['Your Relationship (e.g. Professor in Advanced ML)'] || 'Supervisor',
          achievements: form['Your Key Achievement they witnessed'] || 'Outstanding research',
          program: form['Target Program'] || p?.program || 'Computer Science',
          university: form['Target University'] || p?.dreamUniversity || 'University',
        })
        setActiveDocTitle(`LOR by ${form["Recommender's Name & Title"] || 'Recommender'}`)
      }

      clearInterval(progressInterval)
      setProgress(100)
      setGeneratedContent(content)
      setShowDoc(true)

      if (user) {
        const docType = selected as 'sop' | 'cv' | 'lor'
        await saveGeneratedDoc(user.uid, {
          type: docType,
          university: form['Target University'] || p?.dreamUniversity || 'General',
          program: form['Program'] || p?.program || 'General',
          content,
        }).catch(() => {})
        await loadSavedDocs()
      }
    } catch (e: any) {
      clearInterval(progressInterval)
      setError(e?.message || 'Generation failed. Check your Gemini API key.')
    }
    setGenerating(false)
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const activeDoc = DOC_TYPES.find(d => d.id === selected)!
  const fields = getFields(selected)

  return (
    <main style={{ paddingTop: 100, minHeight: '100vh' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#1e0a5c', top: 0, right: -100 }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#0e3b2c', bottom: 0, left: -80, animationDelay: '5s' }} />
      </div>

      <div className="container" style={{ position: 'relative', paddingBottom: 100 }}>
        <Reveal type="up">
          <div style={{ marginBottom: 40 }}>
            <div className="tag" style={{ marginBottom: 16 }}>AI Document Generator</div>
            <h1 style={{ fontSize: 'clamp(40px,5vw,64px)', fontWeight: 800, letterSpacing: '-2.5px', fontFamily: '"DM Serif Display", serif', marginBottom: 12, lineHeight: 1.05 }}>
              Your Documents,<br />
              <span style={{ background: 'linear-gradient(135deg,#a78bfa,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>AI-Crafted</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15 }}>Real documents generated by Gemini, personalized to your profile.</p>
          </div>
        </Reveal>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 28 }}>
          <div>
            {/* Doc type selector */}
            <Reveal type="up" delay={80}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 28 }}>
                {DOC_TYPES.map(d => (
                  <div key={d.id} onClick={() => { setSelected(d.id); setShowDoc(false); setForm({}) }}
                    className="glass-card"
                    style={{ padding: 18, cursor: 'pointer', borderColor: selected === d.id ? `${d.color}35` : undefined, background: selected === d.id ? `${d.color}08` : undefined, transform: selected === d.id ? 'translateY(-3px)' : 'none', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
                  >
                    <div style={{ fontSize: 26, marginBottom: 8 }}>{d.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: selected === d.id ? d.color : 'rgba(255,255,255,0.6)', lineHeight: 1.3, marginBottom: 6 }}>{d.label}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', lineHeight: 1.4 }}>{d.desc}</div>
                    <div style={{ position: 'absolute', top: 10, right: 10, padding: '2px 7px', borderRadius: 100, background: `${d.color}15`, color: d.color, fontSize: 9, fontWeight: 700, border: `1px solid ${d.color}25` }}>{d.badge}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Form */}
            <Reveal type="up" delay={160}>
              <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{activeDoc.icon} {activeDoc.label}</h3>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 24 }}>
                  {user?.profile?.gpa && `Using your profile: GPA ${user.profile.gpa} · IELTS ${user.profile.ielts} · ${user.profile.country}`}
                  {!user?.profile?.gpa && 'Fill in the details below to generate your document.'}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  {fields.map(f => (
                    <div key={f} style={{ gridColumn: f.length > 30 ? 'span 2' : 'span 1' }}>
                      <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'block', marginBottom: 6 }}>{f}</label>
                      <input className="glass-input" placeholder={`Enter ${f.toLowerCase()}...`} value={form[f] || ''} onChange={e => setForm(prev => ({ ...prev, [f]: e.target.value }))} />
                    </div>
                  ))}
                </div>

                {error && (
                  <div style={{ marginTop: 16, padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: 13 }}>
                    ⚠️ {error}
                  </div>
                )}

                <div style={{ marginTop: 24 }}>
                  {generating ? (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                        <span style={{ color: '#4ade80' }}>✦ Gemini is writing your document...</span>
                        <span style={{ color: 'rgba(255,255,255,0.4)' }}>{Math.round(progress)}%</span>
                      </div>
                      <div className="progress-bar" style={{ height: 8 }}>
                        <div className="progress-fill" style={{ width: `${progress}%`, transition: 'width 0.3s ease' }} />
                      </div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 8 }}>
                        {progress < 25 ? 'Analyzing your profile...' : progress < 55 ? 'Drafting structure...' : progress < 80 ? 'Writing content...' : 'Polishing your document...'}
                      </div>
                    </div>
                  ) : (
                    <button className="btn-primary" onClick={generate} style={{ width: '100%' }}>
                      ✦ Generate with Gemini AI →
                    </button>
                  )}
                </div>
              </div>
            </Reveal>

            {/* Generated document */}
            {showDoc && generatedContent && (
              <Reveal type="scale">
                <div className="glass-card" style={{ padding: 28, borderColor: 'rgba(74,222,128,0.2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <div>
                      <div style={{ fontSize: 13, color: '#4ade80', fontWeight: 600, marginBottom: 2 }}>✓ Generated & Saved to your account</div>
                      <h3 style={{ fontSize: 17, fontWeight: 700 }}>{activeDocTitle}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={copyToClipboard} style={{ padding: '8px 14px', borderRadius: 10, background: copied ? 'rgba(74,222,128,0.15)' : 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)', color: '#4ade80', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
                        {copied ? '✓ Copied!' : 'Copy Text'}
                      </button>
                    </div>
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 12, padding: '20px 24px', maxHeight: 420, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)' }}>
                    {generatedContent.split('\n').map((line, i) => (
                      <p key={i} style={{ fontSize: 13.5, lineHeight: 1.8, color: 'rgba(255,255,255,0.78)', marginBottom: line.trim() ? 8 : 4, fontFamily: 'Georgia, serif' }}>
                        {line || '\u00A0'}
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Saved docs */}
            <Reveal type="right" delay={100}>
              <div className="glass-card" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Your Saved Documents</h3>
                {loadingDocs ? (
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>Loading...</div>
                ) : savedDocs.length === 0 ? (
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, lineHeight: 1.6 }}>No documents yet. Generate your first SOP above!</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {savedDocs.slice(0, 6).map((d, i) => {
                      const docType = DOC_TYPES.find(dt => dt.id === d.type)
                      return (
                        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <span style={{ fontSize: 16 }}>{docType?.icon || '📄'}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: docType?.color || '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{d.type.toUpperCase()}</div>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{d.university}</div>
                          </div>
                          <button onClick={() => { setGeneratedContent(d.content); setShowDoc(true); setActiveDocTitle(`${d.type.toUpperCase()} — ${d.university}`) }}
                            style={{ padding: '4px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>
                            View
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </Reveal>

            {/* Tips */}
            <Reveal type="right" delay={200}>
              <div className="glass-card" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>✦ AI Tips</h3>
                {selected === 'sop' && [
                  { tip: 'Personalize each SOP — mention specific professors, lab groups, and why this exact university.', color: '#4ade80' },
                  { tip: 'SOP should be 500–800 words. Quality over quantity.', color: '#22d3ee' },
                  { tip: 'Start with a specific memorable moment, not a vague childhood dream.', color: '#a78bfa' },
                ].map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    <div style={{ width: 3, borderRadius: 2, background: t.color, flexShrink: 0, alignSelf: 'stretch', minHeight: 36 }} />
                    <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>{t.tip}</p>
                  </div>
                ))}
                {selected === 'cv' && [
                  { tip: 'Keep CV to 1-2 pages. International academic CVs can be longer.', color: '#22d3ee' },
                  { tip: 'Quantify achievements: "Improved accuracy by 23%" beats "improved accuracy".', color: '#4ade80' },
                  { tip: 'List publications, conference talks, and research projects prominently.', color: '#a78bfa' },
                ].map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    <div style={{ width: 3, borderRadius: 2, background: t.color, flexShrink: 0, alignSelf: 'stretch', minHeight: 36 }} />
                    <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>{t.tip}</p>
                  </div>
                ))}
                {selected === 'lor' && [
                  { tip: 'Request LORs at least 6 weeks before the deadline.', color: '#a78bfa' },
                  { tip: 'Provide your recommender with your CV and target program details.', color: '#4ade80' },
                  { tip: 'A specific, detailed LOR from a direct supervisor beats a generic one from a famous professor.', color: '#22d3ee' },
                ].map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    <div style={{ width: 3, borderRadius: 2, background: t.color, flexShrink: 0, alignSelf: 'stretch', minHeight: 36 }} />
                    <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>{t.tip}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function Documents() {
  return <AuthGuard><DocumentsContent /></AuthGuard>
}
