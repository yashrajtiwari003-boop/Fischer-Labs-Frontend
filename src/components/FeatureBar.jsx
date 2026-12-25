import { ChartNoAxesColumn, Cpu, Zap } from 'lucide-react'
const items = [
  ['products', ChartNoAxesColumn, 'Precision Analytics', 'Trusted, accurate results'],
  ['benchmarks', Cpu, 'Cutting-Edge Research', "Built for what's next"],
  ['research', Zap, 'Performance First', 'No compromises'],
]
export default function FeatureBar() {
  return (
    <ul className="features">
      {items.map(([id, Icon, title, text]) => (
        <li key={id}><Icon strokeWidth={1.6} /><div><h2>{title}</h2><p>{text}</p></div></li>
      ))}
    </ul>
  )
}
