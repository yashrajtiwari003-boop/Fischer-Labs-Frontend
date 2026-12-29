export default function GlowBackground() {
  return (
    <div className="aura" aria-hidden="true">
      {['tl', 'br'].map(c => <div key={c} className={`aura-corner ${c}`}><i /><i /><i /></div>)}
    </div>
  )
}
