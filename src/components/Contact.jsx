import { useState } from 'react'
import { API_BASE, extractErrorMessage, extractFieldErrors, fetchWithWakeup } from '../lib/api'

const fields = [
  ['name', 'Your name'],
  ['email', 'Business email'],
  ['company', 'Company name (optional)'],
  ['message', 'Your message (max 500 words)'],
]

const countWords = text => {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

function WaitlistCard() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [waking, setWaking] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setOk('')
    setBusy(true)
    try {
      const res = await fetchWithWakeup(
        `${API_BASE}/api/waitlist`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        },
        { onWake: setWaking }
      )
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(extractErrorMessage(data, 'Could not join the waitlist. Please try again.'))
      } else {
        setOk(data?.message || 'You have been added to the Fischer Labs early access list!')
        setEmail('')
      }
    } catch {
      setError('Server is waking up right now. Please wait a few seconds and try again.')
    } finally {
      setWaking(false)
      setBusy(false)
    }
  }

  return (
    <form className="card waitlist" onSubmit={submit} noValidate>
      <h3>Join Early Access</h3>
      <p>Get notified when CamScore v1.0 launches.</p>
      <label>
        Email address
        <input
          type="email"
          name="waitlist-email"
          placeholder="you@example.com"
          value={email}
          aria-invalid={!!error}
          onChange={e => { setEmail(e.target.value); setError(''); setOk('') }}
        />
        {error && <em role="alert">{error}</em>}
      </label>
      <button className="btn" disabled={busy}>{waking ? 'Waking server…' : busy ? 'Joining…' : 'Join Waitlist'}</button>
      {ok && <p className="ok" role="status">{ok}</p>}
    </form>
  )
}

export default function Contact() {
  const [v, setV] = useState({ name: '', email: '', company: '', message: '' })
  const [err, setErr] = useState({})
  const [formErr, setFormErr] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)
  const [waking, setWaking] = useState(false)

  const words = countWords(v.message)

  async function submit(e) {
    e.preventDefault()
    setErr({})
    setFormErr('')
    setOk('')
    setBusy(true)
    const msg = v.message.trim() && v.company.trim()
      ? `${v.message.trim()}\n\nCompany: ${v.company.trim()}`
      : v.message
    try {
      const res = await fetchWithWakeup(
        `${API_BASE}/api/contact`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: v.name,
            email: v.email,
            message: msg,
          }),
        },
        { onWake: setWaking }
      )
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        const fieldErrors = extractFieldErrors(data)
        if (Object.keys(fieldErrors).length) {
          setErr(fieldErrors)
        } else {
          setFormErr(extractErrorMessage(data, 'Failed to submit message. Please try again.'))
        }
      } else {
        setOk(data?.message || 'Thank you, our team has received your message.')
        setV({ name: '', email: '', company: '', message: '' })
      }
    } catch {
      setFormErr('Server is waking up right now. Please wait a few seconds and try again.')
    } finally {
      setWaking(false)
      setBusy(false)
    }
  }

  return (
    <section id="contact" className="sec">
      <h2>Get in Touch</h2><p>Let's build a smart tomorrow together.</p>
      <div className="grid two">
        <div className="contact-side">
          <address><p><a href="mailto:contact@fischerlabs.com">contact@fischerlabs.com</a></p><p>Kolkata, India</p></address>
          <WaitlistCard />
        </div>
        <form className="card" onSubmit={submit} noValidate>
          {fields.map(([k, label]) => {
            const Tag = k === 'message' ? 'textarea' : 'input'
            return (
              <label key={k}>
                {k === 'message' ? <span className="label-row">{label}<span className={words > 500 ? 'count over' : 'count'}>{words} / 500 words</span></span> : label}
                <Tag
                  type={k === 'email' ? 'email' : undefined}
                  name={k}
                  value={v[k]}
                  aria-invalid={!!err[k]}
                  onChange={e => {
                    setV({ ...v, [k]: e.target.value })
                    setErr({ ...err, [k]: '' })
                    setFormErr('')
                    setOk('')
                  }}
                />
                {err[k] && <em role="alert">{err[k]}</em>}
              </label>
            )
          })}
          <button className="btn" disabled={busy}>{waking ? 'Waking server…' : busy ? 'Sending…' : 'Send message'}</button>
          {formErr && <p className="err" role="alert">{formErr}</p>}
          {ok && <p className="ok" role="status">{ok}</p>}
        </form>
      </div>
    </section>
  )
}
