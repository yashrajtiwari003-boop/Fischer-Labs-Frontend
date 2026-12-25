import { AtSign, Globe, Share2 } from 'lucide-react'
import HeroLogo from './HeroLogo'
export default function Footer() {
  return (
    <footer className="sec foot">
      <div className="person"><HeroLogo mini /><div><h4>Fischer Labs</h4><p>Benchmark Labs · Technology Performance</p></div></div>
      <nav aria-label="Footer">{['Home', 'Products', 'Benchmarks', 'Research', 'About', 'Contact'].map(l => <a key={l} href={`#${l.toLowerCase()}`}>{l}</a>)}</nav>
      <div role="img" aria-label="Social links coming soon"><AtSign /> <Globe /> <Share2 /></div>
      <p>© {new Date().getFullYear()} Fischer Labs</p>
    </footer>
  )
}
