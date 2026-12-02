import { useEffect, useState } from 'react'
import ProofCanvas, { CHOSEN_SEED, type RingColor } from '../components/ProofCanvas'
import SealScene from '../components/SealScene'
import { ActionLink } from '../components/ui'

// About Outreach. The landing surface of the project: a letterpress
// hero with a generative proof sheet behind it, a scroll-driven wax
// seal that turns with the four steps of a letter set, and a calm
// list of what is checked before any letter goes out. App screens stay
// quiet; this page carries the full stack.
//
// Copy rules hold here too: plain human words, no hype, every number
// real. The 5-minute gap, the 60 to 300 word limit and the 4 to 5 day
// follow-up come from the product itself.

const CHECKS = [
  {
    title: 'The address is checked',
    body: 'Only addresses that check out receive a letter.',
  },
  {
    title: 'It opens with a first name',
    body: 'Every letter greets one person by name.',
  },
  {
    title: 'It names the company or the role',
    body: 'Each letter says why this company, in its own words.',
  },
  {
    title: 'It shows your own work',
    body: 'Every letter points to work you did, not a claim about it.',
  },
  {
    title: 'It runs 60 to 300 words',
    body: 'Long enough to say something, short enough to read.',
  },
  {
    title: 'No placeholders',
    body: 'A letter with a blank in it never leaves the desk.',
  },
]

function seedFromUrl(): number {
  try {
    const value = Number(new URLSearchParams(window.location.search).get('seed'))
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : CHOSEN_SEED
  } catch {
    return CHOSEN_SEED
  }
}

export default function About() {
  const [seed, setSeed] = useState(seedFromUrl)
  const [speed, setSpeed] = useState(35)
  const [lines, setLines] = useState(900)
  const [ring, setRing] = useState<RingColor>('red')
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 639px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = () => setNarrow(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  // Phones pull at most 320 lines; the number shown is the number drawn.
  const linesDrawn = narrow ? Math.min(lines, 320) : lines

  const randomSeed = () => setSeed(1 + Math.floor(Math.random() * 99999))

  return (
    <>
      <section className="about-hero" aria-label="About Outreach">
        <ProofCanvas seed={seed} speed={speed / 100} lines={lines} ring={ring} />
        <div className="about-hero-copy">
          <p className="stamp" aria-hidden="true">About Outreach</p>
          <h1>Every letter starts with homework.</h1>
          <p>
            Outreach reads the company, finds the people to write to, and drafts a letter from what it found.
            You check each one before anything goes out.
          </p>
          <p className="about-hero-fact">
            Letters go out one at a time, five minutes apart, with your resume attached.
          </p>
          <div className="page-actions">
            <ActionLink to="/chat" variant="brand">Look up a company</ActionLink>
            <a className="button button--ghost" href="#how">How it works</a>
          </div>
        </div>
        <dl className="about-proof-strip tabular" aria-label="How letters go out">
          <div><dt>Between letters</dt><dd>5 min</dd></div>
          <div><dt>Words in a letter</dt><dd>60 to 300</dd></div>
          <div><dt>Until the follow-up</dt><dd>4 to 5 days</dd></div>
        </dl>
        <div className="proof-controls" aria-label="Proof sheet controls">
          <p className="proof-controls-title">Proof sheet</p>
          <div className="proof-controls-row">
            <button type="button" className="button button--ghost" onClick={() => setSeed((s) => Math.max(1, s - 1))}>
              Previous seed
            </button>
            <label className="proof-seed-label">
              Seed
              <input
                className="input proof-seed-input"
                type="number"
                min={1}
                value={seed}
                onChange={(event) => {
                  const value = Number(event.target.value)
                  if (Number.isFinite(value) && value > 0) setSeed(Math.floor(value))
                }}
              />
            </label>
            <button type="button" className="button button--ghost" onClick={() => setSeed((s) => s + 1)}>
              Next seed
            </button>
            <button type="button" className="button button--ghost" onClick={randomSeed}>
              Random seed
            </button>
          </div>
          <div className="proof-controls-row">
            <label className="proof-slider-label">
              Lines
              <input
                type="range"
                min={200}
                max={2400}
                step={100}
                value={lines}
                onChange={(event) => setLines(Number(event.target.value))}
              />
              <span className="tabular">{linesDrawn}</span>
            </label>
            <label className="proof-slider-label">
              Speed
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={speed}
                onChange={(event) => setSpeed(Number(event.target.value))}
              />
              <span className="tabular">{speed}</span>
            </label>
            <span className="proof-ring-group" role="group" aria-label="Postmark ring color">
              <button
                type="button"
                className="button button--ghost"
                aria-pressed={ring === 'red'}
                onClick={() => setRing('red')}
              >
                Red ring
              </button>
              <button
                type="button"
                className="button button--ghost"
                aria-pressed={ring === 'ink'}
                onClick={() => setRing('ink')}
              >
                Ink ring
              </button>
            </span>
          </div>
        </div>
      </section>

      <div id="how">
        <SealScene />
      </div>

      <section className="about-checks" aria-label="Checked before a letter goes out">
        <h2>Checked before a letter goes out</h2>
        <p>A letter waits until each of these is true.</p>
        <ul className="about-checks-list">
          {CHECKS.map((check, index) => (
            <li key={check.title}>
              <span className="check-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{check.title}</h3>
              <p>{check.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-close" aria-label="Start with one company">
        <h2>Start with one company</h2>
        <p>Give Outreach a company name and it will read it, find the people, and draft the letters.</p>
        <ActionLink to="/chat" variant="brand">Look up a company</ActionLink>
      </section>
      <p className="about-note">
        Replies are sorted as they come in, and follow-ups are set for 4 to 5 days later.
      </p>
    </>
  )
}
