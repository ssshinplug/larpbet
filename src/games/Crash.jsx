import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Rocket } from 'lucide-react'
import { accent } from '../lib/themes'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

const GROWTH = 0.11 // m(t) = e^(GROWTH * t)
const multAt = (t) => Math.exp(GROWTH * t)
const timeFor = (m) => Math.log(m) / GROWTH
// 1% house edge, capped at 1000x
const rollCrash = () => Math.min(1000, Math.max(1, Math.floor((99 / (100 * (1 - rand()))) * 100) / 100))

export default function Crash() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [auto, setAuto] = useState(2)
  const [phase, setPhase] = useState('idle') // idle | run | crashed | cashed
  const [mult, setMult] = useState(1)
  const [hist, setHist] = useState([])
  const [cashedAt, setCashedAt] = useState(null)
  const cv = useRef(null)
  const g = useRef({ crash: 1, t0: 0, raf: 0, cashed: null, bet: 0, phase: 'idle', m: 1, stake: 0 })

  const draw = () => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1
    const W = c.clientWidth, H = c.clientHeight
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H)
    const s = g.current
    const t = s.phase === 'idle' ? 0 : timeFor(s.m)
    const tMax = Math.max(8, t * 1.15), mMax = Math.max(2, multAt(tMax) * 1.05)
    const pad = { l: 46, b: 28, t: 16, r: 16 }
    const X = (tt) => pad.l + (tt / tMax) * (W - pad.l - pad.r)
    const Yv = (m) => H - pad.b - ((m - 1) / (mMax - 1)) * (H - pad.t - pad.b)
    // grid
    x.font = '600 11px Manrope'; x.fillStyle = '#6b6b74'; x.strokeStyle = '#ffffff0d'
    for (let i = 0; i <= 4; i++) { const m = 1 + ((mMax - 1) * i) / 4; const y = Yv(m); x.beginPath(); x.moveTo(pad.l, y); x.lineTo(W - pad.r, y); x.stroke(); x.fillText(m.toFixed(1) + 'x', 6, y + 4) }
    for (let i = 0; i <= 4; i++) { const tt = (tMax * i) / 4; x.fillText(tt.toFixed(0) + 's', X(tt) - 6, H - 8) }
    if (s.phase === 'idle') return
    const col = s.phase === 'crashed' ? '#EF4444' : accent()
    x.beginPath(); x.moveTo(X(0), Yv(1))
    for (let i = 1; i <= 60; i++) { const tt = (t * i) / 60; x.lineTo(X(tt), Yv(multAt(tt))) }
    const ex = X(t), ey = Yv(s.m)
    const grad = x.createLinearGradient(0, ey, 0, H); grad.addColorStop(0, col + '55'); grad.addColorStop(1, col + '00')
    x.lineTo(ex, H - pad.b); x.lineTo(X(0), H - pad.b); x.closePath(); x.fillStyle = grad; x.fill()
    x.beginPath(); x.moveTo(X(0), Yv(1)); for (let i = 1; i <= 60; i++) { const tt = (t * i) / 60; x.lineTo(X(tt), Yv(multAt(tt))) }
    x.strokeStyle = col; x.lineWidth = 4; x.lineCap = 'round'; x.shadowColor = col; x.shadowBlur = 16; x.stroke(); x.shadowBlur = 0
    if (s.cashed) { const cy = Yv(s.cashed), cx = X(timeFor(s.cashed)); x.fillStyle = '#22C55E'; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); x.fillText(`${s.cashed.toFixed(2)}x`, cx + 8, cy - 8) }
    // rocket head
    x.save(); x.translate(ex, ey)
    const ang = Math.atan2(Yv(multAt(t)) - Yv(multAt(Math.max(0, t - 0.2))), X(t) - X(Math.max(0, t - 0.2)))
    x.rotate(ang + Math.PI / 2)
    if (s.phase === 'crashed') { x.fillStyle = '#EF4444'; for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(Math.cos(i) * 10, Math.sin(i * 1.7) * 10, 4, 0, 7); x.fill() } }
    else { x.fillStyle = accent(); x.beginPath(); x.moveTo(0, -14); x.quadraticCurveTo(8, -4, 6, 8); x.lineTo(-6, 8); x.quadraticCurveTo(-8, -4, 0, -14); x.fill(); x.fillStyle = '#F97316'; x.beginPath(); x.moveTo(-4, 9); x.lineTo(0, 18 + Math.random() * 6); x.lineTo(4, 9); x.fill() }
    x.restore()
  }

  useEffect(() => {
    const ro = new ResizeObserver(draw); ro.observe(cv.current)
    draw()
    return () => { ro.disconnect(); cancelAnimationFrame(g.current.raf) }
  }, [])

  const tick = () => {
    const s = g.current
    const t = (performance.now() - s.t0) / 1000
    const m = multAt(t)
    if (!s.cashed && s.auto >= 1.01 && s.auto <= s.crash && m >= s.auto) cashout(s.auto)
    if (m >= s.crash) {
      s.m = s.crash; s.phase = 'crashed'; setMult(s.crash); setPhase(s.cashed ? 'cashed' : 'crashed')
      setHist((h) => [s.crash, ...h].slice(0, 14))
      if (!s.cashed) { round.open(null); settle({ game: 'Crash', bet: s.stake, mult: 0 }) }
      draw(); return
    }
    s.m = m; setMult(m); draw()
    s.raf = requestAnimationFrame(tick)
  }

  const start = () => {
    const stake = Number(bet)
    if (!placeBet(stake)) return toast(betError(stake))
    Object.assign(g.current, { crash: rollCrash(), t0: performance.now(), cashed: null, phase: 'run', m: 1, stake, auto: Number(auto) || 0 })
    round.open(() => { const s = g.current; settle({ game: 'Crash', bet: s.stake, mult: s.cashed || Math.floor(s.m * 100) / 100 }) })
    setCashedAt(null); setPhase('run'); setMult(1)
    g.current.raf = requestAnimationFrame(tick)
  }

  const cashout = (at) => {
    const s = g.current
    if (s.phase !== 'run' || s.cashed) return
    const m = Math.min(at ?? s.m, s.crash)
    s.cashed = Math.floor(m * 100) / 100
    setCashedAt(s.cashed)
    round.finish()
  }

  const running = phase === 'run'
  return (
    <GameLayout title="Crash" icon={Rocket} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={running} />
        <div>
          <div className="label mb-1.5">Авто-кэшаут (x)</div>
          <input type="number" min="1.01" step="0.01" value={auto} disabled={running} onChange={(e) => setAuto(e.target.value)} className="field font-bold" />
        </div>
        <Dock>{running && !cashedAt ? (
          <button onClick={() => cashout()} className="btn-volt py-4 text-lg">Забрать {fmt(Number(bet) * mult)}</button>
        ) : (
          <button onClick={start} disabled={running} className="btn-volt py-4 text-lg">{running ? 'Ждём обвала…' : 'Поставить'}</button>
        )}</Dock>
        <p className="text-xs text-ink-mute leading-relaxed">Множитель растёт с 1.00x. Заберите ставку до того, как ракета взорвётся. Авто-кэшаут сработает сам.</p>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {hist.map((h, i) => <span key={i} className={`chip shrink-0 ${h >= 2 ? 'bg-volt/15 text-volt' : 'bg-ink-800 text-zinc-400'}`}>{h.toFixed(2)}x</span>)}
        {!hist.length && <span className="chip bg-ink-800 text-ink-mute">История раундов</span>}
      </div>
      <div className="relative stage-h sm:h-[440px]">
        <canvas ref={cv} className="absolute inset-0 w-full h-full" />
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center">
            <div className={`text-6xl sm:text-7xl font-extrabold tabular-nums ${phase === 'crashed' || (phase === 'cashed') ? (cashedAt ? 'text-win' : 'text-loss') : 'text-white'}`}>{mult.toFixed(2)}x</div>
            <div className="text-sm font-bold mt-1 text-ink-mute">
              {phase === 'idle' && 'Сделайте ставку'}
              {phase === 'run' && (cashedAt ? `Забрано на ${cashedAt.toFixed(2)}x` : 'Летим…')}
              {(phase === 'crashed' || phase === 'cashed') && (cashedAt ? `Забрано на ${cashedAt.toFixed(2)}x · обвал ${mult.toFixed(2)}x` : 'Обвал!')}
            </div>
          </div>
        </div>
      </div>
    </GameLayout>
  )
}
