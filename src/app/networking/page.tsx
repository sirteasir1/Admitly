'use client'
import { useState, useEffect } from 'react'
import Reveal from '@/components/Reveal'
import TiltCard from '@/components/TiltCard'

const MENTORS = [
  {
    name: 'Sofia A.',
    avatar: 'SA',
    from: 'Kazakhstan 🇰🇿',
    uni: 'University of Toronto',
    program: 'Computer Science MSc',
    year: '2nd Year',
    ielts: 7.5,
    gpa: 3.7,
    tags: ['CS', 'Machine Learning', 'Scholarship'],
    color: '#4ade80',
    bio: 'Full scholarship recipient. Happy to share my SOP, roadmap, and tips on the entire application process.',
    rating: 4.9,
    sessions: 34,
    available: true,
  },
  {
    name: 'Omar K.',
    avatar: 'OK',
    from: 'UAE 🇦🇪',
    uni: 'TU Munich',
    program: 'Mechanical Engineering',
    year: '1st Year',
    ielts: 6.5,
    gpa: 3.5,
    tags: ['Engineering', 'Germany', 'Visa'],
    color: '#22d3ee',
    bio: 'Navigated the complex German university system. Can help with blocked account, visa, and applications.',
    rating: 4.8,
    sessions: 21,
    available: true,
  },
  {
    name: 'Priya M.',
    avatar: 'PM',
    from: 'India 🇮🇳',
    uni: 'NUS Singapore',
    program: 'Business Analytics',
    year: '3rd Year',
    ielts: 7.0,
    gpa: 3.6,
    tags: ['Business', 'Singapore', 'Asia'],
    color: '#a78bfa',
    bio: 'From India to NUS with a merit scholarship. Know all about the application, housing, and student life.',
    rating: 5.0,
    sessions: 47,
    available: false,
  },
  {
    name: 'Aisha B.',
    avatar: 'AB',
    from: 'Nigeria 🇳🇬',
    uni: 'Cambridge University',
    program: 'Economics MPhil',
    year: '1st Year',
    ielts: 8.0,
    gpa: 3.9,
    tags: ['Economics', 'UK', 'Oxford/Cambridge'],
    color: '#f472b6',
    bio: 'Cracked Cambridge with GPA 3.9 and IELTS 8.0. I can help you write a killer personal statement.',
    rating: 4.9,
    sessions: 28,
    available: true,
  },
  {
    name: 'Liang W.',
    avatar: 'LW',
    from: 'China 🇨🇳',
    uni: 'ETH Zurich',
    program: 'Data Science MSc',
    year: '2nd Year',
    ielts: 7.0,
    gpa: 3.8,
    tags: ['Data Science', 'Switzerland', 'STEM'],
    color: '#fb923c',
    bio: 'ETH Zurich is highly competitive — I know what it takes. Happy to review your application and CV.',
    rating: 4.7,
    sessions: 19,
    available: true,
  },
  {
    name: 'Maria V.',
    avatar: 'MV',
    from: 'Brazil 🇧🇷',
    uni: 'Delft University',
    program: 'Architecture MSc',
    year: '3rd Year',
    ielts: 6.5,
    gpa: 3.4,
    tags: ['Architecture', 'Netherlands', 'Design'],
    color: '#34d399',
    bio: 'Creative portfolio was my key. I can help architecture/design students craft a portfolio that stands out.',
    rating: 4.8,
    sessions: 32,
    available: true,
  },
]

const SUCCESS_STORIES = [
  { name: 'Daniyar S.', from: 'Kazakhstan', to: 'Stanford', tag: 'CS PhD', gpa: 3.95, ielts: 8.5, color: '#4ade80', year: 2024 },
  { name: 'Elena K.', from: 'Russia', to: 'MIT', tag: 'Engineering', gpa: 3.88, ielts: 7.5, color: '#22d3ee', year: 2024 },
  { name: 'Ahmed M.', from: 'Egypt', to: 'TU Munich', tag: 'Full Scholarship', gpa: 3.7, ielts: 7.0, color: '#a78bfa', year: 2025 },
]

