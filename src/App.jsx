import { useEffect } from 'react'
import { wakeBackend } from './lib/api'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import GlowBackground from './components/GlowBackground'
import Products from './components/Products'
import Benchmarks from './components/Benchmarks'
import Research from './components/Research'
import About from './components/About'
import Contact from './components/Contact'
import Footer from './components/Footer'
import NewYear2027 from './components/NewYear2027'
import AskFischerLabs from './components/AskFischerLabs'
export default function App() {
  useEffect(() => {
    wakeBackend()
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        wakeBackend()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])
  return (
    <>
      <NewYear2027 />
      <GlowBackground />
      <Navbar />
      <main>
        <div className="stage" id="home"><Hero /></div>
        <AskFischerLabs />
        <Products /><Benchmarks /><Research /><About /><Contact />
      </main>
      <Footer />
    </>
  )
}

