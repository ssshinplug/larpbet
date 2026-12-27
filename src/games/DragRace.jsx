import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Gauge } from 'lucide-react'
import { accent } from '../lib/themes'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

// Top-5 F1 constructors (2025 standings); liveries are drawn in-house, no team logos.
const CARS = [
  { name: 'McLaren', color: '#FF8000', alt: '#1a1a1a', stripe: '#47C7FC' },
  { name: 'Mercedes', color: '#27F4D2', alt: '#1b1b1f', stripe: '#C8CCCE' },
  { name: 'Red Bull', color: '#1B2A6B', alt: '#E10600', stripe: '#FFC906' },
  { name: 'Ferrari', color: '#E8002D', alt: '#FFEB00', stripe: '#111111' },
  { name: 'Williams', color: '#0A3EBF', alt: '#00A3E0', stripe: '#FFFFFF' },
]
const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())

function makeOdds() {
  const s = CARS.map(() => (0.6 + rand() * 0.8) ** 3)
  const S = s.reduce((a, b) => a + b)
  return s.map((v) => { const p = v / S; return { p, odds: Math.max(1.2, Math.round((0.95 / p) * 100) / 100) } })
}
function makeRace(odds) {
  let r = rand(), winner = 0
  for (let i = 0; i < odds.length; i++) { if ((r -= odds[i].p) < 0) { winner = i; break } }
  const T = 5.4 + rand()
  const times = CARS.map((_, i) => (i === winner ? T : T + 0.04 + Math.abs(gauss()) * 0.28))
  return times.map((t) => ({ T: t, a: 0.06 + rand() * 0.07, k: 1 + Math.floor(rand() * 2), ph: rand() * 6.28, a2: 0.03 * rand() }))
}
const prog = (c, t) => {
  if (t <= 0) return 0
  const u = Math.min(1, t / c.T)
  const base = u ** 1.35
  return Math.min(1, base + (c.a * Math.sin(2 * Math.PI * c.k * u + c.ph) + c.a2 * Math.sin(9 * u)) * u * (1 - u))
}

/** Detailed top-down F1 car, nose pointing right. Units ≈ px at scale 1 (length ~64). */
function drawCar(x, cx, cy, car, scale, t = 0) {
  x.save(); x.translate(cx, cy); x.scale(scale, scale)
  const tyre = (tx, ty, w, h) => {
    x.fillStyle = '#0d0d0f'; x.beginPath(); x.roundRect(tx - w / 2, ty - h / 2, w, h, 2); x.fill()
    x.fillStyle = '#2a2a2e'; for (let k = -w / 2 + ((t * 40) % 3); k < w / 2; k += 3) x.fillRect(tx + k, ty - h / 2, 1, h)
    x.fillStyle = car.stripe; x.fillRect(tx - w / 2, ty - h / 2 + 0.5, w, 0.8)
  }
  // shadow
  x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(2, 3, 33, 13, 0, 0, 7); x.fill()
  // rear wing
  x.fillStyle = car.alt; x.fillRect(-32, -12, 6, 24); x.fillStyle = car.color; x.fillRect(-31, -11, 3, 22)
  // tyres
  tyre(-20, -11, 12, 7); tyre(-20, 11, 12, 7); tyre(17, -10.5, 10, 6); tyre(17, 10.5, 10, 6)
  // suspension arms
  x.strokeStyle = '#3f3f46'; x.lineWidth = 1
  ;[[-20, -8, -14, -3], [-20, 8, -14, 3], [17, -8, 12, -2], [17, 8, 12, 2]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke() })
  // floor & sidepods
  x.fillStyle = '#111114'; x.beginPath(); x.moveTo(-26, -7); x.lineTo(6, -8); x.lineTo(10, -4); x.lineTo(10, 4); x.lineTo(6, 8); x.lineTo(-26, 7); x.closePath(); x.fill()
  x.fillStyle = car.color; x.beginPath(); x.moveTo(-24, -6); x.quadraticCurveTo(-12, -9, 2, -7); x.lineTo(6, -3); x.lineTo(6, 3); x.lineTo(2, 7); x.quadraticCurveTo(-12, 9, -24, 6); x.closePath(); x.fill()
  // engine cover + nose
  x.fillStyle = car.color; x.beginPath(); x.moveTo(-28, -2.5); x.lineTo(8, -3.5); x.lineTo(28, -1.6); x.lineTo(31, 0); x.lineTo(28, 1.6); x.lineTo(8, 3.5); x.lineTo(-28, 2.5); x.closePath(); x.fill()
  x.fillStyle = car.stripe; x.fillRect(-26, -0.7, 54, 1.4)
  x.fillStyle = car.alt; x.beginPath(); x.moveTo(-6, -7.5); x.lineTo(2, -7); x.lineTo(2, 7); x.lineTo(-6, 7.5); x.closePath(); x.globalAlpha = .9; x.fill(); x.globalAlpha = 1
  // front wing
  x.fillStyle = car.alt; x.beginPath(); x.moveTo(26, -14); x.lineTo(31, -13); x.lineTo(33, 0); x.lineTo(31, 13); x.lineTo(26, 14); x.lineTo(28, 0); x.closePath(); x.fill()
  x.fillStyle = car.color; x.fillRect(29.5, -13, 1.5, 26)
  // cockpit, halo, helmet
  x.fillStyle = '#0b0b0d'; x.beginPath(); x.ellipse(-3, 0, 6.5, 3.6, 0, 0, 7); x.fill()
  x.fillStyle = car.stripe; x.beginPath(); x.arc(-4, 0, 2.6, 0, 7); x.fill()
  x.fillStyle = '#ffffff55'; x.beginPath(); x.arc(-4.8, -0.8, 1, 0, 7); x.fill()
  x.strokeStyle = '#1f1f23'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(-2, 0, 7, 4.4, 0, -1.2, 1.2); x.stroke(); x.beginPath(); x.moveTo(5, 0); x.lineTo(9, 0); x.stroke()
  // highlight
  x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(-22, -5.5, 24, 1)
  x.restore()
}

