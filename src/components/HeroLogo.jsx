import { useEffect, useId, useRef } from 'react'
// Coordinates match the 1600x900 reference (used for mini footer emblem).
const CX = 1218, CY = 408, RX = 232, RY = 54, A = -13 * Math.PI / 180
const BACK = 'M992 460A232 54 -13 0 1 1444 356', FRONT = 'M1444 356A232 54 -13 0 1 992 460'
const TOP = 'M1402 255H1228C1165 262 1118 298 1120 336C1122 366 1158 384 1200 398L1272 466L1345 386L1225 368C1195 362 1180 345 1192 325C1205 302 1235 292 1270 292H1355Z'
const STEM = 'M1145 405L1228 466V525C1215 555 1180 580 1145 592Z'
const at = t => {
  const x = RX * Math.cos(t), y = RY * Math.sin(t)
  return `translate(${CX + x * Math.cos(A) - y * Math.sin(A)} ${CY + x * Math.sin(A) + y * Math.cos(A)})`
}
// Exact n=2 Fourier orbit centerline fitted to public/assets/fischer-labs-hero-logo.png (932x793)
const IMG_W = 932, IMG_H = 793
const FCX = [468.515, 387.377, 24.610, -0.704, 0.234]
const FCY = [374.735, -103.349, 87.277, -4.729, -0.171]
const ORB_SPEED = 1.05, ORB_START = -0.10
const ORB_R = 40.08 // matches width: 8.6% (80.15px diameter) on 932px canvas
const evalFourier = (c, t) =>
  c[0] + c[1] * Math.cos(t) + c[2] * Math.sin(t) + c[3] * Math.cos(2 * t) + c[4] * Math.sin(2 * t)
const ORBIT_PATH = (() => {
  const segs = 180
  let d = ''
  for (let i = 0; i < segs; i++) {
    const t = (i / segs) * Math.PI * 2
    d += `${i === 0 ? 'M' : 'L'}${evalFourier(FCX, t).toFixed(2)} ${evalFourier(FCY, t).toFixed(2)}`
  }
  return d + 'Z'
})()

function RingPierceSvg({ idPrefix, svgRef, circleRef, maskCircleRef, hidden, zIndex }) {
  const maskId = `rp-mask-${idPrefix}`
  const gradId = `rp-grad-${idPrefix}`
  return (
    <svg
      ref={svgRef}
      className="logo-ring-pierce"
      viewBox={`0 0 ${IMG_W} ${IMG_H}`}
      style={{ zIndex, visibility: hidden ? 'hidden' : 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={ORB_R * 1.45} ref={maskCircleRef}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.34" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="0.56" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="0.76" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.90" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect x="0" y="0" width={IMG_W} height={IMG_H} fill="#000" />
          <circle ref={circleRef} cx={evalFourier(FCX, ORB_START)} cy={evalFourier(FCY, ORB_START)} r={ORB_R * 1.45} fill={`url(#${gradId})`} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={ORBIT_PATH} stroke="#0a7cff" strokeWidth="18" opacity="0.55" style={{ filter: 'blur(5px)' }} />
        <path d={ORBIT_PATH} stroke="#1a96ff" strokeWidth="9" />
        <path d={ORBIT_PATH} stroke="#6ad3ff" strokeWidth="4.5" />
        <path d={ORBIT_PATH} stroke="#e8fbff" strokeWidth="1.9" />
      </g>
    </svg>
  )
}

function MainHeroLogo() {
  const id = useId().replace(/:/g, '')
  const boxRef = useRef(null)
  const backRef = useRef(null), frontRef = useRef(null)
  const backSvgRef = useRef(null), frontSvgRef = useRef(null)
  const backMaskRef = useRef(null), frontMaskRef = useRef(null)
  const backGradRef = useRef(null), frontGradRef = useRef(null)
  useEffect(() => {
    const box = boxRef.current, back = backRef.current, front = frontRef.current
    const bSvg = backSvgRef.current, fSvg = frontSvgRef.current
    const bMask = backMaskRef.current, fMask = frontMaskRef.current
    const bGrad = backGradRef.current, fGrad = frontGradRef.current
    if (!box || !back || !front || !bSvg || !fSvg || !bMask || !fMask || !bGrad || !fGrad) return
    let w = box.clientWidth, h = box.clientHeight
    const place = t => {
      const s = Math.sin(t)
      const ox = evalFourier(FCX, t)
      const oy = evalFourier(FCY, t)
      const px = ox / IMG_W
      const py = oy / IMG_H
      const scale = 0.88 + 0.14 * (s + 1) * 0.5
      const rScaled = ORB_R * scale * 1.45
      const tf = `translate3d(${(px * w).toFixed(2)}px, ${(py * h).toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`
      const inFront = s >= 0 // back half of the orbit: ball passes behind the F
      back.style.transform = tf
      front.style.transform = tf
      back.style.visibility = inFront ? 'hidden' : 'visible'
      front.style.visibility = inFront ? 'visible' : 'hidden'
      // Move the ring-pierce mask circle in lockstep with the exact orb center
      const oxs = ox.toFixed(2), oys = oy.toFixed(2), rs = rScaled.toFixed(2)
      const targetMask = inFront ? fMask : bMask
      const targetGrad = inFront ? fGrad : bGrad
      targetMask.setAttribute('cx', oxs)
      targetMask.setAttribute('cy', oys)
      targetMask.setAttribute('r', rs)
      targetGrad.setAttribute('cx', oxs)
      targetGrad.setAttribute('cy', oys)
      targetGrad.setAttribute('r', rs)
      bSvg.style.visibility = inFront ? 'hidden' : 'visible'
      fSvg.style.visibility = inFront ? 'visible' : 'hidden'
    }
    const ro = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect
      if (rect) { w = rect.width; h = rect.height; place(currentT) }
    })
    let currentT = ORB_START
    ro.observe(box)
    place(currentT)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => ro.disconnect()
    }
    let frame
    const start = performance.now()
    const tick = now => {
      currentT = (ORB_START + ((now - start) / 1000) * ORB_SPEED) % (Math.PI * 2)
      place(currentT)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); ro.disconnect() }
  }, [])
  return (
    <div className="logo hero-logo-wrap" role="img" aria-label="Fischer Labs logo">
      <div className="logo-art float" ref={boxRef}>
        <div className="logo-orb" ref={backRef} style={{ zIndex: 0, visibility: 'hidden' }} aria-hidden="true" />
        <RingPierceSvg idPrefix={`b-${id}`} svgRef={backSvgRef} circleRef={backMaskRef} maskCircleRef={backGradRef} hidden zIndex={0} />
        <img
          className="logo-img"
          src={`${import.meta.env.BASE_URL}assets/fischer-labs-hero-logo.png`}
          alt="Fischer Labs 3D chrome F logo with glowing blue orbit ring"
          width={IMG_W}
          height={IMG_H}
          draggable="false"
        />
        <div className="logo-orb" ref={frontRef} style={{ zIndex: 2 }} aria-hidden="true" />
        <RingPierceSvg idPrefix={`f-${id}`} svgRef={frontSvgRef} circleRef={frontMaskRef} maskCircleRef={frontGradRef} zIndex={3} />
      </div>
    </div>
  )
}

