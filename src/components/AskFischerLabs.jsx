import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowRight, BarChart2, Lock, Search, Users, Zap } from 'lucide-react'
import { API_BASE, extractErrorMessage, fetchWithWakeup } from '../lib/api'

const STARTER_PROMPTS = [
  { label: 'What is Fischer Labs?', Icon: Zap, prompt: 'What does Fischer Labs do and what are you building right now?' },
  { label: 'CamScore in 60s?', Icon: BarChart2, prompt: 'What will CamScore evaluate in the 60-second test?' },
  { label: 'Meet the founders', Icon: Users, prompt: 'Who are the founders and team behind Fischer Labs?' },
  { label: 'How does Non-OIS work?', Icon: Lock, prompt: 'How do Non-OIS Fair Mode and your privacy guarantee work?' },
]

const MAX_QUESTION_LEN = 400
const MAX_HISTORY_TURNS = 4
const MAX_HISTORY_CHARS = 600

function renderInlineMarkdown(text, keyPrefix) {
  const parts = []
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g
  let lastIndex = 0
  let match
  let idx = 0

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const raw = match[0]
    if (raw.startsWith('**') && raw.endsWith('**')) {
      parts.push(<strong key={`${keyPrefix}-b-${idx}`}>{raw.slice(2, -2)}</strong>)
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      parts.push(<code key={`${keyPrefix}-c-${idx}`}>{raw.slice(1, -1)}</code>)
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      parts.push(<em key={`${keyPrefix}-i-${idx}`}>{raw.slice(1, -1)}</em>)
    }
    lastIndex = tokenRegex.lastIndex
    idx += 1
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

function SafeMarkdown({ content, streaming }) {
  const lines = (content || '').replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const trimmed = lines[i].trim()
    if (!trimmed) {
      i += 1
      continue
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/)
    if (headingMatch) {
      const HeadingTag = headingMatch[1].length === 1 ? 'h3' : 'h4'
      blocks.push(
        <HeadingTag key={`h-${i}`} className="afl-md-heading">
          {renderInlineMarkdown(headingMatch[2], `h-${i}`)}
        </HeadingTag>
      )
      i += 1
      continue
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items = []
      const start = i
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(
          <li key={`ul-${i}`}>
            {renderInlineMarkdown(lines[i].trim().replace(/^[-*•]\s+/, ''), `ul-${i}`)}
          </li>
        )
        i += 1
      }
      blocks.push(
        <ul key={`ul-wrap-${start}`} className="afl-md-list">
          {items}
        </ul>
      )
      continue
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = []
      const start = i
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          <li key={`ol-${i}`}>
            {renderInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, ''), `ol-${i}`)}
          </li>
        )
        i += 1
      }
      blocks.push(
        <ol key={`ol-wrap-${start}`} className="afl-md-list afl-md-ol">
          {items}
        </ol>
      )
      continue
    }

    const paraLines = []
    const start = i
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }
    blocks.push(
      <p key={`p-${start}`} className="afl-md-p">
        {renderInlineMarkdown(paraLines.join(' '), `p-${start}`)}
      </p>
    )
  }

  return (
    <div className="afl-md">
      {blocks}
      {streaming && <span className="afl-cursor" aria-hidden="true" />}
    </div>
  )
}

function scrollToWaitlist() {
  const contactSection = document.getElementById('contact')
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  window.setTimeout(() => {
    const emailInput = document.querySelector('input[name="waitlist-email"]')
    if (emailInput) {
      emailInput.focus({ preventScroll: true })
    }
  }, 520)
}

