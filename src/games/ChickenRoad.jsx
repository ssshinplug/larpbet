import { useEffect, useRef, useState } from 'react'
import { Footprints, Flag } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast } from '../store'
import { rand, fmt, defaultBet } from '../lib/format'

const LANES = 12
const LANE_W = 104
const MODES = [
  { id: 'easy', name: 'Лёгкий', p: 0.05 },
  { id: 'mid', name: 'Средний', p: 0.12 },
  { id: 'hard', name: 'Сложный', p: 0.22 },
  { id: 'hc', name: 'Хардкор', p: 0.36 },
]
export const roadMult = (p, k) => (k ? 0.97 / (1 - p) ** k : 1)
const CAR_COLORS = ['#ef4444', '#3b82f6', '#f97316', '#22c55e', '#e4e4e7', '#a855f7', '#06b6d4']
const fm = (m) => (m < 100 ? m.toFixed(2) : m < 10000 ? m.toFixed(0) : Math.round(m).toLocaleString('en-US')) + 'x'

/** Top-down race car, original drawing. */
function Car({ color, style, className = '' }) {
  return (
    <svg viewBox="0 0 40 80" className={`absolute w-10 ${className}`} style={style}>
      <rect x="2" y="10" width="7" height="14" rx="2" fill="#111" /><rect x="31" y="10" width="7" height="14" rx="2" fill="#111" />
      <rect x="2" y="54" width="8" height="16" rx="2" fill="#111" /><rect x="30" y="54" width="8" height="16" rx="2" fill="#111" />
      <path d="M14 2 H26 L28 18 L34 30 L34 66 L28 76 H12 L6 66 L6 30 L12 18Z" fill={color} stroke="#0b0b0d" strokeWidth="1.5" />
      <rect x="4" y="74" width="32" height="5" rx="1.5" fill={color} stroke="#0b0b0d" />
      <rect x="6" y="0" width="28" height="4" rx="1.5" fill={color} stroke="#0b0b0d" />
      <ellipse cx="20" cy="40" rx="5" ry="8" fill="#0b0b0d" /><circle cx="20" cy="38" r="3" fill="#facc15" />
    </svg>
  )
}
/** Pit-crew mechanic, original drawing. */
function Mechanic({ dead }) {
  return (
    <svg viewBox="0 0 60 80" className={`w-14 drop-shadow-[0_6px_10px_rgba(0,0,0,.6)] ${dead ? 'rotate-90 opacity-70' : ''} transition`}>
      <rect x="14" y="34" width="32" height="30" rx="8" fill="rgb(var(--volt))" stroke="#0b0b0d" strokeWidth="2" />
      <rect x="18" y="62" width="10" height="16" rx="3" fill="#1f2937" /><rect x="32" y="62" width="10" height="16" rx="3" fill="#1f2937" />
      <rect x="6" y="38" width="10" height="20" rx="5" fill="rgb(var(--volt))" stroke="#0b0b0d" strokeWidth="2" />
      <rect x="44" y="38" width="10" height="20" rx="5" fill="rgb(var(--volt))" stroke="#0b0b0d" strokeWidth="2" />
      <rect x="44" y="54" width="14" height="6" rx="2" fill="#9ca3af" stroke="#0b0b0d" />
      <circle cx="30" cy="20" r="16" fill="#18181b" stroke="#0b0b0d" strokeWidth="2" />
      <path d="M17 18 Q30 10 43 18 L43 24 Q30 30 17 24Z" fill="#38bdf8" opacity=".85" />
      <rect x="27" y="4" width="6" height="8" rx="2" fill="rgb(var(--volt))" />
      <text x="30" y="54" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0b0b0d" fontFamily="Manrope">LB</text>
    </svg>
  )
}

