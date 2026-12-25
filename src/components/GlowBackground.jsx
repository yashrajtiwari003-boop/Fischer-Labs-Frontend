const Streak = ({ className, d }) => (
  <svg className={`streak ${className}`} viewBox="0 0 1600 900" preserveAspectRatio="none">
    <path d={d} className="wide" /><path d={d} className="line" /><path d={d} className="flow" pathLength="100" />
  </svg>
)
export default function GlowBackground() {
  return (
    <div className="bg" aria-hidden="true">
      <i className="glow tl" /><i className="glow br" />
      <Streak className="top" d="M-30 262C70 165 190 148 320 116C430 88 480 40 540-12" />
      <Streak className="bottom" d="M1640 578C1500 602 1400 620 1270 668C1100 730 930 735 700 775" />
    </div>
  )
}
