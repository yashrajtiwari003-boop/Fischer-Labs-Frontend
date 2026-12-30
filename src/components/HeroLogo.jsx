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

// Bead threaded on the ring: a hole on each side, with the ring running into it.
function BeadHoles({ holesRef }) {
  return (
    <svg viewBox="-50 -50 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <g ref={holesRef}>
        {[0, 180].map(a => (
          <g key={a} transform={`rotate(${a})`} strokeLinecap="round">
            <ellipse cx="43" cy="0" rx="8" ry="15" fill="#010a26" stroke="#bfeaff" strokeWidth="2.5" />
            <path d="M43 0H64" stroke="#1a96ff" strokeWidth="11" />
            <path d="M43 0H64" stroke="#e8fbff" strokeWidth="3" />
          </g>
        ))}
      </g>
    </svg>
  )
}

// Outline of the F in the artwork: only these areas hide the bead on the back half.
const F_SHAPES = [
  '475,80 828,81 790,125 750,170 710,195 665,204 362,204 380,216 455,280 540,343 712,346 640,420 560,511 500,440 430,400 370,350 320,300 285,265 273,232 276,200 298,162 340,125 400,95',
  '335,377 478,480 478,600 470,635 440,670 390,715 335,745',
]

function MainHeroLogo() {
  const clipId = `f-clip-${useId().replace(/:/g, '')}`
  const boxRef = useRef(null)
  const backRef = useRef(null), frontRef = useRef(null)
  const backHoles = useRef(null), frontHoles = useRef(null)
  useEffect(() => {
    const box = boxRef.current, back = backRef.current, front = frontRef.current
    let w = box.clientWidth, h = box.clientHeight
    let currentT = ORB_START, frame
    const place = t => {
      const s = Math.sin(t)
      const x = evalFourier(FCX, t), y = evalFourier(FCY, t)
      // direction of the ring at this point, so the holes line up with it
      const angle = Math.atan2(evalFourier(FCY, t + 0.01) - y, evalFourier(FCX, t + 0.01) - x) * 180 / Math.PI
      const scale = 0.88 + 0.14 * (s + 1) * 0.5
      const tf = `translate3d(${(x / IMG_W * w).toFixed(2)}px, ${(y / IMG_H * h).toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`
      const inFront = s >= 0 // back half: the bead passes behind the F
      back.style.transform = front.style.transform = tf
      back.style.visibility = inFront ? 'hidden' : 'visible'
      front.style.visibility = inFront ? 'visible' : 'hidden'
      backHoles.current.setAttribute('transform', `rotate(${angle.toFixed(1)})`)
      frontHoles.current.setAttribute('transform', `rotate(${angle.toFixed(1)})`)
    }
    const ro = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width; h = entry.contentRect.height; place(currentT)
    })
    ro.observe(box)
    place(currentT)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = performance.now()
      const tick = now => {
        currentT = (ORB_START + ((now - start) / 1000) * ORB_SPEED) % (Math.PI * 2)
        place(currentT)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    return () => { cancelAnimationFrame(frame); ro.disconnect() }
  }, [])
  return (
    <div className="logo hero-logo-wrap" role="img" aria-label="Fischer Labs logo">
      <div className="logo-art float" ref={boxRef}>
        <div className="logo-orb" ref={backRef} style={{ zIndex: 2, visibility: 'hidden' }} aria-hidden="true"><BeadHoles holesRef={backHoles} /></div>
        <img
          className="logo-img"
          src={`${import.meta.env.BASE_URL}assets/fischer-labs-hero-logo.png`}
          alt="Fischer Labs 3D chrome F logo with glowing blue orbit ring"
          width={IMG_W}
          height={IMG_H}
          draggable="false"
        />
        {/* copy of the F alone, drawn over the bead while it is behind */}
        <svg className="logo-ring-pierce" viewBox={`0 0 ${IMG_W} ${IMG_H}`} style={{ zIndex: 3 }} aria-hidden="true">
          <clipPath id={clipId}>{F_SHAPES.map(points => <polygon key={points} points={points} />)}</clipPath>
          <image href={`${import.meta.env.BASE_URL}assets/fischer-labs-hero-logo.png`} width={IMG_W} height={IMG_H} clipPath={`url(#${clipId})`} />
        </svg>
        <div className="logo-orb" ref={frontRef} style={{ zIndex: 4 }} aria-hidden="true"><BeadHoles holesRef={frontHoles} /></div>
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
