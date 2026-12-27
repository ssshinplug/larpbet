import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Wind } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

const GROWTH = 0.32 // m(t) = e^(GROWTH·t) while the button is held
const rollPop = () => Math.min(100, Math.max(1, Math.floor((97 / (100 * (1 - rand()))) * 100) / 100))

export default function Pump() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [m, setM] = useState(1)
  const [phase, setPhase] = useState('idle') // idle | armed | hold | popped | cashed
  const [hist, setHist] = useState([])
  const g = useRef({ pop: 1, t: 0, last: 0, raf: 0, stake: 0, holding: false, phase: 'idle' })
  useEffect(() => () => cancelAnimationFrame(g.current.raf), [])

  const arm = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    Object.assign(g.current, { pop: rollPop(), t: 0, stake: s, holding: false, phase: 'armed' })
    round.open(() => { const s = g.current; s.holding = false; settle({ game: 'Pump', bet: s.stake, mult: Math.max(1, Math.floor(Math.exp(GROWTH * s.t) * 100) / 100) }) })
    setM(1); setPhase('armed')
  }
  const tick = (now) => {
    const s = g.current
    if (!s.holding) return
    s.t += Math.min(0.05, (now - s.last) / 1000); s.last = now
    const mm = Math.exp(GROWTH * s.t)
    if (mm >= s.pop) {
      s.holding = false; s.phase = 'popped'; setM(s.pop); setPhase('popped')
      setHist((h) => [{ m: s.pop, win: false }, ...h].slice(0, 16))
      round.open(null); settle({ game: 'Pump', bet: s.stake, mult: 0 }); return
    }
    setM(mm)
    s.raf = requestAnimationFrame(tick)
  }
  const down = (e) => {
    e.preventDefault()
    const s = g.current
    if (s.phase !== 'armed' && s.phase !== 'hold') return
    s.holding = true; s.phase = 'hold'; s.last = performance.now(); setPhase('hold')
    s.raf = requestAnimationFrame(tick)
  }
  const up = () => {
    const s = g.current
    if (s.phase !== 'hold' || !s.holding) return
    s.holding = false; cancelAnimationFrame(s.raf)
    const mm = Math.floor(Math.exp(GROWTH * s.t) * 100) / 100
    if (mm < 1.01) { s.phase = 'armed'; setPhase('armed'); return }
    s.phase = 'cashed'; setM(mm); setPhase('cashed')
    setHist((h) => [{ m: mm, win: true }, ...h].slice(0, 16))
    round.finish()
  }

  const size = Math.min(1, Math.log(m) / Math.log(30))
  const scale = 0.45 + size * 0.75
  const hue = 50 - size * 50
  const live = phase === 'armed' || phase === 'hold'

  return (
    <GameLayout title="Pump" icon={Wind} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={live} />
        <Dock>{live
          ? <button key="hold" onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}
              className={`btn py-6 text-lg select-none touch-none ${phase === 'hold' ? 'bg-volt-soft text-ink-950 scale-[.98]' : 'bg-volt text-ink-950 shadow-volt'}`}>
              {phase === 'hold' ? `Отпусти! ${fmt(g.current.stake * m)}` : 'Держи, чтобы качать'}
            </button>
          : <button key="arm" onClick={arm} className="btn-volt py-4 text-lg">Новый шарик</button>}</Dock>
        <p className="text-xs text-ink-mute">Удерживайте кнопку — шарик надувается и икс растёт. Отпустили — забрали выигрыш. Передержали — шарик лопнул.</p>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px]">
        {hist.map((h, i) => <span key={i} className={`chip shrink-0 ${h.win ? 'bg-volt/15 text-volt' : 'bg-loss/15 text-loss'}`}>{h.m.toFixed(2)}x</span>)}
      </div>
      <div className="relative stage-h sm:h-[440px] grid place-items-center overflow-hidden select-none">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 45%, rgb(var(--volt) / .08), transparent 60%)' }} />
        {phase !== 'popped' ? (
          <div className="relative flex flex-col items-center" style={{ transform: `scale(${scale})`, transition: phase === 'hold' ? 'none' : 'transform .4s cubic-bezier(.2,1.6,.4,1)' }}>
            <svg viewBox="0 0 200 260" className={`w-[min(320px,calc(var(--stage)*.72))] sm:w-[320px] ${phase === 'hold' && size > 0.75 ? 'shake' : ''}`} style={{ animation: phase === 'hold' && size > 0.6 ? 'shake .25s infinite' : undefined }}>
              <defs><radialGradient id="bal" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor={`hsl(${hue} 100% 80%)`} /><stop offset=".6" stopColor={`hsl(${hue} 95% 55%)`} /><stop offset="1" stopColor={`hsl(${hue} 90% 30%)`} /></radialGradient></defs>
              <path d="M100 10 C 160 10 190 60 190 110 C 190 170 140 205 106 212 L100 212 L94 212 C 60 205 10 170 10 110 C 10 60 40 10 100 10Z" fill="url(#bal)" />
              <ellipse cx="65" cy="60" rx="18" ry="30" fill="#fff" opacity=".35" transform="rotate(25 65 60)" />
              <path d="M92 212 L108 212 L104 222 L96 222Z" fill={`hsl(${hue} 90% 35%)`} />
              <path d="M100 222 C 90 235 110 245 100 260" stroke="#a1a1aa" strokeWidth="2" fill="none" />
              <text x="100" y="125" textAnchor="middle" fontSize="40" fontWeight="900" fontFamily="Manrope" fill="#0b0b0d">{m.toFixed(2)}x</text>
            </svg>
          </div>
        ) : (
          <div className="pop text-center">
            <svg viewBox="0 0 200 200" className="w-64 mx-auto">
              {Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <path key={i} d={`M${100 + Math.cos(a) * 30} ${100 + Math.sin(a) * 30} L${100 + Math.cos(a + 0.12) * 90} ${100 + Math.sin(a + 0.12) * 90} L${100 + Math.cos(a - 0.1) * 70} ${100 + Math.sin(a - 0.1) * 70}Z`} fill="#ef4444" opacity={0.5 + (i % 3) * 0.2} /> })}
              <text x="100" y="112" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fff" fontFamily="Manrope">BANG!</text>
            </svg>
            <div className="text-2xl font-extrabold text-loss">Лопнул на {m.toFixed(2)}x</div>
          </div>
        )}
        {phase === 'cashed' && <div className="pop absolute top-4 right-4 card border-volt px-5 py-3 text-center"><div className="text-2xl font-extrabold text-volt">{m.toFixed(2)}x</div><div className="text-sm text-ink-mute">+{fmt(g.current.stake * m)}</div></div>}
        {phase === 'idle' && <div className="absolute bottom-6 max-sm:bottom-1 max-sm:text-xs text-center text-ink-mute text-sm">Нажмите «Новый шарик», затем удерживайте кнопку</div>}
      </div>
    </GameLayout>
  )
}
