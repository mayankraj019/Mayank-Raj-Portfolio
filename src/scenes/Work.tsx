import { useMemo, useRef } from 'react'
import { projects } from '../data'
import { useScene, range, eInOut, eOut } from '../engine/hooks'
import { Roll } from '../components/Chrome'
import { scrollToY } from '../engine/director'

/* A red perspective floor that rushes forward while she types. */
export function WorkBack() {
  const root = useRef<HTMLDivElement>(null)
  const floor = useRef<HTMLDivElement>(null)
  useScene('work', ({ p, vis }) => {
    root.current!.style.opacity = String(vis)
    root.current!.style.visibility = vis <= 0 ? 'hidden' : 'visible'
    floor.current!.style.backgroundPosition = `0 ${p * 2400}px, 0 0`
  })
  return (
    <div className="work-back" ref={root}>
      <div className="floor-wrap"><div className="floor" ref={floor} /></div>
    </div>
  )
}

function Visual({ kind }: { kind: 'gauge' | 'heatmap' | 'outfit' }) {
  const cells = useMemo(() => Array.from({ length: 84 }, () => Math.random()), [])
  if (kind === 'gauge')
    return (
      <div className="vis vis-gauge">
        <svg viewBox="0 0 200 120">
          <path d="M20,110 A80,80 0 0,1 180,110" className="g-bg" />
          <path d="M20,110 A80,80 0 0,1 180,110" className="g-fg" />
        </svg>
        <div className="g-score"><b>100</b><span className="mono">READINESS SCORE</span></div>
        <div className="g-rows">
          {['Full-Stack Engineering', 'AI / RAG Systems', 'System Design', 'DSA & Problem Solving'].map((r, i) => (
            <div key={r} className={'g-row' + (i % 2 === 0 ? ' hot' : '')}>
              <span className="dot" />{r}<span className="mono">100%</span>
            </div>
          ))}
        </div>
      </div>
    )
  if (kind === 'heatmap')
    return (
      <div className="vis vis-heat">
        <div className="heat-grid">
          {cells.map((v, i) => (
            <span key={i} style={{ ['--v' as any]: v, animationDelay: `${(i % 12) * 0.12 + Math.floor(i / 12) * 0.05}s` }} />
          ))}
        </div>
        <div className="heat-legend mono"><span>LOW</span><i /><span>CRITICAL</span></div>
      </div>
    )
  return (
    <div className="vis vis-outfit">
      <div className="chat mono">“5-day Goa trip, ₹15k budget, coastal cafés.”</div>
      <div className="look">
        <span className="pc top" />
        <span className="pc bottom" />
        <span className="pc shoe" />
        <span className="pc bag" />
      </div>
      <div className="chat chat-ai mono">✦ 10,000+ itineraries · MapTiler routes synced</div>
    </div>
  )
}

