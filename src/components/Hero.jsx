import { ArrowRight } from 'lucide-react'
import HeroLogo from './HeroLogo'
export default function Hero() {
  return (
    <section className="hero">
      <h1><span>The Standard for</span><span>Technology</span><span className="grad">Performance.</span></h1>
      <p>Independent research, precision benchmarking and<br /> next-gen technology insights.</p>
      <a className="cta" href="#benchmarks">Explore Benchmarks <ArrowRight /></a>
      <a className="more" href="#research">Learn More</a>
      <HeroLogo />
    </section>
  )
}
