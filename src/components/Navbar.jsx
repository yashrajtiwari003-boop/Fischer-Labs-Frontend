import { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
const links = ['Home', 'Products', 'Benchmarks', 'Research', 'About', 'Contact']
export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  useEffect(() => {
    const spy = () => {
      const end = innerHeight + scrollY >= document.body.scrollHeight - 4
      const hit = links.filter(l => document.getElementById(l.toLowerCase())?.getBoundingClientRect().top <= innerHeight * 0.4).pop()
      setActive(end ? 'contact' : (hit || 'Home').toLowerCase())
    }
    spy(); addEventListener('scroll', spy, { passive: true })
    return () => removeEventListener('scroll', spy)
  }, [])
  return (
    <header className="nav">
      <a className="brand" href="#home"><img className="brand-logo" src={`${import.meta.env.BASE_URL}assets/fischer-labs-header-logo.png`} alt="Fischer Labs" width="763" height="159" /></a>
      <nav id="menu" className={open ? 'open' : ''}>
        {links.map(l => <a key={l} href={`#${l.toLowerCase()}`} aria-current={active === l.toLowerCase() ? 'location' : undefined} onClick={() => setOpen(false)}>{l}</a>)}
      </nav>
      <a className="explore" href="#products">Explore <ArrowRight /></a>
      <button className="burger" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </header>
  )
}
