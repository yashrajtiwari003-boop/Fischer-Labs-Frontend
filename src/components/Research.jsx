export default function Research() {
  return (
    <section id="research" className="sec">
      <h2>Research. Measure. Innovate.</h2>
      <div className="grid">
        <article className="card"><h3>Zero-lab-equipment methodology</h3><p>Traditional camera testing often needs costly optical rigs, test charts and controlled studios. CamScore instead applies mathematical calculations directly to the live camera feed in bright light.</p></article>
        <article className="card"><h3>0–100% health score</h3><p>Mathematical evaluations become one easy-to-read score, aimed at real-world evaluation and fair device comparison.</p></article>
        <article className="card"><h3>Non-OIS Fair Mode</h3><p>Research documentation pending.</p></article>
      </div>
      <ol className="flow-steps">{['Live camera feed', 'Mathematical evaluation', '9 parameters', 'Health score'].map(s => <li key={s}>{s}</li>)}</ol>
    </section>
  )
}
