import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowRight, ArrowUp, RotateCcw, Sparkles, Square } from 'lucide-react'
import { API_BASE, extractErrorMessage } from '../lib/api'

const STARTER_CHIPS = [
  { label: '⚡ What is Fischer Labs building?', prompt: 'What does Fischer Labs do and what are you building right now?' },
  { label: '📷 What will CamScore evaluate in 60s?', prompt: 'What will CamScore evaluate in the 60-second test?' },
  { label: '👥 Meet the founders & team', prompt: 'Who are the founders and team behind Fischer Labs?' },
  { label: '🔒 How do Non-OIS Fair Mode & privacy work?', prompt: 'How do Non-OIS Fair Mode and your privacy guarantee work?' },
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
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const HeadingTag = level === 1 ? 'h3' : 'h4'
      blocks.push(
        <HeadingTag key={`h-${i}`} className="afl-md-heading">
          {renderInlineMarkdown(headingMatch[2], `h-${i}`)}
        </HeadingTag>
      )
      i += 1
      continue
    }

    // Unordered bullet list (- or *)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = []
      const start = i
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^[-*•]\s+/, '')
        items.push(
          <li key={`ul-${i}`}>{renderInlineMarkdown(itemText, `ul-${i}`)}</li>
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

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = []
      const start = i
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^\d+\.\s+/, '')
        items.push(
          <li key={`ol-${i}`}>{renderInlineMarkdown(itemText, `ol-${i}`)}</li>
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

    // Paragraph (join consecutive plain lines)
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
  max-width: 1180px;
  margin: 0 auto;
  padding: 36px 24px 56px;
}

.afl-shell {
  position: relative;
  border-radius: 22px;
  padding: 28px 26px 24px;
  background:
    radial-gradient(120% 90% at 15% 0%, rgba(41, 182, 246, 0.12), transparent 55%),
    radial-gradient(100% 80% at 88% 100%, rgba(25, 118, 210, 0.14), transparent 58%),
    linear-gradient(180deg, rgba(17, 34, 64, 0.88) 0%, rgba(10, 25, 47, 0.94) 100%);
  border: 1px solid rgba(41, 182, 246, 0.25);
  box-shadow:
    0 24px 60px rgba(2, 6, 16, 0.62),
    inset 0 1px 0 rgba(230, 241, 255, 0.08);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
}

.afl-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.afl-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.afl-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(25, 118, 210, 0.35), rgba(41, 182, 246, 0.25));
  border: 1px solid rgba(41, 182, 246, 0.38);
  color: #29B6F6;
  flex-shrink: 0;
}

.afl-heading {
  font-size: clamp(1.12rem, 2vw, 1.32rem);
  font-weight: 700;
  color: #E6F1FF;
  letter-spacing: -0.015em;
  line-height: 1.2;
  margin: 0;
}

.afl-sub {
  font-size: 0.86rem;
  color: rgba(230, 241, 255, 0.68);
  margin: 2px 0 0;
}

.afl-lang-pill {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #7dd3fc;
  background: rgba(41, 182, 246, 0.1);
  border: 1px solid rgba(41, 182, 246, 0.28);
  padding: 5px 11px;
  border-radius: 999px;
  white-space: nowrap;
}

.afl-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 7px 7px 18px;
  border-radius: 16px;
  background: rgba(17, 34, 64, 0.92);
  border: 1px solid rgba(41, 182, 246, 0.25);
  box-shadow: 0 8px 28px rgba(3, 8, 22, 0.4);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.afl-bar:focus-within {
  border-color: rgba(41, 182, 246, 0.72);
  box-shadow:
    0 0 0 3px rgba(41, 182, 246, 0.16),
    0 10px 34px rgba(25, 118, 210, 0.22);
}

.afl-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: 0;
  outline: none;
  color: #E6F1FF;
  font-family: inherit;
  font-size: 0.98rem;
  line-height: 1.45;
  padding: 9px 0;
}

.afl-input::placeholder {
  color: rgba(230, 241, 255, 0.48);
}

.afl-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 42px;
  min-width: 42px;
  padding: 0 15px;
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  color: #ffffff;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  background: linear-gradient(135deg, #1976D2 0%, #29B6F6 100%);
  box-shadow: 0 6px 20px rgba(41, 182, 246, 0.28);
  transition: transform 0.16s ease, opacity 0.16s ease, box-shadow 0.16s ease;
  flex-shrink: 0;
}

.afl-submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(41, 182, 246, 0.42);
}

.afl-submit:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

.afl-submit.afl-stop {
  background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%);
  border: 1px solid rgba(41, 182, 246, 0.45);
}

.afl-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 14px;
}

.afl-chip {
  appearance: none;
  background: rgba(23, 42, 69, 0.78);
  border: 1px solid rgba(41, 182, 246, 0.22);
  color: rgba(230, 241, 255, 0.9);
  font-family: inherit;
  font-size: 0.795rem;
  font-weight: 500;
  padding: 7px 12px;
  border-radius: 999px;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease, color 0.18s ease;
  text-align: left;
  line-height: 1.25;
}

