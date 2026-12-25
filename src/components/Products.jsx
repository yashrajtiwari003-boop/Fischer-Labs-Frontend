import { useRef } from 'react'
import { Camera, FlaskConical, Lock } from 'lucide-react'
import Phones from './Phones'
import CamScoreShowcase from './CamScoreShowcase'

export default function Products() {
  const modal = useRef(null)
  return (
    <section id="products" className="sec">
      <h2>Products</h2>
      <div className="grid">
        <article className="card lead">
          <div>
          <Camera /><small>Active</small><h3>CamScore</h3>
          <p>Benchmark. Compare. Improve. A mobile camera benchmarking and health-testing app for smartphone users and second-hand phone buyers and sellers.</p>
          <ul>{['60-second automated camera test', '9-parameter optical testing', 'Real-time analysis', '0–100% camera health score', 'Detailed reports', 'QR-based verification certificates'].map(x => <li key={x}>{x}</li>)}</ul>
          <button className="btn" onClick={() => modal.current.showModal()}>Explore CamScore</button>
          </div>
          <Phones />
        </article>
        <article className="card"><Lock /><small>Coming soon</small><h3>Classified R&amp;D</h3><p>Next-generation research and experimental technologies.</p></article>
        <article className="card"><FlaskConical /><small>Coming soon</small><h3>Open Lab</h3><p>Open access to our research tools and datasets.</p></article>
      </div>
      <CamScoreShowcase ref={modal} />
    </section>
  )
}
