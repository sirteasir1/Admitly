'use client'
import { useState, useEffect } from 'react'
import Reveal from '@/components/Reveal'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'

interface University {
  name: string; country: string; flag: string
  type: 'reach' | 'match' | 'safe'; chance: number
  program: string; rank: number; tuition: string
  deadline: string; ieltsMin: number; gpaMin: number
  tags: string[]; website: string; scholarships: string; notes: string
}

const ALL_UNIVERSITIES: University[] = [
  // ── USA ───────────────────────────────────────────────
  { name: 'MIT', country: 'USA', flag: '🇺🇸', type: 'reach', chance: 10, program: 'Computer Science', rank: 1, tuition: '$57,986', deadline: 'Dec 15', ieltsMin: 7.0, gpaMin: 3.9, tags: ['STEM','Research','Top-5'], website: 'mit.edu', scholarships: 'Need-based full aid', notes: 'Most selective CS program globally. Strong research portfolio essential.' },
  { name: 'Stanford University', country: 'USA', flag: '🇺🇸', type: 'reach', chance: 9, program: 'Computer Science', rank: 3, tuition: '$59,450', deadline: 'Dec 5', ieltsMin: 7.0, gpaMin: 3.9, tags: ['STEM','Silicon Valley','Top-5'], website: 'stanford.edu', scholarships: 'Need-based grants', notes: 'Legendary entrepreneurship ecosystem. Innovation hub.' },
  { name: 'Carnegie Mellon', country: 'USA', flag: '🇺🇸', type: 'reach', chance: 22, program: 'Computer Science', rank: 2, tuition: '$58,924', deadline: 'Jan 1', ieltsMin: 7.0, gpaMin: 3.8, tags: ['CS','AI/ML','Top-10'], website: 'cmu.edu', scholarships: 'Merit + need-based', notes: 'World #1 CS by many rankings. Strongest AI/ML program in the US.' },
  { name: 'UC Berkeley', country: 'USA', flag: '🇺🇸', type: 'reach', chance: 28, program: 'EECS', rank: 4, tuition: '$44,066', deadline: 'Dec 8', ieltsMin: 7.0, gpaMin: 3.8, tags: ['Public Ivy','EECS','Bay Area'], website: 'eecs.berkeley.edu', scholarships: 'Fellowships available', notes: 'Best public CS program. Near Silicon Valley. Outstanding faculty.' },
  { name: 'University of Illinois Urbana', country: 'USA', flag: '🇺🇸', type: 'match', chance: 45, program: 'Computer Science', rank: 5, tuition: '$34,312', deadline: 'Dec 15', ieltsMin: 6.5, gpaMin: 3.7, tags: ['CS','Research','Affordable'], website: 'cs.illinois.edu', scholarships: 'TA/RA funding', notes: 'Top-5 CS program. More accessible than MIT/Stanford.' },
  { name: 'University of Washington', country: 'USA', flag: '🇺🇸', type: 'match', chance: 48, program: 'Computer Science', rank: 9, tuition: '$40,740', deadline: 'Dec 15', ieltsMin: 7.0, gpaMin: 3.5, tags: ['CS','Seattle','Amazon/Microsoft'], website: 'cs.washington.edu', scholarships: 'TA/RA funding', notes: 'Amazon & Microsoft are walking distance. Exceptional CS grad program.' },
  { name: 'Georgia Tech', country: 'USA', flag: '🇺🇸', type: 'match', chance: 52, program: 'CS / Data Science', rank: 8, tuition: '$31,370', deadline: 'Jan 15', ieltsMin: 7.0, gpaMin: 3.5, tags: ['STEM','Affordable','Online MS'], website: 'cc.gatech.edu', scholarships: 'TA/RA, OMSCS affordable', notes: 'Most affordable top CS grad school. Online MS CS only $7,000 total.' },
  { name: 'Purdue University', country: 'USA', flag: '🇺🇸', type: 'match', chance: 58, program: 'Computer Science', rank: 17, tuition: '$29,584', deadline: 'Dec 31', ieltsMin: 6.5, gpaMin: 3.4, tags: ['STEM','Affordable','Engineering'], website: 'cs.purdue.edu', scholarships: 'TA/RA funding available', notes: 'Strong engineering culture. Good funding opportunities for grad students.' },
  { name: 'Arizona State University', country: 'USA', flag: '🇺🇸', type: 'safe', chance: 86, program: 'Computer Science', rank: 68, tuition: '$33,960', deadline: 'Rolling', ieltsMin: 6.0, gpaMin: 3.0, tags: ['Rolling','Online option','Safe'], website: 'asu.edu', scholarships: 'Merit-based', notes: 'Rolling admissions. High acceptance rate. Online MS available.' },
  // ── CANADA ────────────────────────────────────────────
  { name: 'University of Toronto', country: 'Canada', flag: '🇨🇦', type: 'match', chance: 60, program: 'Computer Science', rank: 18, tuition: 'CAD 58,680', deadline: 'Jan 15', ieltsMin: 6.5, gpaMin: 3.5, tags: ['Vector Institute','AI/ML','Top-20'], website: 'cs.toronto.edu', scholarships: 'NSERC', notes: 'Home of Vector Institute. World-leading AI research hub.' },
  { name: 'University of British Columbia', country: 'Canada', flag: '🇨🇦', type: 'match', chance: 65, program: 'Computer Science', rank: 34, tuition: 'CAD 44,200', deadline: 'Jan 15', ieltsMin: 6.5, gpaMin: 3.4, tags: ['Vancouver','Research','Nature'], website: 'cs.ubc.ca', scholarships: 'Graduate fellowships', notes: 'Beautiful Vancouver campus. Strong CS, close to tech companies.' },
  { name: 'University of Waterloo', country: 'Canada', flag: '🇨🇦', type: 'match', chance: 53, program: 'Computer Science', rank: 25, tuition: 'CAD 47,000', deadline: 'Feb 1', ieltsMin: 7.0, gpaMin: 3.6, tags: ['Co-op','Tech','Industry'], website: 'cs.uwaterloo.ca', scholarships: 'Co-op earnings', notes: 'Best co-op in Canada. Grads at Google, Meta, Amazon.' },
  { name: 'McGill University', country: 'Canada', flag: '🇨🇦', type: 'match', chance: 57, program: 'Computer Science', rank: 31, tuition: 'CAD 28,900', deadline: 'Jan 15', ieltsMin: 6.5, gpaMin: 3.4, tags: ['Montreal','Affordable','Bilingual'], website: 'cs.mcgill.ca', scholarships: 'Merit scholarships', notes: 'Lower tuition than peers. Vibrant Montreal student life.' },
  { name: 'University of Alberta', country: 'Canada', flag: '🇨🇦', type: 'safe', chance: 75, program: 'Computing Science', rank: 54, tuition: 'CAD 22,500', deadline: 'Rolling', ieltsMin: 6.5, gpaMin: 3.2, tags: ['Amii AI Institute','Affordable','Safe'], website: 'ualberta.ca', scholarships: 'Amii research funding', notes: 'Home of Alberta Machine Intelligence Institute (Amii). Affordable.' },
  // ── GERMANY ───────────────────────────────────────────
  { name: 'TU Munich', country: 'Germany', flag: '🇩🇪', type: 'match', chance: 70, program: 'Informatics', rank: 37, tuition: '€146/semester', deadline: 'May 31', ieltsMin: 6.5, gpaMin: 3.4, tags: ['Engineering','Nearly Free','DAAD'], website: 'tum.de', scholarships: 'DAAD, Deutschlandstipendium', notes: 'Nearly free tuition. Top EU engineering globally. BMW, Siemens partners.' },
  { name: 'Karlsruhe Institute (KIT)', country: 'Germany', flag: '🇩🇪', type: 'match', chance: 72, program: 'Computer Science', rank: 48, tuition: '€174/semester', deadline: 'May 15', ieltsMin: 6.5, gpaMin: 3.3, tags: ['Engineering','Affordable','Research'], website: 'kit.edu', scholarships: 'DAAD', notes: 'Strong CS + engineering. Excellent research output, low cost.' },
  { name: 'RWTH Aachen', country: 'Germany', flag: '🇩🇪', type: 'safe', chance: 76, program: 'Computer Science', rank: 55, tuition: '€282/semester', deadline: 'Jun 15', ieltsMin: 6.0, gpaMin: 3.2, tags: ['Engineering','Industry','Safe'], website: 'rwth-aachen.de', scholarships: 'Promos scholarship', notes: 'Top engineering. Automotive and manufacturing industry connections.' },
  { name: 'LMU Munich', country: 'Germany', flag: '🇩🇪', type: 'match', chance: 68, program: 'Data Science', rank: 59, tuition: '€148/semester', deadline: 'May 31', ieltsMin: 6.5, gpaMin: 3.3, tags: ['Data Science','Munich','Research'], website: 'lmu.de', scholarships: 'DAAD, LMU Excellence', notes: 'Partner with TU Munich. Joint AI/ML programs available.' },
  // ── UK ────────────────────────────────────────────────
  { name: 'Imperial College London', country: 'UK', flag: '🇬🇧', type: 'reach', chance: 33, program: 'Computing', rank: 6, tuition: '£35,100', deadline: 'Jan 15', ieltsMin: 7.0, gpaMin: 3.7, tags: ['STEM','London','Top-10'], website: 'imperial.ac.uk', scholarships: 'President\'s scholarships', notes: 'Top STEM in UK. London finance & tech connections.' },
  { name: 'University of Edinburgh', country: 'UK', flag: '🇬🇧', type: 'match', chance: 58, program: 'Informatics', rank: 27, tuition: '£29,400', deadline: 'Jan 31', ieltsMin: 6.5, gpaMin: 3.5, tags: ['Informatics','Research','Scotland'], website: 'ed.ac.uk', scholarships: 'Edinburgh Global', notes: 'World-class AI/robotics. Lower cost than London unis.' },
  { name: 'University of Manchester', country: 'UK', flag: '🇬🇧', type: 'match', chance: 64, program: 'Computer Science', rank: 29, tuition: '£27,500', deadline: 'Rolling', ieltsMin: 6.5, gpaMin: 3.3, tags: ['UK','Research','Affordable'], website: 'manchester.ac.uk', scholarships: 'CSC for some nationalities', notes: 'Strong CS research. Vibrant Manchester tech scene.' },
  { name: 'University of Bristol', country: 'UK', flag: '🇬🇧', type: 'match', chance: 66, program: 'Computer Science', rank: 44, tuition: '£26,900', deadline: 'Rolling', ieltsMin: 6.5, gpaMin: 3.3, tags: ['UK','Safe','Bristol'], website: 'bristol.ac.uk', scholarships: 'Think Big scholarships', notes: 'Think Big scholarships for international students. Growing tech hub.' },
  // ── NETHERLANDS ───────────────────────────────────────
  { name: 'Delft University of Technology', country: 'Netherlands', flag: '🇳🇱', type: 'match', chance: 73, program: 'Computer Science', rank: 43, tuition: '€18,750', deadline: 'Apr 1', ieltsMin: 6.5, gpaMin: 3.2, tags: ['Engineering','Holland Scholarship','Tech'], website: 'tudelft.nl', scholarships: 'Holland Scholarship €5,000', notes: 'Top EU engineering. Strong AI and data science programs.' },
  { name: 'University of Amsterdam', country: 'Netherlands', flag: '🇳🇱', type: 'match', chance: 76, program: 'Artificial Intelligence', rank: 55, tuition: '€16,500', deadline: 'Apr 1', ieltsMin: 6.5, gpaMin: 3.2, tags: ['AI','Amsterdam','Holland Scholarship'], website: 'uva.nl', scholarships: 'Holland + UvA scholarships', notes: 'Excellent AI master\'s. Amsterdam is Europe\'s top startup hub.' },
  { name: 'Vrije Universiteit Amsterdam', country: 'Netherlands', flag: '🇳🇱', type: 'safe', chance: 83, program: 'Computer Science', rank: 78, tuition: '€15,900', deadline: 'May 1', ieltsMin: 6.0, gpaMin: 3.0, tags: ['Safe','Accessible','English'], website: 'vu.nl', scholarships: 'VU Fellowship', notes: 'Accessible entry. English-taught. Good quality programmes.' },
  { name: 'Eindhoven University (TU/e)', country: 'Netherlands', flag: '🇳🇱', type: 'match', chance: 74, program: 'Data Science & AI', rank: 61, tuition: '€17,500', deadline: 'Apr 1', ieltsMin: 6.5, gpaMin: 3.2, tags: ['ASML','Philips','Industry'], website: 'tue.nl', scholarships: 'Holland Scholarship', notes: 'ASML and Philips headquarters nearby. Excellent industry placement.' },
  // ── SINGAPORE ─────────────────────────────────────────
  { name: 'NUS Singapore', country: 'Singapore', flag: '🇸🇬', type: 'reach', chance: 36, program: 'Computer Science', rank: 8, tuition: 'SGD 30,550', deadline: 'Feb 28', ieltsMin: 6.5, gpaMin: 3.5, tags: ['Asia Top-10','Tech Hub','SINGA'], website: 'nus.edu.sg', scholarships: 'NUS + SINGA fellowship', notes: 'Asia\'s best university. Gateway to SE Asian tech market.' },
  { name: 'NTU Singapore', country: 'Singapore', flag: '🇸🇬', type: 'match', chance: 50, program: 'Computer Engineering', rank: 19, tuition: 'SGD 28,800', deadline: 'Feb 28', ieltsMin: 6.5, gpaMin: 3.3, tags: ['Asia','Engineering','Research'], website: 'ntu.edu.sg', scholarships: 'Nanyang Scholarship', notes: 'World-class research. Slightly more accessible than NUS.' },
  // ── SWITZERLAND ───────────────────────────────────────
  { name: 'ETH Zurich', country: 'Switzerland', flag: '🇨🇭', type: 'reach', chance: 25, program: 'Data Science', rank: 7, tuition: 'CHF 730/semester', deadline: 'Dec 15', ieltsMin: 7.0, gpaMin: 3.7, tags: ['Nearly Free','Top-10','Excellence Scholarship'], website: 'ethz.ch', scholarships: 'Excellence Scholarship', notes: 'Europe\'s MIT. Near-free tuition. Most demanding admissions in Europe.' },
  { name: 'EPFL', country: 'Switzerland', flag: '🇨🇭', type: 'reach', chance: 30, program: 'Computer Science', rank: 14, tuition: 'CHF 730/semester', deadline: 'Dec 15', ieltsMin: 7.0, gpaMin: 3.7, tags: ['Nearly Free','Research','Top-15'], website: 'epfl.ch', scholarships: 'EPFL Excellence Fellowship', notes: 'International-friendly. Strong robotics and ML research.' },
  // ── SWEDEN ────────────────────────────────────────────
  { name: 'KTH Royal Institute', country: 'Sweden', flag: '🇸🇪', type: 'match', chance: 67, program: 'Computer Science', rank: 89, tuition: 'SEK 150,000', deadline: 'Jan 15', ieltsMin: 6.5, gpaMin: 3.3, tags: ['Scandinavia','Engineering','Spotify'], website: 'kth.se', scholarships: 'KTH scholarships', notes: 'Spotify and Klarna were founded here. Strong tech ecosystem.' },
  { name: 'Chalmers University', country: 'Sweden', flag: '🇸🇪', type: 'safe', chance: 78, program: 'Computer Science', rank: 112, tuition: 'SEK 140,000', deadline: 'Jan 15', ieltsMin: 6.0, gpaMin: 3.1, tags: ['Scandinavia','Safe','Engineering'], website: 'chalmers.se', scholarships: 'Chalmers scholarship', notes: 'Accessible and excellent engineering. Volvo and Ericsson partners.' },
  // ── AUSTRALIA ─────────────────────────────────────────
  { name: 'University of Melbourne', country: 'Australia', flag: '🇦🇺', type: 'match', chance: 60, program: 'Computer Science', rank: 33, tuition: 'AUD 48,000', deadline: 'Oct 31', ieltsMin: 6.5, gpaMin: 3.3, tags: ['Australia Top','Research','Melbourne'], website: 'unimelb.edu.au', scholarships: 'Graduate Research', notes: 'Australia\'s top-ranked university. Strong research culture.' },
  { name: 'ANU Canberra', country: 'Australia', flag: '🇦🇺', type: 'match', chance: 64, program: 'Computing', rank: 30, tuition: 'AUD 44,880', deadline: 'Rolling', ieltsMin: 6.5, gpaMin: 3.3, tags: ['Research-intensive','Government','Safe'], website: 'anu.edu.au', scholarships: 'ANU Chancellor\'s', notes: 'Government research capital. Strong connections to policy and AI research.' },
  // ── SOUTH KOREA ───────────────────────────────────────
  { name: 'KAIST', country: 'South Korea', flag: '🇰🇷', type: 'match', chance: 55, program: 'Computer Science', rank: 42, tuition: '₩9,000,000/yr (~$6.7k)', deadline: 'Feb 28', ieltsMin: 6.5, gpaMin: 3.4, tags: ['Asia','Affordable','Research'], website: 'cs.kaist.ac.kr', scholarships: 'Full tuition waiver for grad', notes: 'Full tuition waiver for most grad students. Samsung + LG nearby.' },
  // ── JAPAN ─────────────────────────────────────────────
  { name: 'University of Tokyo', country: 'Japan', flag: '🇯🇵', type: 'reach', chance: 30, program: 'Computer Science', rank: 28, tuition: '¥535,800/yr (~$3.6k)', deadline: 'Jan 31', ieltsMin: 6.5, gpaMin: 3.5, tags: ['Asia','Very Affordable','Research'], website: 'i.u-tokyo.ac.jp', scholarships: 'JASSO, MEXT scholarship', notes: 'MEXT government scholarship covers tuition + living. Very low tuition.' },
]

