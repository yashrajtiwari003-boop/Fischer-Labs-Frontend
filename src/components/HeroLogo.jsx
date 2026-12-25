import { useEffect, useId, useRef } from 'react'
// Coordinates match the 1600x900 reference.
const CX = 1218, CY = 408, RX = 232, RY = 54, A = -13 * Math.PI / 180
const BACK = 'M992 460A232 54 -13 0 1 1444 356', FRONT = 'M1444 356A232 54 -13 0 1 992 460'
const TOP = 'M1402 255H1228C1165 262 1118 298 1120 336C1122 366 1158 384 1200 398L1272 466L1345 386L1225 368C1195 362 1180 345 1192 325C1205 302 1235 292 1270 292H1355Z'
const STEM = 'M1145 405L1228 466V525C1215 555 1180 580 1145 592Z'
const at = t => {
  const x = RX * Math.cos(t), y = RY * Math.sin(t)
  return `translate(${CX + x * Math.cos(A) - y * Math.sin(A)} ${CY + x * Math.sin(A) + y * Math.cos(A)})`
}
export default function HeroLogo({ mini }) {
  const id = useId().replace(/:/g, '')
  const back = useRef(null), front = useRef(null)
  useEffect(() => {
    if (mini || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame
    const tick = now => {
      const t = (0.46 + now / 1000 * 1.05) % (Math.PI * 2)
      const inFront = Math.sin(t) >= 0
      for (const [ref, show] of [[front, inFront], [back, !inFront]]) {
        ref.current.setAttribute('transform', at(t))
        ref.current.style.visibility = show ? 'visible' : 'hidden'
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mini])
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
    <svg className={mini ? 'mini' : 'logo'} viewBox={mini ? '985 240 470 365' : '980 230 480 380'} aria-label="Fischer Labs logo" role="img">
      <defs>
        <linearGradient id={'chrome' + id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1560c8" /><stop offset=".28" stopColor="#f4faff" /><stop offset=".5" stopColor="#78aeea" />
          <stop offset=".72" stopColor="#0b3f9c" /><stop offset="1" stopColor="#4fb4ff" />
        </linearGradient>
        <linearGradient id={'ring' + id}><stop stopColor="#45d6ff" /><stop offset=".5" stopColor="#0757d8" /><stop offset="1" stopColor="#36a8ff" /></linearGradient>
        <radialGradient id={'ball' + id} cx=".32" cy=".28"><stop stopColor="#e6fbff" /><stop offset=".35" stopColor="#35aaff" /><stop offset="1" stopColor="#022a86" /></radialGradient>
        <radialGradient id={'halo' + id}><stop stopColor="#078bff" stopOpacity=".8" /><stop offset="1" stopColor="#078bff" stopOpacity="0" /></radialGradient>
      </defs>
      <g className={mini ? '' : 'float'}>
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
