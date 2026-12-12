import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { profile } from '../data'
import { useScene, range, eOut } from '../engine/hooks'
import { Magnetic, Roll } from '../components/Chrome'
import { scrollToId } from '../engine/director'

/* Giant name that sits BEHIND the girl (depth sandwich). */
export function HeroBack() {
  const root = useRef<HTMLDivElement>(null)
  const letters = useRef<HTMLSpanElement[]>([])
  useEffect(() => {
    gsap.set(letters.current, { yPercent: 115, rotateX: -80 })
    const go = () =>
      gsap.to(letters.current, {
        yPercent: 0, rotateX: 0, duration: 1.6, ease: 'expo.out', stagger: 0.07,
      })
    window.addEventListener('intro', go, { once: true })
    return () => window.removeEventListener('intro', go)
  }, [])
  useScene('hero', ({ p, exit }) => {
    const el = root.current!
    el.style.opacity = String(1 - range(exit, 0.1, 0.7))
    letters.current.forEach((l, i) => {
      const dir = i % 2 ? 1 : -1
      l.style.translate = `0 ${(p * 1.6 + exit * 14) * dir * (0.6 + i * 0.1)}vh`
    })
    el.style.visibility = exit >= 1 ? 'hidden' : 'visible'
  })
  return (
    <div className="hero-back" ref={root}>
      <div className="giant" aria-hidden>
        {profile.first.split('').map((c, i) => (
          <span key={i} className="g-wrap">
            <span ref={(e) => { if (e) letters.current[i] = e }}>{c}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Hero() {
  const copy = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const c = copy.current!
    const items = c.querySelectorAll('.rv')
    gsap.set(items, { yPercent: 110 })
    gsap.set(c.querySelectorAll('.fade'), { opacity: 0, y: 24 })
    const go = () => {
      gsap.to(items, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, delay: 0.25 })
      gsap.to(c.querySelectorAll('.fade'), { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.6 })
    }
    window.addEventListener('intro', go, { once: true })
    return () => window.removeEventListener('intro', go)
  }, [])

  useScene('hero', ({ p, exit }) => {
    const c = copy.current!
    c.style.transform = `translate3d(0,${-exit * 28}vh,0)`
    c.style.opacity = String(1 - range(exit, 0.05, 0.55))
    // she turns to read — a soft red sweep runs under the description as she looks
    const g = eOut(range(p, 0.15, 0.85))
    c.style.setProperty('--look', String(g))
  })

  return (
    <section id="hero" className="scene" style={{ height: '230vh' }}>
      <div className="sticky">
        <div className="hero-copy" ref={copy}>
          <p className="hero-hi">
            <span className="mask"><span className="rv">Hi, I’m <b>{profile.full}</b> —</span></span>
          </p>
          <h1 className="hero-title">
            <span className="mask"><span className="rv">Full-Stack</span></span>
            <span className="mask"><span className="rv red">Developer.</span></span>
          </h1>
          <p className="hero-desc fade">
            <span className="hl">{profile.tagline}</span>
          </p>
          <div className="hero-cta fade">
            <Magnetic>
              <button className="btn btn-red" data-cursor="Go" onClick={() => scrollToId('work')}>
                <span className="btn-fill" />
                <Roll>See my work</Roll>
                <span className="btn-arrow">↘</span>
              </button>
            </Magnetic>
            <Magnetic>
              <a className="btn btn-line" href={profile.resume} target="_blank" rel="noreferrer" data-cursor="PDF">
                <span className="btn-fill" />
                <Roll>Download résumé</Roll>
              </a>
            </Magnetic>
          </div>
        </div>

      </div>
    </section>
  )
}