const COUNTRIES = ['All Countries', 'Kazakhstan', 'India', 'UAE', 'Nigeria', 'China', 'Brazil']
const PROGRAMS = ['All Programs', 'CS', 'Engineering', 'Business', 'Economics', 'Data Science', 'Architecture']

export default function Networking() {
  const [mounted, setMounted] = useState(false)
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('All Countries')
  const [program, setProgram] = useState('All Programs')
  const [selected, setSelected] = useState<number | null>(null)
  const [requested, setRequested] = useState<Set<number>>(new Set())

  useEffect(() => { setMounted(true) }, [])

  const filtered = MENTORS.filter(m => {
    const q = search.toLowerCase()
    const matchQ = !q || m.name.toLowerCase().includes(q) || m.uni.toLowerCase().includes(q) || m.tags.some(t => t.toLowerCase().includes(q))
    const matchC = country === 'All Countries' || m.from.includes(country)
    const matchP = program === 'All Programs' || m.tags.some(t => t.includes(program))
    return matchQ && matchC && matchP
  })

  const requestSession = (i: number) => {
    setRequested(prev => { const n = new Set(prev); n.add(i); return n })
    setTimeout(() => setSelected(null), 1200)
  }

  return (
    <main style={{ paddingTop: 100, minHeight: '100vh' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#0e4f5c', top: 0, right: -100, animationDelay: '0s' }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#2d1254', bottom: 100, left: -80, animationDelay: '5s' }} />
      </div>

      <div className="container" style={{ position: 'relative', paddingBottom: 100 }}>
        {/* Header */}
        <Reveal type="up">
        <div style={{ marginBottom: 48 }}>
          <div className="tag" style={{ marginBottom: 16 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block', boxShadow: '0 0 8px #4ade80' }} />
            Mentor Network
          </div>
          <h1 style={{ fontSize: 'clamp(40px, 5vw, 64px)', fontWeight: 800, letterSpacing: '-2.5px', fontFamily: '"DM Serif Display", serif', marginBottom: 12, lineHeight: 1.05 }}>
            Learn from those<br />
            <span style={{ background: 'linear-gradient(135deg, #4ade80, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              who made it in.
            </span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16, maxWidth: 520 }}>
            Connect with students already studying at your target universities. Get real advice, SOPs, and insider tips.
          </p>
        </div>
        </Reveal>

        {/* Stats bar */}
        <Reveal type="up" delay={80}>
        <div style={{ display: 'flex', gap: 20, marginBottom: 40, flexWrap: 'wrap' }}>
          {[
            { label: 'Active Mentors', val: '340+', color: '#4ade80' },
            { label: 'Universities', val: '180+', color: '#22d3ee' },
            { label: 'Countries', val: '47', color: '#a78bfa' },
            { label: 'Avg Rating', val: '4.9★', color: '#fbbf24' },
          ].map((s, i) => (
            <div key={i} className="glass-card" style={{ padding: '14px 22px', display: 'flex', gap: 12, alignItems: 'center', flex: '1 1 140px' }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>{s.label}</span>
            </div>
          ))}
        </div>
        </Reveal>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="glass-input"
            placeholder="🔍  Search by name, university, or skill..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 340 }}
          />
          <select className="glass-input" value={country} onChange={e => setCountry(e.target.value)} style={{ maxWidth: 180 }}>
            {COUNTRIES.map(c => <option key={c} value={c} style={{ background: '#111' }}>{c}</option>)}
          </select>
          <select className="glass-input" value={program} onChange={e => setProgram(e.target.value)} style={{ maxWidth: 180 }}>
            {PROGRAMS.map(p => <option key={p} value={p} style={{ background: '#111' }}>{p}</option>)}
          </select>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginLeft: 4 }}>{filtered.length} mentors</span>
        </div>

        {/* Mentor grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20, marginBottom: 64 }}>
          {filtered.map((m, i) => (
            <TiltCard key={i} intensity={6} style={{ borderRadius: 20 }}>
            <div
              className="glass-card gradient-border"
              style={{ padding: 24, cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
              onClick={() => setSelected(selected === i ? null : i)}
            >
              {/* Available badge */}
              <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: m.available ? '#4ade80' : 'rgba(255,255,255,0.3)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: m.available ? '#4ade80' : 'rgba(255,255,255,0.3)', boxShadow: m.available ? '0 0 8px #4ade80' : 'none', display: 'inline-block' }} />
                {m.available ? 'Available' : 'Busy'}
              </div>

              {/* Avatar + info */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
                  background: `${m.color}18`, border: `2px solid ${m.color}35`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 15, fontWeight: 800, color: m.color,
                  boxShadow: `0 0 16px ${m.color}20`,
                }}>{m.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: m.color, fontWeight: 600 }}>{m.uni}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>{m.program} · {m.year}</div>
                </div>
              </div>

              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, marginBottom: 14 }}>{m.bio}</p>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#fbbf24' }}>{m.rating}★</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Rating</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{m.sessions}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Sessions</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#22d3ee' }}>{m.ielts}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>IELTS</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#4ade80' }}>{m.gpa}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>GPA</div>
                </div>
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                {m.tags.map(t => (
                  <span key={t} style={{ padding: '3px 9px', borderRadius: 100, background: `${m.color}12`, border: `1px solid ${m.color}25`, color: m.color, fontSize: 11, fontWeight: 600 }}>{t}</span>
                ))}
              </div>

              {/* Action */}
              {selected === i && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 14, marginTop: 4, display: 'flex', gap: 8 }}>
                  {requested.has(i) ? (
                    <div style={{ width: '100%', textAlign: 'center', color: '#4ade80', fontWeight: 600, fontSize: 14, padding: '10px 0' }}>✓ Request Sent!</div>
                  ) : (
                    <>
                      <button
                        onClick={e => { e.stopPropagation(); requestSession(i) }}
                        style={{ flex: 1, padding: '10px 16px', borderRadius: 10, background: `${m.color}15`, border: `1px solid ${m.color}30`, color: m.color, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
                      >
                        Book Session →
                      </button>
                      <button
                        onClick={e => e.stopPropagation()}
                        style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        Message
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            </TiltCard>
          ))}
        </div>

        {/* Success stories */}
        <Reveal type="up">
        <div style={{ marginBottom: 16 }}>
          <div className="tag" style={{ marginBottom: 20 }}>Success Stories</div>
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1.5px', fontFamily: '"DM Serif Display", serif', marginBottom: 32 }}>
            Where our students landed
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {SUCCESS_STORIES.map((s, i) => (
              <div key={i} className="glass-card" style={{ padding: 24, borderColor: `${s.color}18` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${s.color}18`, border: `2px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: s.color }}>{s.name[0]}</div>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{s.year}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{s.name}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 12 }}>{s.from} → <span style={{ color: s.color, fontWeight: 600 }}>{s.to}</span></div>
                <div style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: 100, background: `${s.color}12`, border: `1px solid ${s.color}25`, color: s.color, fontSize: 12, fontWeight: 600, marginBottom: 14 }}>{s.tag}</div>
                <div style={{ display: 'flex', gap: 20 }}>
                  <div><span style={{ fontSize: 16, fontWeight: 800, color: '#4ade80' }}>{s.gpa}</span> <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>GPA</span></div>
                  <div><span style={{ fontSize: 16, fontWeight: 800, color: '#22d3ee' }}>{s.ielts}</span> <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>IELTS</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        </Reveal>
      </div>
    </main>
  )
}
