'use client'
import { useRef, useEffect, useState, ReactNode, CSSProperties } from 'react'

type RevealType = 'up' | 'left' | 'right' | 'scale' | 'blur'

interface RevealProps {
  children: ReactNode
  type?: RevealType
  delay?: number
  threshold?: number
  style?: CSSProperties
  className?: string
}

const typeClass: Record<RevealType, string> = {
  up: 'reveal',
  left: 'reveal-left',
  right: 'reveal-right',
  scale: 'reveal-scale',
  blur: 'reveal-blur',
}

export default function Reveal({ children, type = 'up', delay = 0, threshold = 0.1, style, className = '' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.unobserve(el) } },
      { threshold, rootMargin: '0px 0px -50px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return (
    <div
      ref={ref}
      className={`${typeClass[type]} ${visible ? 'visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  )
}
