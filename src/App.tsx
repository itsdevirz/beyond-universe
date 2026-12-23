import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpLeft, Menu, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SpaceScene from './SpaceScene'

gsap.registerPlugin(ScrollTrigger)

const chapters = [
  { id: 'universe', number: '۰۱', title: 'جهان هستی', subtitle: 'آغاز یک بی‌کرانگی', copy: 'هر ستاره داستانی‌ست و هر افق، دعوتی برای کشف ناشناخته‌ها. ما تنها نقطه‌ای کوچک در اقیانوسی بی‌انتها هستیم.' },
  { id: 'deep-space', number: '۰۲', title: 'اعماق فضا', subtitle: 'سکوتی به وسعت بی‌نهایت', copy: 'از مرزهای آشنا عبور کن؛ جایی که نور سفر می‌کند، غبارهای کیهانی می‌درخشند و زمان معنای دیگری پیدا می‌کند.' },
  { id: 'wormhole', number: '۰۳', title: 'کرم‌چاله', subtitle: 'میان‌بُری در تار و پود زمان', copy: 'اگر فاصله فقط توهمی از نگاه ما باشد چه؟ شاید راهی برای عبور از میان ستاره‌ها و پیوند دادن دورترین نقطه‌های کیهان وجود داشته باشد.' },
  { id: 'gargantua', number: '۰۴', title: 'سیاه‌چاله گارگانتوا', subtitle: 'آنجا که نور تسلیم گرانش می‌شود', copy: 'در مرز یک سیاه‌چاله، گرانش قواعد جهان را بازنویسی می‌کند؛ قرص برافزایشی می‌چرخد و نور در پیچ‌وتاب فضا خم می‌شود.' },
  { id: 'beyond-time', number: '۰۵', title: 'فراتر از زمان', subtitle: 'پایانی در کار نیست', copy: 'جهان مقصد نیست؛ آغازی بی‌پایان است. ماجراجویی درست از جایی شروع می‌شود که خیال، مرزهایش را کنار می‌زند.' },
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

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-reveal', { autoAlpha: 0, y: 34 }, {
        autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.16, ease: 'power3.out', delay: 0.25,
      })
      gsap.utils.toArray<HTMLElement>('.chapter-content').forEach((content) => {
        const parts = content.querySelectorAll('.eyebrow, h2, .chapter-copy, .discover')
        gsap.fromTo(parts, { autoAlpha: 0, y: 42 }, {
          autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: content, start: 'top 78%', end: 'bottom 28%', toggleActions: 'play reverse play reverse' },
        })
      })
      gsap.fromTo('.footer-top, .footer-bottom', { autoAlpha: 0, y: 24 }, {
        autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.15,
        scrollTrigger: { trigger: '.footer', start: 'top 85%', toggleActions: 'play none none reverse' },
      })
    })
    return () => ctx.revert()
  }, [])

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <main dir="rtl">
      <SpaceScene />
      <div className="grain" />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="بازگشت به آغاز"><span className="brand-mark">B</span><span>BEYOND<span className="brand-dot">.</span></span></a>
        <span className="top-note">سفری تعاملی در ژرفای کیهان</span>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="باز و بسته کردن منو">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {chapters.map((chapter) => <button key={chapter.id} onClick={() => goTo(chapter.id)}>{chapter.number} <span>{chapter.title}</span></button>)}
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-kicker hero-reveal"><span className="pulse" /> آخرین مرز ناشناخته‌ها</div>
        <div className="hero-title-wrap">
          <p className="eyebrow hero-reveal">سفری میان ستارگان و زمان</p>
          <h1 className="hero-reveal">BEY<span className="title-o">O</span>ND</h1>
          <p className="hero-subtitle hero-reveal">در جهان بی‌کران، هیچ مرزی وجود ندارد.</p>
        </div>
        <div className="hero-bottom">
          <span>برای کشف، به پایین بروید</span>
          <span className="scroll-line"><i /></span>
          <span className="hero-coords">۱۳٫۸ میلیارد سال<br />فضا / ناشناخته</span>
        </div>
        <div className="hero-side">سفری به ژرفای بی‌نهایت</div>
      </section>

      {chapters.map((chapter, index) => (
        <section className={`chapter chapter-${index + 1}`} id={chapter.id} key={chapter.id}>
          <div className="chapter-index"><span>{chapter.number}</span><i /></div>
          <div className="chapter-content">
            <p className="eyebrow">{chapter.subtitle}</p>
            <h2>{chapter.title}</h2>
            <p className="chapter-copy">{chapter.copy}</p>
            <button className="discover" onClick={() => goTo(chapters[Math.min(index + 1, chapters.length - 1)].id)}>
              {index === chapters.length - 1 ? 'همچنان به آسمان نگاه کن' : 'ادامه سفر'} <ArrowUpLeft size={16} />
            </button>
          </div>
          <div className="chapter-meta"><span>BEYOND / {chapter.number}</span><span>{chapter.number} — ۰۵</span></div>
        </section>
      ))}

      <footer className="footer">
        <div className="footer-top"><span className="footer-brand">BEYOND<span>.</span></span><span>کیهان در انتظار توست.</span></div>
        <div className="footer-bottom"><span>آزمایشی در فضا و زمان</span><span>برای گم‌شدن در زیبایی</span><a href="#home">بازگشت به آغاز ↑</a></div>
      </footer>

      <div className="progress-track"><span style={{ transform: `scaleX(${scroll})` }} /></div>
      <button className="back-top" onClick={() => goTo('home')} aria-label="بازگشت به بالا"><ArrowDown size={15} /></button>
    </main>
  )
}
