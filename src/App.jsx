import { useEffect } from 'react'
import { API_BASE } from './lib/api'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import GlowBackground from './components/GlowBackground'
import FeatureBar from './components/FeatureBar'
import Products from './components/Products'
import Benchmarks from './components/Benchmarks'
import Research from './components/Research'
import About from './components/About'
import Contact from './components/Contact'
import Footer from './components/Footer'
export default function App() {
  useEffect(() => {
    fetch(`${API_BASE}/health`).catch(() => {})
  }, [])
  return (
    <>
      <Navbar />
      <main>
        <div className="stage" id="home"><GlowBackground /><Hero /><FeatureBar /></div>
        <Products /><Benchmarks /><Research /><About /><Contact />
      </main>
      <Footer />
    </>
  )
}
