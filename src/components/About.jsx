const team = [['Utsav Jha', 'Founder & CEO'], ['Krit Giri', 'Frontend Lead'], ['Satyam Shaw'], ['Toufick'], ['Tejas'], ['Yash Raj Tiwari']]
export default function About() {
  return (
    <section id="about" className="about">
      <div className="about-hero">
        <img src={`${import.meta.env.BASE_URL}assets/about-bg.webp`} alt="Bobby Fischer-inspired portrait of a player at a chessboard" />
        <div className="sec about-copy">
          <h2>About Fischer Labs</h2>
          <p>Inspired by the legacy of Bobby Fischer, we strive for excellence in technology, precision in research, and innovation in everything we do.</p>
          <h3>Our mission</h3>
          <p>Independent technology research, precision benchmarking, transparent performance evaluation and accessible innovation.</p>
        </div>
      </div>
      <div className="sec crew">
          <h3>Our founding team</h3>
          <ul>{team.map(([n, r]) => <li className="card person" key={n}><span aria-hidden="true">{n.split(' ').map(w => w[0]).join('')}</span><div><h4>{n}</h4>{r && <p>{r}</p>}</div></li>)}</ul>
      </div>
    </section>
  )
}
