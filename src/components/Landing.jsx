import { useEffect, useRef, useState } from 'react'
import { LANDING_BG, LANDING_CAR, BRAND } from '../config'
import { findGame } from '../games/registry'

const QUICK = ['crash', 'avia', 'case-battle', 'f1', 'axiom']
const FIRST = 420, GAP = 260, HOLD = 520, FLIGHT = 820 // ms: first light, between lights, all five lit, car to camera

/** Rain over the scene. When the car launches the drops turn into streaks flying out of the vanishing point. */
function Rain({ go }) {
  const cv = useRef(null)
  const fast = useRef(false); fast.current = go
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = cv.current, x = c.getContext('2d')
    let W, H, raf, last = performance.now(), v = 0
    const size = () => { W = c.width = innerWidth; H = c.height = innerHeight }
    size(); addEventListener('resize', size)
    const drops = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.6, a: Math.random() * 6.283, d: Math.random() }))
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      x.clearRect(0, 0, W, H); x.lineCap = 'round'
      if (!fast.current) {
        for (const p of drops) {
          p.y += dt * p.z * 1.5; p.x -= dt * p.z * 0.08
          if (p.y > 1.05) { p.y = -0.05; p.x = Math.random() * 1.1 }
          const l = 26 * p.z
          x.strokeStyle = `rgba(200,220,255,${0.2 * p.z})`; x.lineWidth = p.z * 1.3
          x.beginPath(); x.moveTo(p.x * W, p.y * H); x.lineTo(p.x * W - l * 0.05, p.y * H + l); x.stroke()
        }
      } else {
        v = Math.min(1, v + dt * 1.6)
        const R = Math.hypot(W, H) * 0.6
        for (const p of drops) {
          p.d += dt * (0.3 + v * 3.2) * (0.25 + p.d)
          if (p.d > 1) { p.d = 0.06 + Math.random() * 0.1; p.a = Math.random() * 6.283 }
          const a = p.d * R, b = a + R * 0.28 * v * p.d, cx = W * 0.51, cy = H * 0.45, k = Math.cos(p.a), s = Math.sin(p.a)
          x.strokeStyle = `rgba(225,235,255,${0.6 * v * p.d})`; x.lineWidth = 1 + 3 * p.d * p.z
          x.beginPath(); x.moveTo(cx + k * a, cy + s * a); x.lineTo(cx + k * b, cy + s * b); x.stroke()
        }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={cv} className="absolute inset-0 w-full h-full pointer-events-none" />
}

/**
 * Start screen: the car waits under the start lights. Starting lights them one by one; when they go out the car
 * drives into the camera until its yellow nose fills the view, and App turns that yellow into the logo.
 */
export default function Landing({ onStart }) {
  const [step, setStep] = useState('idle') // idle | lights | hold | go
  const [lit, setLit] = useState(0)
  const timers = useRef([])
  const dest = useRef('lobby')
  const flood = useRef(null)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const at = (ms, fn) => timers.current.push(setTimeout(fn, ms))

  const launch = () => {
    timers.current.forEach(clearTimeout); timers.current = []
    setLit(0); setStep('go')
    flood.current.animate?.([{ opacity: 0 }, { opacity: 0, offset: 0.74 }, { opacity: 1 }], { duration: FLIGHT, fill: 'forwards' })
    at(FLIGHT, () => onStart(dest.current))
  }
  const start = (route) => {
    if (step !== 'idle') return
    dest.current = route
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onStart(route)
    setStep('lights')
    for (let i = 0; i < 5; i++) at(FIRST + i * GAP, () => { setLit(i + 1); if (i === 4) setStep('hold') })
    at(FIRST + 4 * GAP + HOLD, launch)
  }

  return (
    <div className="landing" data-step={step} onClick={() => (step === 'lights' || step === 'hold') && launch()}>
      <div className="scene">
        <img src={LANDING_BG} alt="" className="scene-bg object-cover" />
        <h1 className="scene-word"><span>{BRAND}</span></h1>
        <img src={LANDING_CAR} alt="Болид Формулы 1 на мокром пит-лейне" className="scene-car" />
        <div className="scene-red" style={{ opacity: lit / 5 }} />
      </div>
      <Rain go={step === 'go'} />

      <div className="gantry" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="gantry-in flex flex-col items-center" style={{ animationDelay: `${0.45 + Math.abs(i - 2) * 0.07}s` }}>
            <div className="w-1.5 h-4 sm:h-6 bg-gradient-to-r from-[#2a2d33] to-[#0c0d10]" />
            <div className="rounded-lg sm:rounded-xl bg-gradient-to-b from-[#17191d] to-[#08090b] ring-1 ring-white/10 shadow-[0_14px_30px_rgba(0,0,0,.7)] p-1.5 sm:p-2 grid gap-1.5 sm:gap-2">
              <span className={`lamp ${lit > i ? 'on' : ''}`} /><span className={`lamp ${lit > i ? 'on' : ''}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="landing-ui absolute inset-x-0 bottom-0 pt-40 bg-gradient-to-t from-[#05070b] via-[#05070b]/80 to-transparent">
        <div className="fade-up [animation-delay:.7s] px-5 sm:px-10 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-9 grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
          <p className="text-[15px] leading-relaxed text-white/80 max-w-[330px] max-lg:mx-auto max-lg:text-center">
            Казино на игровые деньги. Регистрации нет, баланс вы задаёте сами.
          </p>
          <button onClick={() => start('lobby')} className="btn bg-volt text-ink-950 hover:bg-volt-soft font-display font-extrabold text-lg sm:text-xl px-12 py-5 rounded-2xl max-sm:w-full max-lg:justify-self-center">
            Start LARP
          </button>
          <nav aria-label="Сразу в игру" className="flex flex-wrap gap-2 max-lg:justify-center lg:justify-end">
            {QUICK.map((id) => (
              <button key={id} onClick={() => start(id)} className="btn text-sm px-3.5 py-2 bg-white/10 text-white hover:bg-white hover:text-ink-950">{findGame(id).name}</button>
            ))}
          </nav>
        </div>
      </div>
      <div ref={flood} className="absolute inset-0 bg-volt opacity-0 pointer-events-none" />
    </div>
  )
}
