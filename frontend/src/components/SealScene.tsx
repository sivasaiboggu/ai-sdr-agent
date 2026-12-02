import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// A wax seal that turns as the story moves. One persistent Three.js scene,
// one canvas, scroll as the conductor. The seal breathes slowly and takes
// a new shape for each step of a letter set: upright while the company is
// read, ringed while people are found, pressed flat while letters are
// written, and stamped again when replies are watched.
//
// The turn is driven by scroll position only. Nothing spins on its own,
// and the calm sections of the page carry no 3D at all. Reduced motion
// keeps one still frame. The scene pauses when it leaves the screen.

gsap.registerPlugin(ScrollTrigger)

const CHAPTERS = [
  {
    step: 'Step 1',
    title: 'Look up the company',
    body: 'Read the company site, careers page and LinkedIn.',
  },
  {
    step: 'Step 2',
    title: 'Find the people to write to',
    body: 'Find people and check their email addresses.',
  },
  {
    step: 'Step 3',
    title: 'Write the letters',
    body: 'Each letter uses what you found and your own work.',
  },
  {
    step: 'Step 4',
    title: 'Watch for replies',
    body: 'Sort the replies and follow up in a few days.',
  },
]

interface SealState {
  turn: number
  tilt: number
  press: number
  size: number
  ring: number
  ringAlpha: number
}

const STATES: SealState[] = [
  { turn: 0, tilt: 0.12, press: 1, size: 1, ring: 0.7, ringAlpha: 0.4 },
  { turn: 0.7, tilt: 0.3, press: 1, size: 1.06, ring: 1, ringAlpha: 0.9 },
  { turn: 0.9, tilt: 0.08, press: 0.45, size: 0.98, ring: 0.85, ringAlpha: 0.55 },
  { turn: 0.15, tilt: 0.12, press: 1, size: 1.05, ring: 1.15, ringAlpha: 1 },
]

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function stateAt(progress: number): SealState {
  const scaled = Math.min(2.999, Math.max(0, progress * 3))
  const i = Math.floor(scaled)
  const t = scaled - i
  const a = STATES[i]
  const b = STATES[i + 1]
  return {
    turn: lerp(a.turn, b.turn, t),
    tilt: lerp(a.tilt, b.tilt, t),
    press: lerp(a.press, b.press, t),
    size: lerp(a.size, b.size, t),
    ring: lerp(a.ring, b.ring, t),
    ringAlpha: lerp(a.ringAlpha, b.ringAlpha, t),
  }
}

