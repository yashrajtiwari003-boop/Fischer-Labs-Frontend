import { useEffect, useState } from 'react'
import { API_BASE } from '../lib/api'

const screens = [
  ['Camera test', <div className="finder" />],
  ['60-second live test', <><b>00:42</b><progress value="18" max="60" /></>],
  ['Health score', <><b>87%</b><p>Demo value</p></>],
  ['Report', <ul><li>Sharpness: demo</li><li>Noise: demo</li><li>Stability: demo</li></ul>],
  ['QR certificate', <><div className="qr" /><p>Sample, not scannable</p></>],
]
export default function CamScoreShowcase({ ref }) {
  const [app, setApp] = useState(null)
  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/api/app-status`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => { if (active && data) setApp(data) })
      .catch(() => {})
    return () => { active = false }
  }, [])
  const androidUrl = app?.android_download_url
  const iosUrl = app?.ios_download_url
  return (
    <dialog ref={ref} aria-labelledby="cs-title">
      <form method="dialog"><button className="btn ghost">Close</button></form>
      <h2 id="cs-title">CamScore</h2>
      <p>Test your phone camera in 60 seconds, get a health score and share a verifiable report.{app?.version ? ` (${app.version}${app.status === 'coming_soon' ? ' · coming soon' : ''})` : ''}</p>
      <div className="phones">{screens.map(([t, body]) => <figure key={t}><div className="phone">{body}</div><figcaption>{t}</figcaption></figure>)}</div>
      {androidUrl
        ? <a className="btn ghost" href={androidUrl} target="_blank" rel="noreferrer">Download on Google Play</a>
        : <button className="btn ghost" disabled>Google Play: coming soon</button>}{' '}
      {iosUrl
        ? <a className="btn ghost" href={iosUrl} target="_blank" rel="noreferrer">Download on App Store</a>
        : <button className="btn ghost" disabled>App Store: coming soon</button>}
    </dialog>
  )
}
