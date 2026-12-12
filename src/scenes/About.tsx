import { useRef } from 'react'
import { about } from '../data'
import { useScene, range, eOut, words } from '../engine/hooks'
import Odometer, { type OdoHandle } from '../components/Odometer'
import TiltCard from '../components/TiltCard'

const RED_WORDS = new Set(['shipping.', 'full-stack', 'AI', 'RAG'])

/* A soft red shade washes in behind her as she sits. */
export function AboutBack() {
  const root = useRef<HTMLDivElement>(null)
  const disc = useRef<HTMLDivElement>(null)
  useScene('about', ({ enter, exit, vis }) => {
    root.current!.style.opacity = String(vis)
    root.current!.style.visibility = vis <= 0 ? 'hidden' : 'visible'
    const s = eOut(range(enter, 0.3, 1))
    disc.current!.style.opacity = String(s * (1 - exit))
    disc.current!.style.transform = `translate3d(${(1 - s) * -12}vw,0,0)`
  })
  return (
    <div className="about-back" ref={root}>
      <div className="shade" ref={disc} />
    </div>
  )
}

export default function About() {
  const wordsRef = useRef<HTMLSpanElement[]>([])
  const head = useRef<HTMLDivElement>(null)
  const stats = useRef<HTMLDivElement>(null)
  const odos = useRef<(OdoHandle | null)[]>([])
  const list = words(about.manifesto)

  useScene('about', ({ enter, p, exit }) => {
    const n = list.length
    const prog = range(p, 0.02, 0.55) * (n + 4)
    wordsRef.current.forEach((w, i) => {
      const t = Math.min(1, Math.max(0, prog - i))
      w.style.opacity = String(0.1 + t * 0.9)
      w.style.transform = `translate3d(0,${(1 - t) * 0.25}em,0)`
      w.style.filter = t < 1 ? `blur(${(1 - t) * 4}px)` : ''
    })
    head.current!.style.transform = `translate3d(0,${(1 - eOut(enter)) * 20 - exit * 20}vh,0)`
    head.current!.style.opacity = String(Math.min(enter * 2, 1 - exit * 2.4))
    const sp = range(p, 0.5, 0.88)
    stats.current!.style.opacity = String(range(p, 0.42, 0.55) * Math.max(0, 1 - exit * 2.4))
    stats.current!.style.transform = `translate3d(0,${(1 - eOut(range(p, 0.42, 0.62))) * 10 - exit * 15}vh,0)`
    about.stats.forEach((s, i) => {
      const local = eOut(range(sp, i * 0.12, 0.6 + i * 0.12))
      odos.current[i]?.set(s.value * local)
    })
  })

  return (
    <section id="about" className="scene" style={{ height: '280vh' }}>
      <div className="sticky">
        <div className="about-col">
          <div ref={head}>
            <div className="label mono"><span className="red">(01)</span> — About me</div>
            <p className="manifesto">
              {list.map((w, i) => (
                <span
                  key={i}
                  className={'mw' + (RED_WORDS.has(w) ? ' red' : '')}
                  ref={(e) => { if (e) wordsRef.current[i] = e }}
                >
                  {w}
                </span>
              ))}
            </p>
          </div>
          <div className="stats" ref={stats}>
            {about.stats.map((s, i) => (
              <TiltCard key={i} className="stat">
                <div className="stat-num">
                  {s.prefix && <span className="red">{s.prefix}</span>}
                  <Odometer
                    ref={(h) => { odos.current[i] = h }}
                    digits={String(Math.floor(s.value)).length}
                    decimals={s.decimals}
                  />
                  {s.suffix && <span className="red">{s.suffix}</span>}
                </div>
                <div className="stat-label mono">{s.label}</div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