export default function DragRace() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [pick, setPick] = useState(0)
  const [odds, setOdds] = useState(makeOdds)
  const [phase, setPhase] = useState('idle') // idle | lights | race | done
  const [order, setOrder] = useState(null)
  const [hist, setHist] = useState([])
  const cv = useRef(null)
  const st = useRef({ race: null, t0: 0, raf: 0, lights: 0, timers: [] })
  const pickRef = useRef(pick); pickRef.current = pick // draw() also runs from callbacks made on the first render

  const draw = (now = performance.now()) => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0)
    x.fillStyle = '#101013'; x.fillRect(0, 0, W, H)
    const top = 34, lh = (H - top - 10) / 5
    const scale = Math.max(0.7, Math.min(1.5, lh / 44, W / 480))
    const sx = 34 + 66 * scale, fx = W - 50
    const s = st.current, t = s.race ? (now - s.t0) / 1000 : 0
    // speed lines
    x.strokeStyle = '#ffffff08'; x.lineWidth = 1
    for (let i = 0; i < 26; i++) { const yy = top + ((i * 37) % (H - top)); const off = ((t * 900 + i * 131) % (W + 200)); x.beginPath(); x.moveTo(W - off, yy); x.lineTo(W - off + 60, yy); x.stroke() }
    for (let i = 0; i < 5; i++) {
      const y = top + i * lh
      x.fillStyle = i % 2 ? '#16161a' : '#131317'; x.fillRect(0, y, W, lh)
      x.strokeStyle = '#ffffff22'; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); x.setLineDash([])
      x.fillStyle = '#d4d4d8'; x.font = '800 12px Manrope'; x.fillText(String(i + 1), 12, y + lh / 2 + 4)
    }
    // start & finish
    x.fillStyle = '#ffffff55'; x.fillRect(sx, top, 2, H - top - 10)
    const sq = 6
    for (let yy = top; yy < H - 10; yy += sq) for (let k = 0; k < 3; k++) { x.fillStyle = ((yy - top) / sq + k) % 2 ? '#fff' : '#0b0b0d'; x.fillRect(fx + k * sq, yy, sq, sq) }
    // lights
    x.font = '800 11px Manrope'; x.fillStyle = '#8A8A93'; x.fillText('START', sx - 18, 20); x.fillText('FINISH', fx - 8, 20)
    for (let i = 0; i < 3; i++) {
      x.fillStyle = s.lights > i ? (s.lights === 4 ? '#22C55E' : '#EF4444') : '#2a2a30'
      x.beginPath(); x.arc(W / 2 - 24 + i * 24, 17, 7, 0, 7); x.fill()
    }
    CARS.forEach((car, i) => {
      const p = s.race ? prog(s.race[i], t) : 0
      const cx = sx + 2 + p * (fx - sx - 2) - 33 * scale, cy = top + i * lh + lh / 2
      if (s.race && p > 0 && p < 1) { const gr = x.createLinearGradient(cx - 90 * scale, 0, cx - 30 * scale, 0); gr.addColorStop(0, car.color + '00'); gr.addColorStop(1, car.color + '66'); x.fillStyle = gr; x.fillRect(cx - 90 * scale, cy - 4, 60 * scale, 8) }
      drawCar(x, cx, cy, car, scale, t)
      if (i === pickRef.current) { x.strokeStyle = accent(); x.lineWidth = 2; x.beginPath(); x.roundRect(cx - 36 * scale, cy - 17 * scale, 72 * scale, 34 * scale, 6); x.stroke() }
    })
  }

  useEffect(() => {
    const ro = new ResizeObserver(() => draw()); ro.observe(cv.current)
    return () => { ro.disconnect(); cancelAnimationFrame(st.current.raf); st.current.timers.forEach(clearTimeout) }
  }, [])
  useEffect(() => { draw() }, [pick])

  const loop = () => {
    const s = st.current, t = (performance.now() - s.t0) / 1000
    draw()
    const maxT = Math.max(...s.race.map((c) => c.T))
    if (t < maxT + 0.3) { s.raf = requestAnimationFrame(loop); return }
    const ord = s.race.map((c, i) => [c.T, i]).sort((a, b) => a[0] - b[0]).map((v) => v[1])
    setOrder(ord); setPhase('done'); setHist((h) => [ord[0], ...h].slice(0, 12))
    round.finish()
  }

  const start = () => {
    const stake = Number(bet)
    if (!placeBet(stake)) return toast(betError(stake))
    const s = st.current
    s.race = null; s.lights = 0; setOrder(null); setPhase('lights')
    const od = odds, race = makeRace(od)
    const first = race.reduce((a, c, i) => (c.T < race[a].T ? i : a), 0)
    round.open(() => settle({ game: 'Болиды', bet: stake, mult: first === pick ? od[pick].odds : 0 }))
    s.timers = [0, 1, 2, 3].map((n) => setTimeout(() => { s.lights = n + 1; draw() }, 400 + n * 500))
    s.timers.push(setTimeout(() => {
      s.race = race; s.t0 = performance.now(); setPhase('race')
      s.raf = requestAnimationFrame(loop)
    }, 400 + 3 * 500))
  }
  const next = () => { setOdds(makeOdds()); setPhase('idle'); setOrder(null); st.current.race = null; st.current.lights = 0; draw() }
  const busy = phase === 'lights' || phase === 'race'

  return (
    <GameLayout title="Болиды" icon={Gauge} badge="Драг · 5 дорожек"
      controls={<>
        <div>
          <div className="label mb-1.5">Ваш болид</div>
          <div className="space-y-1.5">
            {CARS.map((c, i) => (
              <button key={i} disabled={busy || phase === 'done'} onClick={() => setPick(i)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 border transition ${pick === i ? 'border-volt bg-volt/10' : 'border-ink-line bg-ink-950 hover:border-zinc-600'}`}>
                <span className="h-3 w-6 rounded-sm" style={{ background: `linear-gradient(90deg, ${c.color} 60%, ${c.alt} 60%)` }} />
                <span className="text-sm font-bold">{i + 1}. {c.name}</span>
                <span className="ml-auto font-extrabold text-volt tabular-nums">{odds[i].odds.toFixed(2)}x</span>
              </button>
            ))}
          </div>
        </div>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <Dock>{phase === 'done'
          ? <button onClick={next} className="btn-volt py-4 text-lg">Новый заезд</button>
          : <button onClick={start} disabled={busy} className="btn-volt py-4 text-lg">{busy ? 'Гонка идёт…' : `Старт · ${fmt(Number(bet) * odds[pick].odds)}`}</button>}</Dock>
        <p className="text-xs text-ink-mute">Пять болидов, одновременный старт, заезд 5–7 секунд. Коэффициенты меняются каждый заезд.</p>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px] items-center">
        <span className="label shrink-0">Победители</span>
        {hist.map((w, i) => <span key={i} className="chip shrink-0 text-ink-950" style={{ background: CARS[w].color }}>{w + 1}</span>)}
      </div>
      <div className="relative stage-h sm:h-[420px] rounded-xl overflow-hidden"><canvas ref={cv} className="absolute inset-0 w-full h-full" /></div>
      {order && (
        <div className="mt-3 grid grid-cols-5 gap-2 max-sm:gap-1 fade-up">
          {order.map((ci, pos) => (
            <div key={ci} className={`rounded-xl p-2 max-sm:px-0.5 text-center border ${pos === 0 ? 'border-volt bg-volt/10' : 'border-ink-line bg-ink-950'}`}>
              <div className="text-xs text-ink-mute">P{pos + 1}</div>
              <div className="text-sm max-sm:text-[11px] font-extrabold truncate" style={{ color: `color-mix(in srgb, ${CARS[ci].color} 55%, white)` }}>{CARS[ci].name}</div>
            </div>
          ))}
        </div>
      )}
    </GameLayout>
  )
}
