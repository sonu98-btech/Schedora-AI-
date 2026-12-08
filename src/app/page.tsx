export default function Home() {
  return <main className="shell">
    <header className="site-header"><span className="brand"><span className="mark">S</span> Schedora AI</span><a className="button small" href="/login">Sign in →</a></header>
    <section className="hero"><p className="eyebrow">A smarter academic week</p><h1>Make room for<br /><span>better learning.</span></h1><p className="intro">Plan academic schedules across departments, electives, faculty and rooms. One connected workspace for a more flexible campus.</p><a className="button" href="/login">Access your workspace →</a></section>
    <section id="progress" className="section"><div><p className="eyebrow">THE PLATFORM</p><h2>Built around the way<br />education works.</h2></div><div className="cards"><article><b>01</b><h3>Flexible by design</h3><p>Support courses and learning paths that cross department boundaries.</p></article><article><b>02</b><h3>Constraint-aware</h3><p>Plan around faculty, room and student availability with CP-SAT optimization.</p></article><article><b>03</b><h3>Grounded in data</h3><p>Use real academic records as the basis for timetables and planning decisions.</p></article></div></section>
    <footer className="site-footer"><strong>Schedora AI</strong><span>Timetabling for a more connected campus.</span><span>Academic planning</span></footer>
  </main>;
}
