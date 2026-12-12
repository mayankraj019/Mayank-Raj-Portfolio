import { useMemo, useRef } from 'react'
import { projects } from '../data'
import { useScene, range, eInOut, eOut } from '../engine/hooks'
import { Roll } from '../components/Chrome'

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

type ProjectItem = (typeof projects)[number]

const STACK_META: Record<string, { score: string; scoreLabel: string; rows: [string, string][]; legend?: [string, string]; chat?: [string, string] }> = {
  OpenKB: { score: '768', scoreLabel: 'PINECONE DIMS', rows: [], legend: ['CHUNK', 'VECTOR MATCH'] },
  BookVault: {
    score: 'AI',
    scoreLabel: 'STUDY ENGINE',
    rows: [
      ['Next.js 16 · App Router', 'SSR'],
      ['Express · REST API', 'CORE'],
      ['PostgreSQL · Prisma', 'DB'],
      ['Gemini AI · Flashcards', 'LLM'],
    ],
  },
  'Real-Time Stock Screener': { score: 'WS', scoreLabel: 'KAFKA STREAM', rows: [], legend: ['OVERSOLD', 'BREAKOUT'] },
  'Realtime Order Updates': { score: 'IO', scoreLabel: 'PG LISTEN/NOTIFY', rows: [], legend: ['QUEUED', 'PUSHED'] },
  'Production Control Dashboard': {
    score: 'TS',
    scoreLabel: 'CONTROL SUITE',
    rows: [
      ['TypeScript · Strict', '100%'],
      ['React · Live Telemetry', 'UI'],
      ['Tailwind CSS · Layout', 'GRID'],
      ['Vite · Production Build', 'FAST'],
    ],
  },
  'Ink-Thought': {
    score: 'SPA',
    scoreLabel: 'INDEXEDDB',
    rows: [],
    chat: ['“Drafting a distraction-free essay offline.”', '✦ Saved locally · IndexedDB synced'],
  },
  ConnectFlow: {
    score: '03',
    scoreLabel: 'INQUIRY STEPS',
    rows: [
      ['React · Multi-Step Form', 'FLOW'],
      ['Vite · Instant HMR', 'BUILD'],
      ['Tailwind CSS · Dark Mode', 'UI'],
      ['Framer Motion · Transitions', 'ANIM'],
    ],
  },
  NavX: {
    score: 'UI',
    scoreLabel: 'MOTION STACK',
    rows: [],
    chat: ['“Interactive timeline + dark mode portfolio.”', '✦ Framer Motion · Web3Forms ready'],
  },
  'NextGen Store': {
    score: 'JS',
    scoreLabel: 'STOREFRONT',
    rows: [],
    chat: ['“Filter catalog, add to cart, checkout.”', '✦ REST APIs · Live cart state'],
  },
  'Faculty Dashboard': { score: 'DB', scoreLabel: 'FACULTY SUITE', rows: [], legend: ['COURSE', 'ACTIVE'] },
  Handverse: { score: 'UI', scoreLabel: 'VERCEL EDGE', rows: [], legend: ['IDLE', 'ACTIVE'] },
  TaskManager: {
    score: 'PY',
    scoreLabel: 'TASK QUEUE',
    rows: [
      ['Python · Core Engine', 'PY'],
      ['CLI · Task Runner', 'CMD'],
      ['OOP · Clean Modules', 'ARCH'],
      ['Automation · Workflows', 'AUTO'],
    ],
  },
}