export default function SealScene() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [mode, setMode] = useState<'pinned' | 'stacked'>('stacked')
  const [webglOk, setWebglOk] = useState(true)
  // The route draws itself: how far the scroll has travelled through
  // the four steps, from 0 to 1. Desktop reads it off the pin,
  // mobile off the chapter in the middle of the screen.
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    const stage = stageRef.current
    if (!canvas || !wrap || !stage) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // The Look Sheet hexes. The computed --accent token is oklch, which
    // Three.js cannot parse, so the seal uses the same hexes the sheet
    // publishes instead of reading the token.
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    const accent = theme === 'dark' ? '#e08a6d' : '#a63a2b'

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      setWebglOk(false)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20)
    camera.position.set(0, 0.4, 5.4)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const key = new THREE.DirectionalLight(0xffffff, 1.1)
    key.position.set(2, 3, 4)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xffffff, 0.35)
    fill.position.set(-2, -1, 2)
    scene.add(fill)

    const seal = new THREE.Group()
    scene.add(seal)

    const accentColor = new THREE.Color(accent)
    const discMaterial = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.55 })
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.18, 64), discMaterial)
    disc.rotation.x = Math.PI / 2
    seal.add(disc)

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: accentColor.clone().multiplyScalar(0.72),
      roughness: 0.4,
    })
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 16, 72), ringMaterial)
    ring.position.z = 0.1
    seal.add(ring)

    const dot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.2, 24),
      new THREE.MeshStandardMaterial({ color: accentColor.clone().multiplyScalar(0.72), roughness: 0.4 }),
    )
    dot.rotation.x = Math.PI / 2
    dot.position.z = 0.1
    seal.add(dot)

    // A soft ground shadow so the seal sits on the paper: a flat,
    // faint ellipse, never a second shape in the frame.
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 48),
      new THREE.MeshBasicMaterial({ color: 0x211d18, transparent: true, opacity: 0.05 }),
    )
    shadow.scale.set(1, 0.45, 1)
    shadow.position.set(0.12, -1.2, -0.4)
    scene.add(shadow)

    const resize = () => {
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      if (w < 2 || h < 2) return
      renderer?.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(wrap)

    let target = 0
    let current = 0
    let raf = 0
    let running = false
    let visible = true
    let last = performance.now()
    let lastRender = 0

    const applyState = (progress: number, time: number) => {
      const s = stateAt(progress)
      const breathe = reduced ? 1 : 1 + 0.02 * Math.sin(time * 0.0008)
      seal.rotation.y = s.turn
      seal.rotation.x = s.tilt
      seal.scale.set(s.size * breathe, s.size * breathe, s.size * s.press * breathe)
      ring.scale.setScalar(s.ring)
      ringMaterial.opacity = s.ringAlpha
      ringMaterial.transparent = true
    }

    const renderOnce = (progress: number) => {
      applyState(progress, 0)
      renderer?.render(scene, camera)
    }

    const frame = (now: number) => {
      if (!running) return
      last = now
      current += (target - current) * 0.08
      if (Math.abs(target - current) < 0.0005) current = target
      // The seal breathes slowly, so a settled scene only needs a
      // fresh frame every 100ms. A moving scene renders every frame.
      const settled = current === target
      if (!settled || now - lastRender >= 100) {
        applyState(current, now)
        renderer?.render(scene, camera)
        lastRender = now
      }
      raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running || reduced || !visible || document.hidden) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    visibilityObserver.observe(wrap)
    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    const setChapter = (progress: number) => {
      setActive(Math.min(3, Math.max(0, Math.floor(progress * 4))))
    }

    let mm: gsap.MatchMedia | null = null
    if (reduced) {
      // One still frame, chapter one. The written story carries the rest.
      setMode('stacked')
      renderOnce(0)
    } else {
      mm = gsap.matchMedia()
      mm.add('(min-width: 960px)', () => {
        setMode('pinned')
        const tween = gsap.to({ p: 0 }, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: '+=1800',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              target = self.progress
              setProgress(self.progress)
              setChapter(self.progress)
            },
          },
        })
        start()
        return () => {
          tween.scrollTrigger?.kill()
          tween.kill()
        }
      })
      mm.add('(max-width: 959px)', () => {
        setMode('stacked')
        const triggers = CHAPTERS.map((_, i) => ScrollTrigger.create({
          trigger: `[data-chapter="${i}"]`,
          start: 'top 62%',
          end: 'bottom 62%',
          onToggle: (self) => {
            if (self.isActive) {
              target = i / 3
              current = target
              setProgress(i / 3)
              setChapter(i / 3)
              renderOnce(i / 3)
            }
          },
        }))
        start()
        return () => triggers.forEach((t) => t.kill())
      })
      renderOnce(0)
      start()
    }

    return () => {
      stop()
      mm?.revert()
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      disc.geometry.dispose()
      ring.geometry.dispose()
      dot.geometry.dispose()
      shadow.geometry.dispose()
      discMaterial.dispose()
      ringMaterial.dispose()
      renderer?.dispose()
    }
  }, [])

  return (
    <section className="seal-story" aria-label="How a letter set moves" data-mode={mode}>
      <div className="seal-story-head">
        <h2>How a letter set moves</h2>
        <p>Four steps, one seal. Scroll and the seal turns with each step.</p>
        <p className="seal-progress">Step {active + 1} of 4</p>
      </div>
      <div className="seal-stage" ref={stageRef}>
        <div className="seal-canvas-wrap" ref={wrapRef}>
          {webglOk ? (
            <canvas ref={canvasRef} className="seal-canvas" aria-hidden="true" />
          ) : (
            <div className="seal-poster" aria-hidden="true"><span /></div>
          )}
        </div>
        <div className="seal-chapters">
          {CHAPTERS.map((chapter, i) => (
            <article
              key={chapter.step}
              className="seal-chapter"
              data-chapter={i}
              data-active={mode === 'pinned' ? i === active : undefined}
              aria-current={mode === 'pinned' && i === active ? 'step' : undefined}
            >
              <p className="seal-step">{chapter.step}</p>
              <h3>{chapter.title}</h3>
              <p>{chapter.body}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="seal-route" aria-hidden="true"><span style={{ width: `${Math.round(progress * 100)}%` }} /></div>
    </section>
  )
}