.afl-chip:hover:not(:disabled) {
  background: rgba(25, 118, 210, 0.22);
  border-color: rgba(41, 182, 246, 0.56);
  color: #ffffff;
  transform: translateY(-1px);
}

.afl-chip:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.afl-panel {
  margin-top: 18px;
  border-radius: 16px;
  background: rgba(10, 22, 42, 0.76);
  border: 1px solid rgba(41, 182, 246, 0.2);
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.afl-panel-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  background: rgba(23, 42, 69, 0.6);
  border-bottom: 1px solid rgba(41, 182, 246, 0.14);
}

.afl-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #8fe3ff;
  letter-spacing: 0.02em;
}

.afl-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #29B6F6;
  box-shadow: 0 0 10px rgba(41, 182, 246, 0.9);
}

.afl-dot.live {
  animation: aflPulse 1.1s ease-in-out infinite;
}

@keyframes aflPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.42; transform: scale(0.8); }
}

.afl-clear {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: 1px solid rgba(230, 241, 255, 0.18);
  color: rgba(230, 241, 255, 0.78);
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;
}

.afl-clear:hover {
  border-color: rgba(41, 182, 246, 0.5);
  color: #E6F1FF;
  background: rgba(41, 182, 246, 0.1);
}

.afl-thread {
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  max-height: 460px;
  overflow-y: auto;
  overscroll-behavior: contain;
  position: relative;
  scrollbar-width: thin;
  scrollbar-color: rgba(41, 182, 246, 0.35) transparent;
}

.afl-msg {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
  height: auto;
  max-height: none;
  min-width: 0;
  animation: aflMsgIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes aflMsgIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.afl-msg-user {
  align-self: flex-end;
  max-width: min(86%, 640px);
  background: linear-gradient(135deg, rgba(25, 118, 210, 0.34), rgba(41, 182, 246, 0.2));
  border: 1px solid rgba(41, 182, 246, 0.36);
  color: #E6F1FF;
  padding: 10px 14px;
  border-radius: 14px 14px 4px 14px;
  font-size: 0.92rem;
  line-height: 1.48;
  word-break: break-word;
}

.afl-msg-ai {
  align-self: stretch;
  background: rgba(23, 42, 69, 0.52);
  border: 1px solid rgba(41, 182, 246, 0.16);
  border-radius: 14px 14px 14px 4px;
  padding: 14px 16px;
  min-height: 54px;
  color: rgba(230, 241, 255, 0.94);
  overflow-wrap: anywhere;
}

.afl-thinking {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  color: rgba(230, 241, 255, 0.72);
}

.afl-dots {
  display: inline-flex;
  gap: 4px;
}

.afl-dots span {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #29B6F6;
  animation: aflBounce 1.1s infinite ease-in-out;
}
.afl-dots span:nth-child(2) { animation-delay: 0.16s; }
.afl-dots span:nth-child(3) { animation-delay: 0.32s; }

@keyframes aflBounce {
  0%, 80%, 100% { opacity: 0.32; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-3px); }
}

.afl-md {
  font-size: 0.93rem;
  line-height: 1.62;
  color: rgba(230, 241, 255, 0.94);
  word-wrap: break-word;
}

.afl-md-p {
  margin: 0 0 10px;
}
.afl-md-p:last-child {
  margin-bottom: 0;
}

.afl-md-heading {
  font-size: 0.96rem;
  font-weight: 700;
  color: #7dd3fc;
  margin: 12px 0 6px;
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
  color: #29B6F6;
}

.afl-md strong {
  color: #ffffff;
  font-weight: 650;
}

.afl-md code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85em;
  color: #8fe3ff;
  background: rgba(10, 25, 47, 0.85);
  border: 1px solid rgba(41, 182, 246, 0.22);
  border-radius: 5px;
  padding: 1px 5px;
}

.afl-cursor {
  display: inline-block;
  width: 7px;
  height: 1em;
  margin-left: 4px;
  vertical-align: -2px;
  border-radius: 2px;
  background: #29B6F6;
  animation: aflPulse 0.8s ease-in-out infinite;
}

.afl-error {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: #fca5a5;
  background: rgba(127, 29, 29, 0.22);
  border: 1px solid rgba(248, 113, 113, 0.34);
  padding: 11px 13px;
  border-radius: 12px;
  font-size: 0.88rem;
  line-height: 1.48;
}

.afl-cta-row {
  position: relative;
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  height: auto;
}

.afl-waitlist-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  background: linear-gradient(135deg, #1976D2 0%, #29B6F6 100%);
  color: #ffffff;
  border: 0;
  border-radius: 999px;
  padding: 9px 18px;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(41, 182, 246, 0.28);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.afl-waitlist-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 26px rgba(41, 182, 246, 0.44);
}

