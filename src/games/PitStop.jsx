import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Timer, Wrench } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'
import { TEAMS } from '../lib/f1data'

const PERIOD = 1100 // ms for the strip to sweep there and back
const MAX_PASSES = 5
const ZONE = 0.07   // width of the centre target, fraction of the bar
export const PIT_TIERS = [
  { t: 1.9, m: 10, name: 'Идеальный пит-стоп' },
  { t: 2.1, m: 4, name: 'Молниеносно' },
  { t: 2.4, m: 2.2, name: 'Отличная работа' },
  { t: 2.8, m: 1.4, name: 'Нормально' },
  { t: 3.3, m: 0.6, name: 'Медленно' },
  { t: Infinity, m: 0, name: 'Провал механиков' },
]
const tierOf = (time) => PIT_TIERS.find((x) => time <= x.t)

function Car({ color }) {
  // top-down open-wheel race car, nose pointing right
  return (
    <svg viewBox="0 0 220 90" className="w-full h-full drop-shadow-[0_8px_14px_rgba(0,0,0,.6)]">
      {[[38, 8], [38, 70], [150, 6], [150, 72]].map(([x, y], i) => <rect key={i} x={x} y={y} width="34" height="14" rx="4" fill="#111" stroke="#333" />)}
      <path d="M8 30 H30 V60 H8Z" fill="#18181b" stroke={color} strokeWidth="2" />
      <path d="M28 38 Q 60 26 100 30 L 170 38 Q 205 42 214 45 Q 205 48 170 52 L 100 60 Q 60 64 28 52Z" fill={color} stroke="#0b0b0d" strokeWidth="2" />
      <path d="M196 26 H214 V64 H196Z" fill="#18181b" stroke={color} strokeWidth="2" />
      <ellipse cx="96" cy="45" rx="16" ry="8" fill="#0b0b0d" />
      <circle cx="96" cy="45" r="5" fill="#facc15" />
      <path d="M60 36 H130 M60 54 H130" stroke="#fff" strokeOpacity=".25" strokeWidth="2" />
    </svg>
  )
}