export default function ChickenRoad() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [mode, setMode] = useState(MODES[1])
  const [pos, setPos] = useState(0) // lanes crossed
  const [state, setState] = useState('idle') // idle | play | dead | won
  const [stake, setStake] = useState(0)
  const [hitLane, setHitLane] = useState(null)
  const [moving, setMoving] = useState(false)
  const scroller = useRef(null)
  const [cars] = useState(() => Array.from({ length: LANES }, (_, i) => ({ c: CAR_COLORS[i % CAR_COLORS.length], d: 1.6 + ((i * 37) % 10) / 6, delay: -((i * 53) % 17) / 5 })))

  const playing = state === 'play'
  const cur = roadMult(mode.p, pos)
  useEffect(() => {
    const el = scroller.current; if (!el) return
    el.scrollTo({ left: Math.max(0, (pos - 1) * LANE_W), behavior: 'smooth' })
  }, [pos])

  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast({ type: 'loss', title: 'Недостаточно средств' })
    setStake(s); setPos(0); setHitLane(null); setState('play')
  }
  const step = () => {
    if (!playing || moving) return
    const next = pos + 1
    setMoving(true)
    const dead = rand() < mode.p
    setPos(next)
    setTimeout(() => {
      setMoving(false)
      if (dead) { setHitLane(next); setState('dead'); settle({ game: 'Chicken Road', bet: stake, mult: 0 }); return }
      if (next === LANES) { setState('won'); settle({ game: 'Chicken Road', bet: stake, mult: roadMult(mode.p, LANES) }) }
    }, dead ? 650 : 280)
  }
  const cashout = () => { if (!pos || !playing || moving) return; setState('won'); settle({ game: 'Chicken Road', bet: stake, mult: cur }) }

  return (
    <GameLayout title="Chicken Road" icon={Footprints} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={playing} />
        <div>
          <div className="label mb-1.5">Сложность</div>
          <div className="grid grid-cols-2 gap-1.5">{MODES.map((m) => (
            <button key={m.id} disabled={playing} onClick={() => setMode(m)} className={`btn py-2 text-sm flex-col gap-0 ${mode.id === m.id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>
              {m.name}<span className="text-[10px] opacity-70">шанс сбить {Math.round(m.p * 100)}%</span>
            </button>
          ))}</div>
        </div>
        {playing ? <>
          <button onClick={step} disabled={moving} className="btn-volt py-4 text-lg">Шаг вперёд · {fm(roadMult(mode.p, pos + 1))}</button>
          <button onClick={cashout} disabled={!pos || moving} className="btn-ghost py-3">Забрать {fmt(stake * cur)}</button>
        </> : <button onClick={start} className="btn-volt py-4 text-lg">Играть</button>}
        <p className="text-xs text-ink-mute">Механик пит-стопа перебегает трассу полоса за полосой. Каждый шаг повышает икс, но болид может сбить. Забрать можно после любого шага.</p>
      </>}>
      <div ref={scroller} className="overflow-x-auto rounded-2xl border border-ink-line">
        <div className="relative flex h-[420px]" style={{ width: (LANES + 2) * LANE_W }}>
          {/* start pavement */}
          <div className="shrink-0 h-full bg-[#2a2a31] border-r-4 border-dashed border-zinc-500 grid place-items-center" style={{ width: LANE_W }}>
            <div className="label rotate-[-90deg] whitespace-nowrap">ПИТ-ЛЕЙН</div>
          </div>
          {Array.from({ length: LANES }).map((_, i) => {
            const lane = i + 1
            const crossed = lane < pos || (lane === pos && state !== 'dead')
            const killer = hitLane === lane
            const m = roadMult(mode.p, lane)
            return (
              <div key={i} className="relative shrink-0 h-full bg-[#1c1c21] overflow-hidden" style={{ width: LANE_W, borderRight: i < LANES - 1 ? '3px dashed #52525b' : '4px solid #fff' }}>
                {!crossed && !killer && <Car color={cars[i].c} className="left-1/2 -ml-5" style={{ animation: `roadCar ${cars[i].d}s linear ${cars[i].delay}s infinite` }} />}
                {killer && <Car color="#ef4444" className="left-1/2 -ml-5" style={{ animation: 'roadHit .55s cubic-bezier(.4,0,1,1) forwards' }} />}
                {crossed && <div className="absolute inset-x-2 top-[30%] h-3 rounded bg-[repeating-linear-gradient(90deg,#ef4444_0_10px,#fff_10px_20px)] shadow" />}
                <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-16 w-16 rounded-full grid place-items-center text-[11px] font-extrabold border-4 tabular-nums
                  ${lane <= pos && !killer ? 'bg-volt/20 border-volt text-volt' : killer ? 'bg-loss/30 border-loss text-loss' : 'bg-ink-950/80 border-zinc-600 text-zinc-300'}`}>{fm(m)}</div>
              </div>
            )
          })}
          <div className="shrink-0 h-full bg-[repeating-conic-gradient(#fff_0_25%,#0b0b0d_0_50%)] bg-[length:24px_24px] grid place-items-center opacity-90" style={{ width: LANE_W }}>
            <div className="bg-ink-950 rounded-xl p-2"><Flag className="text-volt" /></div>
          </div>
          {/* the mechanic */}
          <div className="absolute top-1/2 -translate-y-1/2 transition-[left] duration-300 ease-out z-10" style={{ left: pos * LANE_W + LANE_W / 2 - 28 }}>
            <div className={moving ? 'animate-bounce' : ''}><Mechanic dead={state === 'dead'} /></div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="text-sm text-ink-mute">Пройдено полос: <b className="text-white">{pos}/{LANES}</b></div>
        <div className="text-2xl font-extrabold tabular-nums">
          {state === 'dead' ? <span className="text-loss">Сбит на {pos}-й полосе</span> : state === 'won' ? <span className="text-volt">{fm(cur)} · +{fmt(stake * cur)}</span> : <span>{fm(cur)}</span>}
        </div>
      </div>
      <style>{'@keyframes roadCar{from{top:-90px}to{top:440px}}@keyframes roadHit{from{top:-90px}to{top:170px}}'}</style>
    </GameLayout>
  )
}
