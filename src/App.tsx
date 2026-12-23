import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, Menu, X } from 'lucide-react'
import SpaceScene from './SpaceScene'

const chapters = [
  { id: 'universe', number: '01', title: 'THE UNIVERSE', subtitle: 'A place beyond imagination', copy: 'Every star is a story. Every horizon, an invitation to discover what lies beyond the known.' },
  { id: 'deep-space', number: '02', title: 'DEEP SPACE', subtitle: 'Into the infinite', copy: 'Leave the familiar behind. Drift through the silence, where light travels and time begins to bend.' },
  { id: 'wormhole', number: '03', title: 'THE WORMHOLE', subtitle: 'A bridge through spacetime', copy: 'What if the impossible was only a different way of looking at the universe?' },
  { id: 'gargantua', number: '04', title: 'GARGANTUA', subtitle: 'Where light meets darkness', copy: 'At the edge of a black hole, gravity rewrites the rules and the cosmos reveals its most beautiful mystery.' },
  { id: 'beyond-time', number: '05', title: 'BEYOND TIME', subtitle: 'The journey never ends', copy: 'The universe is not a destination. It is an endless beginning.' },
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scroll, setScroll] = useState(0)

  useEffect(() => {
    const update = () => setScroll(window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight))
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <main>
      <SpaceScene />
      <div className="grain" />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Beyond home"><span className="brand-mark">B</span><span>BEYOND<span className="brand-dot">.</span></span></a>
        <span className="top-note">AN IMMERSIVE SPACE EXPERIENCE</span>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {chapters.map((chapter) => <button key={chapter.id} onClick={() => goTo(chapter.id)}>{chapter.number} <span>{chapter.title}</span></button>)}
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-kicker"><span className="pulse" /> THE FINAL FRONTIER</div>
        <div className="hero-title-wrap">
          <p className="eyebrow">A JOURNEY THROUGH SPACE</p>
          <h1>BEY<span className="title-o">O</span>ND</h1>
          <p className="hero-subtitle">THERE ARE NO BORDERS IN THE UNIVERSE.</p>
        </div>
        <div className="hero-bottom">
          <span>SCROLL TO EXPLORE</span>
          <span className="scroll-line"><i /></span>
          <span className="hero-coords">51° 28' 40.12&quot; N<br />SPACE / UNKNOWN</span>
        </div>
        <div className="hero-side">EST. 13.8 BILLION YEARS AGO</div>
      </section>

      {chapters.map((chapter, index) => (
        <section className={`chapter chapter-${index + 1}`} id={chapter.id} key={chapter.id}>
          <div className="chapter-index"><span>{chapter.number}</span><i /></div>
          <div className="chapter-content">
            <p className="eyebrow">{chapter.subtitle}</p>
            <h2>{chapter.title.split(' ').map((word, i) => <span key={word + i}>{word} </span>)}</h2>
            <p className="chapter-copy">{chapter.copy}</p>
            <button className="discover" onClick={() => goTo(chapters[Math.min(index + 1, chapters.length - 1)].id)}>
              {index === chapters.length - 1 ? 'KEEP LOOKING UP' : 'CONTINUE THE JOURNEY'} <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="chapter-meta"><span>BEYOND / {chapter.number}</span><span>0{index + 1} — 05</span></div>
        </section>
      ))}

      <footer className="footer">
        <div className="footer-top"><span className="footer-brand">BEYOND<span>.</span></span><span>THE UNIVERSE IS WAITING.</span></div>
        <div className="footer-bottom"><span>AN EXPERIMENT IN SPACE & TIME</span><span>MADE TO GET LOST IN.</span><a href="#home">BACK TO THE BEGINNING ↑</a></div>
      </footer>

      <div className="progress-track"><span style={{ transform: `scaleX(${scroll})` }} /></div>
      <button className="back-top" onClick={() => goTo('home')} aria-label="Back to top"><ArrowDown size={15} /></button>
    </main>
  )
}