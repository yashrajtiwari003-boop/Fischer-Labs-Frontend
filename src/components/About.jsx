const team = [['Yash Raj Tiwari','Computer Vision Lead'], ['Satyam Shaw', 'Camera Pipeline Lead'], ['Tejas Yadav','Sensors & Scoring Lead'], ['Krit Giri', 'Frontend Lead']]
const manage = [['Utsav Jha', 'Design & Growth Manager'] ,['Md Toufick Molla', 'Human Resources(HR)']]
export default function About() {
  return (
    <section id="about" className="about">
      <div className="about-hero">
        <img src={`${import.meta.env.BASE_URL}assets/about-bg.webp`} alt="About Fischer Labs: Bobby Fischer-inspired portrait of a player at a chessboard" />
        <div className="sec about-copy">
          <h2>About Fischer Labs</h2>
          <p>Inspired by the legacy of Bobby Fischer, we strive for excellence in technology, precision in research, and innovation in everything we do.</p>
          <h3>Our mission</h3>
          <p>Independent technology research, precision benchmarking, transparent performance evaluation and accessible innovation.</p>
        </div>
      </div>
      <div className="sec crew">
          <h3>Founding Team</h3>
          <ul>{team.map(([n, r]) => <li className="card person" key={n}><span aria-hidden="true">{n.split(' ').map(w => w[0]).join('')}</span><div><h4>{n}</h4>{r && <p>{r}</p>}</div></li>)}</ul>
      </div>
      <div className="sec crew">
          <h3>Managers</h3>
          <ul>{manage.map(([n, r]) => <li className="card person" key={n}><span aria-hidden="true">{n.split(' ').map(w => w[0]).join('')}</span><div><h4>{n}</h4>{r && <p>{r}</p>}</div></li>)}</ul>
      </div>
    </section>
  )
}