export default function PitStop() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [team, setTeam] = useState(TEAMS[3])
  const [phase, setPhase] = useState('idle') // idle | arrive | aim | done
  const [pos, setPos] = useState(0)
  const [res, setRes] = useState(null) // { time, tier, d }
  const [best, setBest] = useState(null)
  const [stake, setStake] = useState(0)
  const raf = useRef(0), t0 = useRef(0), timers = useRef([])
  const live = useRef({ phase: 'idle', pos: 0, stake: 0 })
  live.current.phase = phase

  useEffect(() => () => { cancelAnimationFrame(raf.current); timers.current.forEach(clearTimeout) }, [])

  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    setStake(s); live.current.stake = s
    round.open(() => settle({ game: 'Пит-стоп F1', bet: s, mult: 1 }))
    setRes(null); setPos(0); setPhase('reset') // park the car off-screen left without animation
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase('arrive')))
    timers.current.push(setTimeout(() => {
      setPhase('aim'); t0.current = performance.now()
      const loop = (now) => {
        const el = now - t0.current
        const passes = el / (PERIOD / 2)
        if (passes >= MAX_PASSES) { live.current.pos = 0; return stop(true) }
        const k = Math.floor(passes), u = passes - k // even pass: left→right, odd: right→left
        live.current.pos = k % 2 === 0 ? u : 1 - u
        live.current.passes = k
        setPos(live.current.pos)
        raf.current = requestAnimationFrame(loop)
      }
      raf.current = requestAnimationFrame(loop)
    }, 950))
  }

  const stop = (timeout = false) => {
    if (live.current.phase !== 'aim') return
    live.current.phase = 'done'
    cancelAnimationFrame(raf.current)
    round.open(null)
    const d = Math.abs(live.current.pos - 0.5)
    const inZone = d <= ZONE / 2
    const time = timeout ? 4.2 + rand() * 0.6
      : 1.8 + (inZone ? d * 2 : d * 9) + (live.current.passes || 0) * 0.3 + rand() * 0.1
    const tier = tierOf(time)
    setRes({ time, tier, d })
    setPhase('done')
    setBest((b) => (b == null || time < b ? time : b))
    settle({ game: 'Пит-стоп F1', bet: live.current.stake, mult: tier.m })
  }

  useEffect(() => {
    const onKey = (e) => { if (e.code === 'Space' && live.current.phase === 'aim') { e.preventDefault(); document.activeElement?.blur(); stop() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const busy = phase === 'reset' || phase === 'arrive' || phase === 'aim'
  const carShift = phase === 'idle' || phase === 'reset' ? '-120vw' : phase === 'done' ? '120vw' : '0px'

  return (
    <GameLayout title="Пит-стоп F1" icon={Timer} badge="Тайминг"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div>
          <div className="label mb-1.5">Команда</div>
          <div className="grid grid-cols-4 gap-1.5">{TEAMS.slice(0, 8).map((t) => (
            <button key={t.id} disabled={busy} onClick={() => setTeam(t)} title={t.name}
              className={`h-9 rounded-lg border-2 transition ${team.id === t.id ? 'border-white scale-105' : 'border-transparent opacity-70'}`} style={{ background: t.color }} />
          ))}</div>
          <div className="text-xs text-ink-mute mt-1">{team.name}</div>
        </div>
        <Dock>{phase === 'aim'
          ? <button onClick={() => stop()} className="btn-volt py-4 text-lg">СТОП! <span className="max-sm:hidden text-xs opacity-70">(пробел)</span></button>
          : <button onClick={start} disabled={busy} className="btn-volt py-4 text-lg">{phase === 'arrive' ? 'Болид заезжает…' : 'Вызвать на пит-стоп'}</button>}</Dock>
        <div className="space-y-1">
          {PIT_TIERS.map((x) => (
            <div key={x.name} className={`flex justify-between text-xs rounded-lg px-2.5 py-1.5 ${res?.tier === x ? 'bg-volt text-ink-950 font-extrabold' : 'bg-ink-950 text-ink-mute'}`}>
              <span>{x.t === Infinity ? '> 3.30 с' : `≤ ${x.t.toFixed(2)} с`} · {x.name}</span><span className="font-bold">{x.m}x</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-ink-mute">Жмите, когда зелёная полоска в центре. Чем точнее и раньше, тем быстрее пит-стоп. Каждый лишний проход полоски добавляет 0.3 с.</p>
      </>}>
      <div className="relative stage-min sm:min-h-[420px] flex flex-col">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-ink-mute font-bold">PIT LANE · BOX {team.name.toUpperCase()}</span>
          {best != null && <span className="chip bg-ink-800 text-zinc-300">Лучший: {best.toFixed(2)} с</span>}
        </div>
        {/* pit box */}
        <div className="relative h-[clamp(130px,calc(var(--stage)-150px),220px)] sm:h-[220px] rounded-2xl overflow-hidden border border-ink-line" style={{ background: 'repeating-linear-gradient(90deg,#1a1a1f 0 60px,#17171b 60px 120px)' }}>
          <div className="absolute inset-x-0 top-6 h-[3px] bg-white/30" />
          <div className="absolute inset-x-0 bottom-6 h-[3px] bg-white/30" />
          <div className="absolute left-1/2 -translate-x-1/2 top-6 bottom-6 w-[46%] border-2 border-dashed rounded-lg" style={{ borderColor: team.color + '99' }} />
          <div className="absolute left-1/2 top-1/2 h-[90px] w-[300px] max-w-[70%]" style={{ transform: `translate(calc(-50% + ${carShift}), -50%)`, transition: phase === 'arrive' ? 'transform .85s cubic-bezier(.2,.8,.2,1)' : phase === 'done' ? 'transform .9s cubic-bezier(.6,0,.8,.4) .5s' : 'none' }}>
            <Car color={team.color} />
          </div>
          {/* crew */}
          {busy && [[22, 18], [22, 82], [74, 18], [74, 82]].map(([x, y], i) => (
            <div key={i} className="absolute h-6 w-6 rounded-full grid place-items-center pop" style={{ left: `${x}%`, top: `${y}%`, background: team.color, transform: 'translate(-50%,-50%)' }}><Wrench size={12} className="text-ink-950" /></div>
          ))}
          {phase === 'done' && res && (
            <div className="absolute inset-0 grid place-items-center bg-black/40 pop">
              <div className="text-center">
                <div className={`text-6xl font-extrabold tabular-nums ${res.tier.m >= 1 ? 'text-volt' : 'text-loss'}`}>{res.time.toFixed(2)} с</div>
                <div className="font-bold mt-1">{res.tier.name} · {res.tier.m}x</div>
                <div className="text-sm text-ink-mute">{res.tier.m ? `${fmt(stake * res.tier.m)}` : `−${fmt(stake)}`}</div>
              </div>
            </div>
          )}
        </div>
        {/* timing indicator */}
        <div className="mt-6 max-sm:mt-3">
          <div className="flex justify-between text-xs text-ink-mute font-bold mb-2"><span>РАНО</span><span className={phase === 'aim' ? 'text-volt animate-pulse' : ''}>{phase === 'aim' ? 'ЖМИ В ЦЕНТРЕ!' : 'ИНДИКАТОР'}</span><span>ПОЗДНО</span></div>
          <button onClick={() => stop()} disabled={phase !== 'aim'} className="relative block w-full h-14 rounded-xl bg-ink-950 border border-ink-line overflow-hidden disabled:cursor-default">
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 bg-white/10 border-x-2 border-white/70" style={{ width: `${ZONE * 100}%` }} />
            {[0.25, 0.75].map((x) => <div key={x} className="absolute inset-y-3 w-px bg-white/10" style={{ left: `${x * 100}%` }} />)}
            {(phase === 'aim' || phase === 'done') && (
              <div className={`absolute inset-y-1 w-3 -translate-x-1/2 rounded-md ${phase === 'aim' ? 'bg-[#22c55e] shadow-[0_0_16px_#22c55e]' : 'bg-[#22c55e]/70'}`} style={{ left: `${(phase === 'done' ? live.current.pos : pos) * 100}%` }} />
            )}
            {(phase === 'arrive' || phase === 'reset') && <div className="absolute inset-0 grid place-items-center text-sm font-bold text-ink-mute">Приготовьтесь…</div>}
          </button>
          {res && <div className="text-xs text-ink-mute mt-2">Отклонение от центра: {(res.d * 200).toFixed(1)}%</div>}
        </div>
      </div>
    </GameLayout>
  )
}
