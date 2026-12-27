import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Trophy, Bot } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import Avatar from '../components/Avatar'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, shuffle, betError } from '../lib/format'

const FEE = 0.05
const ROUND = 8 // seconds of betting
const SPIN = 5200
const BOT_NAMES = ['GigaLarper', 'TurboMax33', 'NeonBandit', 'pit_wall_pete', 'DegenDima', 'SolanaSam', 'KZ_Whale', 'xX_Sniper_Xx', 'MonacoMike', 'Ruble_Rider', 'apex_anna', 'shortsqueeze']
const COLORS = ['#3b82f6', '#22c55e', '#a855f7', '#ef4444', '#06b6d4', '#f97316', '#ec4899', '#84cc16', '#e4e4e7']

export default function Jackpot() {
  const { placeBet, avatar, nick } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [players, setPlayers] = useState([]) // {id, name, amt, color, me}
  const [phase, setPhase] = useState('idle') // idle | open | spin | done
  const [left, setLeft] = useState(ROUND)
  const [rot, setRot] = useState(0)
  const [winner, setWinner] = useState(null)
  const [hist, setHist] = useState([])
  const tm = useRef([])
  const live = useRef([])
  useEffect(() => () => tm.current.forEach((t) => { clearTimeout(t); clearInterval(t) }), [])

  const pot = players.reduce((a, p) => a + p.amt, 0)

  const join = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    tm.current.forEach((t) => { clearTimeout(t); clearInterval(t) }); tm.current = []
    const me = { id: 'me', name: nick, amt: s, color: 'rgb(var(--volt))', me: true }
    round.open(() => settle({ game: 'Джекпот', bet: s, mult: 1 })) // left before the draw: the stake comes back
    live.current = [me]; setPlayers([me]); setWinner(null); setPhase('open'); setLeft(ROUND)
    // bots join over the betting window with stakes around the player's
    const names = shuffle([...BOT_NAMES]).slice(0, 3 + Math.floor(rand() * 5))
    names.forEach((name, i) => {
      const amt = Math.round(s * Math.exp((rand() - 0.45) * 2.2) * 100) / 100 || s
      tm.current.push(setTimeout(() => {
        live.current = [...live.current, { id: name, name, amt, color: COLORS[i % COLORS.length] }]
        setPlayers(live.current)
      }, 500 + rand() * (ROUND - 1.5) * 1000))
    })
    let l = ROUND
    const iv = setInterval(() => { l -= 1; setLeft(l); if (l <= 0) { clearInterval(iv); spin() } }, 1000)
    tm.current.push(iv)
  }

  const spin = () => {
    const ps = live.current
    const total = ps.reduce((a, p) => a + p.amt, 0)
    const ticket = rand() * total
    let acc = 0, w = ps[ps.length - 1], at = 0
    for (const p of ps) { if (ticket < acc + p.amt) { w = p; at = ticket; break } acc += p.amt }
    const angle = (at / total) * 360 // position on the wheel, clockwise from the top
    const mine = ps.find((p) => p.me)
    round.open(() => settle({ game: 'Джекпот', bet: mine.amt, mult: w.me ? (total * (1 - FEE)) / mine.amt : 0 }))
    setPhase('spin')
    setRot((r) => r - (r % 360) + 360 * 6 + (360 - angle))
    tm.current.push(setTimeout(() => {
      setWinner(w); setPhase('done')
      setHist((h) => [{ name: w.name, me: !!w.me, pot: total, chance: w.amt / total }, ...h].slice(0, 8))
      round.finish()
    }, SPIN + 100))
  }

  // donut segments
  const R = 140, r0 = 96, C = 150
  let a0 = 0
  const segs = players.map((p) => {
    const a1 = a0 + (p.amt / (pot || 1)) * Math.PI * 2
    const big = a1 - a0 > Math.PI ? 1 : 0
    const P = (a, rr) => `${C + rr * Math.sin(a)} ${C - rr * Math.cos(a)}`
    const d = players.length === 1
      ? `M${C} ${C - R} A${R} ${R} 0 1 1 ${C - 0.01} ${C - R} L${C - 0.01} ${C - r0} A${r0} ${r0} 0 1 0 ${C} ${C - r0}Z`
      : `M${P(a0, R)} A${R} ${R} 0 ${big} 1 ${P(a1, R)} L${P(a1, r0)} A${r0} ${r0} 0 ${big} 0 ${P(a0, r0)}Z`
    a0 = a1
    return { p, d }
  })
  const mine = players.find((p) => p.me)

  return (
    <GameLayout title="Джекпот" icon={Trophy} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={phase === 'open' || phase === 'spin'} label="Ваш взнос" />
        <Dock><button onClick={join} disabled={phase === 'open' || phase === 'spin'} className="btn-volt py-4 text-lg">{phase === 'open' ? `Приём ставок · ${left}с` : phase === 'spin' ? 'Крутим…' : 'Войти в раунд'}</button></Dock>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Банк</div><div className="font-extrabold text-volt tabular-nums">{fmt(pot)}</div></div>
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Ваш шанс</div><div className="font-extrabold tabular-nums">{mine ? ((mine.amt / pot) * 100).toFixed(1) : '0.0'}%</div></div>
        </div>
        <p className="text-xs text-ink-mute">Все взносы складываются в общий банк. Чем больше ваша доля, тем шире ваш сектор на колесе. Победитель забирает банк за вычетом {FEE * 100}% комиссии.</p>
        {!!hist.length && <div className="space-y-1">
          <div className="label">Прошлые раунды</div>
          {hist.map((h, i) => <div key={i} className="flex justify-between text-xs bg-ink-950 rounded-lg px-2.5 py-1.5"><span className={h.me ? 'text-volt font-bold' : 'text-zinc-300'}>{h.name}</span><span className="text-ink-mute">{(h.chance * 100).toFixed(0)}% · {fmt(h.pot)}</span></div>)}
        </div>}
      </>}>
      <div className="grid md:grid-cols-[minmax(0,1fr)_240px] gap-4 items-center sm:min-h-[420px]">
        <div className="relative w-full stage-w sm:max-w-[380px] mx-auto aspect-square">
          <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full" style={{ transform: `rotate(${rot}deg)`, transition: phase === 'spin' ? `transform ${SPIN}ms cubic-bezier(.12,.7,.1,1)` : 'none' }}>
            <circle cx={C} cy={C} r={R + 6} fill="#0b0b0d" stroke="rgb(var(--ink-line))" strokeWidth="2" />
            {!players.length && <circle cx={C} cy={C} r={(R + r0) / 2} fill="none" stroke="#2a2a31" strokeWidth={R - r0} />}
            {segs.map(({ p, d }) => <path key={p.id} d={d} fill={p.color} stroke="#0b0b0d" strokeWidth="2" opacity={winner && winner.id !== p.id ? 0.3 : 1} />)}
          </svg>
          <svg viewBox="0 0 30 34" className="absolute left-1/2 -translate-x-1/2 -top-2 w-8 z-10 drop-shadow-[0_4px_8px_rgba(0,0,0,.6)]"><path d="M3 2 H27 L15 32Z" fill="#fff" stroke="#0b0b0d" strokeWidth="2" /></svg>
          <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
            {winner ? <div className="pop"><div className="label">Победитель</div><div className={`text-xl font-extrabold ${winner.me ? 'text-volt' : ''}`}>{winner.name}</div><div className="font-extrabold tabular-nums">{fmt(pot * (1 - FEE))}</div></div>
              : <div><div className="label">Банк</div><div className="text-3xl font-extrabold text-volt tabular-nums">{fmt(pot)}</div>{phase === 'open' && <div className="text-sm font-bold mt-1">{left}с</div>}</div>}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="label">Участники · {players.length}</div>
          {players.map((p) => (
            <div key={p.id} className={`pop flex items-center gap-2 rounded-xl border px-2.5 py-2 ${winner?.id === p.id ? 'border-volt win-glow' : 'border-ink-line bg-ink-950'}`}>
              <span className="h-3 w-3 rounded-full shrink-0" style={{ background: p.color }} />
              {p.me ? <Avatar src={avatar} size={24} /> : <Bot size={18} className="text-zinc-400 shrink-0" />}
              <span className={`text-sm font-bold truncate ${p.me ? 'text-volt' : ''}`}>{p.name}</span>
              <span className="ml-auto text-right leading-tight"><div className="text-xs font-extrabold tabular-nums">{fmt(p.amt)}</div><div className="text-[10px] text-ink-mute">{((p.amt / pot) * 100).toFixed(1)}%</div></span>
            </div>
          ))}
          {!players.length && <div className="text-sm text-ink-mute">Пока никого. Войдите в раунд, и боты подтянутся.</div>}
        </div>
      </div>
    </GameLayout>
  )
}
