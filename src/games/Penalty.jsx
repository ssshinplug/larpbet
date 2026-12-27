import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Goal } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { randInt, fmt, defaultBet, betError } from '../lib/format'

const MAX_SHOTS = 10
// Keeper covers 1 zone, a whole column (2 zones) or a whole row (3 zones): every zone is equally likely to be covered.
const LEVELS = [
  { id: 'easy', name: 'Лёгкий', cover: 1 },
  { id: 'mid', name: 'Средний', cover: 2 },
  { id: 'hard', name: 'Сложный', cover: 3 },
]
export const penaltyMult = (lvl, goals) => (goals ? 0.99 * (6 / (6 - lvl.cover)) ** goals : 1)
const keeperDive = (lvl) => {
  if (lvl.cover === 1) return [randInt(0, 5)]
  if (lvl.cover === 2) { const c = randInt(0, 2); return [c, c + 3] }
  const r = randInt(0, 1); return [r * 3, r * 3 + 1, r * 3 + 2]
}
// zone centres in % of the goal mouth (0..2 top row, 3..5 bottom row)
const ZX = [17, 50, 83], ZY = [28, 72]
const zone = (i) => ({ x: ZX[i % 3], y: ZY[Math.floor(i / 3)] })

export default function Penalty() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [lvl, setLvl] = useState(LEVELS[1])
  const [state, setState] = useState('idle') // idle | play | shooting | lost | won
  const [goals, setGoals] = useState(0)
  const [stake, setStake] = useState(0)
  const [shot, setShot] = useState(null) // { aim, dive, goal }
  const [log, setLog] = useState([])
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const cur = penaltyMult(lvl, goals)
  const next = penaltyMult(lvl, goals + 1)
  const inRound = state === 'play' || state === 'shooting'

  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    setStake(s); setGoals(0); setShot(null); setLog([]); setState('play')
    round.open(() => settle({ game: 'Пенальти', bet: s, mult: 1 }))
  }
  const kick = (aim) => {
    if (state !== 'play') return
    const dive = keeperDive(lvl)
    const goal = !dive.includes(aim)
    setShot({ aim, dive, goal, n: log.length })
    setState('shooting')
    round.open(() => settle({ game: 'Пенальти', bet: stake, mult: goal ? penaltyMult(lvl, goals + 1) : 0 })) // the shot is already decided
    timer.current = setTimeout(() => {
      setLog((l) => [...l, goal])
      if (!goal) { setState('lost'); round.open(null); settle({ game: 'Пенальти', bet: stake, mult: 0 }); return }
      const g = goals + 1
      setGoals(g)
      round.open(() => settle({ game: 'Пенальти', bet: stake, mult: penaltyMult(lvl, g) }))
      if (g >= MAX_SHOTS) { setState('won'); round.finish() }
      else setState('play')
    }, 750)
  }
  const cashout = () => { if (state !== 'play' || !goals) return; setState('won'); round.finish() }

  // keeper position: centre of the zones he covers
  const flying = shot && state !== 'play' // ball & keeper reset to the spot between shots
  const kp = flying ? (() => { const zs = shot.dive.map(zone); return { x: zs.reduce((a, z) => a + z.x, 0) / zs.length, y: zs.reduce((a, z) => a + z.y, 0) / zs.length } })() : { x: 50, y: 60 }
  const wide = flying && lvl.cover === 3
  const tall = flying && lvl.cover === 2
  const ball = flying ? zone(shot.aim) : null

  return (
    <GameLayout title="Пенальти" icon={Goal} badge="До 10 ударов"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={inRound} />
        <div>
          <div className="label mb-1.5">Вратарь</div>
          <div className="grid grid-cols-3 gap-1.5">{LEVELS.map((l) => (
            <button key={l.id} disabled={inRound} onClick={() => { setLvl(l); setState('idle'); setGoals(0); setShot(null); setLog([]) }} className={`btn py-2 text-sm flex-col gap-0 ${lvl.id === l.id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>
              {l.name}<span className="text-[10px] opacity-70 font-semibold">×{(0.99 * 6 / (6 - l.cover)).toFixed(2)} за гол</span>
            </button>
          ))}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Голы</div><div className="font-extrabold">{goals}/{MAX_SHOTS}</div></div>
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Множитель</div><div className="font-extrabold text-volt">{cur.toFixed(2)}x</div></div>
        </div>
        <Dock>{inRound ? (<>
          <button onClick={cashout} disabled={state !== 'play' || !goals} className="btn-volt py-4 text-lg">Забрать {fmt(stake * cur)}</button>
          <div className="text-xs text-ink-mute text-center">Следующий гол: <span className="text-white font-bold">{next.toFixed(2)}x</span></div>
        </>) : <button onClick={start} className="btn-volt py-4 text-lg">Играть</button>}</Dock>
        <p className="text-xs text-ink-mute">Выберите один из 6 углов ворот и бейте. Каждый гол увеличивает множитель, забрать деньги можно после любого удара. Сейв вратаря сжигает ставку.</p>
      </>}>
      <div className="flex gap-1.5 pb-2 min-h-[30px]">
        {log.map((g, i) => <span key={i} className={`h-6 w-6 rounded-full grid place-items-center text-xs font-black ${g ? 'bg-volt text-ink-950' : 'bg-loss text-white'}`}>{g ? '✓' : '✕'}</span>)}
        {inRound && Array.from({ length: Math.max(0, Math.min(5, MAX_SHOTS - log.length)) }).map((_, i) => <span key={'e' + i} className="h-6 w-6 rounded-full border border-ink-line" />)}
      </div>
      <div className="relative rounded-2xl overflow-hidden stage-min sm:min-h-[400px] flex flex-col items-center justify-end pb-6" style={{ background: 'linear-gradient(#0d1a12 0%, #123d22 45%, #165c2f 100%)' }}>
        {/* pitch stripes */}
        <div className="absolute inset-0 opacity-30" style={{ background: 'repeating-linear-gradient(0deg, transparent 0 40px, #0b3018 40px 80px)' }} />
        {/* goal */}
        <div className={`relative mt-12 sm:mt-8 w-[min(92%,560px)] aspect-[2.6/1] ${state === 'lost' ? 'shake' : ''}`}>
          <div className="absolute inset-0 border-[6px] border-b-0 border-white rounded-t-sm shadow-[0_0_20px_rgba(255,255,255,.25)]" />
          <div className="absolute inset-[6px] bottom-0 opacity-25" style={{ background: 'repeating-linear-gradient(45deg,#fff 0 1px,transparent 1px 12px),repeating-linear-gradient(-45deg,#fff 0 1px,transparent 1px 12px)' }} />
          {/* zones */}
          <div className="absolute inset-[6px] bottom-0 grid grid-cols-3 grid-rows-2">
            {Array.from({ length: 6 }).map((_, i) => {
              const covered = shot && state !== 'play' && shot.dive.includes(i)
              return (
                <button key={i} onClick={() => kick(i)} disabled={state !== 'play'}
                  className={`relative border border-white/10 transition group ${state === 'play' ? 'hover:bg-volt/20 cursor-crosshair' : ''} ${covered ? 'bg-loss/15' : ''}`}>
                  {state === 'play' && <span className="absolute inset-0 m-auto h-8 w-8 rounded-full border-2 border-dashed border-white/40 group-hover:border-volt group-hover:scale-110 transition" />}
                </button>
              )
            })}
          </div>
          {/* keeper */}
          <div className="absolute pointer-events-none transition-all duration-500 ease-out" style={{ left: `${kp.x}%`, top: `${kp.y}%`, transform: `translate(-50%,-50%) rotate(${flying ? (kp.x < 45 ? -35 : kp.x > 55 ? 35 : 0) : 0}deg)` }}>
            <svg viewBox="0 0 60 80" style={{ width: wide ? 150 : 70, height: tall ? 130 : 90 }} preserveAspectRatio="none">
              <circle cx="30" cy="12" r="9" fill="#f5d0a9" />
              <path d="M16 24 H44 L48 54 H12Z" fill="rgb(var(--volt))" stroke="#0b0b0d" strokeWidth="2" />
              <path d="M16 26 L2 8 M44 26 L58 8" stroke="rgb(var(--volt))" strokeWidth="7" strokeLinecap="round" />
              <circle cx="2" cy="8" r="5" fill="#fff" /><circle cx="58" cy="8" r="5" fill="#fff" />
              <path d="M20 54 L16 78 M40 54 L44 78" stroke="#111" strokeWidth="8" strokeLinecap="round" />
            </svg>
          </div>
          {/* ball */}
          <div className="absolute pointer-events-none" style={{
            left: `${ball ? ball.x : 50}%`, top: ball ? `${ball.y}%` : 'calc(100% + 72px)',
            transform: `translate(-50%,-50%) scale(${ball ? 0.75 : 1.2})`,
            transition: ball ? 'left .45s ease-out, top .45s ease-out, transform .45s ease-out' : 'none',
          }}>
            <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow-[0_4px_6px_rgba(0,0,0,.5)]"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#111" strokeWidth="2" /><path d="M20 10 L28 16 L25 26 H15 L12 16Z" fill="#111" /></svg>
          </div>
        </div>
        {/* penalty spot */}
        <div className="relative mt-[88px] mb-auto h-2 w-2 rounded-full bg-white/70" />
        {state === 'play' && shot?.goal && <div key={'g' + shot.n} className="pop absolute top-3 left-1/2 -translate-x-1/2 chip bg-volt text-ink-950 text-base">ГОЛ! {cur.toFixed(2)}x</div>}
        {state === 'lost' && <div className="pop absolute top-3 left-1/2 -translate-x-1/2 chip bg-loss text-white text-base">СЕЙВ! −{fmt(stake)}</div>}
        {state === 'idle' && <div className="absolute top-3 left-1/2 -translate-x-1/2 w-full text-center text-sm max-sm:text-xs text-white/70 font-bold">Сделайте ставку и выберите угол</div>}
        {state === 'won' && <div className="pop absolute top-3 left-1/2 -translate-x-1/2 chip bg-volt text-ink-950 text-base">Забрано {fmt(stake * cur)}</div>}
      </div>
    </GameLayout>
  )
}
