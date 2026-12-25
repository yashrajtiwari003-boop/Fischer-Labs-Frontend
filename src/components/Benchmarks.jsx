import { useState } from 'react'
import { Aperture, Palette, Moon, Contrast, Waves, Focus, Vibrate, Grid3x3, Sun } from 'lucide-react'

const params = [
  [Aperture, 'Sharpness', 'How clearly fine detail and edges are resolved.'],
  [Palette, 'Color Accuracy', 'How faithfully colors are reproduced.'],
  [Moon, 'Low Light Performance', 'How usable images stay in dim scenes.'],
  [Contrast, 'Dynamic Range', 'Detail held across shadows and highlights.'],
  [Waves, 'Noise Control', 'How well grain and speckle are suppressed.'],
  [Focus, 'Autofocus Speed', 'How quickly the camera locks focus.'],
  [Vibrate, 'Stability', 'Resistance to shake and frame jitter.'],
  [Grid3x3, 'Distortion', 'How straight lines stay straight.'],
  [Sun, 'HDR Capability', 'Handling of high-contrast scenes.'],
]
const API = import.meta.env.VITE_VERIFY_URL // GET ?id= returns { valid: boolean }

function Verify() {
  const [id, setId] = useState('')
  const [state, setState] = useState('')
  async function check(e) {
    e.preventDefault()
    if (!id.trim()) return setState('Enter a certificate ID.')
    if (!API) return setState('Verification pending: no backend is connected, so this certificate has not been checked.')
    setState('Checking…')
    try {
      const res = await fetch(`${API}?id=${encodeURIComponent(id.trim())}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setState(data.valid === true ? 'Certificate verified.' : 'No valid certificate found for this ID.')
    } catch { setState('Could not reach the verification service. Try again.') }
  }
  return (
    <form className="card" onSubmit={check}>
      <h3>Verify a certificate</h3>
      <label>Certificate ID<input value={id} onChange={e => { setId(e.target.value); setState('') }} /></label>
      <button className="btn" disabled={state === 'Checking…'}>Verify</button>
      <p role="status">{state}</p>
    </form>
  )
}

export default function Benchmarks() {
  return (
    <section id="benchmarks" className="sec">
      <h2>Benchmarking Camera Performance.</h2><p>Measure. Compare. Verify.</p>
      <div className="grid">{params.map(([Icon, t, d]) => <article className="card" key={t}><Icon /><h3>{t}</h3><p>{d}</p></article>)}</div>
      <div className="grid two">
        <div className="card">
          <div className="ring" role="img" aria-label="Demo camera health score: 87 percent"><b>87%</b></div>
          <h3>Camera health score</h3><p>After the 60-second test, CamScore converts its mathematical evaluations into one 0–100% score. Value shown is illustrative.</p>
        </div>
        <Verify />
      </div>
      <div className="card">
        <h3>Comparison (illustrative data, not real devices)</h3>
        {[['Sharpness', 82, 68], ['Low light', 61, 74], ['Stability', 77, 55]].map(([t, a, b]) => (
          <div className="cmp" key={t}><span>{t}</span><div><label>Demo A {a}<meter max="100" value={a} /></label><label>Demo B {b}<meter max="100" value={b} /></label></div></div>
        ))}
      </div>
    </section>
  )
}
