'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import Ticker from '@/components/Ticker'
import Reveal from '@/components/Reveal'
import TiltCard from '@/components/TiltCard'

/* ─── Data ────────────────────────────────────────────── */
const FEATURES = [
  { icon: '🎯', title: 'AI University Matching', desc: 'Realistic, Match, and Reach schools — ranked by your actual profile, not guesswork.', accent: '#4ade80' },
  { icon: '🗺️', title: 'Personalized Roadmap', desc: 'Month-by-month action plan: exams, essays, deadlines — all synced to your timeline.', accent: '#22d3ee' },
  { icon: '📄', title: 'Document Generator', desc: 'AI drafts your SOP, CV, and recommendation letters. You just refine and submit.', accent: '#a78bfa' },
  { icon: '📊', title: 'Admission Chance %', desc: 'See your exact probability and what to improve to boost it — data-driven clarity.', accent: '#f472b6' },
  { icon: '🔍', title: 'Weakness Analyzer', desc: 'Pinpoints your IELTS, GPA, or extracurricular gaps with actionable next steps.', accent: '#fb923c' },
  { icon: '🤝', title: 'Mentor Network', desc: 'Connect with students already at your target universities for real advice.', accent: '#34d399' },
]

const STATS = [
  { label: 'Students Helped', value: '12,400+' },
  { label: 'Universities Covered', value: '3,200+' },
  { label: 'Avg Acceptance Rate', value: '68%' },
  { label: 'Countries', value: '47' },
]

const UNIVERSITIES = [
  { name: 'MIT', country: '🇺🇸', type: 'reach', chance: 34 },
  { name: 'University of Toronto', country: '🇨🇦', type: 'match', chance: 71 },
  { name: 'TU Berlin', country: '🇩🇪', type: 'match', chance: 78 },
  { name: 'NUS Singapore', country: '🇸🇬', type: 'safe', chance: 85 },
]

const STUDENTS = [
  { name: 'Aisha K.', avatar: 'AK', from: 'Kazakhstan', to: 'Cambridge', flag: '🇬🇧', color: '#4ade80', gpa: 3.9, ielts: 8.0, text: 'AdmitAI built my roadmap in 2 minutes. I followed it for 8 months and got in. The SOP generator captured my voice perfectly.', year: '2024', field: 'Economics' },
  { name: 'Dmitri V.', avatar: 'DV', from: 'Russia', to: 'TU Munich', flag: '🇩🇪', color: '#22d3ee', gpa: 3.7, ielts: 7.0, text: 'The SOP generator saved me weeks. Also got a full DAAD scholarship using the scholarship tracker feature.', year: '2024', field: 'Engineering' },
  { name: 'Priya M.', avatar: 'PM', from: 'India', to: 'NUS Singapore', flag: '🇸🇬', color: '#a78bfa', gpa: 3.6, ielts: 7.5, text: 'Seeing my exact admission % motivated me to improve my IELTS by 1.5 bands. The weakness analyzer told me exactly what to fix.', year: '2025', field: 'Business Analytics' },
  { name: 'Daniyar S.', avatar: 'DS', from: 'Kazakhstan', to: 'ETH Zurich', flag: '🇨🇭', color: '#fbbf24', gpa: 3.95, ielts: 7.5, text: 'Matched ETH Zurich as a "reach" — AdmitAI showed exactly what I needed. Got in on the first try. Couldn\'t believe it.', year: '2025', field: 'Data Science' },
  { name: 'Sofia B.', avatar: 'SB', from: 'Ukraine', to: 'Univ. of Toronto', flag: '🇨🇦', color: '#f472b6', gpa: 3.8, ielts: 7.0, text: 'The mentor network connected me with a current UofT student who reviewed my SOP. That personal feedback made the difference.', year: '2024', field: 'Computer Science' },
  { name: 'Ahmed M.', avatar: 'AM', from: 'Egypt', to: 'TU Delft', flag: '🇳🇱', color: '#34d399', gpa: 3.5, ielts: 6.5, text: 'Didn\'t think I\'d get into a top Dutch university. AdmitAI identified exactly which programs fit me and I got in with a scholarship.', year: '2025', field: 'Architecture' },
  { name: 'Liang W.', avatar: 'LW', from: 'China', to: 'Edinburgh', flag: '🇬🇧', color: '#fb923c', gpa: 3.7, ielts: 7.0, text: 'Used the document generator for all 6 applications. Saved 3 weeks of work. Every SOP was tailored to the specific program perfectly.', year: '2024', field: 'Informatics' },
  { name: 'Maria V.', avatar: 'MV', from: 'Brazil', to: 'Politecnico Milano', flag: '🇮🇹', color: '#c084fc', gpa: 3.4, ielts: 6.5, text: 'Architecture portfolio builder helped me stand out. Got an offer from a top 10 architecture school with partial scholarship!', year: '2025', field: 'Architecture' },
]

