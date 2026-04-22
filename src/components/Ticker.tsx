'use client'

const ITEMS_ROW1 = [
  { text: 'University of Toronto', flag: '🇨🇦' },
  { text: 'TU Munich', flag: '🇩🇪' },
  { text: 'NUS Singapore', flag: '🇸🇬' },
  { text: 'ETH Zurich', flag: '🇨🇭' },
  { text: 'Cambridge', flag: '🇬🇧' },
  { text: 'MIT', flag: '🇺🇸' },
  { text: 'Delft University', flag: '🇳🇱' },
  { text: 'KTH Stockholm', flag: '🇸🇪' },
  { text: 'Sorbonne', flag: '🇫🇷' },
  { text: 'Seoul National', flag: '🇰🇷' },
  { text: 'McGill University', flag: '🇨🇦' },
  { text: 'Oxford', flag: '🇬🇧' },
]

const ITEMS_ROW2 = [
  { text: 'AI Roadmap Built', icon: '🗺️' },
  { text: 'GPA 3.6 → Toronto Accepted', icon: '✅' },
  { text: 'IELTS 7.5 unlocks 47 unis', icon: '🔓' },
  { text: 'SOP Generated in 30s', icon: '⚡' },
  { text: 'Full Scholarship — Germany', icon: '🎓' },
  { text: 'Admission Chance: 84%', icon: '📊' },
  { text: 'CV Reviewed & Polished', icon: '📄' },
  { text: 'Mentor Match Found', icon: '🤝' },
  { text: '12,400+ students helped', icon: '🚀' },
  { text: 'Deadline: Oct 1 — Apply Now', icon: '🔔' },
]

export default function Ticker() {
  const doubled1 = [...ITEMS_ROW1, ...ITEMS_ROW1]
  const doubled2 = [...ITEMS_ROW2, ...ITEMS_ROW2]

  return (
    <div style={{ padding: '28px 0', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden', position: 'relative' }}>
      {/* Row 1 — universities */}
      <div className="marquee-outer" style={{ marginBottom: 12 }}>
        <div className="marquee-track">
          {doubled1.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 36, whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 16 }}>{item.flag}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.2px' }}>{item.text}</span>
              <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: 10, marginLeft: 8 }}>◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2 — stats/events — goes reverse */}
      <div className="marquee-outer">
        <div className="marquee-track-reverse">
          {doubled2.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 36, whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 14 }}>{item.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.38)', letterSpacing: '0.3px' }}>{item.text}</span>
              <span style={{ color: 'rgba(74,222,128,0.3)', fontSize: 8, marginLeft: 8 }}>●</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
