import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import thinkingRobot from '../images/DashbordRobot.png'
import { sendAgentMessage, getChatHistory, clearChatHistory, type ChatMessage, type ReasoningStep } from '../api/chat'

const TOOL_LABELS: Record<string, string> = {
  get_risk_profile: '🛡️ Risk Assessment',
  get_portfolio: '📈 Portfolio',
  get_budget: '💰 Budget',
  get_goals: '🎯 Goals',
  get_expenses: '🧾 Expenses',
  get_savings: '🏦 Savings',
  get_market_data: '📊 Market Data',
}

function TraceBlock({ trace, toolsUsed }: { trace: ReasoningStep[]; toolsUsed?: string[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ marginTop: 8 }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--text-muted)', fontSize: 12, padding: 0,
          display: 'flex', alignItems: 'center', gap: 4,
        }}
      >
        <span style={{ fontSize: 10 }}>{open ? '▲' : '▼'}</span>
        How I answered this
        {toolsUsed && toolsUsed.length > 0 && (
          <span style={{ marginLeft: 6, opacity: 0.6 }}>
            ({toolsUsed.map((t) => TOOL_LABELS[t] ?? t).join(', ')})
          </span>
        )}
      </button>
      {open && (
        <div style={{
          margin: '6px 0 0 0', padding: '10px 14px',
          background: 'rgba(0,0,0,0.15)', borderRadius: 8,
          fontSize: 12, color: 'var(--text-muted)',
          display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          {trace.map((s) => (
            <div key={s.step} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span style={{ opacity: 0.45, flexShrink: 0 }}>Step {s.step} →</span>
              <span>
                {s.tool ? (
                  <>
                    <span style={{
                      display: 'inline-block', padding: '1px 7px',
                      background: 'rgba(47,255,208,0.12)', borderRadius: 4,
                      color: '#2FFFD0', fontWeight: 600, marginRight: 6, fontSize: 11,
                    }}>
                      {TOOL_LABELS[s.tool] ?? s.tool}
                    </span>
                    {s.thought}
                  </>
                ) : s.thought}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const THINKING_STEPS = [
  { icon: '🧠', label: 'Thinking...' },
  { icon: '🛡️', label: 'Checking risk profile...' },
  { icon: '💰', label: 'Checking budget status...' },
  { icon: '📈', label: 'Reviewing portfolio...' },
  { icon: '🎯', label: 'Looking at goals...' },
  { icon: '✍️', label: 'Generating answer...' },
]

function ThinkingIndicator() {
  const [stepIdx, setStepIdx] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setStepIdx((i) => (i + 1) % THINKING_STEPS.length), 1100)
    return () => clearInterval(id)
  }, [])

  const step = THINKING_STEPS[stepIdx]

  return (
    <div style={{
      display: 'flex', gap: 14, alignItems: 'center',
      background: 'linear-gradient(135deg,#042F35 0%,#034744 60%,#007D65 100%)',
      border: '1px solid rgba(47,255,208,0.25)',
      borderRadius: 16, padding: '14px 18px',
      boxShadow: '0 0 24px rgba(47,255,208,0.12), 0 4px 16px rgba(0,0,0,0.2)',
      minWidth: 260, maxWidth: 360,
    }}>
      {/* Robot with glow ring */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{
          position: 'absolute', inset: -6,
          borderRadius: '50%',
          background: 'conic-gradient(#2FFFD0, #00DFA2, transparent, #2FFFD0)',
          animation: 'spin 2s linear infinite',
          opacity: 0.7,
        }} />
        <div style={{
          position: 'absolute', inset: -3,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(47,255,208,0.15) 0%, transparent 70%)',
          animation: 'pulse-glow 1.5s ease-in-out infinite',
        }} />
        <img
          src={thinkingRobot}
          alt="thinking"
          style={{
            width: 56, height: 56, borderRadius: '50%',
            objectFit: 'cover', position: 'relative', zIndex: 1,
            border: '2px solid rgba(47,255,208,0.5)',
            animation: 'robot-think 2s ease-in-out infinite',
          }}
        />
      </div>

      {/* Steps */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, color: 'rgba(47,255,208,0.7)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 6, textTransform: 'uppercase' }}>
          Agent is thinking
        </div>
        <div
          key={stepIdx}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <span style={{
            padding: '3px 10px', borderRadius: 20,
            background: 'rgba(47,255,208,0.15)',
            border: '1px solid rgba(47,255,208,0.3)',
            color: '#2FFFD0', fontWeight: 700, fontSize: 12,
            whiteSpace: 'nowrap',
          }}>
            {step.icon} {step.label}
          </span>
        </div>
        {/* Brain wave bars */}
        <div style={{ display: 'flex', gap: 3, marginTop: 8, alignItems: 'flex-end', height: 16 }}>
          {[0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.3, 0.7, 1, 0.5].map((h, i) => (
            <div key={i} style={{
              width: 3, borderRadius: 2,
              background: 'rgba(47,255,208,0.6)',
              height: `${h * 100}%`,
              animation: `wave-bar 1s ease-in-out ${i * 0.09}s infinite alternate`,
            }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getChatHistory()
      .then(setMessages)
      .catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    const message = input.trim()
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: message }])
    setLoading(true)
    try {
      const res = await sendAgentMessage(message)
      setMessages((m) => [...m, { role: 'assistant', content: res.reply, reasoning_trace: res.reasoning_trace, tools_used: res.tools_used }])
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = async () => {
    setConfirmOpen(false)
    await clearChatHistory()
    setMessages([])
  }

  return (
    <div className="page advisor-page" style={{ height: '100%' }}>
      <div className="page-header">
        <h2>🤖 Agentic AI Chat</h2>
        {messages.length > 0 && (
          <button className="btn-secondary" onClick={() => setConfirmOpen(true)} style={{ fontSize: 13, padding: '6px 14px' }}>
            Clear History
          </button>
        )}
      </div>

      <div className="chat-layout">
        <div className="chat-messages">
          {messages.length === 0 && !loading && (
            <div className="chat-bubble assistant">
              <div className="bubble-text">Hello! I'm your agentic AI financial advisor. I'll decide what data I need to answer your question — ask me anything!</div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble ${m.role}`}>
              <div className="bubble-text markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              </div>
              {m.role === 'assistant' && m.reasoning_trace && m.reasoning_trace.length > 0 && (
                <TraceBlock trace={m.reasoning_trace} toolsUsed={m.tools_used} />
              )}
            </div>
          ))}
          {loading && (
            <div className="chat-bubble assistant" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}>
              <ThinkingIndicator />
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form className="chat-input-row" onSubmit={handleSend}>
          <input
            placeholder="Ask about risk, investments, health score, savings..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            autoFocus
          />
          <button type="submit" disabled={loading || !input.trim()}>Send</button>
        </form>
      </div>

      {confirmOpen && createPortal(
        <div className="modal-overlay" onClick={() => setConfirmOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>Clear chat history?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              This will permanently delete all your chat messages.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button type="button" onClick={handleClear}>Clear</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