export default function Work() {
  const cards = useRef<HTMLDivElement[]>([])
  const head = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const curIdx = useRef(0)
  const N = projects.length

  const stepCard = (delta: number) => {
    const sec = document.getElementById('work')
    if (!sec) return
    const next = Math.max(0, Math.min(N - 1, curIdx.current + delta))
    const p = 0.06 + (next / Math.max(1, N - 1)) * 0.88
    scrollToY(sec.offsetTop + p * Math.max(1, sec.offsetHeight - window.innerHeight))
  }

  useScene('work', ({ enter, p, exit }) => {
    // deck with a little dwell on each card
    const raw = range(p, 0.06, 0.94) * (N - 1)
    const base = Math.floor(raw)
    const q = Math.min(N - 1, base + eInOut(raw - base))
    cards.current.forEach((c, i) => {
      const d = q - i
      let z, y, rx, op, sc
      if (d <= 0) {
        z = d * 300
        y = d * 3.2
        rx = d * -4
        sc = 1
        op = Math.max(0, 1 + d * 0.38)
      } else {
        z = d * 900
        y = -d * 12
        rx = d * 28
        sc = 1
        op = Math.max(0, 1 - d * 1.8)
      }
      const intro = eOut(range(enter, 0.4, 1))
      const ex = exit
      const mob = window.innerWidth < 820
      const active = op > 0.01 && intro > 0.01 && Math.abs(d) <= 2.6
      c.style.display = active ? '' : 'none'
      if (!active) {
        c.style.pointerEvents = 'none'
        return
      }
      if (mob) {
        const slideX = d > 0 ? -d * 115 : 0
        const mobSc = d < 0 ? Math.max(0.9, 1 + d * 0.04) : 1
        c.style.transform = `translate3d(${slideX - ex * 40}vw,${(d < 0 ? -d * 1.8 : 0) + (1 - intro) * 30}vh,0) scale(${mobSc})`
        c.style.opacity = String(d > 0.85 ? Math.max(0, 1 - (d - 0.85) * 6) : Math.min(1, intro * 1.4))
      } else {
        c.style.transform = `translate3d(${-ex * 40}vw,${y + (1 - intro) * 60}vh,${z}px) rotateX(${rx}deg) rotateY(${(1 - intro) * -25 + ex * -20}deg) scale(${sc})`
        c.style.opacity = String(op * Math.min(1, intro * 1.4))
      }
      c.style.visibility = 'visible'
      c.style.zIndex = String(100 - Math.round(Math.abs(d) * 10) + (d > 0 ? (mob ? 50 : -50) : 0))
      c.style.pointerEvents = Math.abs(d) <= 0.52 ? 'auto' : 'none'
    })
    const idx = Math.round(q)
    curIdx.current = idx
    count.current!.textContent = String(idx + 1).padStart(2, '0')
    bar.current!.style.transform = `scaleX(${q / (N - 1)})`
    head.current!.style.opacity = String(Math.min(1, enter * 1.6) * Math.max(0, 1 - exit * 2.4))
  })

  return (
    <section id="work" className="scene" style={{ height: `${Math.max(460, N * 65)}vh` }}>
      <div className="sticky">
        <div className="work-head" ref={head}>
          <div className="label mono"><span className="red">(02)</span> — Selected work</div>
          <div className="work-count">
            <span ref={count}>01</span><span className="of">/ {String(N).padStart(2, '0')}</span>
          </div>
          <div className="work-bar"><div ref={bar} /></div>
          <div className="work-step">
            <button type="button" aria-label="Previous project" onClick={() => stepCard(-1)}>‹</button>
            <button type="button" aria-label="Next project" onClick={() => stepCard(1)}>›</button>
          </div>
        </div>

        <div className="deck">
          {projects.map((pr, i) => (
            <div className="card" key={pr.no} ref={(e) => { if (e) cards.current[i] = e }}>
              <div className="card-info">
                <div className="card-top mono">
                  <span className="red">{pr.no}</span>
                  <span>{pr.kind}</span>
                </div>
                <h3>
                  {'live' in pr && pr.live ? (
                    <a href={pr.live} target="_blank" rel="noreferrer">{pr.name}</a>
                  ) : 'link' in pr && pr.link ? (
                    <a href={pr.link} target="_blank" rel="noreferrer">{pr.name}</a>
                  ) : (
                    pr.name
                  )}
                </h3>
                <p>{pr.desc}</p>
                <div className="chips">
                  {pr.tech.map((t) => <span key={t}>{t}</span>)}
                </div>
                <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
                  {'link' in pr && pr.link && (
                    <a className="card-link" href={pr.link} target="_blank" rel="noreferrer" data-cursor="Code">
                      <Roll>View on GitHub</Roll> <span>↗</span>
                    </a>
                  )}
                  {'live' in pr && pr.live && (
                    <a className="card-link" href={pr.live} target="_blank" rel="noreferrer" data-cursor="Open">
                      <Roll>Live Demo</Roll> <span>↗</span>
                    </a>
                  )}
                </div>
              </div>
              {'image' in pr && pr.image ? (
                'live' in pr && pr.live ? (
                  <a
                    className="vis vis-img"
                    href={pr.live}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: 'imageBg' in pr && pr.imageBg ? pr.imageBg : undefined }}
                  >
                    <img src={pr.image} alt={`${pr.name} logo`} />
                  </a>
                ) : 'link' in pr && pr.link ? (
                  <a
                    className="vis vis-img"
                    href={pr.link}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: 'imageBg' in pr && pr.imageBg ? pr.imageBg : undefined }}
                  >
                    <img src={pr.image} alt={`${pr.name} logo`} />
                  </a>
                ) : (
                  <div
                    className="vis vis-img"
                    style={{ background: 'imageBg' in pr && pr.imageBg ? pr.imageBg : undefined }}
                  >
                    <img src={pr.image} alt={`${pr.name} logo`} />
                  </div>
                )
              ) : (
                <Visual kind={pr.visual} />
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
