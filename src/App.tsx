import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpLeft, Menu, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SpaceScene from './SpaceScene'

gsap.registerPlugin(ScrollTrigger)

const chapters = [
  { id: 'universe', number: '۰۱', title: 'جهان خاموش', subtitle: 'همه‌چیز از یک سکوت شروع شد', copy: 'ستاره‌ها هنوز می‌درخشند؛ اما انگار چیزی پشت نورشان پنهان شده. به آسمان نگاه کن... بعضی از آن‌ها دیگر چشمک نمی‌زنند.' },
  { id: 'deep-space', number: '۰۲', title: 'اعماق تاریکی', subtitle: 'اینجا سکوت، صدایت را می‌بلعد', copy: 'نور کم‌کم ناپدید می‌شود. سیگنال‌ها قطع شده‌اند و چیزی در مه حرکت می‌کند؛ هر بار که برمی‌گردی، نزدیک‌تر است.' },
  { id: 'wormhole', number: '۰۳', title: 'شکاف', subtitle: 'چیزی از آن‌طرف به ما نگاه می‌کند', copy: 'این مسیر در هیچ نقشه‌ای ثبت نشده. هندسه فضا در هم می‌شکند و زمزمه‌ای تکرار می‌کند: برنگرد... هنوز تو را ندیده است.' },
  { id: 'gargantua', number: '۰۴', title: 'دهانِ بی‌انتها', subtitle: 'جایی که نور هم جرئت ورود ندارد', copy: 'آن لکه سیاه یک سیاه‌چاله نیست؛ انگار چیزی از پشت آن به بیرون فشار می‌آورد. ضربانش را حس می‌کنی؟ این صدا از فضا نمی‌آید.' },
  { id: 'beyond-time', number: '۰۵', title: 'دیگر تنها نیستی', subtitle: 'آخرین پیام ثبت‌شده: چراغ‌ها را خاموش نکن', copy: 'حالا می‌دانی چرا هیچ‌کس از این نقطه بازنگشته. پشت سرت چیزی ایستاده؛ اما در این تاریکی، دیدنش بدترین اتفاق ممکن است.' },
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
    <main dir="rtl" className={scroll > .78 ? 'fear-max' : scroll > .52 ? 'fear-high' : scroll > .25 ? 'fear-mid' : ''}>
      <SpaceScene />
      <div className="grain" />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="بازگشت به آغاز"><span className="brand-mark">B</span><span>BEYOND<span className="brand-dot">.</span></span></a>
        <span className="top-note">ورود به محدوده ممنوعه</span>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="باز و بسته کردن منو">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {chapters.map((chapter) => <button key={chapter.id} onClick={() => goTo(chapter.id)}>{chapter.number} <span>{chapter.title}</span></button>)}
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-kicker hero-reveal"><span className="pulse" /> هشدار: سیگنال ناشناس دریافت شد</div>
        <div className="hero-title-wrap">
          <p className="eyebrow hero-reveal">اگر صدایی شنیدی، پاسخ نده</p>
          <h1 className="hero-reveal">BEY<span className="title-o">O</span>ND</h1>
          <p className="hero-subtitle hero-reveal">هرچه پایین‌تر بروی، کمتر شبیه جهان ماست.</p>
        </div>
        <div className="hero-bottom">
          <span>برای ورود، به پایین بروید</span>
          <span className="scroll-line"><i /></span>
          <span className="hero-coords">۱۳٫۸ میلیارد سال<br />فضا / ناشناخته</span>
        </div>
        <div className="hero-side">بازگشت تضمین نمی‌شود</div>
      </section>

      {chapters.map((chapter, index) => (
        <section className={`chapter chapter-${index + 1}`} id={chapter.id} key={chapter.id}>
          <div className="chapter-index"><span>{chapter.number}</span><i /></div>
          <div className="chapter-content">
            <p className="eyebrow">{chapter.subtitle}</p>
            <h2>{chapter.title}</h2>
            <p className="chapter-copy">{chapter.copy}</p>
            <button className="discover" onClick={() => goTo(chapters[Math.min(index + 1, chapters.length - 1)].id)}>
              {index === chapters.length - 1 ? 'پشت سرت را نگاه نکن' : 'ادامه سفر'} <ArrowUpLeft size={16} />
            </button>
          </div>
          <div className="chapter-meta"><span>BEYOND / {chapter.number}</span><span>{chapter.number} — ۰۵</span></div>
        </section>
      ))}

      <footer className="footer">
        <div className="footer-top"><span className="footer-brand">BEYOND<span>.</span></span><span>او از حضورت باخبر شده است.</span></div>
        <div className="footer-bottom"><span>آخرین موقعیت شناخته‌شده: نامعلوم</span><span>اگر این پیام را می‌خوانی، دیر شده</span><a href="#home">بازگشت به آغاز ↑</a></div>
      </footer>

      <div className="progress-track"><span style={{ transform: `scaleX(${scroll})` }} /></div>
      <button className="back-top" onClick={() => goTo('home')} aria-label="بازگشت به بالا"><ArrowDown size={15} /></button>
    </main>
  )
}