function MiniLogo() {
  const id = useId().replace(/:/g, '')
  const back = useRef(null), front = useRef(null)
  const url = n => `url(#${n}${id})`
  const sphere = (ref, hidden) => (
    <g ref={ref} className="orb" transform={at(0.46)} visibility={hidden ? 'hidden' : undefined}>
      <circle r="38" fill={url('halo')} /><circle r="22" fill={url('ball')} />
    </g>
  )
  const ring = d => (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#078bff" strokeWidth="16" opacity=".55" style={{ filter: 'blur(9px)' }} />
      <path d={d} stroke={url('ring')} strokeWidth="9" />
      <path d={d} stroke="#c8f4ff" strokeWidth="2" />
    </g>
  )
  return (
    <svg className="mini" viewBox="985 240 470 365" aria-label="Fischer Labs logo" role="img">
      <defs>
        <linearGradient id={'chrome' + id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1560c8" /><stop offset=".28" stopColor="#f4faff" /><stop offset=".5" stopColor="#78aeea" />
          <stop offset=".72" stopColor="#0b3f9c" /><stop offset="1" stopColor="#4fb4ff" />
        </linearGradient>
        <linearGradient id={'ring' + id}><stop stopColor="#45d6ff" /><stop offset=".5" stopColor="#0757d8" /><stop offset="1" stopColor="#36a8ff" /></linearGradient>
        <radialGradient id={'ball' + id} cx=".32" cy=".28"><stop stopColor="#e6fbff" /><stop offset=".35" stopColor="#35aaff" /><stop offset="1" stopColor="#022a86" /></radialGradient>
        <radialGradient id={'halo' + id}><stop stopColor="#078bff" stopOpacity=".8" /><stop offset="1" stopColor="#078bff" stopOpacity="0" /></radialGradient>
      </defs>
      <g>
        {ring(BACK)}{sphere(back, true)}
        {[TOP, STEM].map(d => (
          <g key={d}>
            <path d={d} fill="#062a6e" transform="translate(7 8)" />
            <path d={d} fill={url('chrome')} stroke="#9bdcff" strokeWidth="2" />
          </g>
        ))}
        <path d="M1228 257H1398L1356 290H1270C1215 292 1180 315 1184 345C1150 305 1180 262 1228 257Z" fill="#fff" opacity=".35" />
        <path d="M1145 405L1185 436V565L1145 592Z" fill="#cfe8ff" opacity=".35" />
        {ring(FRONT)}{sphere(front)}
      </g>
    </svg>
  )
}


export default function HeroLogo({ mini }) {
  return mini ? <MiniLogo /> : <MainHeroLogo />
}