const SCOPED_CSS = `
.afl-section {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  padding: 48px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: transparent;
}

.afl-lockup {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-bottom: 10px;
}

.afl-logo-badge {
  width: 44px;
  height: 44px;
  border-radius: 9999px;
  background: rgba(5, 10, 20, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 0 20px rgba(29, 132, 255, 0.15);
  overflow: hidden;
}

.afl-logo-badge img {
  width: 34px;
  height: 30px;
  object-fit: contain;
  display: block;
}

.afl-title {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: #ffffff;
  line-height: 1;
}

.afl-subtitle {
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.45;
  color: #94A3B8;
  text-align: center;
}

/* Active Chat State */
.afl-chat-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-bottom: 10px;
}

.afl-clear-btn {
  appearance: none;
  background: transparent;
  border: 0;
  padding: 4px 8px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  color: #94A3B8;
  cursor: pointer;
  border-radius: 6px;
  transition: color 0.15s ease, background 0.15s ease;
}

.afl-clear-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.06);
}

.afl-thread {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: 440px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 4px;
  margin-bottom: 20px;
  position: relative;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
}

.afl-thread::-webkit-scrollbar {
  width: 5px;
}
.afl-thread::-webkit-scrollbar-track {
  background: transparent;
}
.afl-thread::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.16);
  border-radius: 9999px;
}

.afl-msg {
  position: relative;
  flex-shrink: 0;
  height: auto;
  max-height: none;
  min-width: 0;
  display: flex;
  animation: aflMsgIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes aflMsgIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.afl-msg-user-wrap {
  justify-content: flex-end;
  width: 100%;
}

.afl-msg-user {
  flex-shrink: 0;
  height: auto;
  max-height: none;
  max-width: 80%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.10);
  color: #ffffff;
  border-radius: 16px;
  padding: 10px 16px;
  font-size: 14.5px;
  line-height: 1.5;
  word-break: break-word;
}

.afl-msg-ai-wrap {
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.afl-ai-avatar {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: rgba(5, 10, 20, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  overflow: hidden;
  box-shadow: 0 0 14px rgba(29, 132, 255, 0.12);
}

.afl-ai-avatar img {
  width: 24px;
  height: 21px;
  object-fit: contain;
  display: block;
}

.afl-ai-body {
  flex: 1;
  min-width: 0;
  height: auto;
  max-height: none;
  overflow-wrap: anywhere;
}

.afl-thinking {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #94A3B8;
  padding-top: 5px;
}

.afl-dots {
  display: inline-flex;
  gap: 4px;
}

.afl-dots span {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #0A84FF;
  animation: aflBounce 1.1s infinite ease-in-out;
}
.afl-dots span:nth-child(2) { animation-delay: 0.16s; }
.afl-dots span:nth-child(3) { animation-delay: 0.32s; }

@keyframes aflBounce {
  0%, 80%, 100% { opacity: 0.32; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-3px); }
}

.afl-md {
  font-size: 14.5px;
  line-height: 1.65;
  color: rgba(241, 245, 249, 0.94);
  word-wrap: break-word;
}

.afl-md-p {
  margin: 0 0 10px;
}
.afl-md-p:last-child {
  margin-bottom: 0;
}

.afl-md-heading {
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
  margin: 14px 0 6px;
}
.afl-md-heading:first-child {
  margin-top: 0;
}

.afl-md-list {
  margin: 6px 0 10px;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.afl-md-list:last-child {
  margin-bottom: 0;
}
.afl-md-list li::marker {
  color: #0A84FF;
}

.afl-md strong {
  color: #ffffff;
  font-weight: 650;
}

.afl-md code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.86em;
  color: #93c5fd;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 5px;
  padding: 1px 5px;
}

.afl-cursor {
  display: inline-block;
  width: 6px;
  height: 1em;
  margin-left: 4px;
  vertical-align: -2px;
  border-radius: 2px;
  background: #0A84FF;
  animation: aflPulse 0.8s ease-in-out infinite;
}

@keyframes aflPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}

.afl-cta-row {
  position: relative;
  margin-top: 12px;
  flex-shrink: 0;
  height: auto;
}

.afl-waitlist-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
  background: #0A84FF;
  color: #ffffff;
  border: 0;
  border-radius: 9999px;
  padding: 8px 16px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 0 16px rgba(10, 132, 255, 0.35);
  transition: background 0.16s ease, transform 0.16s ease;
}

.afl-waitlist-btn:hover {
  background: #2594FF;
  transform: translateY(-1px);
}

.afl-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #fca5a5;
  background: rgba(127, 29, 29, 0.22);
  border: 1px solid rgba(248, 113, 113, 0.30);
  padding: 10px 13px;
  border-radius: 12px;
  font-size: 13.5px;
  line-height: 1.48;
  width: 100%;
}

/* Hero Pill Search Bar */
.afl-bar {
  width: 100%;
  height: 56px;
  border-radius: 9999px;
  background: rgba(8, 14, 26, 0.9);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  padding: 0 8px 0 20px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.4);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.afl-bar:focus-within {
  border-color: rgba(255, 255, 255, 0.3);
  box-shadow:
    0 0 0 2px rgba(10, 132, 255, 0.25),
    0 8px 28px rgba(0, 0, 0, 0.4);
}

.afl-search-icon {
  color: #e2e8f0;
  flex-shrink: 0;
}

.afl-bar .afl-input,
.afl-bar .afl-input:hover,
.afl-bar .afl-input:focus,
.afl-bar .afl-input:focus-visible {
  flex: 1;
  min-width: 0;
  width: auto !important;
  height: auto !important;
  margin: 0 0 0 14px !important;
  padding: 0 !important;
  border: 0 none transparent !important;
  border-radius: 0 !important;
  outline: 0 none transparent !important;
  outline-offset: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
  background-color: transparent !important;
  color: #ffffff !important;
  font-family: inherit;
  font-size: 15px;
  line-height: 1.4;
  appearance: none;
  -webkit-appearance: none;
}

.afl-bar .afl-input:-webkit-autofill,
.afl-bar .afl-input:-webkit-autofill:hover,
.afl-bar .afl-input:-webkit-autofill:focus {
  border: 0 none transparent !important;
  outline: 0 none transparent !important;
  box-shadow: none !important;
  -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
  -webkit-text-fill-color: #ffffff !important;
  transition: background-color 9999s ease-in-out 0s;
}

.afl-input::placeholder {
  color: #8E9BB0;
}

.afl-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.12);
  margin: 0 12px;
  flex-shrink: 0;
}

.afl-submit {
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  border: 0;
  background: #0A84FF;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  box-shadow: 0 0 16px rgba(10, 132, 255, 0.4);
  transition: background 0.16s ease, transform 0.12s ease;
}

.afl-submit:hover {
  background: #2594FF;
}

.afl-submit:active {
  transform: scale(0.95);
}

.afl-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.32);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: aflSpin 0.7s linear infinite;
}

@keyframes aflSpin {
  to { transform: rotate(360deg); }
}

/* 4 Starter Prompt Pills */
.afl-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
  width: 100%;
}

.afl-chip {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 9999px;
  padding: 8px 13px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
  color: #e2e8f0;
  background: rgba(7, 12, 22, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.afl-chip svg {
  color: #ffffff;
  flex-shrink: 0;
}

.afl-chip:hover:not(:disabled) {
  border-color: rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
}

.afl-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .afl-section {
    padding: 36px 14px;
  }
  .afl-title {
    font-size: 24px;
  }
  .afl-subtitle {
    font-size: 14px;
    margin-bottom: 22px;
  }
  .afl-input {
    font-size: 14.5px;
  }
  .afl-bar {
    padding: 0 7px 0 16px;
  }
  .afl-divider {
    margin: 0 9px;
  }
  .afl-msg-user {
    max-width: 88%;
  }
  .afl-thread {
    max-height: 390px;
  }
}
`