const STEPS = [
  { n: '01', title: 'Build Your Profile', desc: 'Enter your GPA, English scores, activities, and dream destinations. Takes 3 minutes.' },
  { n: '02', title: 'Get AI University Matches', desc: 'Receive a ranked list of Reach, Match, and Realistic universities with your exact admission probability.' },
  { n: '03', title: 'Follow Your Roadmap', desc: 'Month-by-month plan: which exams to take, when to apply, and what documents to prepare.' },
  { n: '04', title: 'Submit & Get Accepted', desc: 'AI generates your SOP, CV, and recommendation letters. You review, refine, and submit.' },
]

/* ─── 3D Particle Canvas (hero background only) ─────── */
function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const animRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize()
    window.addEventListener('resize', resize)

    const onMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    window.addEventListener('mousemove', onMouse)

    const colors = ['#4ade80', '#22d3ee', '#a78bfa', '#f472b6', '#fbbf24']
    type P = { x:number;y:number;z:number;vx:number;vy:number;vz:number;size:number;color:string;opacity:number }
    const particles: P[] = Array.from({ length: 110 }, () => ({
      x: (Math.random() - 0.5) * 2000, y: (Math.random() - 0.5) * 1200,
      z: Math.random() * 800 + 100,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.28, vz: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2.2 + 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.55 + 0.1,
    }))

    const draw = () => {
      if (!canvas) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const cx = canvas.width / 2, cy = canvas.height / 2, fov = 500
      const mx = (mouseRef.current.x - cx) / cx
      const my = (mouseRef.current.y - cy) / cy

      const proj = particles.map(p => {
        p.x += p.vx + mx * 0.12; p.y += p.vy + my * 0.09; p.z += p.vz
        if (p.z < 50) p.z = 800; if (p.z > 850) p.z = 50
        if (Math.abs(p.x) > 1200) p.vx *= -1; if (Math.abs(p.y) > 700) p.vy *= -1
        const sc = fov / (fov + p.z)
        return { ...p, sx: cx + p.x * sc, sy: cy + p.y * sc, r: p.size * sc, a: p.opacity * sc * 1.5, sc }
      }).sort((a, b) => b.z - a.z)

      proj.forEach((a, i) => {
        for (let j = i + 1; j < proj.length; j++) {
          const b = proj[j]
          const d = Math.sqrt((a.sx-b.sx)**2 + (a.sy-b.sy)**2)
          if (d < 110) {
            ctx.beginPath(); ctx.strokeStyle = `rgba(74,222,128,${(1-d/110)*0.07*a.sc})`
            ctx.lineWidth = 0.4; ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke()
          }
        }
        ctx.beginPath(); ctx.arc(a.sx, a.sy, Math.max(0.3, a.r), 0, Math.PI*2)
        ctx.fillStyle = a.color + Math.round(a.a * 255).toString(16).padStart(2, '0')
        ctx.fill()
        if (a.sc > 0.65) {
          ctx.beginPath(); ctx.arc(a.sx, a.sy, a.r * 3, 0, Math.PI*2)
          ctx.fillStyle = a.color + '0d'; ctx.fill()
        }
      })
      animRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMouse) }
  }, [])

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.5, pointerEvents: 'none' }} />
}

