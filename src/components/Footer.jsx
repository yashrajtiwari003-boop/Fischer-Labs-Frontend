import { AtSign, Globe, Share2 } from 'lucide-react'
export default function Footer() {
  return (
    <footer className="sec foot">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
        <img
          src={`${import.meta.env.BASE_URL}assets/fischer-labs-header-logo.png`}
          alt="Fischer Labs"
          width="763"
          height="159"
          style={{ height: '42px', width: 'auto', display: 'block' }}
        />
        <p>Benchmark Labs · Technology Performance</p>
      </div>
      <nav aria-label="Footer">{['Home', 'Products', 'Benchmarks', 'Research', 'About', 'Contact'].map(l => <a key={l} href={`#${l.toLowerCase()}`}>{l}</a>)}</nav>
      <div role="img" aria-label="Social links coming soon"><AtSign /> <Globe /> <Share2 /></div>
      <p>© {new Date().getFullYear()} Fischer Labs</p>
    </footer>
  )
}
