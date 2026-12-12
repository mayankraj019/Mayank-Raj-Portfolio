import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { skills } from '../data'
import { useScene, range, eOut } from '../engine/hooks'
import { onScene } from '../engine/director'

/**
 * A 3D orbit of skills around her body. Tags behind her render in the back
 * layer, tags in front render above the video — true depth.
 */
const orbit = { p: 0, vis: 0, mx: 0, my: 0, sx: 0, sy: 0, spin: 0 }
let orbitStarted = false
function startOrbit() {
  if (orbitStarted) return
  orbitStarted = true
  window.addEventListener('pointermove', (e) => {
    orbit.mx = e.clientX / innerWidth - 0.5
    orbit.my = e.clientY / innerHeight - 0.5
  })
  onScene('skills', (s) => { orbit.p = s.p; orbit.vis = s.vis })
}

const pts = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = Math.PI * (3 - Math.sqrt(5)) * i
    return [Math.cos(th) * r, y * 0.78, Math.sin(th) * r]
  })

function Orbit({ layer }: { layer: 'front' | 'back' }) {
  const els = useRef<HTMLSpanElement[]>([])
  const root = useRef<HTMLDivElement>(null)
  const P = useMemo(() => pts(skills.length), [])

  useEffect(() => {
    startOrbit()
    const tick = (_t: number, dt: number) => {
      if (layer === 'front') {
        orbit.spin += dt * 0.00018
        orbit.sx += (orbit.mx - orbit.sx) * 0.05
        orbit.sy += (orbit.my - orbit.sy) * 0.05
      }
      if (orbit.vis <= 0) { root.current!.style.visibility = 'hidden'; return }
      root.current!.style.visibility = 'visible'
      root.current!.style.opacity = String(orbit.vis)
      const mobile = innerWidth < 820
      const R = mobile ? innerWidth * 0.46 : Math.min(innerWidth * 0.27, innerHeight * 0.46)
      const a = orbit.spin + orbit.p * 5 + orbit.sx * 1.2
      const tilt = -0.28 + orbit.sy * 0.5
      const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt)
      const grow = eOut(range(orbit.vis, 0, 1))
      P.forEach(([x, y, z], i) => {
        // rotate Y then X
        const x1 = x * ca - z * sa
        const z1 = x * sa + z * ca
        const y2 = y * ct - z1 * st
        const z2 = y * st + z1 * ct
        const el = els.current[i]
        const front = z2 > 0
        if ((layer === 'front') !== front) { el.style.opacity = '0'; return }
        const persp = 1 / (1.9 - z2 * 0.55)
        const sc = persp * 1.6 * (0.6 + grow * 0.4)
        el.style.opacity = String(layer === 'front' ? 0.55 + z2 * 0.45 : 0.25 + (1 + z2) * 0.5)
        el.style.transform = `translate3d(${x1 * R * grow}px,${y2 * R * grow}px,0) translate(-50%,-50%) scale(${sc})`
      })
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [layer, P])

  return (
    <div className={'orbit orbit-' + layer} ref={root}>
      {skills.map((s, i) => (
        <span key={s} className="o-tag" ref={(e) => { if (e) els.current[i] = e }}>{s}</span>
      ))}
    </div>
  )
}

export function SkillsFront() {
  return <Orbit layer="front" />
}

export function SkillsBack() {
  return <Orbit layer="back" />
}

export default function Skills() {
  const head = useRef<HTMLDivElement>(null)
  const tapes = useRef<HTMLDivElement>(null)
  const t1 = useRef<HTMLDivElement>(null)
  useScene('skills', ({ enter, p, exit }) => {
    head.current!.style.opacity = String(Math.min(1, enter * 1.6) * Math.max(0, 1 - exit * 2.4))
    head.current!.style.transform = `translate3d(0,${(1 - eOut(enter)) * 15}vh,0)`
    tapes.current!.style.opacity = String(Math.min(1, enter * 1.5) * Math.max(0, 1 - exit * 2.4))
    t1.current!.style.transform = `translate3d(${-20 - p * 30}%,0,0)`
  })
  const tape = (skills.join('  ✦  ') + '  ✦  ').repeat(3)
  return (
    <section id="skills" className="scene" style={{ height: '280vh' }}>
      <div className="sticky">
        <div className="skills-head" ref={head}>
          <div className="label mono"><span className="red">(04)</span> — Toolkit</div>
          <h2 className="sec-title">Everything<br />in <span className="red">orbit.</span></h2>
        </div>
        <div className="tapes" ref={tapes}>
          <div className="tape tape-red"><div ref={t1}>{tape}</div></div>
        </div>
      </div>
    </section>
  )
}