/* ─── Physics Student Card ───────────────────────────── */
const CARD_W = 220
const CARD_H = 200 // approx height

interface FloatingCardProps {
  student: typeof STUDENTS[0]
  initX: number
  initY: number
  floatDelay: number
  containerRef: React.RefObject<HTMLDivElement>
}

function FloatingStudentCard({ student, initX, initY, floatDelay, containerRef }: FloatingCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Dropped position — starts at initX/initY, updated when user drops
  const droppedPos = useRef({ x: initX, y: initY })
  const posRef = useRef({ x: initX, y: initY })
  const velRef = useRef({ x: 0, y: 0 })
  const isDragging = useRef(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const animRef = useRef<number>(0)
  const [expanded, setExpanded] = useState(false)
  const expandedRef = useRef(false)
  const mouseDownTime = useRef(0)

  useEffect(() => {
    const animate = () => {
      if (!ref.current || !containerRef.current) { animRef.current = requestAnimationFrame(animate); return }
      const p = posRef.current
      const v = velRef.current
      const cw = containerRef.current.offsetWidth
      const ch = containerRef.current.offsetHeight
      const cardW = expandedRef.current ? 280 : CARD_W
      const cardH = expandedRef.current ? 260 : CARD_H

      if (!isDragging.current) {
        const t = Date.now() / 1000
        // Float around the dropped position
        const tx = droppedPos.current.x + Math.sin(t * 0.55 + floatDelay) * 12
        const ty = droppedPos.current.y + Math.cos(t * 0.4 + floatDelay) * 8

        // Clamp target to stay inside container
        const clampedX = Math.max(0, Math.min(cw - cardW, tx))
        const clampedY = Math.max(0, Math.min(ch - cardH, ty))

        const ax = (clampedX - p.x) * 0.03
        const ay = (clampedY - p.y) * 0.03
        v.x = (v.x + ax) * 0.85
        v.y = (v.y + ay) * 0.85
        p.x += v.x
        p.y += v.y
      } else {
        // While dragging, clamp inside container
        p.x = Math.max(0, Math.min(cw - cardW, p.x))
        p.y = Math.max(0, Math.min(ch - cardH, p.y))
      }

      ref.current.style.transform = `translate(${p.x}px,${p.y}px)`
      animRef.current = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animRef.current)
  }, [floatDelay, containerRef])

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    mouseDownTime.current = Date.now()
    isDragging.current = true
    velRef.current = { x: 0, y: 0 }
    // Get container position at mousedown time
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    // dragOffset = where inside the card the user clicked (in container-relative coords)
    dragOffset.current = {
      x: (e.clientX - rect.left) - posRef.current.x,
      y: (e.clientY - rect.top) - posRef.current.y,
    }

    const onMove = (me: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return
      const r = containerRef.current.getBoundingClientRect()
      posRef.current = {
        x: (me.clientX - r.left) - dragOffset.current.x,
        y: (me.clientY - r.top) - dragOffset.current.y,
      }
    }

    const onUp = (me: MouseEvent) => {
      const elapsed = Date.now() - mouseDownTime.current
      isDragging.current = false
      // Save dropped position so card floats around here
      droppedPos.current = { ...posRef.current }
      // Small throw velocity
      velRef.current = { x: (me.movementX || 0) * 0.3, y: (me.movementY || 0) * 0.3 }

      // If mousedown was quick (< 200ms and barely moved) treat as click → toggle expand
      if (elapsed < 200) {
        expandedRef.current = !expandedRef.current
        setExpanded(expandedRef.current)
      }

      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div
      ref={ref}
      onMouseDown={handleMouseDown}
      style={{
        position: 'absolute', top: 0, left: 0,
        width: expanded ? 280 : CARD_W,
        cursor: 'grab',
        userSelect: 'none',
        zIndex: 10,
        transition: 'width 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      }}
    >
      <div style={{
        background: 'rgba(10,10,10,0.88)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${student.color}35`,
        borderRadius: 18,
        padding: expanded ? '18px' : '14px 16px',
        boxShadow: `0 12px 40px rgba(0,0,0,0.55), 0 0 0 1px ${student.color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
        transition: 'padding 0.35s ease, box-shadow 0.2s ease',
      }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = `0 18px 50px rgba(0,0,0,0.65), 0 0 0 1px ${student.color}30, inset 0 1px 0 rgba(255,255,255,0.1), 0 0 20px ${student.color}15`}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 40px rgba(0,0,0,0.55), 0 0 0 1px ${student.color}12, inset 0 1px 0 rgba(255,255,255,0.07)`}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: expanded ? 12 : 0 }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: `${student.color}22`, border: `2px solid ${student.color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: student.color, flexShrink: 0 }}>{student.avatar}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{student.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {student.from} → <span style={{ color: student.color }}>{student.to} {student.flag}</span>
            </div>
          </div>
          {!expanded && (
            <div style={{ padding: '2px 8px', borderRadius: 100, background: `${student.color}14`, border: `1px solid ${student.color}28`, color: student.color, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>{student.year}</div>
          )}
        </div>

        {expanded && (
          <>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, marginBottom: 12 }}>"{student.text}"</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <div style={{ flex: 1, textAlign: 'center', padding: '6px 4px', borderRadius: 8, background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.15)' }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#4ade80' }}>{student.gpa}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)' }}>GPA</div>
              </div>
              <div style={{ flex: 1, textAlign: 'center', padding: '6px 4px', borderRadius: 8, background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.15)' }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#22d3ee' }}>{student.ielts}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)' }}>IELTS</div>
              </div>
              <div style={{ padding: '6px 8px', borderRadius: 8, background: `${student.color}10`, border: `1px solid ${student.color}20`, color: student.color, fontSize: 10, fontWeight: 700, alignSelf: 'center', whiteSpace: 'nowrap' }}>{student.field}</div>
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', textAlign: 'center' }}>Click card to collapse</div>
          </>
        )}

        {!expanded && (
          <div style={{ marginTop: 8, fontSize: 11, color: 'rgba(255,255,255,0.3)', display: 'flex', justifyContent: 'space-between' }}>
            <span>{student.field}</span>
            <span style={{ color: student.color }}>Click to expand</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Student Arena (the full section) ──────────────── */
function StudentsArena() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Small delay to let container measure itself
    const t = setTimeout(() => setReady(true), 100)
    return () => clearTimeout(t)
  }, [])

  // Lay cards in a staggered grid pattern inside the container
  // Container is ~1200px wide, 620px tall
  // 4 cols × 2 rows
  const positions = [
    { x: 20,   y: 20  },
    { x: 260,  y: 50  },
    { x: 510,  y: 18  },
    { x: 770,  y: 45  },
    { x: 20,   y: 340 },
    { x: 270,  y: 360 },
    { x: 520,  y: 340 },
    { x: 768,  y: 355 },
  ]

  const floatDelays = [0, 1.5, 3.1, 2.0, 4.2, 0.8, 2.7, 1.2]

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: 580,
        borderRadius: 24,
        background: 'rgba(255,255,255,0.015)',
        border: '1px solid rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}
    >
      {/* subtle inner glow */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(74,222,128,0.025) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 12, left: 16, fontSize: 12, color: 'rgba(255,255,255,0.2)', pointerEvents: 'none', userSelect: 'none' }}>
        Drag cards · Click to expand
      </div>

      {ready && STUDENTS.map((s, i) => (
        <FloatingStudentCard
          key={i}
          student={s}
          initX={positions[i].x}
          initY={positions[i].y}
          floatDelay={floatDelays[i]}
          containerRef={containerRef as React.RefObject<HTMLDivElement>}
        />
      ))}
    </div>
  )
}

/* ─── Main Page ─────────────────────────────────────── */
export default function Home() {
  const [mounted, setMounted] = useState(false)
  const [chanceVal, setChanceVal] = useState(0)
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null)

  useEffect(() => {
    setMounted(true)
    const timer = setTimeout(() => {
      let v = 0
      const interval = setInterval(() => { v += 1.5; setChanceVal(Math.min(72, Math.round(v))); if (v >= 72) clearInterval(interval) }, 18)
      return () => clearInterval(interval)
    }, 900)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main style={{ paddingTop: 0 }}>

      {/* ═══ HERO ═══ */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>

        {/* Background video — perfectly seamless loop with fade-in */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          {/* Dark overlay shown immediately — fades out as video fades in */}
          <div style={{
            position: 'absolute', inset: 0, background: '#050505', zIndex: 2,
            animation: 'vidOverlayFade 2.5s ease forwards',
          }} />
          <video
            autoPlay muted loop playsInline
            style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              objectFit: 'cover', mixBlendMode: 'screen',
              filter: 'blur(0px) saturate(1.2)',
              animation: 'vidFadeIn 2.5s ease forwards',
            }}
          >
            <source src="/bg-loop.mp4" type="video/mp4" />
            {/* fallback to original */}
            <source src="/bg-river.mp4" type="video/mp4" />
          </video>
        </div>
        <style>{`
          @keyframes vidFadeIn {
            0%   { opacity: 0; }
            30%  { opacity: 0; }
            100% { opacity: 0.14; }
          }
          @keyframes vidOverlayFade {
            0%   { opacity: 1; }
            40%  { opacity: 1; }
            100% { opacity: 0; pointer-events: none; }
          }
        `}</style>

        <div className="mesh-bg">
          <div className="mesh-blob" style={{ width: 700, height: 700, background: '#166534', top: -150, right: -120 }} />
          <div className="mesh-blob" style={{ width: 450, height: 450, background: '#0e4f5c', bottom: 0, left: -120, animationDelay: '3s' }} />
          <div className="mesh-blob" style={{ width: 320, height: 320, background: '#3b1f6e', top: '45%', left: '42%', animationDelay: '6s' }} />
        </div>
        <div className="dot-grid" style={{ position: 'absolute', inset: 0, opacity: 0.35 }} />
        <HeroCanvas />

        <div className="container" style={{ position: 'relative', textAlign: 'center', zIndex: 5 }}>
          {/* badge */}
          <div style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(12px)', transition: 'all 0.6s ease 0.1s' }}>
            <div className="tag" style={{ display: 'inline-flex', marginBottom: 32 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block', boxShadow: '0 0 8px #4ade80' }} />
              AI-Powered Admission Platform
            </div>
          </div>

          {/* headline — NO glow */}
          <h1 style={{ fontSize: 'clamp(52px,7.5vw,104px)', fontWeight: 800, letterSpacing: '-4px', lineHeight: 0.95, marginBottom: 28, fontFamily: '"DM Serif Display", serif', opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(24px)', transition: 'all 0.85s ease 0.25s' }}>
            Your Personal AI<br />
            <span style={{ background: 'linear-gradient(135deg, #4ade80 0%, #22d3ee 60%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Admission Navigator
            </span>
          </h1>

          <p style={{ fontSize: 20, color: 'rgba(255,255,255,0.52)', maxWidth: 560, margin: '0 auto 44px', lineHeight: 1.65, opacity: mounted ? 1 : 0, transition: 'all 0.8s ease 0.45s' }}>
            Everything you need to get into your dream university — AI roadmap, university matching, document generation, and mentor network.
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', opacity: mounted ? 1 : 0, transition: 'all 0.8s ease 0.65s' }}>
            <Link href="/signup"><button className="btn-primary" style={{ fontSize: 15, padding: '15px 32px' }}>Start For Free →</button></Link>
            <Link href="/universities"><button className="btn-ghost" style={{ fontSize: 15, padding: '15px 32px' }}>Explore Universities</button></Link>
          </div>

          {/* floating chance card */}
          <div style={{ marginTop: 72, display: 'inline-block', opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(30px)', transition: 'all 1s ease 1s' }} className="float-slow">
            <div className="glass-card" style={{ padding: 24, display: 'flex', gap: 24, alignItems: 'center', textAlign: 'left', borderColor: 'rgba(74,222,128,0.15)' }}>
              <div style={{ position: 'relative', width: 100, height: 100 }}>
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke="url(#grad)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${(chanceVal / 100) * 251} 251`} strokeDashoffset="62.75" style={{ transition: 'stroke-dasharray 0.1s' }}
                  />
                  <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#4ade80" /><stop offset="100%" stopColor="#22d3ee" /></linearGradient></defs>
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#4ade80' }}>{chanceVal}%</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginBottom: 4 }}>Admission chance for</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>University of Toronto</div>
                <div style={{ fontSize: 13, color: '#fbbf24' }}>⚡ Improve IELTS to boost to 84%</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 4 }}>Based on: GPA 3.6 · IELTS 6.5 · 2 activities</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ TICKER ═══ */}
      <Ticker />

      {/* ═══ STATS ═══ */}
      <section style={{ padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24 }}>
            {STATS.map((s, i) => (
              <Reveal key={i} type="scale" delay={i * 80}>
                <div style={{ textAlign: 'center' }}>
                  <div className="stat-number">{s.value}</div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 6 }}>{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="section">
        <div className="container">
          <Reveal type="up">
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <div className="tag" style={{ marginBottom: 20 }}>Everything You Need</div>
              <h2 style={{ fontSize: 'clamp(32px,4vw,54px)', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1.1, fontFamily: '"DM Serif Display", serif' }}>
                One platform.<br />Your entire admission journey.
              </h2>
            </div>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
            {FEATURES.map((f, i) => (
              <Reveal key={i} type="up" delay={i * 70}>
                <TiltCard className="glass-card gradient-border" style={{ padding: 28, cursor: 'default', height: '100%' }}>
                  <div onMouseEnter={() => setHoveredFeature(i)} onMouseLeave={() => setHoveredFeature(null)} style={{ height: '100%' }}>
                    <div style={{ width: 50, height: 50, borderRadius: 14, background: `${f.accent}16`, border: `1px solid ${f.accent}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 18, transition: 'transform 0.3s ease', transform: hoveredFeature === i ? 'scale(1.15) rotate(-6deg)' : 'scale(1)' }}>{f.icon}</div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
                    <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.48)', lineHeight: 1.65 }}>{f.desc}</p>
                    <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13, color: f.accent, fontWeight: 600 }}>Learn more</span>
                      <span style={{ fontSize: 13, color: f.accent, transition: 'transform 0.2s', transform: hoveredFeature === i ? 'translateX(5px)' : 'none' }}>→</span>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="section" style={{ background: 'linear-gradient(180deg,transparent,rgba(74,222,128,0.025),transparent)' }}>
        <div className="container">
          <Reveal type="up">
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <div className="tag" style={{ marginBottom: 20 }}>How It Works</div>
              <h2 style={{ fontSize: 'clamp(32px,4vw,52px)', fontWeight: 800, letterSpacing: '-2px', fontFamily: '"DM Serif Display", serif' }}>
                From profile to acceptance<br />in 4 steps
              </h2>
            </div>
          </Reveal>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 680, margin: '0 auto' }}>
            {STEPS.map((step, i) => (
              <Reveal key={i} type="left" delay={i * 90}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                  <div className="timeline-dot">{step.n}</div>
                  <div className="glass-card" style={{ padding: '20px 24px', flex: 1 }}>
                    <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 7 }}>{step.title}</h3>
                    <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.48)', lineHeight: 1.65 }}>{step.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ UNIVERSITY PREVIEW ═══ */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, alignItems: 'center' }}>
            <Reveal type="left">
              <div>
                <div className="tag" style={{ marginBottom: 20 }}>Smart Matching</div>
                <h2 style={{ fontSize: 'clamp(28px,3.5vw,44px)', fontWeight: 800, letterSpacing: '-1.5px', lineHeight: 1.1, marginBottom: 20, fontFamily: '"DM Serif Display", serif' }}>
                  Not just a list —<br />your personalized shortlist
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.48)', lineHeight: 1.7, marginBottom: 32, fontSize: 15 }}>
                  Our AI analyzes 40+ factors from your profile to match you with universities where you genuinely have a chance — ranked by realistic probability.
                </p>
                <Link href="/universities"><button className="btn-primary" style={{ fontSize: 14, padding: '12px 24px' }}>Explore Universities →</button></Link>
              </div>
            </Reveal>
            <Reveal type="right">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {UNIVERSITIES.map((u, i) => (
                  <div key={i} className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 26 }}>{u.country}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{u.name}</div>
                      <div className="progress-bar"><div className="progress-fill" style={{ width: `${u.chance}%` }} /></div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge badge-${u.type}`}>{u.type}</span>
                      <div style={{ fontSize: 14, fontWeight: 700, color: u.chance > 70 ? '#4ade80' : u.chance > 50 ? '#fbbf24' : '#f87171', marginTop: 4 }}>{u.chance}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ REAL STUDENTS — floating cards arena ═══ */}
      <section className="section" style={{ background: 'linear-gradient(180deg,transparent,rgba(34,211,238,0.02),transparent)' }}>
        <div className="container">
          <Reveal type="up">
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <div className="tag" style={{ marginBottom: 20 }}>Success Stories</div>
              <h2 style={{ fontSize: 'clamp(32px,4vw,50px)', fontWeight: 800, letterSpacing: '-2px', fontFamily: '"DM Serif Display", serif' }}>
                Real students. Real results.
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.38)', marginTop: 12, fontSize: 14 }}>
                Drag cards anywhere · Click to read their full story
              </p>
            </div>
          </Reveal>

          <Reveal type="scale" delay={100}>
            <StudentsArena />
          </Reveal>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section style={{ padding: '100px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <Reveal type="scale">
            <div style={{ maxWidth: 660, margin: '0 auto', padding: 72, borderRadius: 36, background: 'radial-gradient(ellipse at top, rgba(74,222,128,0.08) 0%, transparent 70%)', border: '1px solid rgba(74,222,128,0.14)' }}>
              <div className="tag" style={{ marginBottom: 28 }}>Start Today — It&apos;s Free</div>
              <h2 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-2px', marginBottom: 18, fontFamily: '"DM Serif Display", serif' }}>
                Your dream university<br />is closer than you think
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: 36, lineHeight: 1.65, fontSize: 15 }}>
                Join 12,400+ students who used AdmitAI to navigate their way to top universities worldwide.
              </p>
              <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link href="/signup"><button className="btn-primary" style={{ fontSize: 15, padding: '15px 32px' }}>Build My Roadmap →</button></Link>
                <Link href="/assistant"><button className="btn-ghost" style={{ fontSize: 15, padding: '15px 32px' }}>Chat with AI Assistant</button></Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ padding: '48px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#4ade80,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: '#000' }}>A</div>
            <span style={{ fontWeight: 700, fontSize: 15 }}>AdmitAI</span>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy', 'Terms', 'Blog', 'Contact'].map(l => (
              <span key={l} style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', cursor: 'pointer', transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#fff'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.3)'}
              >{l}</span>
            ))}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.22)' }}>© 2025 AdmitAI. All rights reserved.</div>
        </div>
      </footer>
    </main>
  )
}
