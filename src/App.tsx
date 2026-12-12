import { useEffect, useState } from 'react'
import { startDirector, lenis } from './engine/director'
import { loadFrames } from './engine/frames'
import Stage from './components/Stage'
import { Preloader, Hud } from './components/Chrome'
import Hero, { HeroBack } from './scenes/Hero'
import About, { AboutBack } from './scenes/About'
import Work, { WorkBack } from './scenes/Work'
import Journey, { JourneyBack } from './scenes/Journey'
import Skills, { SkillsBack, SkillsFront } from './scenes/Skills'
import Awards from './scenes/Awards'
import Contact, { ContactBack } from './scenes/Contact'

export default function App() {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    startDirector()
    const t0 = performance.now()
    let done = false
    const finish = () => {
      if (done) return
      done = true
      setReady(true)
    }
    const maxTimer = setTimeout(() => {
      setProgress(1)
      finish()
    }, 6000)
    loadFrames(setProgress).then(() => {
      clearTimeout(maxTimer)
      // keep the loader on screen long enough to feel intentional
      const wait = Math.max(0, 1400 - (performance.now() - t0))
      setTimeout(finish, wait)
    })
    const onIntro = () => lenis?.start()
    window.addEventListener('intro', onIntro)
    return () => {
      clearTimeout(maxTimer)
      window.removeEventListener('intro', onIntro)
    }
  }, [])

  return (
    <>
      {/* z0 — paper + things that live BEHIND her */}
      <div className="layer-back" aria-hidden>
        <AboutBack />
        <WorkBack />
        <JourneyBack />
        <ContactBack />
        <SkillsBack />
        <HeroBack />
      </div>

      {/* z1 — the girl, scroll-scrubbed */}
      <Stage />

      {/* z2 — things that float IN FRONT of her */}
      <div className="layer-front" aria-hidden>
        <SkillsFront />
      </div>

      {/* z3 — content */}
      <main>
        <Hero />
        <About />
        <Work />
        <Journey />
        <Skills />
        <Awards />
        <Contact />
      </main>

      <Hud />
      <Preloader progress={progress} done={ready} />
    </>
  )
}