const COUNTRY_FILTERS = ['All','USA','Canada','Germany','UK','Netherlands','Singapore','Switzerland','Sweden','Australia','South Korea','Japan']
const TYPE_FILTERS = ['All','reach','match','safe']

function calcPersonalChance(u: University, gpa: string, ielts: string): number {
  const g = parseFloat(gpa) || 0
  const i = parseFloat(ielts) || 0
  if (!g && !i) return u.chance
  const gpaRatio = g >= u.gpaMin ? Math.min(1 + (g - u.gpaMin) * 0.15, 1.3) : Math.max(0.3, g / u.gpaMin)
  const ieltsRatio = i >= u.ieltsMin ? Math.min(1 + (i - u.ieltsMin) * 0.08, 1.15) : Math.max(0.4, i / u.ieltsMin)
  return Math.max(3, Math.min(96, Math.round(u.chance * gpaRatio * ieltsRatio)))
}

function classifyType(c: number): 'reach' | 'match' | 'safe' {
  return c < 45 ? 'reach' : c < 72 ? 'match' : 'safe'
}

export default function Universities() {
  const { user } = useAuth()
  const router = useRouter()
  const [typeFilter, setTypeFilter] = useState('All')
  const [countryFilter, setCountryFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<number | null>(null)
  const [compare, setCompare] = useState<number[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [sortBy, setSortBy] = useState<'chance' | 'rank'>('chance')
  const [mounted, setMounted] = useState(false)

  const userGpa = user?.profile?.gpa || ''
  const userIelts = user?.profile?.ielts || ''
  const hasProfile = !!(userGpa && userIelts)

  useEffect(() => { setMounted(true) }, [])

  const processed = ALL_UNIVERSITIES.map(u => ({
    ...u,
    personalChance: calcPersonalChance(u, userGpa, userIelts),
    personalType: classifyType(calcPersonalChance(u, userGpa, userIelts)),
  }))

  const filtered = processed.filter(u => {
    const uType = hasProfile ? u.personalType : u.type
    const typeMatch = typeFilter === 'All' || uType === typeFilter
    const countryMatch = countryFilter === 'All' || u.country === countryFilter
    const q = search.toLowerCase()
    const searchMatch = !q || u.name.toLowerCase().includes(q) || u.country.toLowerCase().includes(q) || u.tags.some(t => t.toLowerCase().includes(q)) || u.program.toLowerCase().includes(q)
    return typeMatch && countryMatch && searchMatch
  }).sort((a, b) => sortBy === 'rank' ? a.rank - b.rank : (hasProfile ? b.personalChance - a.personalChance : b.chance - a.chance))

  const toggleCompare = (i: number) => setCompare(prev => prev.includes(i) ? prev.filter(x => x !== i) : prev.length < 3 ? [...prev, i] : prev)

  const dChance = (u: typeof processed[0]) => hasProfile ? u.personalChance : u.chance
  const dType = (u: typeof processed[0]) => hasProfile ? u.personalType : u.type
  const chanceColor = (c: number) => c > 70 ? '#4ade80' : c > 44 ? '#fbbf24' : '#f87171'

  const compareItems = compare.map(ci => filtered[ci]).filter(Boolean)

  const countByCat = (cat: string) => processed.filter(u => {
    const t = hasProfile ? u.personalType : u.type
    return cat === 'All' ? true : t === cat
  }).length

  return (
    <main style={{ paddingTop: 100, minHeight: '100vh' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#0a3b5c', top: 0, right: -100 }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#1e0a5c', bottom: 0, left: -80, animationDelay: '6s' }} />
      </div>

      <div className="container" style={{ position: 'relative', paddingBottom: 100 }}>
        <Reveal type="up">
          <div style={{ marginBottom: 40 }}>
            <div className="tag" style={{ marginBottom: 16 }}>
              {hasProfile ? `${ALL_UNIVERSITIES.length} universities · Personalized` : `${ALL_UNIVERSITIES.length} Universities · 12 Countries`}
            </div>
            <h1 style={{ fontSize: 'clamp(40px,5vw,64px)', fontWeight: 800, letterSpacing: '-2.5px', fontFamily: '"DM Serif Display", serif', marginBottom: 12, lineHeight: 1.05 }}>
              Your University<br />
              <span style={{ background: 'linear-gradient(135deg,#4ade80,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Shortlist</span>
            </h1>
            {hasProfile ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>
                Personalized for: GPA {userGpa} · IELTS {userIelts} · {user?.profile?.country || 'Global'}
              </p>
            ) : (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>
                <span onClick={() => router.push('/profile')} style={{ color: '#4ade80', cursor: 'pointer', fontWeight: 600 }}>Complete your profile →</span> to see your personal admission chances
              </p>
            )}
          </div>
        </Reveal>

        {/* Category summary pills */}
        {hasProfile && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
            {[
              { cat: 'reach', label: 'Reach', color: '#f87171', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)' },
              { cat: 'match', label: 'Match', color: '#4ade80', bg: 'rgba(74,222,128,0.1)', border: 'rgba(74,222,128,0.25)' },
              { cat: 'safe', label: 'Safe', color: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.25)' },
            ].map(c => (
              <div key={c.cat} style={{ padding: '8px 16px', borderRadius: 100, background: c.bg, border: `1px solid ${c.border}`, color: c.color, fontSize: 13, fontWeight: 600 }}>
                {countByCat(c.cat)} {c.label} universities
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {TYPE_FILTERS.map(t => (
              <button key={t} onClick={() => setTypeFilter(t)} style={{
                padding: '7px 14px', borderRadius: 100, fontFamily: 'inherit',
                background: typeFilter === t ? (t === 'reach' ? 'rgba(239,68,68,0.15)' : t === 'match' ? 'rgba(74,222,128,0.12)' : t === 'safe' ? 'rgba(34,211,238,0.12)' : 'rgba(255,255,255,0.1)') : 'rgba(255,255,255,0.04)',
                border: `1px solid ${typeFilter === t ? (t === 'reach' ? 'rgba(239,68,68,0.3)' : t === 'match' ? 'rgba(74,222,128,0.3)' : t === 'safe' ? 'rgba(34,211,238,0.3)' : 'rgba(255,255,255,0.2)') : 'rgba(255,255,255,0.08)'}`,
                color: typeFilter === t ? '#fff' : 'rgba(255,255,255,0.45)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize',
              }}>
                {t === 'All' ? `All (${filtered.length})` : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <select className="glass-input" value={countryFilter} onChange={e => setCountryFilter(e.target.value)} style={{ maxWidth: 140, fontSize: 12 }}>
            {COUNTRY_FILTERS.map(c => <option key={c} value={c} style={{ background: '#111' }}>{c}</option>)}
          </select>
          <select className="glass-input" value={sortBy} onChange={e => setSortBy(e.target.value as any)} style={{ maxWidth: 140, fontSize: 12 }}>
            <option value="chance" style={{ background: '#111' }}>By Chance %</option>
            <option value="rank" style={{ background: '#111' }}>By QS Rank</option>
          </select>
          <div style={{ flex: 1 }} />
          <input className="glass-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 200, fontSize: 12 }} />
        </div>

        {/* Compare bar */}
        {compare.length > 0 && (
          <div className="glass-card" style={{ padding: '12px 18px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center', borderColor: 'rgba(74,222,128,0.2)', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 600 }}>Comparing {compare.length}/3:</span>
            {compare.map(ci => {
              const u = filtered[ci]
              return u ? <span key={ci} style={{ padding: '3px 10px', borderRadius: 100, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', fontSize: 12 }}>{u.flag} {u.name} <span onClick={() => toggleCompare(ci)} style={{ cursor: 'pointer', marginLeft: 3 }}>×</span></span> : null
            })}
            {compare.length >= 2 && <button onClick={() => setShowCompare(true)} style={{ marginLeft: 'auto', padding: '6px 14px', borderRadius: 100, background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)', color: '#4ade80', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Compare Side-by-Side →</button>}
          </div>
        )}

        {/* Compare modal */}
        {showCompare && compareItems.length >= 2 && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => setShowCompare(false)}>
            <div className="glass-card" style={{ width: '100%', maxWidth: 880, padding: 28, maxHeight: '88vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontWeight: 800, fontSize: 20 }}>Side-by-Side Comparison</h2>
                <button onClick={() => setShowCompare(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', fontSize: 22, cursor: 'pointer' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compareItems.length}, 1fr)`, gap: 14 }}>
                {compareItems.map((u, i) => {
                  if (!u) return null
                  const c = dChance(u)
                  return (
                    <div key={i} style={{ padding: 18, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{u.flag}</div>
                      <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 2 }}>{u.name}</div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 14 }}>{u.country} · #{u.rank} QS</div>
                      {[
                        { label: 'Your Chance', val: `${c}%`, color: chanceColor(c) },
                        { label: 'Min GPA', val: String(u.gpaMin) },
                        { label: 'Min IELTS', val: String(u.ieltsMin) },
                        { label: 'Tuition/yr', val: u.tuition },
                        { label: 'Deadline', val: u.deadline },
                        { label: 'Scholarships', val: u.scholarships },
                      ].map((row, ri) => (
                        <div key={ri} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: ri < 5 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>{row.label}</div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: (row as any).color || '#fff' }}>{row.val}</div>
                        </div>
                      ))}
                      <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.45)', lineHeight: 1.55, marginTop: 8 }}>{u.notes}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* University cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((u, i) => {
            const open = expanded === i
            const inCmp = compare.includes(i)
            const c = dChance(u)
            const uType = dType(u)
            return (
              <div key={`${u.name}-${i}`} className="glass-card" style={{ overflow: 'hidden', borderColor: open ? 'rgba(74,222,128,0.18)' : undefined, transition: 'border-color 0.3s' }}>
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }} onClick={() => setExpanded(open ? null : i)}>
                  <span style={{ fontSize: 24, flexShrink: 0 }}>{u.flag}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 2, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{u.name}</span>
                      <span className={`badge badge-${uType}`} style={{ fontSize: 10 }}>{uType}</span>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>#{u.rank} QS</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.38)' }}>{u.program} · {u.tuition}/yr · Deadline: {u.deadline}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginRight: 8 }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: chanceColor(c) }}>{c}%</div>
                    <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>{hasProfile ? 'your chance' : 'avg'}</div>
                  </div>
                  <div style={{ width: 80, flexShrink: 0 }}>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${c}%`, background: c > 70 ? 'linear-gradient(90deg,#4ade80,#22d3ee)' : c > 44 ? 'linear-gradient(90deg,#fbbf24,#fb923c)' : 'linear-gradient(90deg,#f87171,#e11d48)' }} />
                    </div>
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 14, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s', flexShrink: 0 }}>↓</span>
                </div>

                {open && (
                  <div style={{ padding: '0 20px 20px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 12 }}>
                      {[
                        { label: 'Min IELTS', val: u.ieltsMin, color: '#22d3ee' },
                        { label: 'Min GPA', val: u.gpaMin, color: '#4ade80' },
                        { label: 'Deadline', val: u.deadline, color: '#fbbf24' },
                        { label: 'Tuition', val: u.tuition.split('/')[0], color: '#a78bfa' },
                      ].map((s, si) => (
                        <div key={si} className="glass-card" style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ fontSize: 14, fontWeight: 800, color: s.color }}>{s.val}</div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                    {u.scholarships && <div style={{ padding: '9px 12px', borderRadius: 9, background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.14)', fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 10 }}><span style={{ color: '#4ade80', fontWeight: 600 }}>💰 </span>{u.scholarships}</div>}
                    {u.notes && <div style={{ padding: '9px 12px', borderRadius: 9, background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.12)', fontSize: 12, color: 'rgba(255,255,255,0.55)', marginBottom: 10, lineHeight: 1.6 }}>{u.notes}</div>}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {u.tags.map(t => <span key={t} style={{ padding: '3px 9px', borderRadius: 100, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)', fontSize: 10, fontWeight: 600 }}>{t}</span>)}
                    </div>
                    <div style={{ display: 'flex', gap: 7 }}>
                      <a href={`https://${u.website}`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, padding: '8px 12px', borderRadius: 9, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.22)', color: '#4ade80', fontWeight: 600, fontSize: 12, textDecoration: 'none', textAlign: 'center' }}>Visit Website ↗</a>
                      <button onClick={() => toggleCompare(i)} style={{ padding: '8px 12px', borderRadius: 9, background: inCmp ? 'rgba(74,222,128,0.14)' : 'rgba(255,255,255,0.04)', border: `1px solid ${inCmp ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.1)'}`, color: inCmp ? '#4ade80' : 'rgba(255,255,255,0.5)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>{inCmp ? '✓ Remove' : '+ Compare'}</button>
                      <button onClick={() => router.push(`/assistant?q=Tell me everything about applying to ${u.name} ${u.program} program, deadlines, tips`)} style={{ padding: '8px 12px', borderRadius: 9, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Ask AI →</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15 }}>No universities match your filters. Try adjusting the search.</div>
          </div>
        )}
      </div>
    </main>
  )
}