.afl-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  font-size: 0.74rem;
  color: rgba(230, 241, 255, 0.46);
  padding: 0 4px;
}

@media (max-width: 640px) {
  .afl-section {
    padding: 18px 14px 40px;
  }
  .afl-shell {
    padding: 20px 15px 18px;
    border-radius: 18px;
  }
  .afl-bar {
    padding: 6px 6px 6px 14px;
    border-radius: 14px;
  }
  .afl-input {
    font-size: 0.92rem;
  }
  .afl-submit-label {
    display: none;
  }
  .afl-submit {
    padding: 0;
    width: 40px;
    height: 40px;
    min-width: 40px;
  }
  .afl-chip {
    font-size: 0.79rem;
    padding: 7px 11px;
  }
  .afl-msg-user {
    max-width: 94%;
  }
  .afl-thread {
    max-height: 390px;
    padding: 14px;
  }
}
`

export default function AskFischerLabs() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [streaming, setStreaming] = useState(false)
  const [errorText, setErrorText] = useState('')
  const abortRef = useRef(null)
  const threadRef = useRef(null)
  const inputRef = useRef(null)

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
      const response = await fetch(`${API_BASE}/api/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({ message: question, history }),
        signal: controller.signal,
      })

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
        const rawData = dataLines.join('\n')
        let payload
        try {
          payload = JSON.parse(rawData)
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
      if (err?.name === 'AbortError') {
        return
      }
      updateAssistant(m => ({
        ...m,
        streaming: false,
        error: 'Could not reach the server. Please try again in a moment.',
      }))
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
      }
      setStreaming(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (streaming) {
      stopStream()
      return
    }
    askQuestion(input)
  }

  const hasConversation = messages.length > 0

  return (
    <section id="ask" className="afl-section" aria-label="Ask Fischer Labs AI Command Bar">
      <style>{SCOPED_CSS}</style>
      <div className="afl-shell">
        <div className="afl-head">
          <div className="afl-title-group">
            <span className="afl-badge" aria-hidden="true">
              <Sparkles size={17} />
            </span>
            <div>
              <h2 className="afl-heading">Ask Fischer Labs</h2>
              <p className="afl-sub">Instant answers about our mission, team, and CamScore v1.0 pre-launch.</p>
            </div>
          </div>
          <span className="afl-lang-pill">Multilingual AI</span>
        </div>

        <form className="afl-bar" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            className="afl-input"
            value={input}
            maxLength={MAX_QUESTION_LEN}
            aria-label="Ask Fischer Labs"
            placeholder="Ask anything about Fischer Labs, CamScore tests, or our team..."
            onChange={e => {
              setInput(e.target.value)
              if (errorText) setErrorText('')
            }}
          />
          {streaming ? (
            <button
              type="submit"
              className="afl-submit afl-stop"
              aria-label="Stop generating"
              title="Stop generating"
            >
              <Square size={14} fill="currentColor" />
              <span className="afl-submit-label">Stop</span>
            </button>
          ) : (
            <button
              type="submit"
              className="afl-submit"
              disabled={!input.trim()}
              aria-label="Send question"
            >
              <ArrowUp size={17} />
              <span className="afl-submit-label">Ask</span>
            </button>
          )}
        </form>

        {errorText && (
          <div className="afl-error" role="alert" style={{ marginTop: 12 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{errorText}</span>
          </div>
        )}

        <div className="afl-chips" role="group" aria-label="Suggested questions">
          {STARTER_CHIPS.map(chip => (
            <button
              key={chip.label}
              type="button"
              className="afl-chip"
              disabled={streaming}
              onClick={() => askQuestion(chip.prompt)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {hasConversation && (
          <div className="afl-panel" aria-live="polite">
            <div className="afl-panel-bar">
              <span className="afl-status">
                <span className={streaming ? 'afl-dot live' : 'afl-dot'} aria-hidden="true" />
                {streaming ? 'Streaming answer…' : 'Ask Fischer Labs · Grounded Response'}
              </span>
              <button type="button" className="afl-clear" onClick={clearAll}>
                <RotateCcw size={13} />
                Clear
              </button>
            </div>

            <div className="afl-thread" ref={threadRef}>
              {messages.map(msg =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="afl-msg afl-msg-user">
                    {msg.text}
                  </div>
                ) : (
                  <div key={msg.id} className="afl-msg afl-msg-ai">
                    {msg.error ? (
                      <div className="afl-error" role="alert">
                        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{msg.error}</span>
                      </div>
                    ) : msg.streaming && !msg.text ? (
                      <span className="afl-thinking">
                        Thinking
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
                          Join CamScore Early Access <ArrowRight size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          </div>
        )}

        <div className="afl-meta">
          <span>Ask in English, Hindi, Bengali, Hinglish, or any language.</span>
          <span>{input.length} / {MAX_QUESTION_LEN}</span>
        </div>
      </div>
    </section>
  )
}
