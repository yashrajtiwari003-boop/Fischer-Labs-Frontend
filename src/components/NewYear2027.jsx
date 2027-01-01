import { useEffect, useRef, useState } from 'react'

// Automatic temporary New Year 2027 seasonal decoration (local browser time).
// Active: through 2027-01-01 23:59:59. Auto-removes completely at 2027-01-02 00:00:00.
const TARGET_MS = new Date(2027, 0, 1, 0, 0, 0, 0).getTime()
const EXPIRY_MS = new Date(2027, 0, 2, 0, 0, 0, 0).getTime()

function getPreviewMode() {
  if (typeof window === 'undefined') return null
  const p = new URLSearchParams(window.location.search).get('ny2027')
  return p === 'celebrate' || p === 'countdown' ? p : null
}

function getPhase(now, preview) {
  if (preview === 'celebrate') return 'celebrate'
  if (preview === 'countdown') return 'countdown'
  if (now >= EXPIRY_MS) return 'expired'
  if (now >= TARGET_MS) return 'celebrate'
  return 'countdown'
}

function formatParts(msLeft) {
  const total = Math.max(0, Math.floor(msLeft / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = n => String(n).padStart(2, '0')
  return { h: pad(h), m: pad(m), s: pad(s) }
}

const SCOPED_CSS = `
.ny27-topline {
  position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 40; pointer-events: none;
  background: linear-gradient(90deg, transparent 0%, #078bff 18%, #5de4ff 36%, #f5d78e 50%, #5de4ff 64%, #078bff 82%, transparent 100%);
  background-size: 200% 100%;
  animation: ny27-shimmer 7s linear infinite;
  opacity: 0.92;
}
.ny27-canvas {
  position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 14;
}
.ny27-pill-wrap {
  position: fixed;
  right: 16px;
  bottom: 16px;
  left: auto;
  top: auto;
  display: flex;
  justify-content: flex-end;
  padding: 0;
  z-index: 50;
  pointer-events: none;
}
.ny27-pill {
  pointer-events: auto;
  position: relative; overflow: hidden;
  display: inline-flex; align-items: center; gap: 10px;
  padding: 7px 14px 7px 16px;
  border-radius: 999px;
  background: rgba(5, 11, 24, 0.78);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(245, 215, 142, 0.34);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 0 22px rgba(245, 215, 142, 0.10), 0 0 36px rgba(7, 139, 255, 0.14);
  color: #f4f8ff;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  font-size: 13px; line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  max-width: calc(100vw - 24px);
  animation: ny27-enter 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.ny27-pill::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(110deg, transparent 25%, rgba(245, 215, 142, 0.14) 48%, rgba(93, 228, 255, 0.12) 54%, transparent 75%);
  transform: translateX(-120%);
  animation: ny27-sweep 6.5s ease-in-out infinite;
}
.ny27-pill.is-celebrate {
  border-color: rgba(245, 215, 142, 0.62);
  background: linear-gradient(135deg, rgba(16, 20, 38, 0.88), rgba(6, 14, 30, 0.88));
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.55), 0 0 38px rgba(245, 215, 142, 0.28), 0 0 56px rgba(7, 139, 255, 0.24);
  padding: 9px 16px 9px 18px;
}
.ny27-pill.is-flash {
  animation: ny27-enter 0.65s cubic-bezier(0.16, 1, 0.3, 1) both, ny27-midnight-flash 2.2s ease-out both;
}
.ny27-spark {
  color: #f5d78e; font-size: 12px; line-height: 1; flex: none;
  text-shadow: 0 0 10px rgba(245, 215, 142, 0.75);
}
.ny27-label {
  font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
  color: #f5d78e;
}
.ny27-sep {
  width: 1px; height: 12px; background: rgba(156, 196, 255, 0.26); flex: none;
}
.ny27-time {
  display: inline-flex; align-items: baseline; gap: 3px;
  font-variant-numeric: tabular-nums;
  font-weight: 600; font-size: 13px; color: #f4f8ff; letter-spacing: 0.03em;
}
.ny27-unit {
  font-size: 10px; font-weight: 500; color: #8fb4de; margin-right: 4px;
}
.ny27-unit:last-child { margin-right: 0; }
.ny27-colon {
  color: rgba(245, 215, 142, 0.65); margin: 0 2px; font-weight: 500;
}
.ny27-greet {
  font-weight: 700; font-size: 13px; letter-spacing: 0.02em;
  background: linear-gradient(90deg, #fff5d6 0%, #f5d78e 35%, #ffffff 55%, #7de5ff 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.ny27-sub {
  font-size: 11.5px; font-weight: 500; color: #b6cbe6;
}
.ny27-close {
  appearance: none; border: 0; background: rgba(255, 255, 255, 0.06);
  color: #9cb6d6; width: 20px; height: 20px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 13px; line-height: 1; cursor: pointer; margin-left: 2px; flex: none;
  transition: background 0.18s, color 0.18s;
}
.ny27-close:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
.ny27-close:focus-visible { outline: 2px solid #5de4ff; outline-offset: 2px; }
@media (max-width: 900px) {
  .ny27-pill-wrap { right: 12px; bottom: 12px; left: auto; top: auto; }
  .ny27-pill { font-size: 11.5px; padding: 5px 10px 5px 12px; gap: 7px; }
  .ny27-sub { display: none; }
}
@keyframes ny27-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@keyframes ny27-sweep {
  0%, 100% { transform: translateX(-120%); }
  45%, 65% { transform: translateX(120%); }
}
@keyframes ny27-enter {
  from { opacity: 0; transform: translateY(-10px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes ny27-midnight-flash {
  0% { box-shadow: 0 0 0 0 rgba(245, 215, 142, 0.8), 0 0 90px rgba(245, 215, 142, 0.72), 0 0 110px rgba(93, 228, 255, 0.55); transform: scale(1.06); }
  45% { box-shadow: 0 0 0 14px rgba(245, 215, 142, 0), 0 0 60px rgba(245, 215, 142, 0.42), 0 0 70px rgba(7, 139, 255, 0.34); transform: scale(1.01); }
  100% { box-shadow: 0 14px 40px rgba(0, 0, 0, 0.55), 0 0 38px rgba(245, 215, 142, 0.28), 0 0 56px rgba(7, 139, 255, 0.24); transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .ny27-topline, .ny27-pill, .ny27-pill::before { animation: none !important; }
}
`

export default function NewYear2027() {
  const preview = getPreviewMode()
  const [now, setNow] = useState(() => Date.now())
  const [dismissed, setDismissed] = useState(false)
  const [justCrossed, setJustCrossed] = useState(preview === 'celebrate')
  const prevPhaseRef = useRef(getPhase(Date.now(), preview))
  const canvasRef = useRef(null)

  const phase = getPhase(now, preview)

  // Live 1-second timer (stops automatically once expired)
  useEffect(() => {
    if (phase === 'expired') return
    const tick = () => {
      const t = Date.now()
      const next = getPhase(t, preview)
      if (prevPhaseRef.current === 'countdown' && next === 'celebrate') {
        setJustCrossed(true)
        setDismissed(false) // Ensure midnight greeting always flashes even if countdown was closed
      }
      prevPhaseRef.current = next
      setNow(t)
    }
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [phase, preview])

  // Inject & cleanly remove scoped CSS while active
  useEffect(() => {
    if (phase === 'expired') return
    const styleEl = document.createElement('style')
    styleEl.setAttribute('data-ny2027', 'true')
    styleEl.textContent = SCOPED_CSS
    document.head.appendChild(styleEl)
    return () => { styleEl.remove() }
  }, [phase])

  // Refined champagne-gold & electric-cyan ambient stardust + midnight fireworks canvas
  useEffect(() => {
    if (phase === 'expired') return
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Subtle ambient stardust (gold + sapphire cyan)
    const colors = ['#f5d78e', '#ffeec2', '#5de4ff', '#8ccaff']
    const dust = Array.from({ length: 26 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 1.4,
      vy: 4 + Math.random() * 9,
      vx: (Math.random() - 0.5) * 6,
      alpha: 0.14 + Math.random() * 0.28,
      color: colors[i % colors.length],
      phase: Math.random() * Math.PI * 2,
    }))

    // Minimalist fine-spark firework bursts (only in celebrate mode)
    const sparks = []
    const launchBurst = (cx, cy, count = 28) => {
      const palette = ['#fff3cc', '#f5d78e', '#5de4ff', '#a8dfff']
      const c1 = palette[Math.floor(Math.random() * palette.length)]
      const c2 = '#f5d78e'
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.18
        const spd = 1.2 + Math.random() * 2.8
        sparks.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.0085 + Math.random() * 0.006,
          r: 1.1 + Math.random() * 1.2,
          color: i % 3 === 0 ? c2 : c1,
        })
      }
    }

    let lastBurst = 0
    if (phase === 'celebrate') {
      // Tasteful opening triad of bursts on midnight arrival / celebration load
      launchBurst(w * 0.22, h * 0.24, 24)
      setTimeout(() => launchBurst(w * 0.78, h * 0.22, 24), 450)
      setTimeout(() => launchBurst(w * 0.50, h * 0.18, 30), 920)
      lastBurst = performance.now()
    }

    let rafId = 0
    const draw = ts => {
      if (document.hidden) {
        rafId = requestAnimationFrame(draw)
        return
      }
      ctx.clearRect(0, 0, w, h)

      // Ambient drifting micro-stars
      for (const p of dust) {
        p.x += p.vx * 0.016
        p.y -= p.vy * 0.016
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        const tw = 0.65 + 0.35 * Math.sin(ts * 0.0018 + p.phase)
        ctx.globalAlpha = p.alpha * tw
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Gentle occasional fireworks during Jan 1 celebration
      if (phase === 'celebrate' && ts - lastBurst > 5200 && sparks.length < 40) {
        launchBurst(w * (0.16 + Math.random() * 0.68), h * (0.14 + Math.random() * 0.22), 22)
        lastBurst = ts
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vy += 0.022 // gentle gravity
        sp.vx *= 0.985
        sp.vy *= 0.985
        sp.life -= sp.decay
        if (sp.life <= 0) { sparks.splice(i, 1); continue }
        ctx.globalAlpha = sp.life * 0.85
        ctx.fillStyle = sp.color
        ctx.beginPath()
        ctx.arc(sp.x, sp.y, sp.r * sp.life + 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [phase])

  if (phase === 'expired') return null

  const { h, m, s } = formatParts(preview === 'countdown' && now >= TARGET_MS ? 13 * 3600000 + 22 * 60000 + 18000 : TARGET_MS - now)

  return (
    <>
      <div className="ny27-topline" aria-hidden="true" />
      <canvas className="ny27-canvas" ref={canvasRef} aria-hidden="true" />
      {!dismissed && (
        <div className="ny27-pill-wrap" role="status" aria-live="polite">
          {phase === 'countdown' ? (
            <div className="ny27-pill" aria-label={`New Year 2027 countdown: ${h} hours ${m} minutes ${s} seconds remaining`}>
              <span className="ny27-spark" aria-hidden="true">✦</span>
              <span className="ny27-label">2027</span>
              <span className="ny27-sep" aria-hidden="true" />
              <span className="ny27-time">
                {h}<span className="ny27-unit">h</span>
                <span className="ny27-colon">:</span>
                {m}<span className="ny27-unit">m</span>
                <span className="ny27-colon">:</span>
                {s}<span className="ny27-unit">s</span>
              </span>
              <button type="button" className="ny27-close" aria-label="Dismiss countdown" onClick={() => setDismissed(true)}>×</button>
            </div>
          ) : (
            <div className={`ny27-pill is-celebrate${justCrossed ? ' is-flash' : ''}`} aria-label="Happy New Year 2027 from Fischer Labs">
              <span className="ny27-spark" aria-hidden="true">✦</span>
              <span className="ny27-greet">Happy New Year 2027</span>
              <span className="ny27-sep" aria-hidden="true" />
              <span className="ny27-sub">From Fischer Labs</span>
              <span className="ny27-spark" aria-hidden="true">✦</span>
              <button type="button" className="ny27-close" aria-label="Dismiss greeting" onClick={() => setDismissed(true)}>×</button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
