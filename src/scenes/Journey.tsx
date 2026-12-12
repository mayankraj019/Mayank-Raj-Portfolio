import { useRef } from 'react'
import { journey } from '../data'
import { useScene, range, eOut } from '../engine/hooks'
import Odometer, { type OdoHandle } from '../components/Odometer'

/* A colossal outlined year rolls 2021 → 2027 behind her. */
export function JourneyBack() {
  const root = useRef<HTMLDivElement>(null)
  const odo = useRef<OdoHandle>(null)
  useScene('journey', ({ p, vis, enter, exit }) => {
    root.current!.style.opacity = String(vis)
    root.current!.style.visibility = vis <= 0 ? 'hidden' : 'visible'
    root.current!.style.transform = `translate3d(0,${(1 - eOut(enter)) * 20 - exit * 20}vh,0)`
    odo.current?.set(2023 + range(p, 0.05, 0.9) * 4)
  })
  return (
    <div className="journey-back" ref={root}>
      <Odometer ref={odo} digits={4} pad className="year-odo" />
    </div>
  )
}

export default function Journey() {
  const items = useRef<HTMLDivElement[]>([])
  const line = useRef<SVGPathElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const N = journey.length

  useScene('journey', ({ enter, p, exit }) => {
    const lp = range(p, 0.0, 0.85)
    line.current!.style.strokeDashoffset = String(1 - lp)
    head.current!.style.opacity = String(Math.min(1, enter * 1.6) * Math.max(0, 1 - exit * 2.4))
    head.current!.style.transform = `translate3d(0,${(1 - eOut(enter)) * 12}vh,0)`
    items.current.forEach((el, i) => {
      // reversed: oldest first as you scroll (bottom → top of the list reads newest first)
      const k = N - 1 - i
      const t = eOut(range(lp, k / N - 0.05, k / N + 0.18))
      el.style.opacity = String((0.08 + t * 0.92) * Math.max(0, 1 - exit * 2.4))
      el.style.transform = `perspective(900px) translate3d(${(1 - t) * 6}vw,0,0) rotateY(${(1 - t) * -55}deg)`
      el.classList.toggle('on', t > 0.95 && (k === Math.min(N - 1, Math.floor(lp * N))))
    })
  })

  return (
    <section id="journey" className="scene" style={{ height: '240vh' }}>
      <div className="sticky">
        <div className="journey-col">
          <div ref={head}>
            <div className="label mono"><span className="red">(03)</span> — The journey so far</div>
            <h2 className="sec-title">Learning<br /><span className="red">out loud.</span></h2>
          </div>
          <div className="timeline">
            <svg className="tl-line" viewBox="0 0 10 100" preserveAspectRatio="none">
              <path d="M5,100 L5,0" pathLength={1} ref={line} />
            </svg>
            {journey.map((j, i) => (
              <div className="tl-item" key={j.title} ref={(e) => { if (e) items.current[i] = e }}>
                <span className="tl-node" />
                <div className="tl-year mono">{j.year}</div>
                <h4>{j.title}</h4>
                <div className="tl-org">{j.org}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
