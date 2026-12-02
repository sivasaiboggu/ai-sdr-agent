import { useEffect, useRef } from 'react'

// Proof Lines: a seeded flow-field proof sheet drawn on a plain canvas.
// Ink lines follow a two-octave value-noise field and bend around one
// postmark ring. The same seed always pulls the same sheet. The canvas
// stays behind the hero text, so the lines are faint and the left half
// stays open for the headline.
//
// The press runs slowly while the sheet is on screen: each frame moves
// a few strokes, and a faint paper wash keeps old strokes from piling
// up. Phones pull fewer lines. Off screen, or with reduced motion, the
// press stops and one finished proof stays put.

export type RingColor = 'red' | 'ink'

export interface ProofSettings {
  seed: number
  speed: number
  lines: number
  ring: RingColor
}

const CHOSEN_SEED = 7

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash2(ix: number, iy: number, seed: number): number {
  let h = (seed | 0) + Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const a = hash2(ix, iy, seed)
  const b = hash2(ix + 1, iy, seed)
  const c = hash2(ix, iy + 1, seed)
  const d = hash2(ix + 1, iy + 1, seed)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

function fbm(x: number, y: number, seed: number): number {
  return valueNoise(x, y, seed) * 0.65 + valueNoise(x * 2.13 + 7.7, y * 2.13 + 3.1, seed) * 0.35
}

interface Particle {
  x: number
  y: number
  life: number
}

export default function ProofCanvas({ seed, speed, lines, ring }: ProofSettings) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const settingsRef = useRef({ seed, speed, lines, ring })
  settingsRef.current = { seed, speed, lines, ring }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let running = false
    let visible = true
    let width = 0
    let height = 0
    let dpr = 1
    let time = 0
    let last = performance.now()
    let frameCount = 0
    let particles: Particle[] = []
    let rng = mulberry32(seed)
    let theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

    const palette = () => theme === 'dark'
      ? { paper: '#2a2318', ink: '242, 235, 221', ringRed: '#e08a6d' }
      : { paper: '#f6f1e7', ink: '33, 29, 24', ringRed: '#a63a2b' }

    const ringGeometry = () => {
      // On a phone the ring sits in the empty band below the controls,
      // not behind them. The band is 180px of paper at the hero foot.
      if (width < 640) return { cx: width * 0.5, cy: height - 90, r: Math.min(width, height) * 0.14 }
      return { cx: width * 0.76, cy: height * 0.42, r: Math.min(width, height) * 0.17 }
    }

    const spawn = (): Particle => {
      // Born on the left or top edge, like a pen starting a stroke.
      // Life is long enough to cross the sheet: a short life strands
      // every line in the open zone left of the headline.
      if (rng() < 0.7) return { x: -4, y: rng() * height, life: 380 + rng() * 220 }
      return { x: rng() * width, y: -4, life: 380 + rng() * 220 }
    }

    // Segments are batched into one path per alpha bucket and stroked
    // once per frame. Stroking every segment separately stalls the main
    // thread for seconds on a full proof (378k strokes in drawStill).
    let buckets: Path2D[] = Array.from({ length: 8 }, () => new Path2D())

    const flush = () => {
      const { ink } = palette()
      // Phones get a softer sheet: the same lines cross behind
      // full-width text there, so they stay faint.
      const maxAlpha = width < 640 ? 0.18 : 0.28
      ctx.lineWidth = 1
      buckets.forEach((path, i) => {
        ctx.strokeStyle = `rgba(${ink}, ${(maxAlpha * ((i + 0.5) / 8)).toFixed(3)})`
        ctx.stroke(path)
      })
      buckets = Array.from({ length: 8 }, () => new Path2D())
    }

    const lineBudget = () => (width < 640 ? Math.min(settingsRef.current.lines, 320) : settingsRef.current.lines)

    const reset = () => {
      rng = mulberry32(settingsRef.current.seed)
      const count = lineBudget()
      particles = Array.from({ length: count }, () => spawn())
      ctx.fillStyle = palette().paper
      ctx.fillRect(0, 0, width, height)
      // Pre-roll the proof so the sheet starts full: the live press
      // advances a sixth of the lines per frame, which would take over
      // ten seconds to sweep the sheet on a slow frame rate.
      for (let i = 0; i < 360; i += 1) {
        for (const p of particles) stepParticle(p)
      }
      flush()
      drawRing()
    }

    const drawRing = () => {
      const { cx, cy, r } = ringGeometry()
      const { ringRed, ink } = palette()
      const color = settingsRef.current.ring === 'red' ? ringRed : `rgb(${ink})`
      ctx.save()
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.85
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 0.55
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2)
      ctx.stroke()
      // Twelve small ticks around the ring, like a date stamp.
      ctx.globalAlpha = 0.7
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * r * 0.88, cy + Math.sin(a) * r * 0.88)
        ctx.lineTo(cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96)
        ctx.stroke()
      }
      ctx.restore()
    }

    const stepParticle = (p: Particle) => {
      const scale = 0.004
      const drift = time * 0.06
      const n = fbm(p.x * scale + drift, p.y * scale, settingsRef.current.seed)
      let angle = (n - 0.5) * 1.4
      // Bend around the postmark ring; no line crosses it.
      const { cx, cy, r } = ringGeometry()
      const dx = p.x - cx
      const dy = p.y - cy
      const dist = Math.hypot(dx, dy)
      if (dist < r * 1.7 && dist > 0.1) {
        const push = (1 - dist / (r * 1.7)) * 1.1
        const tangent = Math.atan2(dy, dx) + Math.PI / 2
        angle = angle * (1 - push) + tangent * push
      }
      const nx = p.x + Math.cos(angle) * 3
      const ny = p.y + Math.sin(angle) * 3 + 0.5
      // The left of the sheet stays open for the headline: lines fade in
      // across the middle of the sheet instead of crossing the words.
      // On a phone the text runs full width, so the open zone runs
      // further right and the lines stay a right-edge texture.
      const rampStart = width < 640 ? 0.55 : 0.38
      const rampEnd = width < 640 ? 0.85 : 0.62
      const open = Math.min(1, Math.max(0, (p.x - width * rampStart) / (width * (rampEnd - rampStart))))
      const bucket = buckets[Math.min(7, Math.floor(open * 8))]
      bucket.moveTo(p.x, p.y)
      bucket.lineTo(nx, ny)
      p.x = nx
      p.y = ny
      p.life -= 1
      if (p.life <= 0 || p.x > width + 4 || p.y > height + 4) {
        Object.assign(p, spawn())
      }
    }

    const frame = (now: number) => {
      if (!running) return
      const dt = Math.min(50, now - last)
      last = now
      time += dt * 0.001 * (0.2 + settingsRef.current.speed)
      // A faint paper wash keeps the sheet fresh without wiping it.
      ctx.fillStyle = palette().paper
      ctx.globalAlpha = 0.006
      ctx.fillRect(0, 0, width, height)
      ctx.globalAlpha = 1
      drawRing()
      // Advance a sixth of the lines each frame, round robin, so the
      // press stays alive without owning the main thread. Headless
      // software rendering runs this page near 15fps at a third; a
      // sixth keeps the hero moving and the page responsive.
      const budget = lineBudget()
      const slice = Math.ceil(budget / 6)
      const startIndex = (frameCount * slice) % budget
      for (let n = 0; n < slice; n += 1) {
        const p = particles[(startIndex + n) % budget]
        stepParticle(p)
        stepParticle(p)
        stepParticle(p)
      }
      frameCount += 1
      flush()
      raf = requestAnimationFrame(frame)
    }

    // reset() pre-rolls the full proof, so reduced motion needs no
    // extra pass: the sheet is drawn once and stays still because the
    // press never starts.
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      reset()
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

    resize()
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    observer.observe(canvas)
    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)
    const themeObserver = new MutationObserver(() => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
      if (next !== theme) {
        theme = next
        reset()
      }
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize)
    start()

    return () => {
      stop()
      observer.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', resize)
    }
  }, [seed, speed, lines, ring])

  return (
    <canvas
      ref={canvasRef}
      className="proof-canvas"
      aria-hidden="true"
      data-seed={seed}
    />
  )
}

export { CHOSEN_SEED }
