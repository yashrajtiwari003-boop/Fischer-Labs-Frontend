import { useState } from 'react'
const fields = [['name', 'Your name'], ['email', 'Business email'], ['company', 'Company name (optional)'], ['message', 'Your message(500 words)']]
export default function Contact() {
  const [v, setV] = useState({ name: '', email: '', company: '', message: '' })
  const [err, setErr] = useState({})
  const [draft, setDraft] = useState('')
  function submit(e) {
    e.preventDefault()
    const x = {}
    if (!v.name.trim()) x.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = 'Enter a valid email address.'
    if (!v.message.trim()) x.message = 'Write a message.'
    setErr(x)
    // Integration point: replace this mail draft with a POST to your backend.
    if (!Object.keys(x).length) setDraft(`mailto:contact@fischerlabs.com?subject=${encodeURIComponent('Inquiry from ' + v.name)}&body=${encodeURIComponent(`${v.message}\n\n${v.name}\n${v.company}\n${v.email}`)}`)
  }
  return (
    <section id="contact" className="sec">
      <h2>Get in Touch</h2><p>Let's build a smart tomorrow together.</p>
      <div className="grid two">
        <address><p><a href="mailto:contact@fischerlabs.com">contact@fischerlabs.com</a></p><p>Kolkata, India</p></address>
        <form className="card" onSubmit={submit} noValidate>
          {fields.map(([k, label]) => {
            const Tag = k === 'message' ? 'textarea' : 'input'
            return <label key={k}>{label}<Tag type={k === 'email' ? 'email' : undefined} value={v[k]} aria-invalid={!!err[k]} onChange={e => { setV({ ...v, [k]: e.target.value }); setDraft('') }} />{err[k] && <em role="alert">{err[k]}</em>}</label>
          })}
          <button className="btn">Send message</button>
          {draft && <p role="status">Your message is ready but not sent yet. <a href={draft}><u>Open it in your email app</u></a> to send it.</p>}
        </form>
      </div>
    </section>
  )
}
