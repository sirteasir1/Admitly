'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

const links = [
  { href: '/', label: 'Home' },
  { href: '/universities', label: 'Universities' },
  { href: '/roadmap', label: 'Roadmap', protected: true },
  { href: '/documents', label: 'Docs', protected: true },
  { href: '/networking', label: 'Network' },
  { href: '/assistant', label: 'AI Chat' },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, signOut } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMobileOpen(false); setUserMenuOpen(false) }, [pathname])

  const handleProtectedLink = (e: React.MouseEvent, href: string, isProtected?: boolean) => {
    if (isProtected && !user) { e.preventDefault(); router.push('/signin?next=' + href) }
  }

  const linkStyle = (active: boolean, locked: boolean) => ({
    padding: '6px 10px', borderRadius: 100, fontSize: 12.5,
    fontWeight: active ? 600 : 500, textDecoration: 'none',
    color: active ? '#4ade80' : locked ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.65)',
    background: active ? 'rgba(74,222,128,0.1)' : 'transparent',
    border: active ? '1px solid rgba(74,222,128,0.2)' : '1px solid transparent',
    transition: 'all 0.2s ease', whiteSpace: 'nowrap' as const,
    display: 'flex', alignItems: 'center', gap: 4,
  })

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} style={{ overflow: 'visible' }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 7, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 9,
            background: 'linear-gradient(135deg, #4ade80, #22d3ee)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, fontWeight: 800, color: '#000',
            boxShadow: '0 0 16px rgba(74,222,128,0.35)', flexShrink: 0,
          }}>A</div>
          <span style={{ fontWeight: 700, fontSize: 14, color: '#fff', letterSpacing: '-0.3px' }}>AdmitAI</span>
        </Link>

        <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.1)', flexShrink: 0, margin: '0 2px' }} />

        {/* Nav Links — hidden on mobile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }} className="nav-links">
          {links.map(l => {
            const active = pathname === l.href
            const locked = !!(l.protected && !user)
            return (
              <Link key={l.href} href={l.href}
                onClick={(e) => handleProtectedLink(e, l.href, l.protected)}
                style={linkStyle(active, locked)}
              >
                {locked && <span style={{ fontSize: 9, opacity: 0.6 }}>🔒</span>}
                {l.label}
              </Link>
            )
          })}
        </div>

        {/* Auth */}
        {user ? (
          <div style={{ position: 'relative', flexShrink: 0, marginLeft: 4 }}>
            <button onClick={() => setUserMenuOpen(!userMenuOpen)} style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '5px 10px 5px 5px',
              borderRadius: 100, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)',
              cursor: 'pointer', fontFamily: 'inherit',
            }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, #4ade80, #22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#000', flexShrink: 0 }}>
                {user.avatar}
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: '#fff', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name.split(' ')[0]}</span>
              <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)' }}>{userMenuOpen ? '▲' : '▼'}</span>
            </button>
            {userMenuOpen && (
              <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: 'rgba(12,12,12,0.97)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: 8, minWidth: 160, boxShadow: '0 20px 60px rgba(0,0,0,0.6)', zIndex: 2000 }}>
                {[
                  { href: '/profile', label: '👤 My Profile' },
                  { href: '/roadmap', label: '🗺️ My Roadmap' },
                  { href: '/documents', label: '📄 My Documents' },
                ].map(item => (
                  <Link key={item.href} href={item.href} onClick={() => setUserMenuOpen(false)} style={{ display: 'block', padding: '9px 14px', borderRadius: 8, color: 'rgba(255,255,255,0.7)', fontSize: 13, textDecoration: 'none' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                  >{item.label}</Link>
                ))}
                <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '6px 0' }} />
                <button onClick={() => { signOut(); setUserMenuOpen(false) }} style={{ display: 'block', width: '100%', padding: '9px 14px', borderRadius: 8, color: '#f87171', fontSize: 13, textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >🚪 Sign Out</button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 4 }}>
            <Link href="/signin" style={{ textDecoration: 'none' }}>
              <button className="btn-ghost" style={{ padding: '7px 13px', fontSize: 12.5 }}>Sign In</button>
            </Link>
            <Link href="/signup" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ padding: '7px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}>Get Started →</button>
            </Link>
          </div>
        )}

        {/* Mobile hamburger */}
        <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} style={{
          display: 'none', background: 'none', border: 'none', cursor: 'pointer',
          flexDirection: 'column', gap: 5, padding: 6, flexShrink: 0,
        }}>
          <span style={{ width: 20, height: 2, background: '#fff', borderRadius: 2, display: 'block', transition: 'all 0.3s', transform: mobileOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
          <span style={{ width: 20, height: 2, background: '#fff', borderRadius: 2, display: 'block', transition: 'all 0.3s', opacity: mobileOpen ? 0 : 1 }} />
          <span style={{ width: 20, height: 2, background: '#fff', borderRadius: 2, display: 'block', transition: 'all 0.3s', transform: mobileOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
        </button>
      </nav>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div style={{ position: 'fixed', top: 70, left: 16, right: 16, background: 'rgba(10,10,10,0.97)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, zIndex: 999, boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
          {links.map(l => {
            const active = pathname === l.href
            return (
              <Link key={l.href} href={l.href} onClick={(e) => handleProtectedLink(e, l.href, l.protected)} style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', borderRadius: 10, color: active ? '#4ade80' : 'rgba(255,255,255,0.7)', fontSize: 14, textDecoration: 'none', fontWeight: active ? 600 : 400, background: active ? 'rgba(74,222,128,0.08)' : 'transparent', marginBottom: 4, gap: 8 }}>
                {l.protected && !user && <span style={{ fontSize: 11 }}>🔒</span>}
                {l.label}
              </Link>
            )
          })}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '8px 0' }} />
          {user ? (
            <button onClick={() => { signOut(); setMobileOpen(false) }} style={{ width: '100%', padding: '12px 14px', borderRadius: 10, color: '#f87171', fontSize: 14, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>🚪 Sign Out</button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href="/signin" style={{ flex: 1, textDecoration: 'none' }}><button className="btn-ghost" style={{ width: '100%' }}>Sign In</button></Link>
              <Link href="/signup" style={{ flex: 1, textDecoration: 'none' }}><button className="btn-primary" style={{ width: '100%' }}>Get Started</button></Link>
            </div>
          )}
        </div>
      )}
    </>
  )
}