export default function AskFischerLabs() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [streaming, setStreaming] = useState(false)
  const [waking, setWaking] = useState(false)
  const [errorText, setErrorText] = useState('')
  const abortRef = useRef(null)
  const threadRef = useRef(null)
  const inputRef = useRef(null)

  const logoSrc = `${import.meta.env.BASE_URL}assets/fischer-labs-hero-logo.png`

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort()
    }
  }, [])

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight
    }
  }, [messages, streaming, errorText])

  function stopStream() {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    setStreaming(false)
    setWaking(false)
    setMessages(prev =>
      prev.map((m, idx) =>
        idx === prev.length - 1 && m.role === 'assistant' ? { ...m, streaming: false } : m
      )
    )
  }

  function clearAll() {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    setStreaming(false)
    setWaking(false)
    setErrorText('')
    setMessages([])
    setInput('')
    inputRef.current?.focus()
  }

  async function askQuestion(rawText) {
    const question = rawText.trim()
    if (!question || streaming) return
    if (question.length > MAX_QUESTION_LEN) {
      setErrorText(`Please keep your question under ${MAX_QUESTION_LEN} characters.`)
      return
    }

    setErrorText('')
    setInput('')

    const history = messages
      .filter(m => !m.error && m.text && m.text.trim())
      .slice(-(MAX_HISTORY_TURNS * 2))
      .map(m => ({
        role: m.role,
        text: m.text.slice(0, MAX_HISTORY_CHARS),
      }))

    const assistantId = `a-${Date.now()}`
    const userId = `u-${Date.now()}`

    setMessages(prev => [
      ...prev,
      { id: userId, role: 'user', text: question },
      { id: assistantId, role: 'assistant', text: '', streaming: true, showWaitlistCta: false },
    ])
    setStreaming(true)

    const controller = new AbortController()
    abortRef.current = controller

    const updateAssistant = updater => {
      setMessages(prev =>
        prev.map(m => (m.id === assistantId ? updater(m) : m))
      )
    }

    try {
      const response = await fetchWithWakeup(
        `${API_BASE}/api/ask`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({ message: question, history }),
          signal: controller.signal,
        },
        { onWake: setWaking }
      )

      if (!response.ok) {
        const errJson = await response.json().catch(() => null)
        const msg = extractErrorMessage(
          errJson,
          response.status === 429
            ? 'Too many questions right now. Please pause briefly and try again.'
            : 'Could not reach Ask Fischer Labs. Please try again in a moment.'
        )
        updateAssistant(m => ({ ...m, streaming: false, error: msg }))
        setStreaming(false)
        abortRef.current = null
        return
      }

      if (!response.body) {
        throw new Error('Streaming is not supported by this browser.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let buffer = ''
      let receivedDone = false

      const processBlock = block => {
        const lines = block.split('\n')
        let eventName = 'message'
        const dataLines = []
        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim()
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim())
          }
        }
        if (!dataLines.length) return
        let payload
        try {
          payload = JSON.parse(dataLines.join('\n'))
        } catch {
          return
        }

        if (eventName === 'token' && typeof payload?.text === 'string') {
          updateAssistant(m => ({ ...m, text: m.text + payload.text }))
        } else if (eventName === 'done') {
          receivedDone = true
          updateAssistant(m => ({
            ...m,
            streaming: false,
            showWaitlistCta: Boolean(payload?.show_waitlist_cta),
          }))
        } else if (eventName === 'error') {
          receivedDone = true
          updateAssistant(m => ({
            ...m,
            streaming: false,
            error: payload?.message || 'Something went wrong while generating an answer.',
          }))
        }
      }

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n')
        const blocks = buffer.split('\n\n')
        buffer = blocks.pop() || ''
        for (const block of blocks) {
          if (block.trim()) processBlock(block)
        }
      }

      buffer += decoder.decode().replace(/\r\n/g, '\n')
      if (buffer.trim()) {
        for (const block of buffer.split('\n\n')) {
          if (block.trim()) processBlock(block)
        }
      }

      if (!receivedDone) {
        updateAssistant(m => ({ ...m, streaming: false }))
      }
    } catch (err) {
      if (err?.name === 'AbortError') return
      updateAssistant(m => ({
        ...m,
        streaming: false,
        error: 'Could not reach the server. Please try again in a moment.',
      }))
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
      }
      setWaking(false)
      setStreaming(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (streaming) {
      stopStream()
      return
    }
    if (!input.trim()) {
      inputRef.current?.focus()
      return
    }
    askQuestion(input)
  }

  const hasConversation = messages.length > 0

  return (
    <section id="ask" className="afl-section" aria-label="Ask Fischer Labs">
      <style>{SCOPED_CSS}</style>

      <div className="afl-lockup">
        <div className="afl-logo-badge" aria-hidden="true">
          <img src={logoSrc} alt="" draggable="false" />
        </div>
        <h2 className="afl-title">Ask Fischer Labs</h2>
      </div>
      <p className="afl-subtitle">
        Instant answers about our mission, team, and CamScore v1.0 pre-launch.
      </p>

      {hasConversation && (
        <>
          <div className="afl-chat-header">
            <button type="button" className="afl-clear-btn" onClick={clearAll}>
              Clear
            </button>
          </div>
          <div className="afl-thread" ref={threadRef} aria-live="polite">
            {messages.map(msg =>
              msg.role === 'user' ? (
                <div key={msg.id} className="afl-msg afl-msg-user-wrap">
                  <div className="afl-msg-user">{msg.text}</div>
                </div>
              ) : (
                <div key={msg.id} className="afl-msg afl-msg-ai-wrap">
                  <div className="afl-ai-avatar" aria-hidden="true">
                    <img src={logoSrc} alt="" draggable="false" />
                  </div>
                  <div className="afl-ai-body">
                    {msg.error ? (
                      <div className="afl-error" role="alert">
                        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{msg.error}</span>
                      </div>
                    ) : msg.streaming && !msg.text ? (
                      <span className="afl-thinking">
                        {waking ? 'Waking up server' : 'Thinking'}
                        <span className="afl-dots" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      </span>
                    ) : (
                      <SafeMarkdown content={msg.text} streaming={msg.streaming} />
                    )}

                    {msg.showWaitlistCta && !msg.streaming && (
                      <div className="afl-cta-row">
                        <button
                          type="button"
                          className="afl-waitlist-btn"
                          onClick={scrollToWaitlist}
                        >
                          Join CamScore Early Access <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        </>
      )}

      <form className="afl-bar" onSubmit={handleSubmit}>
        <Search className="afl-search-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          className="afl-input"
          value={input}
          maxLength={MAX_QUESTION_LEN}
          aria-label="Ask Fischer Labs"
          placeholder="Ask anything about Fischer Labs, CamScore, or our team..."
          onChange={e => {
            setInput(e.target.value)
            if (errorText) setErrorText('')
          }}
        />
        <span className="afl-divider" aria-hidden="true" />
        <button
          type="submit"
          className="afl-submit"
          aria-label={streaming ? 'Stop generating' : 'Ask Fischer Labs'}
          title={streaming ? 'Stop generating' : 'Submit question'}
        >
          {streaming ? (
            <span className="afl-spinner" aria-hidden="true" />
          ) : (
            <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </form>

      {errorText && (
        <div className="afl-error" role="alert" style={{ marginTop: 12 }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorText}</span>
        </div>
      )}

      {!hasConversation && (
        <div className="afl-chips" role="group" aria-label="Suggested questions">
          {STARTER_PROMPTS.map(({ label, Icon, prompt }) => (
            <button
              key={label}
              type="button"
              className="afl-chip"
              disabled={streaming}
              onClick={() => askQuestion(prompt)}
            >
              <Icon size={14} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
