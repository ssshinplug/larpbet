import { useRef, useState } from 'react'
import { CupSoda } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast } from '../store'
import { randInt, fmt, defaultBet } from '../lib/format'

const SPEEDS = [
  { id: 'slow', name: 'Медленно', swaps: 6, ms: 520 },
  { id: 'mid', name: 'Быстро', swaps: 10, ms: 360 },
  { id: 'fast', name: 'Шулер', swaps: 16, ms: 230 },
]
const N = 3
const PAY = 2.91

function Cup({ lifted, glow }) {
  return (
    <svg viewBox="0 0 120 130" className="w-full drop-shadow-[0_12px_14px_rgba(0,0,0,.55)] transition-transform duration-300" style={{ transform: lifted ? 'translateY(-60px) rotate(-8deg)' : 'none' }}>
      <defs><linearGradient id="cupg" x1="0" x2="1"><stop offset="0" stopColor="#7f1d1d" /><stop offset=".35" stopColor="#ef4444" /><stop offset=".6" stopColor="#dc2626" /><stop offset="1" stopColor="#7f1d1d" /></linearGradient></defs>
      <path d="M22 125 L36 18 Q60 6 84 18 L98 125Z" fill="url(#cupg)" stroke={glow ? 'rgb(var(--volt))' : '#450a0a'} strokeWidth={glow ? 4 : 2} />
      <ellipse cx="60" cy="18" rx="24" ry="7" fill="#991b1b" />
      <path d="M26 100 L94 100 L96 112 L24 112Z" fill="rgb(var(--volt))" />
      <rect x="20" y="118" width="80" height="9" rx="4" fill="#b91c1c" stroke="#450a0a" />
    </svg>
  )
}

export default function Cups() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [speed, setSpeed] = useState(SPEEDS[1])
  const [slots, setSlots] = useState([0, 1, 2]) // slots[cup] = position index
  const [ball, setBall] = useState(1) // cup id with the ball
  const [phase, setPhase] = useState('idle') // idle | show | shuffle | pick | reveal
  const [lift, setLift] = useState(null) // cup id(s) lifted: 'all' | id
  const [chosen, setChosen] = useState(null)
  const [stake, setStake] = useState(0)
  const [dur, setDur] = useState(400)
  const tm = useRef([])

  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast({ type: 'loss', title: 'Недостаточно средств' })
    tm.current.forEach(clearTimeout); tm.current = []
    const b = randInt(0, N - 1)
    setStake(s); setBall(b); setChosen(null); setPhase('show'); setLift(b); setDur(speed.ms)
    let t = 900
    tm.current.push(setTimeout(() => { setLift(null); setPhase('shuffle') }, t))
    t += 400
    let cur = [...slots]
    for (let k = 0; k < speed.swaps; k++) {
      const a = randInt(0, N - 1); let c = randInt(0, N - 2); if (c >= a) c++
      const next = [...cur]; const ia = next.indexOf(a), ic = next.indexOf(c)
      ;[next[ia], next[ic]] = [next[ic], next[ia]]
      cur = next
      const snap = next
      tm.current.push(setTimeout(() => setSlots(snap), t))
      t += speed.ms + 40
    }
    tm.current.push(setTimeout(() => setPhase('pick'), t))
  }
  const pick = (cup) => {
    if (phase !== 'pick') return
    setChosen(cup); setLift(cup); setPhase('reveal')
    const win = cup === ball
    tm.current.push(setTimeout(() => setLift('all'), 700))
    settle({ game: 'Напёрстки', bet: stake, mult: win ? PAY : 0 })
  }

  const posX = (p) => `${(p * 100) / N + 100 / N / 2}%`
  return (
    <GameLayout title="Напёрстки" icon={CupSoda} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={phase !== 'idle' && phase !== 'reveal'} />
        <div>
          <div className="label mb-1.5">Скорость напёрсточника</div>
          <div className="grid grid-cols-3 gap-1.5">{SPEEDS.map((s) => <button key={s.id} disabled={phase !== 'idle' && phase !== 'reveal'} onClick={() => setSpeed(s)} className={`btn py-2 text-sm ${speed.id === s.id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{s.name}</button>)}</div>
        </div>
        <button onClick={start} disabled={phase !== 'idle' && phase !== 'reveal'} className="btn-volt py-4 text-lg">{phase === 'pick' ? 'Выберите стаканчик' : phase === 'shuffle' || phase === 'show' ? 'Следите за шариком…' : `Играть · ${PAY}x`}</button>
        <p className="text-xs text-ink-mute">Шарик прячут под один из трёх стаканчиков и перемешивают. Угадаете, где он, — получите {PAY}x.</p>
      </>}>
      <div className="relative h-[420px] rounded-2xl overflow-hidden" style={{ background: 'radial-gradient(ellipse at 50% 80%, #14532d, #052e16 70%)' }}>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-black/20" />
        {[0, 1, 2].map((cup) => {
          const lifted = lift === 'all' || lift === cup
          return (
            <div key={cup} className="absolute bottom-16 w-[26%] max-w-[170px] -translate-x-1/2"
              style={{ left: posX(slots[cup]), transition: `left ${dur}ms cubic-bezier(.5,0,.5,1)` }}>
              {ball === cup && lifted && <div className="absolute left-1/2 -translate-x-1/2 bottom-1 h-9 w-9 rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #fff, rgb(var(--volt)) 45%, rgb(var(--volt-deep)))', boxShadow: '0 0 18px rgb(var(--volt) / .7)' }} />}
              <button onClick={() => pick(cup)} disabled={phase !== 'pick'} className={`relative w-full ${phase === 'pick' ? 'cursor-pointer hover:-translate-y-2' : ''} transition-transform`}>
                <Cup lifted={lifted} glow={phase === 'reveal' && chosen === cup} />
              </button>
            </div>
          )
        })}
        {phase === 'pick' && <div className="absolute top-5 inset-x-0 text-center font-extrabold text-xl animate-pulse">Где шарик?</div>}
        {phase === 'reveal' && <div className="pop absolute top-5 inset-x-0 text-center text-2xl font-extrabold">{chosen === ball ? <span className="text-volt">Угадали! +{fmt(stake * PAY)}</span> : <span className="text-loss">Мимо</span>}</div>}
      </div>
    </GameLayout>
  )
}
