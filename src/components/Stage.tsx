import { useEffect, useRef } from 'react'
import { onStage, SCENES, type StageState } from '../engine/director'
import { getFrame, manifest, shotOf, loadedCount } from '../engine/frames'

/** Fixed full-screen canvas that paints the scroll-scrubbed girl. */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let last = ''
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(window.innerWidth * dpr)
      cv.height = Math.round(window.innerHeight * dpr)
      last = ''
    }
    resize()
    window.addEventListener('resize', resize)
    const mm = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5
      mouse.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', mm)

    const scaleFor = (s: StageState, k: number, i: number) => {
      if (!s.mobile) return (s.vh * k * 1.0) / 900
      const sh = shotOf(i)
      const pw = sh.from === 119 ? 900 : sh.box[2]
      return Math.min((s.vh * 0.74) / 900, (s.vw * 1.05) / pw) * (k / 0.82)
    }

    // draws a fractional frame: blends the two nearest frames for silky motion
    const draw = (fi: number, xFrac: number, k: number, s: StageState, dx = 0) => {
      const i0 = Math.floor(fi + 1e-4)
      const f = fi - i0
      drawOne(i0, xFrac, k, s, dx)
      const sh0 = manifest ? shotOf(i0) : null
      if (f > 0.03 && sh0 && i0 + 1 <= sh0.to) {
        const a = ctx.globalAlpha
        ctx.globalAlpha = a * f
        drawOne(i0 + 1, xFrac, k, s, dx)
        ctx.globalAlpha = a
      }
    }
    const drawOne = (i: number, xFrac: number, k: number, s: StageState, dx = 0) => {
      const img = getFrame(i)
      if (!img || !manifest) return
      const sh = shotOf(i)
      const sc = scaleFor(s, k, i)
      const offX = xFrac * s.vw - sh.cx * 1600 * sc + dx + mouse.sx * 14
      const offY = s.vh - 900 * sc + mouse.sy * 6 + (s.mobile ? 0 : 0)
      const [bx, by, bw, bh] = sh.box
      ctx.drawImage(img, (offX + bx * sc) * dpr, (offY + by * sc) * dpr, bw * sc * dpr, bh * sc * dpr)
    }

    const render = (s: StageState) => {
      mouse.sx += (mouse.x - mouse.sx) * 0.06
      mouse.sy += (mouse.y - mouse.sy) * 0.06
      const key = `${loadedCount}|${s.frameA.toFixed(2)}|${s.frameB.toFixed(2)}|${s.t.toFixed(4)}|${s.vw}|${s.vh}|${mouse.sx.toFixed(3)}|${mouse.sy.toFixed(3)}`
      if (key === last) return
      last = key
      const W = cv.width
      const H = cv.height
      ctx.clearRect(0, 0, W, H)
      ctx.imageSmoothingQuality = 'high'

      if (s.t <= 0.0001) {
        draw(s.frameB, s.xB, s.kB, s)
        return
      }
      // ── graceful "blade" wipe between two shots ──
      const t = s.t
      const skew = 0.2 * s.vh
      const e = -skew + (s.vw + skew * 2) * t
      // outgoing shot (right of blade)
      ctx.save()
      ctx.beginPath()
      ctx.moveTo((e + skew) * dpr, 0)
      ctx.lineTo(W, 0)
      ctx.lineTo(W, H)
      ctx.lineTo((e - skew) * dpr, H)
      ctx.closePath()
      ctx.clip()
      ctx.globalAlpha = 1 - t * 0.35
      draw(s.frameA, s.xA, s.kA, s, t * 60)
      ctx.restore()
      // incoming shot (left of blade)
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo((e + skew) * dpr, 0)
      ctx.lineTo((e - skew) * dpr, H)
      ctx.lineTo(0, H)
      ctx.closePath()
      ctx.clip()
      draw(s.frameB, s.xB, s.kB, s, -(1 - t) * 60)
      ctx.restore()
      // the blade
      const toContact = SCENES[s.scene].id === 'contact'
      const col = toContact ? '255,255,255' : '56,169,245'
      const g = ctx.createLinearGradient((e - 60) * dpr, 0, (e + 10) * dpr, 0)
      g.addColorStop(0, `rgba(${col},0)`)
      g.addColorStop(1, `rgba(${col},0.22)`)
      ctx.save()
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo((e + skew - 90) * dpr, 0)
      ctx.lineTo((e + skew) * dpr, 0)
      ctx.lineTo((e - skew) * dpr, H)
      ctx.lineTo((e - skew - 90) * dpr, H)
      ctx.fill()
      ctx.strokeStyle = `rgb(${col})`
      ctx.lineWidth = 3 * dpr
      ctx.shadowColor = `rgba(${col},0.9)`
      ctx.shadowBlur = 24 * dpr
      ctx.beginPath()
      ctx.moveTo((e + skew) * dpr, 0)
      ctx.lineTo((e - skew) * dpr, H)
      ctx.stroke()
      ctx.restore()
    }

    const off = onStage(render)
    return () => {
      off()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', mm)
    }
  }, [])

  return <canvas ref={ref} className="stage" aria-hidden />
}
