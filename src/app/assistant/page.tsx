'use client'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { askGemini, ChatMessage } from '@/lib/gemini'
import { saveChatMessage } from '@/lib/db'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

type Msg = { role: 'user' | 'ai'; text: string; time: string }

const QUICK_PROMPTS = [
  'What are my chances with GPA 3.6 and IELTS 7.0?',
  'Best CS universities in Germany under €500/semester',
  'How do I improve my IELTS score fast?',
  'What makes a strong Statement of Purpose?',
  'Scholarship options for students from Central Asia',
  'Compare TU Munich vs ETH Zurich for CS',
]

function ts() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }

function MsgText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <p key={i} style={{ marginBottom: line.trim() ? 4 : 2, lineHeight: 1.65 }}>
          {line || '\u00A0'}
        </p>
      ))}
    </>
  )
}

function AssistantContent() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const prefill = searchParams.get('q') || ''

  const [messages, setMessages] = useState<Msg[]>([
    { role: 'ai', text: "Hi! I'm AdmitAI, your personal university admissions advisor powered by Google Gemini.\n\nI can help you:\n• Find the right universities for your profile\n• Estimate your admission chances\n• Plan your application timeline\n• Review documents and SOPs\n• Find scholarships for your country\n\nWhat would you like to know?", time: ts() }
  ])
  const [input, setInput] = useState(prefill)
  const [typing, setTyping] = useState(false)
  const [history, setHistory] = useState<ChatMessage[]>([])
  const [mounted, setMounted] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
  }, [input])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || typing) return
    const userMsg: Msg = { role: 'user', text: trimmed, time: ts() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)
    if (user) saveChatMessage(user.uid, 'user', trimmed).catch(() => {})

    try {
      const reply = await askGemini(trimmed, history, user?.profile)
      const aiMsg: Msg = { role: 'ai', text: reply, time: ts() }
      setMessages(prev => [...prev, aiMsg])
      setHistory(prev => [
        ...prev,
        { role: 'user', parts: [{ text: trimmed }] },
        { role: 'model', parts: [{ text: reply }] },
      ])
      if (user) saveChatMessage(user.uid, 'ai', reply).catch(() => {})
    } catch (err: any) {
      const msg = err?.message?.includes('GEMINI_API_KEY')
        ? '⚠️ Gemini API key not configured. Add GEMINI_API_KEY to .env.local and restart the server.'
        : `Sorry, I couldn't respond right now. Error: ${err?.message || 'Unknown error'}. Please try again.`
      setMessages(prev => [...prev, { role: 'ai', text: msg, time: ts() }])
    } finally {
      setTyping(false)
    }
  }

  return (
    <main style={{ paddingTop: 80, height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="mesh-bg" style={{ position: 'fixed' }}>
        <div className="mesh-blob" style={{ width: 500, height: 500, background: '#0e4f2c', top: 0, left: -100 }} />
        <div className="mesh-blob" style={{ width: 400, height: 400, background: '#1e1054', bottom: 0, right: -80, animationDelay: '4s' }} />
      </div>

      <div className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', maxWidth: 860 }}>
        {/* Header */}
        <div style={{ paddingTop: 16, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0, opacity: mounted ? 1 : 0, transition: 'opacity 0.4s' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 13, background: 'linear-gradient(135deg, #4ade80, #22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 0 18px rgba(74,222,128,0.3)', flexShrink: 0 }}>✦</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 17 }}>AdmitAI Assistant</div>
              <div style={{ fontSize: 11, color: '#4ade80', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#4ade80', display: 'inline-block', boxShadow: '0 0 6px #4ade80' }} />
                Powered by Google Gemini 2.0 Flash
                {user && <span style={{ color: 'rgba(255,255,255,0.3)', marginLeft: 4 }}>· Saving history</span>}
              </div>
            </div>
            {user?.profile?.gpa && (
              <div style={{ padding: '6px 12px', borderRadius: 100, background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.18)', fontSize: 11, color: '#4ade80' }}>
                GPA {user.profile.gpa} · IELTS {user.profile.ielts}
              </div>
            )}
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 4 }}>
              {m.role === 'ai' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 2 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 7, background: 'linear-gradient(135deg,#4ade80,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✦</div>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>AdmitAI · {m.time}</span>
                </div>
              )}
              <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                <MsgText text={m.text} />
              </div>
              {m.role === 'user' && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>{m.time}</span>}
            </div>
          ))}

          {typing && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 22, height: 22, borderRadius: 7, background: 'linear-gradient(135deg,#4ade80,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✦</div>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>Gemini is thinking...</span>
              </div>
              <div className="chat-bubble-ai" style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '14px 18px' }}>
                <div className="typing-dot" style={{ animationDelay: '0s' }} />
                <div className="typing-dot" style={{ animationDelay: '0.2s' }} />
                <div className="typing-dot" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        <div style={{ flexShrink: 0, paddingBottom: 10 }}>
          <div style={{ display: 'flex', gap: 7, overflowX: 'auto', paddingBottom: 2 }}>
            {QUICK_PROMPTS.map((p, i) => (
              <button key={i} onClick={() => send(p)} disabled={typing} style={{ padding: '6px 13px', borderRadius: 100, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.6)', fontSize: 11.5, whiteSpace: 'nowrap', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', flexShrink: 0 }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(74,222,128,0.08)'; (e.currentTarget as HTMLElement).style.color = '#4ade80'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(74,222,128,0.2)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.09)' }}
              >{p}</button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div style={{ flexShrink: 0, paddingBottom: 20 }}>
          <div className="glass-card" style={{ borderRadius: 16, padding: '10px 10px 10px 16px', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <textarea
              ref={textareaRef}
              placeholder="Ask anything about admissions, universities, documents..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
              rows={1}
              style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: 14, fontFamily: 'inherit', resize: 'none', outline: 'none', lineHeight: 1.5, padding: '4px 0', maxHeight: 120, overflowY: 'auto' }}
            />
            <button onClick={() => send(input)} disabled={!input.trim() || typing}
              style={{ width: 38, height: 38, borderRadius: 11, background: input.trim() && !typing ? 'linear-gradient(135deg,#4ade80,#16a34a)' : 'rgba(255,255,255,0.06)', border: 'none', cursor: input.trim() && !typing ? 'pointer' : 'default', color: input.trim() && !typing ? '#000' : 'rgba(255,255,255,0.25)', fontSize: 15, fontWeight: 800, flexShrink: 0, transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>↑</button>
          </div>
          <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.18)', textAlign: 'center', marginTop: 6 }}>Enter to send · Shift+Enter for new line · Context remembered in this session</p>
        </div>
      </div>
    </main>
  )
}

export default function Assistant() {
  return <Suspense><AssistantContent /></Suspense>
}
