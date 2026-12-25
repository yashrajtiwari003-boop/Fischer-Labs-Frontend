const screens = [
  ['Camera test', <div className="finder" />],
  ['60-second live test', <><b>00:42</b><progress value="18" max="60" /></>],
  ['Health score', <><b>87%</b><p>Demo value</p></>],
  ['Report', <ul><li>Sharpness: demo</li><li>Noise: demo</li><li>Stability: demo</li></ul>],
  ['QR certificate', <><div className="qr" /><p>Sample, not scannable</p></>],
]
export default function CamScoreShowcase({ ref }) {
  return (
    <dialog ref={ref} aria-labelledby="cs-title">
      <form method="dialog"><button className="btn ghost">Close</button></form>
      <h2 id="cs-title">CamScore</h2>
      <p>Test your phone camera in 60 seconds, get a health score and share a verifiable report.</p>
      <div className="phones">{screens.map(([t, body]) => <figure key={t}><div className="phone">{body}</div><figcaption>{t}</figcaption></figure>)}</div>
      <button className="btn ghost" disabled>Google Play: link pending</button> <button className="btn ghost" disabled>App Store: link pending</button>
    </dialog>
  )
}
