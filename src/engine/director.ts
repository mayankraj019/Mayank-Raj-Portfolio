import Lenis from 'lenis'
import gsap from 'gsap'

/**
 * The Director: one rAF loop that owns smooth scrolling and tells every
 * scene (and the video stage) where we are. Components subscribe and mutate
 * the DOM directly — no React re-renders while scrolling = buttery 60/120fps.
 */

export type SceneConf = {
  id: string
  /** first/last video frame played across this scene (to < from = reversed) */
  from: number
  to: number
  /** where the girl stands on screen (0..1 of viewport width) — desktop */
  x: number
  /** size multiplier for the girl */
  k: number
  label: string
}

export const SCENES: SceneConf[] = [
  { id: 'hero', from: 0, to: 59, x: 0.7, k: 1.0, label: 'Hello' },
  { id: 'about', from: 60, to: 118, x: 0.27, k: 1.0, label: 'About' },
  { id: 'work', from: 119, to: 178, x: 0.77, k: 0.86, label: 'Work' },
  { id: 'journey', from: 179, to: 214, x: 0.26, k: 1.0, label: 'Journey' },
  { id: 'skills', from: 214, to: 230, x: 0.5, k: 0.98, label: 'Toolkit' },
  { id: 'awards', from: 230, to: 239, x: 0.75, k: 1.0, label: 'Awards' },
  { id: 'contact', from: 59, to: 0, x: 0.5, k: 1.0, label: 'Contact' },
]

export type SceneState = {
  /** 0 when section top touches viewport bottom → 1 when it reaches the top */
  enter: number
  /** pinned progress 0..1 */
  p: number
  /** 0 → 1 while the section scrolls away */
  exit: number
  /** smooth visibility 0..1 */
  vis: number
}

export type StageState = {
  frameA: number
  frameB: number
  /** wipe progress between A and B, 0 = only A */
  t: number
  xA: number
  xB: number
  kA: number
  kB: number
  scene: number
  progress: number
  y: number
  vw: number
  vh: number
  mobile: boolean
}

type SceneCb = (s: SceneState) => void
type StageCb = (s: StageState) => void

const sceneSubs = new Map<string, Set<SceneCb>>()
const stageSubs = new Set<StageCb>()
const metrics: { top: number; h: number }[] = SCENES.map(() => ({ top: 0, h: 0 }))

export let lenis: Lenis | null = null

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeIO = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2

export function onScene(id: string, cb: SceneCb) {
  if (!sceneSubs.has(id)) sceneSubs.set(id, new Set())
  sceneSubs.get(id)!.add(cb)
  return () => { sceneSubs.get(id)!.delete(cb) }
}
export function onStage(cb: StageCb) {
  stageSubs.add(cb)
  return () => { stageSubs.delete(cb) }
}

function measure() {
  SCENES.forEach((s, i) => {
    const el = document.getElementById(s.id)
    if (!el) return
    metrics[i].top = el.offsetTop
    metrics[i].h = el.offsetHeight
  })
}

export const stage: StageState = {
  frameA: 0, frameB: 0, t: 0, xA: 0.7, xB: 0.7, kA: 1, kB: 1, scene: 0, progress: 0, y: 0,
  vw: 1, vh: 1, mobile: false,
}

function sceneFrame(i: number, p: number) {
  const s = SCENES[i]
  return s.from + (s.to - s.from) * clamp(p)
}

function tick() {
  const vh = window.innerHeight
  const vw = window.innerWidth
  const mobile = vw < 820
  const coarse = matchMedia('(pointer: coarse)').matches
  const rawY = mobile || coarse ? window.scrollY : lenis ? lenis.animatedScroll : window.scrollY
  const y = Math.max(0, rawY)

  // scenes
  SCENES.forEach((s, i) => {
    const subs = sceneSubs.get(s.id)
    if (!subs || !subs.size) return
    const { top, h } = metrics[i]
    const enter = clamp((y - (top - vh)) / vh)
    const p = clamp((y - top) / Math.max(1, h - vh))
    const exit = clamp((y - (top + h - vh)) / vh)
    const vis = clamp(Math.min(enter * 1.6, 1 - exit * 2.2))
    const st = { enter, p, exit, vis }
    subs.forEach((cb) => cb(st))
  })

  // stage (which video frames to draw)
  const lead = 0.78 * vh
  const span = 0.62 * vh
  let idx = 0
  for (let i = 0; i < SCENES.length; i++) if (y >= metrics[i].top - lead) idx = i
  const cur = metrics[idx]
  const pCur = clamp((y - cur.top) / Math.max(1, cur.h - vh))
  let t = 0
  let a = idx
  let b = idx
  if (idx > 0) {
    t = clamp((y - (cur.top - lead)) / span)
    if (t < 1) a = idx - 1
  }
  const pick = (i: number) => (mobile ? 0.5 : SCENES[i].x)
  const kk = (i: number) => SCENES[i].k * (mobile ? 0.82 : 1)
  stage.frameA = a === b ? sceneFrame(b, pCur) : sceneFrame(a, 1)
  stage.frameB = sceneFrame(b, pCur)
  stage.t = a === b ? 0 : easeIO(t)
  stage.xA = pick(a)
  stage.xB = pick(b)
  stage.kA = kk(a)
  stage.kB = kk(b)
  stage.scene = idx
  const max = document.documentElement.scrollHeight - vh
  stage.progress = clamp(y / Math.max(1, max))
  stage.y = y
  stage.vw = vw
  stage.vh = vh
  stage.mobile = mobile
  stageSubs.forEach((cb) => cb(stage))
}

let started = false
const isTouchDevice = () => window.innerWidth < 820 || matchMedia('(pointer: coarse)').matches

export function startDirector() {
  if (started) return
  started = true
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  if (isTouchDevice()) {
    // Use native iOS/Android scrolling directly without Lenis class overrides
    document.documentElement.classList.remove('lenis', 'lenis-stopped')
    gsap.ticker.add(() => tick())
    gsap.ticker.lagSmoothing(0)
  } else {
    lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    lenis.stop()
    gsap.ticker.add((time) => {
      lenis!.raf(time * 1000)
      tick()
    })
    gsap.ticker.lagSmoothing(0)
  }
  measure()
  const ro = new ResizeObserver(() => measure())
  ro.observe(document.body)
  window.addEventListener('resize', measure)
  window.visualViewport?.addEventListener('resize', measure)
  document.fonts?.ready.then(measure)
}

export function scrollToId(id: string) {
  const i = SCENES.findIndex((s) => s.id === id)
  if (i < 0) return
  measure()
  // land a little into the scene so the pose has settled
  const target = metrics[i].top + (id === 'hero' ? 0 : window.innerHeight * 0.05)
  if (window.innerWidth < 820 || matchMedia('(pointer: coarse)').matches) {
    window.scrollTo({ top: target, behavior: 'smooth' })
    return
  }
  if (!lenis) return
  lenis.scrollTo(target, { duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) })
}

export function scrollToY(target: number) {
  if (window.innerWidth < 820 || matchMedia('(pointer: coarse)').matches) {
    window.scrollTo({ top: target, behavior: 'smooth' })
    return
  }
  lenis?.scrollTo(target, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3) })
}

export { clamp, easeIO }