function Visual({ project }: { project: ProjectItem }) {
  const cells = useMemo(() => Array.from({ length: 84 }, () => Math.random()), [])
  const meta = STACK_META[project.name]
  if (project.visual === 'gauge') {
    const rows: [string, string][] =
      meta?.rows.length
        ? meta.rows
        : project.tech.map((t, i) => [t, i % 2 === 0 ? 'CORE' : 'STACK'])
    return (
      <div className="vis vis-gauge">
        <svg viewBox="0 0 200 120">
          <path d="M20,110 A80,80 0 0,1 180,110" className="g-bg" />
          <path d="M20,110 A80,80 0 0,1 180,110" className="g-fg" />
        </svg>
        <div className="g-score"><b>{meta?.score ?? project.no}</b><span className="mono">{meta?.scoreLabel ?? project.kind}</span></div>
        <div className="g-rows">
          {rows.map(([label, tag], i) => (
            <div key={label} className={'g-row' + (i % 2 === 0 ? ' hot' : '')}>
              <span className="dot" />{label}<span className="mono">{tag}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (project.visual === 'heatmap') {
    const [lo, hi] = meta?.legend ?? ['LOW', 'HIGH']
    return (
      <div className="vis vis-heat">
        <div className="heat-grid">
          {cells.map((v, i) => (
            <span key={i} style={{ ['--v' as any]: v, animationDelay: `${(i % 12) * 0.12 + Math.floor(i / 12) * 0.05}s` }} />
          ))}
        </div>
        <div className="heat-legend mono"><span>{lo}</span><i /><span>{hi}</span></div>
      </div>
    )
  }
  const [c1, c2] = meta?.chat ?? [
    `“${project.name} — ${project.kind}”`,
    `✦ ${project.tech.join(' · ')}`,
  ]
  return (
    <div className="vis vis-outfit">
      <div className="chat mono">{c1}</div>
      <div className="look">
        <span className="pc top" />
        <span className="pc bottom" />
        <span className="pc shoe" />
        <span className="pc bag" />
      </div>
      <div className="chat chat-ai mono">{c2}</div>
    </div>
  )
}

export default function Work() {
  const cards = useRef<HTMLDivElement[]>([])
  const head = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const N = projects.length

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
      c.style.transform = `translate3d(${-ex * 40}vw,${y + (1 - intro) * 60}vh,${z}px) rotateX(${rx}deg) rotateY(${(1 - intro) * -25 + ex * -20}deg) scale(${sc})`
      c.style.opacity = String(op * Math.min(1, intro * 1.4))
      c.style.visibility = op <= 0.01 || intro <= 0.01 ? 'hidden' : 'visible'
      c.style.zIndex = String(100 - Math.round(Math.abs(d) * 10) + (d > 0 ? -50 : 0))
      c.style.pointerEvents = Math.abs(d) <= 0.52 ? 'auto' : 'none'
    })
    const idx = Math.round(q)
    count.current!.textContent = String(idx + 1).padStart(2, '0')
    bar.current!.style.transform = `scaleX(${q / (N - 1)})`
    head.current!.style.opacity = String(Math.min(1, enter * 1.6) * Math.max(0, 1 - exit * 2.4))
  })

  return (
    <section id="work" className="scene" style={{ height: `${Math.max(460, N * 95)}vh` }}>
      <div className="sticky">
        <div className="work-head" ref={head}>
          <div className="label mono"><span className="red">(02)</span> — Selected work</div>
          <div className="work-count">
            <span ref={count}>01</span><span className="of">/ {String(N).padStart(2, '0')}</span>
          </div>
          <div className="work-bar"><div ref={bar} /></div>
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
                  <a href={'live' in pr && pr.live ? pr.live : pr.link} target="_blank" rel="noreferrer">
                    {pr.name}
                  </a>
                </h3>
                <p>{pr.desc}</p>
                <div className="chips">
                  {pr.tech.map((t) => <span key={t}>{t}</span>)}
                </div>
                <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
                  <a className="card-link" href={pr.link} target="_blank" rel="noreferrer" data-cursor="Code">
                    <Roll>View on GitHub</Roll> <span>↗</span>
                  </a>
                  {'live' in pr && pr.live && (
                    <a className="card-link" href={pr.live} target="_blank" rel="noreferrer" data-cursor="Open">
                      <Roll>Live Demo</Roll> <span>↗</span>
                    </a>
                  )}
                </div>
              </div>
              {'image' in pr && pr.image ? (
                <a
                  className="vis vis-img"
                  href={pr.live || pr.link}
                  target="_blank"
                  rel="noreferrer"
                  style={{ background: 'imageBg' in pr && pr.imageBg ? pr.imageBg : undefined }}
                >
                  <img src={pr.image} alt={`${pr.name} logo`} />
                </a>
              ) : (
                <Visual project={pr} />
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
